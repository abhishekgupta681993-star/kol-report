// npm run job -- <name> [trigger]: runs one job once, as the VPS timers do (scripts/vps/run-job.sh).
// Names: sheet-reader, fetcher, fetch-check, paid-copier, merge (lib/jobs). Each run takes the job's advisory lock
// (G9): if another run holds it, this one logs "skipped: already running". Every run writes a job_runs row (G12).
// A job with a `then` starts that job once its own run has ended and been committed, with the trigger
// "after <job>" (spec parts 4 and 5: "Then: starts the merge"); the runner is lib/jobs/run.ts.
import { assertSchema, connect } from "../lib/db";
import { JOBS, type Trigger } from "../lib/jobs";
import { runOne } from "../lib/jobs/run";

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
