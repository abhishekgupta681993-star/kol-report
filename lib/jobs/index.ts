// The jobs of docs/SPEC-DATA-JOBS.md parts 4 to 7, each one function (G14) that a timer (scripts/run-job.ts), the
// Refresh click or the Apify webhook calls. A job not yet built logs a "skipped" run, so the timers can be switched
// on before every job exists (step 3-4) and the run strip shows what happened.
import type postgres from "postgres";
import { fetchCheck, startFetch } from "./fetcher";
import { runMerge } from "./merge";
import { runPaidCopier } from "./paid-copier";
import { runSheetReader } from "./sheet-reader";

export type JobName = "sheet_reader" | "fetcher" | "paid_copier" | "merge";
export type Trigger = "timer" | "refresh" | "webhook" | "retry" | `after ${JobName}`;
/** then: false holds back the job that follows (the merge waits until both Apify runs have ended). */
export type JobOutcome = { result: "ok" | "partial" | "failed" | "skipped"; detail: string; then?: boolean };
export type JobFn = (tx: postgres.TransactionSql, trigger: Trigger) => Promise<JobOutcome>;

/**
 * `then`: the job started once this one has run, by the morning chain (spec G17): the name of the next job, or null
 * for none. It is asked only for a run that was not skipped because another run held the lock (G17 point 1).
 */
export type Then = (trigger: Trigger, outcome: JobOutcome) => string | null;
type JobEntry = { job: JobName; label: string; builtIn: string; run?: JobFn; then?: Then };

/** The fetcher, its 30-minute check and the paid copier start the merge, unless the run holds it back (G17 3, 4). */
const merge: Then = (_t, o) => ((o.result === "ok" || o.result === "partial") && o.then !== false ? "merge" : null);

/** The names a timer passes to scripts/run-job.ts, as in scripts/vps/systemd/. */
export const JOBS: Record<string, JobEntry> = {
  // G17 point 1: a timer run, whatever its result, starts the fetcher; a Refresh run starts the merge instead.
  "sheet-reader": {
    job: "sheet_reader", label: "sheet reader", builtIn: "2h-2",
    then: (trigger) => (trigger === "refresh" ? "merge" : "fetcher"),
    run: (tx, trigger) => runSheetReader(tx, { trigger }),
  },
  fetcher: {
    job: "fetcher", label: "Apify fetcher", builtIn: "2h-3", then: merge,
    run: (tx, trigger) => startFetch(tx, { trigger }),
  },
  "fetch-check": {
    job: "fetcher", label: "Apify fetcher, 30-minute check", builtIn: "2h-3", then: merge,
    run: (tx, trigger) => fetchCheck(tx, { trigger }),
  },
  // G17 point 4: the paid copier runs after the staging load (P1) and starts the merge.
  "paid-copier": {
    job: "paid_copier", label: "paid copier", builtIn: "4b-1", then: merge,
    run: (tx, trigger) => runPaidCopier(tx, { trigger }),
  },
  merge: { job: "merge", label: "merge", builtIn: "4b-2", run: (tx, trigger) => runMerge(tx, { trigger }) },
};
