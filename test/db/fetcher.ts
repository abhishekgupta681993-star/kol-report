// npm run test:db, section 7: the sheet reader and the Apify fetcher (steps 2h-2, 2h-3) on the three mornings of
// test/KNOWN-TOTALS.md, in the order it gives: sheet reader 00:05, fetcher 00:15, the webhooks as each run ends, the
// 30-minute checks at 00:45 and 01:15. The fixture Apify (test/tools/fake-apify.ts) stands in for Apify; LinkTrace is
// a stand-in view in code_site_test. Invented data only (guide G4). Only the tables these two jobs write are compared
// here; the paid copier is section 8 (test/db/paid-copier.ts), and the merge is not built yet (4b-2).
//   DATABASE_URL: the test login; ADMIN_URL: the same database as postgres, to fill the stand-in view.
import { readFileSync } from "node:fs";
import postgres from "postgres";
import { connect, tryJobLock } from "../../lib/db";
import { actorInput, adHocWebhooks, type Platform } from "../../lib/jobs/apify";
import { fetchCheck, runEnded, startFetch } from "../../lib/jobs/fetcher";
import type { JobFn, JobOutcome } from "../../lib/jobs/index";
import { runOne } from "../../lib/jobs/run";
import { runSheetReader } from "../../lib/jobs/sheet-reader";
import { dbLinkTrace } from "../../lib/jobs/sheet-sources";
import { readSeed } from "../../lib/test-campaign";
import { FakeApify } from "../tools/fake-apify";
import { FULL_INSTAGRAM, FULL_TIKTOK, KEPT_INSTAGRAM, KEPT_TIKTOK, PERSONAL } from "../tools/full-answers";
import { fixtureSheets, ltRows } from "../tools/fixture-sources";

const WEBHOOK = { url: "https://kolreport-test.example/api/jobs/apify-webhook", secret: "test-secret-not-real" };
const at = (day: string, hm: string) => new Date(`${day}T${hm}:00+07:00`);
const MORNINGS = [{ m: 1, day: "2027-01-13" }, { m: 2, day: "2027-01-14" }, { m: 3, day: "2027-01-15" }];
// Spec 5.2 (0.8): the 30-minute check runs every 15 minutes from 00:30 to 02:30.
const CHECK_TIMES = ["00:30", "00:45", "01:00", "01:15", "01:30", "01:45", "02:00", "02:15", "02:30"];
const plus5 = (hm: string) => { const t = +hm.slice(0, 2) * 60 + +hm.slice(3) + 5; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };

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
   * One morning's fetch, as the chain runs it (spec G17): started by the sheet reader's end at 00:15; each run that
   * ends calls the webhook five minutes later (unless lostWebhooks); the 30-minute check every 15 minutes from 00:30 to
   * 02:30. Returns which steps said the merge may start, and the checks' details.
   */
  async function fetchMorning(s: postgres.Sql | postgres.TransactionSql, m: number, day: string, apify: FakeApify, lostWebhooks = false) {
    const o = (hm: string) => ({ trigger: "timer" as const, now: at(day, hm), apify, webhook: WEBHOOK });
    const merges: string[] = [];
    const checks: string[] = [];
    const note = (step: string, r: JobOutcome) => { if (r.then) merges.push(step); return r; };
    const start = note("start", await job((tx) => startFetch(tx, { ...o("00:15"), trigger: "after sheet_reader" }), s));
    const endAll = async (hm: string) => {
      for (const id of apify.started) {
        const st = apify.runs.get(id)!;
        if (st.status !== "RUNNING" || !apify.end(id) || lostWebhooks) continue;
        note(`webhook ${id}`, await job((tx) => runEnded(tx, id, { trigger: "webhook", now: at(day, hm), apify }), s));
      }
    };
    await endAll("00:20");
    for (const hm of CHECK_TIMES) {
      checks.push(`${hm} ${note(`check ${hm}`, await job((tx) => fetchCheck(tx, o(hm)), s)).detail}`);
      await endAll(plus5(hm));
    }
    return { start, merges, checks };
  }

  for (const { m, day } of MORNINGS) {
    console.log(`   Morning ${m} (${day}): sheet reader 00:05, fetcher after it at 00:15, checks every 15 minutes 00:30 to 02:30`);
    const sheets = fixtureSheets({ "FIXTURE-SHEET-A": `sheets/FIXTURE-SHEET-A-morning-${m}.json`, "FIXTURE-SHEET-C": "sheets/FIXTURE-SHEET-C.json" });
    await sql.begin(async (tx) => {
      await tryJobLock(tx, "sheet_reader");
      return runSheetReader(tx, { trigger: "timer", now: at(day, "00:05"), sheets, linkTrace: dbLinkTrace(tx) });
    });

    if (m === 1) {
      // A lost webhook: the first check (00:30) handles the ended runs at once, and leaves the same rows.
      const lost = await trial(async (tx) => {
        const r = await fetchMorning(tx, m, day, new FakeApify(m, day), true);
        return [await snap(tx), r.merges];
      });
      const apify = new FakeApify(m, day);
      const r = await fetchMorning(sql, m, day, apify);
      check("morning 1, webhooks lost: the 00:30 check handles both ended runs at once, same rows, merge starts at the check", lost, [await snap(sql), ["check 00:30"]]);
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
      if (m === 2) {
        check("spec 5.2 (0.8): run-ig-2a is left at 00:30 (15 minutes old) and acted on at 00:45 (30 minutes after its own start)",
          r.checks.slice(0, 2), [
            "00:30 reading date 2027-01-13: instagram run run-ig-2a still going, started 15 minutes ago",
            "00:45 reading date 2027-01-13: instagram run run-ig-2a aborted; started again as run-ig-2b with 4 links",
          ]);
      }
    }

    // Run twice (G10): starting again, the same webhook again and the checks again change nothing.
    const before = await snap(sql);
    const again = await trial(async (tx) => {
      const apify = new FakeApify(m, day);
      const a = await job((t) => startFetch(t, { trigger: "timer", now: at(day, "00:30"), apify, webhook: WEBHOOK }), tx);
      const a2 = await job((t) => startFetch(t, { trigger: "after sheet_reader", now: at(day, "00:15"), apify, webhook: WEBHOOK }), tx);
      const lastRun = (await tx`select apify_run_id from fetch_runs where reading_date = ${addDays(day, -1)} order by attempt desc, platform limit 1`)[0].apify_run_id;
      const b = await job((t) => runEnded(t, lastRun, { trigger: "webhook", now: at(day, "00:20"), apify }), tx);
      await job((t) => fetchCheck(t, { trigger: "timer", now: at(day, "01:15"), apify, webhook: WEBHOOK }), tx);
      return [await snap(tx), a.detail, a2.detail, b.result, apify.started.length];
    });
    check(`morning ${m} run twice: the fetcher's timer skips (G17), a second start sends nothing, the webhook again changes nothing`, again,
      [before, "skipped: started after the sheet reader", `reading date ${addDays(day, -1)}: tiktok already started, instagram already started`, "skipped", 0]);

    if (m === 2) {
      // A second attempt that is still going at 01:15: aborted, marked timed out, its links read_failed (5.2).
      const t = await trial(async (tx) => {
        await tx`delete from fetch_runs where reading_date = '2027-01-13' and platform = 'instagram'`;
        await tx`delete from post_readings where reading_date = '2027-01-13' and apify_run_id like 'run-ig-%'`;
        const apify = new FakeApify(2, day);
        apify.neverEnd.add("run-ig-2b");
        const o = (hm: string) => ({ trigger: "timer" as const, now: at(day, hm), apify, webhook: WEBHOOK });
        await job((x) => startFetch(x, { ...o("00:15"), trigger: "after sheet_reader" }), tx);
        await job((x) => fetchCheck(x, o("00:45")), tx);
        const w = await job((x) => fetchCheck(x, o("01:00")), tx);
        if (!w.detail.includes("run-ig-2b still going, started 15 minutes ago")) throw new Error(`01:00 check acted on run-ig-2b: ${w.detail}`);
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

  console.log("   Only the fields the report uses are stored (step T-19, spec G7 and 3.5), and db/trim-readings.sql");
  {
    // The answers of the third morning again, each with the personal fields a real answer carries
    class FullApify extends FakeApify {
      async items(datasetId: string) {
        return (await super.items(datasetId)).map((it) => {
          const full: Record<string, unknown> = "inputUrl" in it ? FULL_INSTAGRAM : FULL_TIKTOK;
          return { ...full, error: undefined, errorCode: undefined, ...it, ...(it.authorMeta ? { authorMeta: { ...FULL_TIKTOK.authorMeta, ...(it.authorMeta as object) } } : {}) };
        });
      }
    }
    const day = "2027-01-15";
    const strip = "select coalesce(jsonb_agg(to_jsonb(r) - 'created_at' - 'fetched_at' - 'raw' order by content_code), '[]') as j from post_readings r where reading_date = '2027-01-14'";
    check("a night with full answers: readings, how many hold a personal field, and every other column as before", await trial(async (tx) => {
      const [{ j: before }] = await tx.unsafe(strip);
      await tx`delete from post_readings where reading_date = '2027-01-14'`;
      await tx`delete from fetch_runs where reading_date = '2027-01-14'`;
      await fetchMorning(tx, 3, day, new FullApify(3, day));
      const [{ n, bad }] = await tx`select count(*)::int as n, count(*) filter (where raw::text like ${`%${PERSONAL}%`})::int as bad from post_readings where reading_date = '2027-01-14'`;
      const [{ j: after }] = await tx.unsafe(strip);
      return [n, bad, stable(after) === stable(before)];
    }), [8, 0, true]);

    // The script for the rows stored before: on a full TikTok answer, a full Instagram answer and the rows as they are
    const file = readFileSync(new URL("../../db/trim-readings.sql", import.meta.url), "utf8");
    const scriptFor = (mode: string) => {
      const s = file.replace("the_schema text := 'kol_report';", "the_schema text := 'kol_report_test';").replace("the_mode text := 'dry run';", `the_mode text := '${mode}';`);
      if (!s.includes("'kol_report_test';   -- SCHEMA") || !s.includes(`'${mode}';`)) throw new Error("db/trim-readings.sql: SCHEMA or MODE line not found");
      return s;
    };
    const TT1 = "KC-2701-902-C001", IG1 = "KC-2701-902-C005";
    await sql.begin(async (tx) => {
      await tx`update post_readings set raw = ${tx.json(FULL_TIKTOK as unknown as postgres.JSONValue)} where content_code = ${TT1} and reading_date = '2027-01-14'`;
      await tx`update post_readings set raw = ${tx.json(FULL_INSTAGRAM as unknown as postgres.JSONValue)} where content_code = ${IG1} and reading_date = '2027-01-14'`;
    });
    const owner = postgres(process.env.ADMIN_URL!, { max: 1, onnotice: () => {} });
    const all = async () => stable((await sql`select jsonb_agg(to_jsonb(r) order by content_code, reading_date) as j from post_readings r`)[0].j);
    const rest = async () => stable((await sql`select jsonb_agg(to_jsonb(r) - 'raw' order by content_code, reading_date) as j from post_readings r`)[0].j);
    const run = async (mode: string) => {
      const sets = (await owner.unsafe(scriptFor(mode))) as unknown as { what: string; before: string; after: string }[][];
      const rows = Array.isArray(sets.at(-1)) ? sets.at(-1)! : (sets as unknown as { what: string; before: string; after: string }[]);
      const g = (k: string) => { const r = rows.find((x) => x.what === k)!; return `${r.before} to ${r.after}`; };
      return { counts: ["readings in the table", "readings of real campaigns", "readings with fields to remove", "readings changed"].map(g), fields: g("fields removed, by name") };
    };
    const a0 = await all(), r0 = await rest();
    const dry = await run("dry run");
    check("the script's dry run counts and changes nothing", [dry.counts, (await all()) === a0], [["27 to 27", "27 to 27", "2 to 0", "0 to 0"], true]);
    check("it names the fields that go, and no value", [dry.fields.includes("authorMeta.nickName"), dry.fields.includes("latestComments"), dry.fields.includes(PERSONAL)], [true, true, false]);
    // The invented campaign (Demo data) is left alone, and a running fetcher stops the script
    await sql`update campaigns set is_test_data = true`;
    check("G15: the invented campaign's readings are left alone", [(await run("trim")).counts, (await all()) === a0], [["27 to 27", "0 to 0", "0 to 0", "0 to 0"], true]);
    await sql`update campaigns set is_test_data = false`;
    const busy = await sql.begin(async (tx) => {
      await tryJobLock(tx, "fetcher");
      return run("trim").then(() => "ran", (e) => (/fetcher is running/.test(String(e)) ? "refused" : String(e)));
    });
    check("while the fetcher runs the script refuses", [busy, (await all()) === a0], ["refused", true]);
    const wet = await run("trim");
    const raws = await sql`select raw from post_readings where reading_date = '2027-01-14' and content_code in (${TT1}, ${IG1}) order by content_code`;
    check("the script trims exactly as the fetcher does (the two lists agree)", raws.map((r) => stable(r.raw)), [stable(KEPT_TIKTOK), stable(KEPT_INSTAGRAM)]);
    check("the script's counts; every other column the same", [wet.counts, (await rest()) === r0], [["27 to 27", "27 to 27", "2 to 0", "0 to 2"], true]);
    const a1 = await all();
    check("the script run twice changes nothing more", [(await run("trim")).counts, (await all()) === a1], [["27 to 27", "27 to 27", "0 to 0", "0 to 0"], true]);
    await owner.end();
  }

  console.log("   Further cases (each rolled back)");
  check("G15: a test campaign's pieces are never sent", await trial(async (tx) => {
    await tx`update campaigns set is_test_data = true`;
    const apify = new FakeApify(3, "2027-01-16", "d16-");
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
    const off = new FakeApify(3, "2027-01-16", "d16-");
    await job((t) => startFetch(t, { trigger: "timer", now: at("2027-01-16", "00:15"), apify: off, webhook: WEBHOOK }), tx);
    const nOff = (off.runs.get(off.started[0])!.input.postURLs as string[]).length;
    await tx`delete from fetch_runs where reading_date = '2027-01-15'`;
    await tx`update settings set value = 'true'::jsonb where key = 'read_photo_posts'`;
    const on = new FakeApify(3, "2027-01-16", "d16-");
    await job((t) => startFetch(t, { trigger: "timer", now: at("2027-01-16", "00:15"), apify: on, webhook: WEBHOOK }), tx);
    return [nOff, (on.runs.get(on.started[0])!.input.postURLs as string[]).length];
  }), [4, 5]);

  console.log("   The morning chain through the job runner (spec G17), 16 to 18 January 2027 (stand-in merge)");
  {
    const merges: string[] = [];
    const sheets3 = fixtureSheets({ "FIXTURE-SHEET-A": "sheets/FIXTURE-SHEET-A-morning-3.json", "FIXTURE-SHEET-C": "sheets/FIXTURE-SHEET-C.json" });
    const jobsFor = (day: string, apify: FakeApify): Record<string, JobFn> => ({
      "sheet-reader": (tx, t) => runSheetReader(tx, { trigger: t, now: at(day, "00:05"), sheets: sheets3, linkTrace: dbLinkTrace(tx) }),
      fetcher: (tx, t) => startFetch(tx, { trigger: t, now: at(day, t === "timer" ? "00:30" : "00:15"), apify, webhook: WEBHOOK }),
      merge: async (_tx, t) => { merges.push(t); return { result: "ok", detail: "merge stand-in (not built until 4b-2)" }; },
    });
    const runsSince = async (id: number) => (await sql`select job || ' ' || trigger || ' ' || result || ': ' || detail as r from job_runs where id > ${id} order by id`).map((r) => r.r as string);
    const lastId = async () => (await sql`select coalesce(max(id), 0)::int as n from job_runs`)[0].n as number;
    const apify16 = new FakeApify(3, "2027-01-16", "d16-");
    const jobs16 = jobsFor("2027-01-16", apify16);

    let mark = await lastId();
    await runOne(sql, "sheet-reader", "timer", { jobs: jobs16 });
    check("G17 (1): a timer run of the sheet reader starts the fetcher; the merge waits for the Apify runs", [await runsSince(mark), merges], [[
      "sheet_reader timer partial: 3 campaigns: 1 read, 1 not read, 1 no sheet linked, LinkTrace's ad placements could not be read, so planned paid lines come from the workbook", // no placements view here (step T-15)
      "fetcher after sheet_reader ok: reading date 2027-01-15: tiktok 5 links, instagram 3 links",
    ], []]);
    for (const id of [...apify16.started]) {
      apify16.end(id);
      await runOne(sql, "fetcher", "webhook", { fn: (tx) => runEnded(tx, id, { trigger: "webhook", now: at("2027-01-16", "00:20"), apify: apify16 }), jobs: jobs16 });
    }
    check("G17 (3): the fetcher starts the merge once, when both runs have ended", merges, ["after fetcher"]);
    mark = await lastId();
    await runOne(sql, "fetcher", "timer", { jobs: jobs16 });
    check("G17 (2): the fetcher's own timer at 00:30 starts nothing once the chain has started it", await runsSince(mark),
      ["fetcher timer skipped: skipped: started after the sheet reader"]);
    mark = await lastId();
    await runOne(sql, "sheet-reader", "refresh", { jobs: jobs16 });
    check("G17 (1): a Refresh run of the sheet reader starts the merge, never the fetcher", [await runsSince(mark), merges.slice(1)], [[
      "sheet_reader refresh partial: 3 campaigns: 1 read, 1 not read, 1 no sheet linked, LinkTrace's ad placements could not be read, so planned paid lines come from the workbook", // no placements view here (step T-15)
      "merge after sheet_reader ok: merge stand-in (not built until 4b-2)",
    ], ["after sheet_reader"]]);

    // The sheet reader still running (its lock held by another connection): a sheet reader run is skipped and starts
    // nothing; the fetcher's timer waits for it.
    const other = connect(process.env.DATABASE_URL!, { max: 1, prepare: false });
    await other`select pg_advisory_lock(hashtext(${"sheet_reader:"} || current_schema()))`;
    mark = await lastId();
    await runOne(sql, "sheet-reader", "timer", { jobs: jobsFor("2027-01-17", new FakeApify(3, "2027-01-17", "d17-")) });
    await runOne(sql, "fetcher", "timer", { jobs: jobsFor("2027-01-17", new FakeApify(3, "2027-01-17", "d17-")) });
    await other`select pg_advisory_unlock(hashtext(${"sheet_reader:"} || current_schema()))`;
    await other.end();
    check("G17 (1, 2): while the sheet reader runs, a second one starts nothing and the fetcher's timer waits", await runsSince(mark), [
      "sheet_reader timer skipped: skipped: already running",
      "fetcher timer skipped: skipped: waiting for the sheet reader",
    ]);

    // G17 (5): a merge asked for while one runs (skipped as already running) runs once more when it ends, once.
    mark = await lastId();
    const asked: Record<string, JobFn> = {
      merge: async (tx, t) => {
        await tx`insert into job_runs (job, trigger, started_at, finished_at, result, detail)
                 values ('merge', 'after paid_copier', clock_timestamp(), clock_timestamp(), 'skipped', 'skipped: already running')`;
        return { result: "ok", detail: `merge stand-in, ${t}` };
      },
    };
    await runOne(sql, "merge", "after fetcher", { jobs: asked });
    check("G17 (5): the merge runs once more after a merge was skipped while it ran, and only once", await runsSince(mark), [
      "merge after paid_copier skipped: skipped: already running", "merge after fetcher ok: merge stand-in, after fetcher",
      "merge after paid_copier skipped: skipped: already running", "merge after merge ok: merge stand-in, after merge",
    ]);

    // Ruling R7: an Apify run that cannot be started raises one urgent fetch_not_started per platform; it closes the
    // next morning once that morning's runs have ended.
    const broken = new FakeApify(3, "2027-01-17", "d17-");
    broken.start = async () => { throw new Error("Apify answered 503 for /acts/clockworks~tiktok-scraper/runs"); };
    const r7 = await job((tx) => startFetch(tx, { trigger: "after sheet_reader", now: at("2027-01-17", "00:15"), apify: broken, webhook: WEBHOOK }));
    const open7 = (await sql`select subject || (case when urgent then ' urgent' else '' end) || ' / ' || raised_by as k from issues
                             where kind = 'fetch_not_started' and resolved_at is null order by 1`).map((r) => r.k);
    const apify18 = new FakeApify(3, "2027-01-18", "d18-");
    await job((tx) => startFetch(tx, { trigger: "after sheet_reader", now: at("2027-01-18", "00:15"), apify: apify18, webhook: WEBHOOK }));
    for (const id of [...apify18.started]) { apify18.end(id); await job((tx) => runEnded(tx, id, { trigger: "webhook", now: at("2027-01-18", "00:20"), apify: apify18 })); }
    const closed7 = (await sql`select count(*)::int n from issues where kind = 'fetch_not_started' and resolved_at is not null`)[0].n;
    check("R7: a run that cannot start: partial, one urgent fetch_not_started per platform, closed the next morning", [r7.result, open7, closed7],
      ["partial", ["Instagram 2027-01-16 urgent / fetcher", "TikTok 2027-01-16 urgent / fetcher"], 2]);
  }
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
