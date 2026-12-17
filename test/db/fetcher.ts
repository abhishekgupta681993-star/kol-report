// npm run test:db, section 7: the sheet reader and the Apify fetcher (steps 2h-2, 2h-3) on the three mornings of
// test/KNOWN-TOTALS.md, in the order it gives: sheet reader 00:05, fetcher 00:15, the webhooks as each run ends, the
// 30-minute checks at 00:45 and 01:15. The fixture Apify (test/tools/fake-apify.ts) stands in for Apify; LinkTrace is
// a stand-in view in code_site_test. Invented data only (guide G4). The paid copier and the merge are not built yet,
// so only the tables these two jobs write are compared here; the full match is step 2h-4.
//   DATABASE_URL: the test login; ADMIN_URL: the same database as postgres, to fill the stand-in view.
import postgres from "postgres";
import { connect, tryJobLock } from "../../lib/db";
import { actorInput, adHocWebhooks, type Platform } from "../../lib/jobs/apify";
import { fetchCheck, runEnded, startFetch } from "../../lib/jobs/fetcher";
import type { JobOutcome } from "../../lib/jobs/index";
import { runSheetReader } from "../../lib/jobs/sheet-reader";
import { dbLinkTrace } from "../../lib/jobs/sheet-sources";
import { readSeed } from "../../lib/test-campaign";
import { FakeApify } from "../tools/fake-apify";
import { fixtureSheets, ltRows } from "../tools/fixture-sources";

const WEBHOOK = { url: "https://kolreport-test.example/api/jobs/apify-webhook", secret: "test-secret-not-real" };
const at = (day: string, hm: string) => new Date(`${day}T${hm}:00+07:00`);
const MORNINGS = [{ m: 1, day: "2027-01-13" }, { m: 2, day: "2027-01-14" }, { m: 3, day: "2027-01-15" }];

let fail = 0;
function check(what: string, got: unknown, want: unknown) {
  const g = typeof got === "string" ? got : JSON.stringify(got);
  const w = typeof want === "string" ? want : JSON.stringify(want);
  if (g === w) console.log(`  ok   ${what}: ${g.length > 160 && !process.env.CHECKS_FULL ? g.slice(0, 157) + "..." : g}`);
  else { console.log(`  FAIL ${what}:\n       got  ${g}\n       want ${w}`); fail = 1; }
}
class Rollback extends Error { constructor(public v: unknown) { super("rollback"); } }

async function main() {
  const sql = connect(process.env.DATABASE_URL!, { max: 1, prepare: false });
  const admin = postgres(process.env.ADMIN_URL!, { max: 1, onnotice: () => {} });
  await admin`insert into code_site_test.kolinks_codes ${admin(ltRows() as unknown as Record<string, unknown>[])}`;
  await admin.end();
  process.env.LINKTRACE_SCHEMA = "code_site_test";
  // The settings come from the migration's defaults, as test/fixtures/settings.json: photo posts off, Instagram
  // views from videoPlayCount.
  const seed = readSeed().tables;

  /** One job run in the fetcher's lock, as lib/jobs/run.ts does (the runner itself is checked in section 5). */
  const job = (fn: (tx: postgres.TransactionSql) => Promise<JobOutcome>, s: postgres.Sql | postgres.TransactionSql = sql) =>
    ("savepoint" in s ? (s as postgres.TransactionSql).savepoint(fn) : (s as postgres.Sql).begin(async (tx) => {
      if (!(await tryJobLock(tx, "fetcher"))) throw new Error("lock held");
      return fn(tx);
    })) as Promise<JobOutcome>;
  const trial = <T,>(fn: (tx: postgres.TransactionSql) => Promise<T>) =>
    sql.begin(async (tx) => { throw new Rollback(await fn(tx)); }).catch((e) => (e instanceof Rollback ? (e.v as T) : Promise.reject(e)));
  const snap = async (s: postgres.Sql | postgres.TransactionSql) => {
    const [{ h }] = await s`select md5(string_agg(t, '|' order by t)) as h from (
      select (to_jsonb(x) - 'created_at' - 'fetched_at')::text t from post_readings x
      union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from fetch_runs x
      union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from pieces x
      union all select (to_jsonb(x) - 'created_at' - 'updated_at' - 'id')::text from issues x) s`;
    return h as string;
  };

  /**
   * One morning's fetch: start at 00:15; each run that ends calls the webhook (unless lostWebhooks); the 30-minute
   * checks at 00:45 and 01:15. Returns which steps said the merge may start.
   */
  async function fetchMorning(s: postgres.Sql | postgres.TransactionSql, m: number, day: string, apify: FakeApify, lostWebhooks = false) {
    const o = (hm: string) => ({ trigger: "timer" as const, now: at(day, hm), apify, webhook: WEBHOOK });
    const merges: string[] = [];
    const note = (step: string, r: JobOutcome) => { if (r.then) merges.push(step); return r; };
    const start = note("start", await job((tx) => startFetch(tx, o("00:15")), s));
    const endAll = async (hm: string) => {
      for (const id of apify.started) {
        const st = apify.runs.get(id)!;
        if (st.status !== "RUNNING" || !apify.end(id) || lostWebhooks) continue;
        note(`webhook ${id}`, await job((tx) => runEnded(tx, id, { trigger: "webhook", now: at(day, hm), apify }), s));
      }
    };
    await endAll("00:20");
    note("check 00:45", await job((tx) => fetchCheck(tx, o("00:45")), s));
    await endAll("00:50");
    note("check 01:15", await job((tx) => fetchCheck(tx, o("01:15")), s));
    return { start, merges };
  }

  for (const { m, day } of MORNINGS) {
    console.log(`   Morning ${m} (${day}): sheet reader 00:05, fetcher 00:15, checks 00:45 and 01:15`);
    const sheets = fixtureSheets({ "FIXTURE-SHEET-A": `sheets/FIXTURE-SHEET-A-morning-${m}.json`, "FIXTURE-SHEET-C": "sheets/FIXTURE-SHEET-C.json" });
    await sql.begin(async (tx) => {
      await tryJobLock(tx, "sheet_reader");
      return runSheetReader(tx, { trigger: "timer", now: at(day, "00:05"), sheets, linkTrace: dbLinkTrace(tx) });
    });

    if (m === 1) {
      // A lost webhook: the 00:45 check handles the ended runs instead, and leaves the same rows.
      const lost = await trial(async (tx) => {
        const r = await fetchMorning(tx, m, day, new FakeApify(m, day), true);
        return [await snap(tx), r.merges];
      });
      const apify = new FakeApify(m, day);
      const r = await fetchMorning(sql, m, day, apify);
      check("morning 1, webhooks lost: the 00:45 check handles both runs, same rows, merge starts at the check", lost, [await snap(sql), ["check 00:45"]]);
      // 5.1: the exact input, nothing else, and the webhook of the four events
      const ok = apify.started.every((id) => {
        const st = apify.runs.get(id)!;
        const links = (st.input.postURLs ?? st.input.username) as string[];
        return JSON.stringify(st.input) === JSON.stringify(actorInput(st.fx.platform as Platform, links))
          && JSON.stringify(adHocWebhooks(st.webhook)) === JSON.stringify(adHocWebhooks(WEBHOOK));
      });
      check("morning 1: each run's input is exactly spec 5.1's, with the webhook", ok, true);
      check("morning 1: the links sent (TikTok, then Instagram)",
        apify.started.map((id) => ((apify.runs.get(id)!.input.postURLs ?? apify.runs.get(id)!.input.username) as string[]).map((l) => l.slice(-12)).join(" ")),
        ["/video/7450000000000000001 /video/7450000000000000002 /video/7450000000000000003 /video/7450000000000000004 /video/7450000000000000010 /video/7450000000000000020".split(" ").map((l) => l.slice(-12)).join(" "),
         "reel/DmoC005xyz reel/DmoC006xyz reel/DmoC007xyz reel/DmoC019xyz".split(" ").map((l) => l.slice(-12)).join(" ")]);
      check("morning 1: the merge waits for both runs, then starts once", [r.start.then, r.merges], [false, ["webhook run-ig-1"]]);
    } else {
      const r = await fetchMorning(sql, m, day, new FakeApify(m, day));
      check(`morning ${m}: the merge starts once, when the last run has ended`, r.merges, [m === 2 ? "webhook run-ig-2b" : "webhook run-ig-3"]);
    }

    // Run twice (G10): starting again, the same webhook again and the checks again change nothing.
    const before = await snap(sql);
    const again = await trial(async (tx) => {
      const apify = new FakeApify(m, day);
      const a = await job((t) => startFetch(t, { trigger: "timer", now: at(day, "00:15"), apify, webhook: WEBHOOK }), tx);
      const lastRun = (await tx`select apify_run_id from fetch_runs where reading_date = ${addDays(day, -1)} order by attempt desc, platform limit 1`)[0].apify_run_id;
      const b = await job((t) => runEnded(t, lastRun, { trigger: "webhook", now: at(day, "00:20"), apify }), tx);
      await job((t) => fetchCheck(t, { trigger: "timer", now: at(day, "01:15"), apify, webhook: WEBHOOK }), tx);
      return [await snap(tx), a.detail, b.result, apify.started.length];
    });
    check(`morning ${m} run twice: no second run started, the webhook again changes nothing`, again,
      [before, `reading date ${addDays(day, -1)}: tiktok already started, instagram already started`, "skipped", 0]);

    if (m === 2) {
      // A second attempt that is still going at 01:15: aborted, marked timed out, its links read_failed (5.2).
      const t = await trial(async (tx) => {
        await tx`delete from fetch_runs where reading_date = '2027-01-13' and platform = 'instagram'`;
        await tx`delete from post_readings where reading_date = '2027-01-13' and apify_run_id like 'run-ig-%'`;
        const apify = new FakeApify(2, day);
        apify.neverEnd.add("run-ig-2b");
        const o = (hm: string) => ({ trigger: "timer" as const, now: at(day, hm), apify, webhook: WEBHOOK });
        await job((x) => startFetch(x, o("00:15")), tx);
        await job((x) => fetchCheck(x, o("00:45")), tx);
        const c = await job((x) => fetchCheck(x, o("01:15")), tx);
        const runs = await tx`select apify_run_id || ' ' || status || ' ' || links_sent || '/' || answered || '/' || failed as r from fetch_runs where reading_date = '2027-01-13' and platform = 'instagram' order by attempt`;
        const rf = await tx`select subject from issues where kind = 'read_failed' and resolved_at is null and subject in ('KC-2701-902-C005','KC-2701-902-C006','KC-2701-902-C007','KC-2701-902-C019') order by 1`;
        return [runs.map((x) => x.r), rf.length, c.then];
      });
      check("5.2: attempt 2 still going at 01:15 is aborted and timed out; its 4 links raise read_failed", t,
        [["run-ig-2a aborted 4/0/4", "run-ig-2b timed out 4/0/4"], 4, true]);
    }
  }

  console.log("   After the third morning, against test/KNOWN-TOTALS.md section 1 and test/seed/test-campaign.json");
  const runs = await sql`select platform, reading_date, attempt, status, links_sent, answered, failed, unmatched_items, cost_usd from fetch_runs order by reading_date, platform desc, attempt`;
  check("fetch_runs (platform, reading date, attempt, status, sent, answered, failed, unmatched)",
    runs.map((r) => `${r.platform} ${r.reading_date.slice(8)} #${r.attempt} ${r.status} ${r.links_sent}/${r.answered}/${r.failed}/${r.unmatched_items}`), [
      "tiktok 12 #1 succeeded 6/5/2/1", "instagram 12 #1 succeeded 4/4/0/0",
      "tiktok 13 #1 succeeded 6/6/2/0", "instagram 13 #1 aborted 4/0/4/0", "instagram 13 #2 succeeded 4/4/0/0",
      "tiktok 14 #1 succeeded 5/5/1/0", "instagram 14 #1 succeeded 3/3/0/0",
    ]);
  check("fetch_runs total cost_usd", (await sql`select sum(cost_usd)::text as c from fetch_runs`)[0].c, "0.0843");
  const pr = await sql`select count(*)::int n, count(*) filter (where error_code is null)::int f, count(*) filter (where error_code is not null)::int e from post_readings`;
  check("post_readings: 27 rows, 23 with figures, 4 errors only", [pr[0].n, pr[0].f, pr[0].e], [27, 23, 4]);
  check("post_readings flags and hidden likes",
    (await sql`select string_agg(x, ', ' order by x) s from (select right(content_code, 4) || ' ' || coalesce(flag, 'likes hidden') || ' x' || count(*) x from post_readings where flag is not null or likes_hidden group by content_code, flag) q`)[0].s,
    "C003 handle differs x3, C004 posting day differs x2, C006 likes hidden x3, C019 other post x1");
  check("C004 has no row for 12 January (no item came back)", (await sql`select count(*)::int n from post_readings where content_code = 'KC-2701-902-C004' and reading_date = '2027-01-12'`)[0].n, 0);

  // Every reading equals the seed's, column by column (fetched_at aside: the seed's is its own clock).
  const rows = await sql`select to_jsonb(r) - 'created_at' - 'fetched_at' as j from post_readings r order by content_code, reading_date`;
  const want = [...seed.post_readings].sort((a, b) => `${a.content_code}${a.reading_date}`.localeCompare(`${b.content_code}${b.reading_date}`));
  const norm = (r: Record<string, unknown>) => {
    const o: Record<string, unknown> = {};
    for (const k of Object.keys(want[0]).filter((k) => k !== "fetched_at")) o[k] = k === "posted_at" && r[k] ? new Date(r[k] as string).toISOString() : (r[k] ?? null);
    return stable(o);
  };
  const diff = want.filter((w, i) => norm(rows[i]?.j ?? {}) !== norm(w)).map((w) => `${w.content_code} ${w.reading_date}`);
  check("post_readings equal the seed in every column (18, but fetched_at)", diff.length ? diff : rows.length, 27);
  const ids = await sql`select content_code, platform_post_id from pieces order by content_code`;
  const wantIds = new Map(seed.pieces.map((p) => [p.content_code, p.platform_post_id ?? null]));
  check("pieces.platform_post_id equals the seed (set by the first good answer)", ids.filter((r) => r.platform_post_id !== wantIds.get(r.content_code)).map((r) => r.content_code), []);

  const fi = await sql`select kind || ': ' || subject || (case when urgent then ' (urgent)' else '' end) || (case when resolved_at is null then '' else ' closed ' || to_char(resolved_at at time zone 'Asia/Jakarta', 'DD Mon') end) as k
                       from issues where raised_by = 'fetcher' order by resolved_at nulls first, 1`;
  check("the fetcher's issues: open 19 to 21 of the known totals; closed by the third morning as it says", fi.map((r) => r.k), [
    "handle_differs: KC-2701-902-C003", "posting_day_differs: KC-2701-902-C004", "read_failed: KC-2701-902-C020 (urgent)",
    "read_failed: KC-2701-902-C004 closed 14 Jan", "link_points_elsewhere: KC-2701-902-C019 closed 15 Jan", "read_failed: KC-2701-902-C002 closed 15 Jan",
  ]);
  check("open issues in all: 1 to 21 of the known totals (the sheet reader's and the fetcher's)",
    (await sql`select count(*)::int n from issues where resolved_at is null`)[0].n, 21);
  check("C3 input: links sent on the newest night (last attempt per platform) and readings in",
    (await sql`select (select sum(links_sent) from (select distinct on (platform) links_sent from fetch_runs where reading_date = '2027-01-14' order by platform, attempt desc) l)::int || ' due, ' ||
                      (select count(*) from post_readings where reading_date = '2027-01-14' and views is not null and flag is distinct from 'other post') || ' in' as s`)[0].s, "8 due, 7 in");

  console.log("   Further cases (each rolled back)");
  check("G15: a test campaign's pieces are never sent", await trial(async (tx) => {
    await tx`update campaigns set is_test_data = true`;
    const apify = new FakeApify(3, "2027-01-16");
    const r = await job((t) => startFetch(t, { trigger: "timer", now: at("2027-01-16", "00:15"), apify, webhook: WEBHOOK }), tx);
    return [r.detail, apify.started.length, r.then];
  }), ["reading date 2027-01-15: tiktok 0 links, instagram 0 links", 0, true]);
  check("a webhook for a run that is not ours changes nothing", await trial(async (tx) => {
    const before = await snap(tx);
    const r = await job((t) => runEnded(t, "someone-elses-run", { trigger: "webhook", now: at("2027-01-15", "00:20"), apify: new FakeApify(3, "2027-01-15") }), tx);
    return [r.result, r.detail, (await snap(tx)) === before];
  }), ["skipped", "run someone-elses-run is not one of ours", true]);
  check("5.1: Photo is not sent while read_photo_posts is off, and is sent once it is on", await trial(async (tx) => {
    await tx`update pieces set format = 'Photo' where content_code = 'KC-2701-902-C001'`;
    const off = new FakeApify(3, "2027-01-16");
    await job((t) => startFetch(t, { trigger: "timer", now: at("2027-01-16", "00:15"), apify: off, webhook: WEBHOOK }), tx);
    const nOff = (off.runs.get(off.started[0])!.input.postURLs as string[]).length;
    await tx`delete from fetch_runs where reading_date = '2027-01-15'`;
    await tx`update settings set value = 'true'::jsonb where key = 'read_photo_posts'`;
    const on = new FakeApify(3, "2027-01-16");
    await job((t) => startFetch(t, { trigger: "timer", now: at("2027-01-16", "00:15"), apify: on, webhook: WEBHOOK }), tx);
    return [nOff, (on.runs.get(on.started[0])!.input.postURLs as string[]).length];
  }), [4, 5]);
  await sql.end();
  console.log(fail ? "   Some fetcher checks failed." : "   All fetcher checks passed.");
  process.exit(fail);
}

/** JSON with keys in one order at every level (jsonb keeps its own key order). */
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${stable((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(v);
}

function addDays(day: string, n: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.stack : e);
  process.exit(1);
});
