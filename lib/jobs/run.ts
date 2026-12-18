// Running a job once, the same way for a timer (scripts/run-job.ts) and the Apify webhook (app/api/jobs/
// apify-webhook): the job's advisory lock (G9; if another run holds it, "skipped: already running"), one transaction,
// one job_runs row (G12), then the job that follows in the morning chain (spec G17): a timer run of the sheet reader
// starts the fetcher, a Refresh run of it the merge; the fetcher (once both Apify runs have ended) and the paid copier
// start the merge. A merge asked for while one was running runs once more when it ends (G17 point 5).
import type postgres from "postgres";
import { tryJobLock } from "../db";
import { JOBS, type JobFn, type JobOutcome, type Trigger } from "./index";

export type RunOptions = {
  /** Runs in place of the job's own function (the webhook's "run ended" step, or a test). */
  fn?: JobFn;
  /** Functions in place of the jobs that follow, by job name (tests only: fixture sources). */
  jobs?: Record<string, JobFn>;
};

const LOCK_HELD = "skipped: already running";

export async function runOne(sql: postgres.Sql, name: string, trigger: Trigger, o: RunOptions = {}): Promise<JobOutcome> {
  const entry = JOBS[name];
  if (!entry) throw new Error(`Unknown job "${name}". Known: ${Object.keys(JOBS).join(", ")}.`);
  const run = o.fn ?? o.jobs?.[name] ?? entry.run;
  const started = new Date();
  let outcome: JobOutcome;
  try {
    outcome = await sql.begin(async (tx) => {
      if (!(await tryJobLock(tx, entry.job))) return { result: "skipped" as const, detail: LOCK_HELD, then: false };
      if (!run) return { result: "skipped" as const, detail: `not built yet (step ${entry.builtIn})` };
      return run(tx, trigger);
    });
  } catch (e) {
    // The job's writes are rolled back (G10); the failure is still logged, in one line with no secret (G8).
    const msg = (e instanceof Error ? e.message : String(e)).replace(/postgres(ql)?:\/\/\S+/gi, "<address>").slice(0, 300);
    outcome = { result: "failed", detail: `failed: ${msg}` };
  }
  const detail = name === "fetch-check" ? `30-minute check: ${outcome.detail}` : outcome.detail;
  await sql`insert into job_runs (job, trigger, started_at, finished_at, result, detail)
            values (${entry.job}, ${trigger}, ${started}, now(), ${outcome.result}, ${detail})`;
  console.log(`${entry.label}: ${outcome.result}, ${detail}`);

  // G17 point 1: a run skipped because another holds the lock starts nothing; the running one does.
  const next = run && outcome.detail !== LOCK_HELD && entry.then ? entry.then(trigger, outcome) : null;
  if (next) await runOne(sql, next, `after ${entry.job}`, { jobs: o.jobs });

  // G17 point 5: a merge asked for while this one ran (and skipped as already running) runs once more, at most once.
  if (entry.job === "merge" && run && outcome.detail !== LOCK_HELD && trigger !== "after merge") {
    const [{ n }] = await sql`select count(*)::int as n from job_runs
                              where job = 'merge' and result = 'skipped' and detail = ${LOCK_HELD} and started_at >= ${started}`;
    if (n) await runOne(sql, "merge", "after merge", { jobs: o.jobs });
  }
  return outcome;
}
