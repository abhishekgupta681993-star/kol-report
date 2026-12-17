// The jobs of docs/SPEC-DATA-JOBS.md parts 4 to 7, each one function (G14) that a timer (scripts/run-job.ts), the
// Refresh click or the Apify webhook calls. A job not yet built logs a "skipped" run, so the timers can be switched
// on before every job exists (step 3-4) and the run strip shows what happened.
import type postgres from "postgres";
import { fetchCheck, startFetch } from "./fetcher";
import { runSheetReader } from "./sheet-reader";

export type JobName = "sheet_reader" | "fetcher" | "paid_copier" | "merge";
export type Trigger = "timer" | "refresh" | "webhook" | "retry" | `after ${JobName}`;
/** then: false holds back the job that follows (the merge waits until both Apify runs have ended). */
export type JobOutcome = { result: "ok" | "partial" | "failed" | "skipped"; detail: string; then?: boolean };
export type JobFn = (tx: postgres.TransactionSql, trigger: Trigger) => Promise<JobOutcome>;

/** `then`: the job started once this one has run (spec 4 to 7: each job starts the merge). */
type JobEntry = { job: JobName; label: string; builtIn: string; run?: JobFn; then?: string };

/** The names a timer passes to scripts/run-job.ts, as in scripts/vps/systemd/. */
export const JOBS: Record<string, JobEntry> = {
  "sheet-reader": {
    job: "sheet_reader", label: "sheet reader", builtIn: "2h-2", then: "merge",
    run: (tx, trigger) => runSheetReader(tx, { trigger }),
  },
  fetcher: {
    job: "fetcher", label: "Apify fetcher", builtIn: "2h-3", then: "merge",
    run: (tx, trigger) => startFetch(tx, { trigger }),
  },
  "fetch-check": {
    job: "fetcher", label: "Apify fetcher, 30-minute check", builtIn: "2h-3", then: "merge",
    run: (tx, trigger) => fetchCheck(tx, { trigger }),
  },
  "paid-copier": { job: "paid_copier", label: "paid copier", builtIn: "4b-1" },
  merge: { job: "merge", label: "merge", builtIn: "4b-2" },
};
