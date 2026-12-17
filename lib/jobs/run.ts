// Running a job once, the same way for a timer (scripts/run-job.ts) and the Apify webhook (app/api/jobs/
// apify-webhook): the job's advisory lock (G9; if another run holds it, "skipped: already running"), one transaction,
// one job_runs row (G12), and then the job that follows (the merge), unless the run says it must wait.
import type postgres from "postgres";
import { tryJobLock } from "../db";
import { JOBS, type JobFn, type JobOutcome, type Trigger } from "./index";

export async function runOne(sql: postgres.Sql, name: string, trigger: Trigger, fn?: JobFn): Promise<JobOutcome> {
  const entry = JOBS[name];
  if (!entry) throw new Error(`Unknown job "${name}". Known: ${Object.keys(JOBS).join(", ")}.`);
  const run = fn ?? entry.run;
  const started = new Date();
  let outcome: JobOutcome;
  try {
    outcome = await sql.begin(async (tx) => {
      if (!(await tryJobLock(tx, entry.job))) return { result: "skipped" as const, detail: "skipped: already running", then: false };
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
  if (entry.then && run && (outcome.result === "ok" || outcome.result === "partial") && outcome.then !== false) {
    await runOne(sql, entry.then, `after ${entry.job}`);
  }
  return outcome;
}
