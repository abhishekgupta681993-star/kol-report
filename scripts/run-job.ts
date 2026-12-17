// npm run job -- <name> [trigger]: runs one job once, as the VPS timers do (scripts/vps/run-job.sh).
// Names: sheet-reader, fetcher, fetch-check, paid-copier, merge (lib/jobs). Each run takes the job's advisory lock
// (G9): if another run holds it, this one logs "skipped: already running". Every run writes a job_runs row (G12).
// A job with a `then` (the sheet reader) starts that job once its own run has ended and been committed, with the
// trigger "after <job>" (spec part 4: "Then: starts the merge").
import type postgres from "postgres";
import { assertSchema, connect, tryJobLock } from "../lib/db";
import { JOBS, type JobOutcome, type Trigger } from "../lib/jobs";

async function runOne(sql: postgres.Sql, name: string, trigger: Trigger): Promise<JobOutcome> {
  const entry = JOBS[name];
  if (!entry) throw new Error(`Unknown job "${name}". Known: ${Object.keys(JOBS).join(", ")}.`);
  const started = new Date();
  let outcome: JobOutcome;
  try {
    outcome = await sql.begin(async (tx) => {
      if (!(await tryJobLock(tx, entry.job))) return { result: "skipped" as const, detail: "skipped: already running" };
      if (!entry.run) return { result: "skipped" as const, detail: `not built yet (step ${entry.builtIn})` };
      return entry.run(tx, trigger);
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
  if (entry.then && entry.run && (outcome.result === "ok" || outcome.result === "partial")) {
    await runOne(sql, entry.then, `after ${entry.job}`);
  }
  return outcome;
}

async function main() {
  const name = (process.argv[2] ?? "").trim();
  const trigger = ((process.argv[3] ?? "timer").trim() || "timer") as Trigger;
  if (!JOBS[name]) throw new Error(`Unknown job "${name}". Known: ${Object.keys(JOBS).join(", ")}.`);
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first.");
  const sql = connect(url, { max: 1, prepare: false });
  try {
    await assertSchema(sql);
    const outcome = await runOne(sql, name, trigger);
    if (outcome.result === "failed") process.exitCode = 1;
  } finally {
    await sql.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
