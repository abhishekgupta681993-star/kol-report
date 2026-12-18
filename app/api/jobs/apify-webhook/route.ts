// The Apify webhook (docs/SPEC-DATA-JOBS.md 5.1 and 5.2.1): Apify calls it when a fetcher run succeeds, fails, times
// out or is aborted. A call without CRON_SECRET in its Authorization header is refused; the run is then read from
// Apify itself (never from the call's body) and handled as the fetcher's "run ended" step, in the fetcher's lock, with
// a job_runs row (trigger webhook). Open without a sign-in (proxy.ts) because Apify cannot sign in: the secret is
// the guard. Nothing secret is ever returned.
import { NextResponse } from "next/server";
import { assertSchema, db } from "@/lib/db";
import { runEnded } from "@/lib/jobs/fetcher";
import { runOne } from "@/lib/jobs/run";
import { runIdOf, secretMatches } from "@/lib/jobs/webhook";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!secretMatches(req.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false, error: "refused" }, { status: 401 });
  }
  const runId = runIdOf(await req.json().catch(() => null));
  if (!runId) return NextResponse.json({ ok: false, error: "no run named" }, { status: 400 });
  try {
    const sql = db();
    await assertSchema(sql);
    const out = await runOne(sql, "fetcher", "webhook", { fn: (tx) => runEnded(tx, runId, { trigger: "webhook" }) });
    // A run the 30-minute check is handling holds the lock: 503 asks Apify to call again later.
    if (out.detail === "skipped: already running") return NextResponse.json({ ok: false, result: out.result }, { status: 503 });
    return NextResponse.json({ ok: out.result !== "failed", result: out.result }, { status: out.result === "failed" ? 500 : 200 });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
