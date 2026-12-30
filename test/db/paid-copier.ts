// npm run test:db, section 8: the paid copier (step 4b-1, spec part 6, guide H3) and the merge (step 4b-2, part 7,
// guide H4) on the three mornings of test/KNOWN-TOTALS.md, in the order it gives, in a database of its own: the sheet
// reader at 00:05, the fetcher after it (00:15, the fixture Apify of test/tools/fake-apify.ts, its runs ending and the
// 30-minute checks as in section 7) and the merge after it; then the copier on its timer, every 30 minutes from 06:30,
// until the morning's copy (08:30, 08:00, 12:00), the merge after each copy (spec G17). The two
// read-only views are stand-in tables in the test schema, filled by postgres (the site's login may only read them)
// with what they hold at each run: the rows loaded and the loads ended by then (test/tools/fixture-paid.ts). Invented
// data only (guide G4). The merge ends with the nightly checks C1 to C7 (step 4b-5, lib/jobs/checks.ts), so issue 26 and
// the seven cases of test/fixtures/check-cases.json are checked here too.
//   DATABASE_URL: the test login; ADMIN_URL: the same database as postgres.
import postgres from "postgres";
import { connect, tryJobLock } from "../../lib/db";
import { fetchCheck, runEnded, startFetch } from "../../lib/jobs/fetcher";
import type { JobFn } from "../../lib/jobs/index";
import { runChecks } from "../../lib/jobs/checks";
import { runMerge } from "../../lib/jobs/merge";
import { runPaidCopier, type PaidSource, type SourceRow } from "../../lib/jobs/paid-copier";
import { runOne } from "../../lib/jobs/run";
import { runSheetReader } from "../../lib/jobs/sheet-reader";
import { dbLinkTrace } from "../../lib/jobs/sheet-sources";
import { readSeed } from "../../lib/test-campaign";
import { FakeApify } from "../tools/fake-apify";
import { fixturePaid, paidAt, paidRows } from "../tools/fixture-paid";
import { fixtureJson, fixtureSheets, ltRows } from "../tools/fixture-sources";

const at = (day: string, hm: string) => new Date(`${day}T${hm}:00+07:00`);
const MORNINGS = [{ m: 1, day: "2027-01-13", copy: "08:30" }, { m: 2, day: "2027-01-14", copy: "08:00" }, { m: 3, day: "2027-01-15", copy: "12:00" }];
const SOURCE_COLS = ["date", "platform", "account_id", "account_name", "campaign_name", "ad_id", "ad_name", "spend", "impressions", "clicks",
  "focused_6s", "thruplays", "video_100", "ad_type", "loaded_at", "views_1s", "likes", "comments", "shares", "saves", "placement",
  "ad_group_name", "campaign_id"];

const WEBHOOK = { url: "https://kolreport-test.example/api/jobs/apify-webhook", secret: "test-secret-not-real" };
const CHECK_TIMES = ["00:30", "00:45", "01:00", "01:15", "01:30", "01:45", "02:00", "02:15", "02:30"];
const plus5 = (hm: string) => { const t = +hm.slice(0, 2) * 60 + +hm.slice(3) + 5; return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; };
/** test/KNOWN-TOTALS.md section 1, open issues 1 to 23 (24 to 26 are the merge's, step 4b-2 and 4b-5). */
const OPEN_1_TO_23 = [
  "no_sheet_linked: MP-2701-911", "sheet_not_read: MP-2701-921", "code_does_not_match_row: Pieces row 22",
  "code_does_not_match_row: Social plan row 34", "not_in_linktrace: KC-2701-902-C017", "setup_not_in_linktrace: DP-2701-903-S04",
  "creator_differs: KC-2701-902-C016", "creator_not_approved: KC-2701-902-C011", "missing_from_sheet: KC-2701-902-C019",
  "dropped: KC-2701-902-C010", "link_only_in_sheet: KC-2701-902-C003", "link_differs: KC-2701-902-C004", "bad_link: KC-2701-902-C012",
  "bad_link: KC-2701-902-C013", "bad_link: KC-2701-902-C014", "posted_no_link: KC-2701-902-C009", "posted_no_link: KC-2701-902-C021",
  "boost_paid_line_unknown: KC-2701-902-C015", "read_failed: KC-2701-902-C020", "handle_differs: KC-2701-902-C003",
  "posting_day_differs: KC-2701-902-C004", "boost_mismatch: KC-2701-902-C002", "duplicate_paid_rows: tt-ad-1001, 10 January 2027",
];

let fail = 0;
function check(what: string, got: unknown, want: unknown) {
  const g = typeof got === "string" ? got : JSON.stringify(got);
  const w = typeof want === "string" ? want : JSON.stringify(want);
  if (g === w) console.log(`  ok   ${what}: ${g.length > 160 && !process.env.CHECKS_FULL ? g.slice(0, 157) + "..." : g}`);
  else { console.log(`  FAIL ${what}:\n       got  ${g}\n       want ${w}`); fail = 1; }
}
class Rollback extends Error { constructor(public v: unknown) { super("rollback"); } }

/** Every timer time from 06:30 to `last`, every 30 minutes (G17, guide F4). */
function timerTimes(last: string) {
  const out: string[] = [];
  for (let t = 6 * 60 + 30; t <= +last.slice(0, 2) * 60 + +last.slice(3); t += 30) out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  return out;
}

async function main() {
  const sql = connect(process.env.DATABASE_URL!, { max: 1, prepare: false });
  const admin = postgres(process.env.ADMIN_URL!, { max: 1, onnotice: () => {} });
  await admin`insert into code_site_test.kolinks_codes ${admin(ltRows() as unknown as Record<string, unknown>[])}`;
  // The stand-ins for the two views of db/setup-test.sql and db/paid-views-v2.sql: owned by postgres, read only for
  // the site's login, as the real ones are owned by staging_dev.
  await admin.unsafe(`
    create table kol_report_test.v_paid_source (date date, platform text, account_id text, account_name text,
      campaign_name text, ad_id text, ad_name text, spend numeric, impressions bigint, clicks bigint, focused_6s bigint,
      thruplays bigint, video_100 bigint, ad_type text, loaded_at timestamptz, views_1s bigint, likes bigint,
      comments bigint, shares bigint, saves bigint, placement text, ad_group_name text, campaign_id text);
    create table kol_report_test.v_load_log (run_id text, source text, started_at timestamptz, finished_at timestamptz,
      ok boolean, rows integer);
    grant select on kol_report_test.v_paid_source, kol_report_test.v_load_log to kol_report_test_app;`);
  /** What the views hold at `now`. */
  const stage = async (now: Date) => {
    const v = paidAt(now);
    await admin`truncate kol_report_test.v_paid_source, kol_report_test.v_load_log`;
    if (v.rows.length) await admin`insert into kol_report_test.v_paid_source ${admin(v.rows as unknown as Record<string, unknown>[], SOURCE_COLS)}`;
    if (v.loads.length) await admin`insert into kol_report_test.v_load_log ${admin(v.loads as unknown as Record<string, unknown>[])}`;
  };
  process.env.LINKTRACE_SCHEMA = "code_site_test";
  // KNOWN-TOTALS runs with test/fixtures/settings.json: the migration's defaults, but the split on (live, step 4b-4).
  const fx = fixtureJson<Record<string, unknown>>("settings.json");
  for (const [k, v] of Object.entries(fx)) await admin`update kol_report_test.settings set value = ${admin.json(v as postgres.JSONValue)} where key = ${k}`;
  const seed = readSeed().tables;

  /** One copier run in its lock, as lib/jobs/run.ts does (the runner itself is checked at the end). */
  const copy = (s: postgres.Sql | postgres.TransactionSql, now: Date, source?: PaidSource) => {
    const fn = (tx: postgres.TransactionSql) => runPaidCopier(tx, { trigger: "timer", now, source });
    return "savepoint" in s ? (s as postgres.TransactionSql).savepoint(fn) : (s as postgres.Sql).begin(async (tx) => {
      if (!(await tryJobLock(tx, "paid_copier"))) throw new Error("lock held");
      return fn(tx);
    });
  };
  /** One merge run in its lock (G9). */
  const merge = (s: postgres.Sql | postgres.TransactionSql, now: Date) => {
    const fn = (tx: postgres.TransactionSql) => runMerge(tx, { trigger: "after paid_copier", now });
    return "savepoint" in s ? (s as postgres.TransactionSql).savepoint(fn) : (s as postgres.Sql).begin(async (tx) => {
      if (!(await tryJobLock(tx, "merge"))) throw new Error("lock held");
      return fn(tx);
    });
  };
  const readSheet = (s: postgres.Sql | postgres.TransactionSql, day: string, file: string) => {
    const sheets = fixtureSheets({ "FIXTURE-SHEET-A": file, "FIXTURE-SHEET-C": "sheets/FIXTURE-SHEET-C.json" });
    const fn = (tx: postgres.TransactionSql) => runSheetReader(tx, { trigger: "timer", now: at(day, "00:05"), sheets, linkTrace: dbLinkTrace(tx) });
    return "savepoint" in s ? (s as postgres.TransactionSql).savepoint(fn) : (s as postgres.Sql).begin(fn);
  };
  /** One morning's fetch, as section 7 runs it: started at 00:15 after the sheet reader, runs ending, the checks. */
  const fetchMorning = async (m: number, day: string) => {
    const apify = new FakeApify(m, day);
    const job = (fn: (tx: postgres.TransactionSql) => Promise<unknown>) => sql.begin(async (tx) => {
      if (!(await tryJobLock(tx, "fetcher"))) throw new Error("lock held");
      return fn(tx);
    });
    const o = (hm: string) => ({ trigger: "timer" as const, now: at(day, hm), apify, webhook: WEBHOOK });
    const endAll = async (hm: string) => {
      for (const id of apify.started) {
        if (apify.runs.get(id)!.status !== "RUNNING" || !apify.end(id)) continue;
        await job((tx) => runEnded(tx, id, { trigger: "webhook", now: at(day, hm), apify }));
      }
    };
    await job((tx) => startFetch(tx, { ...o("00:15"), trigger: "after sheet_reader" }));
    await endAll("00:20");
    for (const hm of CHECK_TIMES) { await job((tx) => fetchCheck(tx, o(hm))); await endAll(plus5(hm)); }
  };
  const trial = <T,>(fn: (tx: postgres.TransactionSql) => Promise<T>) =>
    sql.begin(async (tx) => { throw new Rollback(await fn(tx)); }).catch((e) => (e instanceof Rollback ? (e.v as T) : Promise.reject(e)));
  /**
   * The copier's tables. "loose" leaves out what a later copy of the same rows rewrites (its times, issues' days);
   * "tables" holds paid_ad_daily, unmatched_ads and paid_loads only (no issues).
   */
  const snap = async (s: postgres.Sql | postgres.TransactionSql, mode: "full" | "loose" | "tables" = "full") => {
    const [{ h }] = mode === "tables"
      ? await s`select md5(string_agg(t, '|' order by t)) as h from (
          select (to_jsonb(x) - 'created_at' - 'updated_at')::text t from paid_ad_daily x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from unmatched_ads x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from paid_loads x) s`
      : mode === "loose"
      ? await s`select md5(string_agg(t, '|' order by t)) as h from (
          select (to_jsonb(x) - 'created_at' - 'updated_at' - 'copied_at')::text t from paid_ad_daily x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from unmatched_ads x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at' - 'id' - 'last_seen')::text from issues x where raised_by = 'paid_copier'
          union all select (to_jsonb(x) - 'created_at' - 'updated_at' - 'last_copied_at')::text from paid_loads x) s`
      : await s`select md5(string_agg(t, '|' order by t)) as h from (
          select (to_jsonb(x) - 'created_at' - 'updated_at')::text t from paid_ad_daily x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from unmatched_ads x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at' - 'id')::text from issues x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from paid_loads x
          union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from pieces x) s`;
    return h as string;
  };
  const loads = async (s: postgres.Sql | postgres.TransactionSql) =>
    (await s`select platform || ' ' || complete_to || ' ' || last_load_run_id || ' ' || has_views_1s || ' ' || has_placement as l from paid_loads order by platform desc`).map((r) => r.l as string);
  const copierIssues = async (s: postgres.Sql | postgres.TransactionSql) =>
    (await s`select kind || ': ' || subject || coalesce(' (' || detail || ')', '') || case when resolved_at is null then '' else ' closed' end as k
             from issues where raised_by = 'paid_copier' order by resolved_at nulls first, 1`).map((r) => r.k as string);

  // Workbook v0.8 (KNOWN-TOTALS section 8; spec 0.9, P2 and P7 read paid_line_codes): morning 1 read from the v0.8
  // copy, then one copy at 08:30, rolled back; compared below with the v0.7 morning 1.
  await stage(at("2027-01-13", "08:30"));
  const v08 = await trial(async (tx) => {
    await readSheet(tx, "2027-01-13", "sheets/FIXTURE-SHEET-A-morning-1-v0.8.json");
    const r = await copy(tx, at("2027-01-13", "08:30"));
    return { snap: await snap(tx, "loose"), detail: r.detail, codes: (await tx`select string_agg(setup_code, ' ' order by setup_code) as c from paid_line_codes`)[0].c };
  });

  const complete: string[] = [];
  const c3ByMorning: string[] = [];
  for (const { m, day, copy: last } of MORNINGS) {
    console.log(`   Morning ${m} (${day}): sheet reader 00:05, fetcher 00:15, then the paid copier every 30 minutes from 06:30 to ${last}`);
    await readSheet(sql, day, `sheets/FIXTURE-SHEET-A-morning-${m}.json`);
    await fetchMorning(m, day);
    await merge(sql, at(day, "02:30"));
    const runs: string[] = [];
    for (const hm of timerTimes(last)) {
      await stage(at(day, hm));
      const r = await copy(sql, at(day, hm));
      if (r.result === "ok") await merge(sql, at(day, hm));
      const what = r.detail.match(/^load (\S+)( \(copied again: first copy of the day\))?:/);
      runs.push(`${hm} ${r.result}${what ? ` ${what[1]}${what[2] ?? ""}` : ""}`);
    }
    const want = {
      1: ["06:30 ok load-20270112 (copied again: first copy of the day)", "07:00 skipped", "07:30 skipped", "08:00 skipped", "08:30 ok load-20270113"],
      2: ["06:30 ok load-20270113 (copied again: first copy of the day)", "07:00 skipped", "07:30 skipped", "08:00 ok load-20270114b"],
      3: ["06:30 ok load-20270114b (copied again: first copy of the day)", ...timerTimes("11:30").slice(1).map((t) => `${t} skipped`), "12:00 ok load-20270115"],
    }[m]!;
    // The first run of 13 January copies too: nothing was copied that day (P1, assumption P-Q6); load-20270112 is not
    // "copied again" there, as nothing was ever copied, but the run is the day's first all the same.
    if (m === 1) want[0] = "06:30 ok load-20270112";
    check(`morning ${m}: P1, a copy after each new successful load and once at the day's first check; skipped otherwise${m === 2 ? " (load-20270114a failed, ignored)" : ""}`, runs, want);
    complete.push(...(await loads(sql)).map((l) => `${m}: ${l.split(" ").slice(0, 2).join(" ")}`));
    c3ByMorning.push(...(await sql`select subject || ': ' || detail || case when urgent then ' urgent' else '' end || case when first_seen < ${day} then ' (kept open)' else ' (raised)' end as k
                                   from issues where kind = 'data_check_failed' and resolved_at is null order by subject`).map((r) => `${m}: ${r.k}`));
    if (m === 1) {
      check("v0.8 (spec 0.9): the same copy as from the v0.7 sheet; our set-up codes from paid_line_codes (S04 is Not done there)",
        [v08.snap, v08.codes], [await snap(sql, "loose"), "DP-2701-903-S01 DP-2701-903-S02"]);
    }
  }
  check("KNOWN-TOTALS section 6 by morning (step 4b-5): only C3 fires, raised on the first and kept open with its detail updated; C5 passes",
    c3ByMorning, ["1: C3: 12 January 2027: 8 of 10 readings, 80.0% (raised)", "2: C3: 13 January 2027: 7 of 10 readings, 70.0% (kept open)",
      "3: C3: 14 January 2027: 7 of 8 readings, 87.5% (kept open)"]);
  check("P6: complete_to after each morning's copy (TikTok, Meta): 12 and 12, 13 and 13, 14 and 13 January", complete, [
    "1: TikTok 2027-01-12", "1: Meta 2027-01-12", "2: TikTok 2027-01-13", "2: Meta 2027-01-13", "3: TikTok 2027-01-14", "3: Meta 2027-01-13"]);

  console.log("   After the third morning, against test/KNOWN-TOTALS.md section 1 and test/seed/test-campaign.json");
  const pad = await sql`select match_state, count(*)::int n from paid_ad_daily group by 1 order by 1`;
  check("paid_ad_daily: 29 rows: 4 code unknown, 6 facebook placement, 16 matched, 3 unmatched", pad.map((r) => `${r.match_state} ${r.n}`),
    ["code unknown 4", "facebook placement 6", "matched 16", "unmatched 3"]);
  const a1001 = await sql`select string_agg(right(date::text, 2) || ':' || right(content_code, 4), ' ' order by date) d,
                                 max(duplicate_rows) filter (where date = '2027-01-10') dup, max(spend_rp) filter (where date = '2027-01-10')::text sp
                          from paid_ad_daily where ad_id = 'tt-ad-1001'`;
  check("tt-ad-1001: 7 days, C001 on all of them; its 10 January key kept once with duplicate_rows 2 and spend Rp 2,100,000",
    [a1001[0].d, a1001[0].dup, a1001[0].sp], ["08:C001 09:C001 10:C001 11:C001 12:C001 13:C001 14:C001", 2, "2100000.00"]);
  check("tt-ad-7001 (another brand) is not copied", (await sql`select count(*)::int n from paid_ad_daily where ad_id = 'tt-ad-7001'`)[0].n, 0);

  // Every row equals the seed's, column by column (copied_at aside: the seed's is its own clock).
  const got = await sql`select to_jsonb(x) - 'created_at' - 'updated_at' - 'copied_at' as j from paid_ad_daily x`;
  const key = (r: Record<string, unknown>) => `${r.ad_id} ${r.date} ${r.placement}`.trim();
  const want = new Map(seed.paid_ad_daily.map((r) => [key(r), r]));
  const diffs: string[] = [];
  for (const { j } of got) {
    const w = want.get(key(j));
    if (!w) { diffs.push(`${key(j)} not in the seed`); continue; }
    for (const k of Object.keys(j)) {
      const a = j[k], b = w[k] ?? null;
      const same = k === "loaded_at" ? new Date(a).getTime() === new Date(b as string).getTime() : a === null || b === null ? a === b : Number(a) === Number(b) || a === b;
      if (!same) diffs.push(`${key(j)} ${k}`);
    }
  }
  check("paid_ad_daily equals the seed in every column but copied_at; ad_name as loaded (spec 3.7) on tt-ad-1001's first two days, where the seed holds the latest name (SPEC-QUESTIONS P-N1)",
    [got.length, diffs], [29, ["tt-ad-1001 2027-01-08 ad_name", "tt-ad-1001 2027-01-09 ad_name"]]);
  const ua = await sql`select ad_id || ' ' || reason || ' ' || spend_rp::bigint || ' ' || first_seen || ' to ' || last_seen || ' ' || coalesce(setup_code, '-') || ' ' || (resolved_at is null) as u from unmatched_ads order by spend_rp desc`;
  check("unmatched_ads: tt-ad-1004 no set-up code Rp 1,500,000; tt-ad-1002 code unknown Rp 1,200,000; tt-ad-1003 no content code Rp 600,000 (as the seed)",
    ua.map((r) => r.u), seed.unmatched_ads.map((u) => `${u.ad_id} ${u.reason} ${u.spend_rp} ${u.first_seen} to ${u.last_seen} ${u.setup_code ?? "-"} true`));
  check("paid_loads: TikTok complete_to 14 January, has_views_1s yes; Meta 13 January, has_views_1s yes, has_placement yes; last load load-20270115",
    await loads(sql), ["TikTok 2027-01-14 load-20270115 true false", "Meta 2027-01-13 load-20270115 true true"]);
  check("issues 22 and 23 (KNOWN-TOTALS 1): the copier's open issues",
    await copierIssues(sql), ["boost_mismatch: KC-2701-902-C002 (ad tt-ad-1004, piece not marked Boosted)",
      "duplicate_paid_rows: tt-ad-1001, 10 January 2027 (2 rows with one key in the paid view; the one loaded last is kept)"]);
  check("the copier's issues sit on the campaign and go to the KOL Executive (piece not marked Boosted: the boost is decided in LinkTrace, step T-15) and Ian (Needs attention)",
    (await sql`select string_agg(kind || '=' || mp_code || '/' || who, ' ' order by kind) s from v_needs_attention where kind in ('boost_mismatch', 'duplicate_paid_rows')`)[0].s,
    "boost_mismatch=MP-2701-901/KOL Executive duplicate_paid_rows=MP-2701-901/Ian");
  check("open issues: exactly 1 to 26 of the known totals, KNOWN-TOTALS section 1 complete (the sheet reader's, the fetcher's, the copier's 22 and 23, the merge's 24 and 25, the checks' 26)",
    (await sql`select kind || ': ' || subject as k from issues where resolved_at is null`).map((r) => r.k as string).sort(),
    [...OPEN_1_TO_23, "boosted_no_ad: KC-2701-902-C007", "organic_below_zero: KC-2701-902-C005", "data_check_failed: C3"].sort());
  check("KNOWN-TOTALS section 1, every table after the third morning with all four jobs in one database (step 4b-3): campaigns, creators, paid_lines, pieces, post_readings, fetch_runs, paid_ad_daily, unmatched_ads, paid_loads, sheet_reads",
    (await sql`select concat_ws(',', (select count(*) from campaigns), (select count(*) from creators), (select count(*) from paid_lines),
      (select count(*) from pieces), (select count(*) from post_readings), (select count(*) from fetch_runs), (select count(*) from paid_ad_daily),
      (select count(*) from unmatched_ads), (select count(*) from paid_loads),
      (select string_agg(mp_code || ' ' || result || ' ' || n, ', ' order by mp_code) from (select mp_code, result, count(*) n from sheet_reads group by 1, 2) s)) as c`)[0].c,
    "1,4,3,20,27,7,29,3,2,MP-2701-901 ok 3, MP-2701-921 not read 3");
  check("issue 26 (KNOWN-TOTALS 1 and 6): data_check_failed C3, 14 January 2027: 7 of 8 readings, 87.5%, not urgent, for Thalia",
    (await sql`select i.subject || ': ' || i.detail || ' / ' || i.urgent || ' / ' || v.who as k from issues i join v_needs_attention v on v.kind = i.kind and v.subject = i.subject
               where i.kind = 'data_check_failed' and i.resolved_at is null`).map((r) => r.k), ["C3: 14 January 2027: 7 of 8 readings, 87.5% / false / Thalia"]);
  check("the fetcher's tables are as section 7 leaves them (27 readings, 7 runs, cost 0.0843)",
    (await sql`select (select count(*) from post_readings) || ' ' || (select count(*) from fetch_runs) || ' ' || (select sum(cost_usd) from fetch_runs) as s`)[0].s, "27 7 0.0843");
  check("v_needs_attention: the 3 unmatched ads, from unmatched_ads",
    (await sql`select string_agg(subject, ' ' order by subject) s from v_needs_attention where kind = 'unmatched_ad'`)[0].s, "tt-ad-1002 tt-ad-1003 tt-ad-1004");
  check("C4's inputs (KNOWN-TOTALS 6): paid_ad_daily spend to complete_to, TikTok Rp 16,900,000 to 14 January, Meta Rp 12,000,000 to 13 January",
    (await sql`select string_agg(a.platform || ' ' || a.s, ', ' order by a.platform desc) s from (select d.platform, sum(d.spend_rp)::bigint s from paid_ad_daily d join paid_loads l on l.platform = d.platform and d.date <= l.complete_to group by 1) a`)[0].s,
    "TikTok 16900000, Meta 12000000");

  console.log("   The merge (step 4b-2) after the third morning, against test/KNOWN-TOTALS.md sections 2 to 4 and 7, and the seed");
  {
    const SCALE: Record<string, number> = { paid_spend_rp: 2, creator_cost_rp: 2, creator_spend_rp: 2, er_organic: 6, er_paid: 6,
      er_blended: 6, cpv_organic: 4, cpv_paid: 4, cpv_blended: 4, cost_per_6s: 4, cost_per_thruplay: 4, organic_share: 6,
      time_elapsed: 4, goal_elapsed: 4, pace: 4 };
    const same = (k: string, a: unknown, b: unknown) => (a === null || b === null || b === undefined ? a === (b ?? null)
      : typeof b === "number" ? Number(Number(a).toFixed(SCALE[k] ?? 0)) === Number(b.toFixed(SCALE[k] ?? 0)) : a === b);
    const cmp = async (table: string, key: (r: Record<string, unknown>) => string, want: Record<string, unknown>[]) => {
      const got = await sql`select to_jsonb(x) - 'created_at' - 'updated_at' as j from ${sql(table)} x`;
      const w = new Map(want.map((r) => [key(r), r]));
      const out: string[] = [];
      for (const { j } of got) {
        const r = w.get(key(j));
        if (!r) { out.push(`${key(j)} not in the seed`); continue; }
        for (const k of Object.keys(r)) if (!same(k, j[k], r[k])) out.push(`${key(j)} ${k}: ${j[k]} (seed ${r[k]})`);
      }
      return [got.length, out];
    };
    check("piece_daily: 75 rows, every column equal to the seed's at its stored precision (KNOWN-TOTALS section 2)",
      await cmp("piece_daily", (r) => `${r.content_code} ${r.date}`, seed.piece_daily), [75, []]);
    check("campaign_daily: 10 days (5 to 14 January), every column equal to the seed's (KNOWN-TOTALS section 3)",
      await cmp("campaign_daily", (r) => String(r.date), seed.campaign_daily), [10, []]);
    check("v_campaign_now on the merge's rows: day, impressions, organic, paid, not split, share, pace, status (as test:db section 4 on the seed)",
      (await sql`select concat_ws(',', as_of, impressions, views_organic, views_paid, views_not_split, organic_share, pace, status) s from v_campaign_now`)[0].s,
      "2027-01-14,1516000,709000,302000,505000,0.701286,1.0612,on pace");
    check("range 13 to 14 January on the merge's rows (KNOWN-TOTALS section 7)",
      (await sql`select concat_ws(',', sum(c_planned), sum(c_posted_in_range), sum(c_views), sum(c_org), sum(c_paid), sum(c_ns), sum(c_eo), sum(c_eo_v), sum(c_ep), sum(c_creator)::bigint, sum(c_spend)::bigint) s from f_piece_range('2027-01-13', '2027-01-14')`)[0].s,
      "15,0,436000,191000,80000,165000,12866,161000,864,11585889,5600000");
    /** piece_daily and campaign_daily, and (unless tablesOnly) the merge's issues. */
    const mergeSnap = async (s: postgres.Sql | postgres.TransactionSql, tablesOnly = false) => (await s`select md5(string_agg(t, '|' order by t)) as h from (
        select (to_jsonb(x) - 'created_at' - 'updated_at')::text t from piece_daily x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from campaign_daily x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at' - 'id')::text from issues x where raised_by = 'merge' and not ${tablesOnly}) s`)[0].h as string;
    const t0 = await mergeSnap(sql, true);
    const m0 = await mergeSnap(sql);
    await merge(sql, at("2027-01-15", "12:00"));
    check("run twice (G10): the merge again with the same inputs and the same now leaves the same rows", await mergeSnap(sql), m0);
    check("KNOWN-TOTALS section 4: the split off (12, 13, 14 January: organic, paid, not split, organic engagements, organic share); issues 24 and 25 closed",
      await trial(async (tx) => {
        await tx`update settings set value = 'false'::jsonb where key = 'split_on'`;
        await merge(tx, at("2027-01-15", "12:30"));
        return [(await tx`select string_agg(concat_ws(':', views_organic, views_paid, views_not_split, eng_organic, round(organic_share, 4)), ' ' order by date) s from campaign_daily where date >= '2027-01-12'`)[0].s,
          (await tx`select string_agg(kind || case when resolved_at is null then ' open' else ' closed' end, ', ' order by kind) s from issues where raised_by = 'merge'`)[0].s];
      }), ["220000:0:900000:6170:1.0000 353000:0:1074000:12335:1.0000 341000:0:1175000:10960:1.0000", "boosted_no_ad closed, data_check_failed open, organic_below_zero closed"]);
    // The seven cases of test/fixtures/check-cases.json (step 1e-4), each through the jobs on the third morning's rows
    type Expect = { subject: string; detail: string; urgent: boolean };
    const CASES = fixtureJson<{ cases: { id: string; expected_data_check_failed: Expect[] }[] }>("check-cases.json").cases;
    const camp = { mp_code: "MP-2701-901", state: "live", dp_code: "DP-2701-903" };
    const openChecks = async (tx: postgres.TransactionSql) => (await tx`select subject, detail, urgent from issues
        where kind = 'data_check_failed' and mp_code = 'MP-2701-901' and resolved_at is null order by subject`).map((r) => ({ subject: r.subject, detail: r.detail, urgent: r.urgent }));
    const wantCase = (id: string) => [...CASES.find((c) => c.id === id)!.expected_data_check_failed].sort((a, b) => a.subject.localeCompare(b.subject));
    const caseRun = (id: string, change: (tx: postgres.TransactionSql) => Promise<unknown>) => trial(async (tx) => { await change(tx); return openChecks(tx); })
      .then((g) => check(`${id} (KNOWN-TOTALS section 6): exactly its expected data_check_failed issues`, g, wantCase(id)));
    await caseRun("check-C1", async (tx) => {
      // after the merge's rebuild, before the checks: the checks read the stored rows
      await tx`update campaign_daily set views_paid = 312000 where mp_code = 'MP-2701-901' and date = '2027-01-14'`;
      await runChecks(tx, camp, at("2027-01-15", "12:30"));
    });
    await caseRun("check-C2", async (tx) => {
      await tx`update post_readings set views = 70000 where content_code = 'KC-2701-902-C003' and reading_date = '2027-01-14'`;
      await merge(tx, at("2027-01-15", "12:30"));
    });
    await caseRun("check-C3", async (tx) => {
      await tx`delete from post_readings where reading_date = '2027-01-14' and content_code in (select content_code from pieces where platform = 'instagram')`;
      await merge(tx, at("2027-01-15", "12:30"));
    });
    await caseRun("check-C4", async (tx) => {
      await tx`delete from paid_ad_daily where ad_id = 'tt-ad-1001' and date = '2027-01-12'`;
      await merge(tx, at("2027-01-15", "12:30"));
    });
    await caseRun("check-C5", (tx) => merge(tx, at("2027-01-17", "00:45")));
    await caseRun("check-C6", async (tx) => {
      await tx`update paid_ad_daily set views_6s = 300000 where ad_id = 'tt-ad-1001' and date = '2027-01-14'`;
      await merge(tx, at("2027-01-15", "12:30"));
    });
    await caseRun("check-C7", async (tx) => {
      await tx`insert into post_readings (content_code, reading_date, source, views, apify_run_id, raw) values ('KC-2701-902-C021', '2027-01-13', 'apify', 25000, 'case-C7', '{}'::jsonb)`;
      await merge(tx, at("2027-01-15", "12:30"));
    });
    check("part 8: a check that passes on a later night closes its issue (C1 raised, then the next merge rebuilds the row)",
      await trial(async (tx) => {
        await tx`update campaign_daily set views_paid = 312000 where mp_code = 'MP-2701-901' and date = '2027-01-14'`;
        await runChecks(tx, camp, at("2027-01-15", "12:30"));
        const raised = (await openChecks(tx)).map((r) => r.subject);
        await merge(tx, at("2027-01-15", "13:00"));
        return [raised, (await tx`select subject || case when resolved_at is null then ' open' else ' closed' end as k from issues where kind = 'data_check_failed' order by subject`).map((r) => r.k)];
      }), [["C1 14 January 2027", "C3"], ["C1 14 January 2027 closed", "C3 open"]]);
    check("assumption C-Q2: with the paid view unreadable, C4 is not worked out and its open issue is left as it was",
      await trial(async (tx) => {
        await tx`delete from paid_ad_daily where ad_id = 'tt-ad-1001' and date = '2027-01-12'`;
        await merge(tx, at("2027-01-15", "12:30"));
        // a temporary table of the same name is found first, and has none of the view's columns: the read fails
        await tx`create temporary table v_paid_source (unreadable integer) on commit drop`;
        const r = await merge(tx, at("2027-01-15", "13:00"));
        return [r.result, (await openChecks(tx)).map((x) => x.subject)];
      }), ["ok", ["C3", "C4 TikTok"]]);

    check("M12: a campaign that cannot be written keeps its last good rows; merge_failed for the Build team; the next good merge closes it",
      await trial(async (tx) => {
        await tx.unsafe(`create function pg_temp.no_insert() returns trigger language plpgsql as $f$ begin raise exception 'injected for the test'; end $f$;
                         create trigger no_insert before insert on campaign_daily for each row execute function pg_temp.no_insert();`);
        const r = await merge(tx, at("2027-01-15", "13:00"));
        const kept = (await mergeSnap(tx, true)) === t0;
        const open = (await tx`select subject || ' / ' || (select who from v_needs_attention v where v.kind = 'merge_failed' limit 1) as k from issues where kind = 'merge_failed' and resolved_at is null`).map((x) => x.k);
        await tx`drop trigger no_insert on campaign_daily`;
        await merge(tx, at("2027-01-15", "13:30"));
        return [r.result, kept, open, (await tx`select count(*)::int n from issues where kind = 'merge_failed' and resolved_at is null`)[0].n];
      }), ["failed", true, ["MP-2701-901 / Build team"], 0]);
    check("G15: a test campaign is never rebuilt: its rows stay as they are",
      await trial(async (tx) => {
        await tx`update campaigns set is_test_data = true`;
        const r = await merge(tx, at("2027-01-16", "00:30"));
        return [r.detail, (await mergeSnap(tx)) === m0];
      }), ["0 campaigns rebuilt", true]);
  }

  console.log("   Run twice (G10), and the cases of P4, P7, P8 and G15 (each rolled back)");
  const before = await snap(sql);
  const r2 = await copy(sql, at("2027-01-15", "12:00"));
  check("run twice: a second run at 12:00 with the same views is skipped and changes no row", [r2.detail, await snap(sql)], ["skipped: no new load", before]);
  const loose = await snap(sql, "loose");
  check("G10: copying the same views again (the first check of 16 January) leaves the same rows but their copy times",
    await trial(async (tx) => { const r = await copy(tx, at("2027-01-16", "06:30")); return [r.result, await snap(tx, "loose")]; }), ["ok", loose]);
  check("3.9: a later copy that finds an unmatched ad matched resolves it (tt-ad-1003 renamed with C003's code; C003 is not boosted: boost_mismatch)",
    await trial(async (tx) => {
      const rows = paidRows().map((r) => (r.ad_id === "tt-ad-1003" ? { ...r, ad_name: "KOL_KC-2701-902-C003_30s_Brand@2s" } : r));
      await tx`update paid_loads set last_copied_at = null`; // so this run is the day's first and copies
      await copy(tx, at("2027-01-15", "12:30"), fixturePaid(at("2027-01-15", "12:00"), rows, undefined));
      return [(await tx`select ad_id || ' ' || (resolved_at is not null) as u from unmatched_ads where ad_id = 'tt-ad-1003'`)[0].u, (await copierIssues(tx)).filter((i) => i.includes("C003"))];
    }), ["tt-ad-1003 true", ["boost_mismatch: KC-2701-902-C003 (ad tt-ad-1003, piece not marked Boosted)"]]);
  check("part 8: issues that no longer come up are closed (tt-ad-1001 loaded once, tt-ad-1004 renamed out of our codes)",
    await trial(async (tx) => {
      const rows = paidRows().filter((r) => !(r.ad_id === "tt-ad-1001" && r.loaded_at === "2027-01-11T08:00:00+07:00"))
        .map((r) => (r.ad_id === "tt-ad-1004" ? { ...r, ad_name: "Crunch extra boost" } : r));
      await tx`update paid_loads set last_copied_at = null`;
      const r = await copy(tx, at("2027-01-15", "12:30"), fixturePaid(at("2027-01-15", "12:00"), rows, undefined));
      return [r.result, await copierIssues(tx)];
    }), ["ok", ["boost_mismatch: KC-2701-902-C002 (ad tt-ad-1004, piece not marked Boosted) closed",
      "duplicate_paid_rows: tt-ad-1001, 10 January 2027 (2 rows with one key in the paid view; the one loaded last is kept) closed"]]);
  check("P8: the views cannot be read: failed, nothing changed, paid_copy_failed for Ian; the next good copy closes it",
    await trial(async (tx) => {
      const broken = { ...fixturePaid(at("2027-01-15", "12:00")), adRows: async (): Promise<SourceRow[]> => { throw new Error("permission denied for view v_paid_source"); } };
      const tablesOnly = () => snap(tx, "tables");
      await tx`update paid_loads set last_copied_at = null`;
      const s0 = await tablesOnly();
      const r = await copy(tx, at("2027-01-16", "06:30"), broken);
      const unchanged = (await tablesOnly()) === s0;
      const open = (await copierIssues(tx)).filter((i) => i.startsWith("paid_copy_failed"));
      const r2 = await copy(tx, at("2027-01-16", "07:00"), fixturePaid(at("2027-01-15", "12:00")));
      return [r.result, r.detail, unchanged, open, r2.result, (await copierIssues(tx)).filter((i) => i.startsWith("paid_copy_failed"))];
    }), ["failed", "failed: the paid views could not be read: permission denied for view v_paid_source", true,
      ["paid_copy_failed: paid views (the paid views could not be read: permission denied for view v_paid_source)"], "ok",
      ["paid_copy_failed: paid views (the paid views could not be read: permission denied for view v_paid_source) closed"]]);
  check("P8 and G11: one ad that cannot be written keeps its rows; the others are copied; partial; paid_copy_failed for that ad",
    await trial(async (tx) => {
      const rows = paidRows().map((r) => (r.ad_id === "tt-ad-1002" && r.date === "2027-01-14" ? { ...r, spend: 1e17 } : r));
      await tx`update paid_loads set last_copied_at = null`;
      const r = await copy(tx, at("2027-01-16", "06:30"), fixturePaid(at("2027-01-15", "12:00"), rows, undefined));
      const kept = (await tx`select count(*)::int n, sum(spend_rp)::bigint s from paid_ad_daily where ad_id = 'tt-ad-1002'`)[0];
      return [r.result, r.detail.split("; ").pop(), kept.n, String(kept.s), (await tx`select count(*)::int n from paid_ad_daily`)[0].n,
        (await copierIssues(tx)).filter((i) => i.startsWith("paid_copy_failed"))];
    }), ["partial", "not copied: tt-ad-1002", 4, "1200000", 29, ["paid_copy_failed: tt-ad-1002 (TikTok ad not copied: numeric field overflow)"]]);
  check("G15: a test campaign is not ours: nothing copied, its rows and issues left as they are",
    await trial(async (tx) => {
      await tx`update campaigns set is_test_data = true`;
      await tx`update paid_loads set last_copied_at = null`;
      const r = await copy(tx, at("2027-01-16", "06:30"));
      return [r.detail.split(";")[0], (await tx`select count(*)::int n from paid_ad_daily`)[0].n, (await copierIssues(tx)).filter((i) => i.endsWith("closed")).length];
    }), ["load load-20270115 (copied again: first copy of the day): 0 ads, 0 rows (0 matched, 0 code unknown, 0 unmatched, 0 facebook placement)", 29, 0]);
  check("before Ian's fields (paid-source-today.json, the view of db/setup.sql): copied, the new fields empty, has_views_1s and has_placement no",
    await trial(async (tx) => {
      await tx`delete from paid_ad_daily`;
      await tx`delete from paid_loads`;
      const r = await copy(tx, at("2027-01-15", "12:00"), fixturePaid(at("2027-01-15", "12:00"), paidRows("paid-source-today.json"), undefined));
      const t = (await tx`select count(*)::int n, sum(spend_rp)::bigint s, count(views_1s)::int v from paid_ad_daily where platform = 'TikTok'`)[0];
      return [r.result, t.n, String(t.s), t.v, await loads(tx)];
    }), ["ok", 17, "16900000", 0, ["TikTok 2027-01-14 load-20270115 false false", "Meta 2027-01-13 load-20270115 false false"]]);

  console.log("   Step T-18: what the load carries is read from all of the platform's rows (3.8, P6), so the alert can fire (each rolled back)");
  {
    /** As if Meta had never been copied; then the view, changed by `change`, read through the job's own source. */
    const fresh = async (tx: postgres.TransactionSql, change: (tx: postgres.TransactionSql) => Promise<unknown>) => {
      await tx`delete from paid_ad_daily where platform = 'Meta'`;
      await tx`delete from paid_loads`;
      await tx`delete from issues where raised_by = 'merge'`;
      // a temporary table of the same name is found first
      await tx`create temporary table v_paid_source on commit drop as select * from v_paid_source`;
      await change(tx);
    };
    /** Every Meta ad named wrongly: no content code in the ad name, no code of ours in the campaign name. */
    const wrongNames = (tx: postgres.TransactionSql) =>
      tx`update pg_temp.v_paid_source set ad_name = 'Crunch boost', campaign_name = 'Crunch week IG' where platform = 'Meta'`;
    const noAdIssues = async (tx: postgres.TransactionSql) =>
      (await tx`select subject from issues where kind = 'boosted_no_ad' and resolved_at is null order by 1`).map((r) => r.subject as string);
    const c007 = async (tx: postgres.TransactionSql) =>
      (await tx`select paid_state || ' ' || count(*) as s from piece_daily where content_code = 'KC-2701-902-C007' and paid_state <> 'not boosted' group by paid_state order by 1`).map((r) => r.s as string);
    const metaMarks = async (tx: postgres.TransactionSql) =>
      (await tx`select has_views_1s, has_placement from paid_loads where platform = 'Meta'`).map((r) => [r.has_views_1s, r.has_placement])[0];

    check("T-18: Instagram pieces boosted and set up, their Meta ad named wrongly and no other Meta ad ours: boosted_no_ad, not \"paid not yet in\"",
      await trial(async (tx) => {
        await fresh(tx, wrongNames);
        await copy(tx, at("2027-01-15", "12:00"));
        await merge(tx, at("2027-01-15", "12:00"));
        return [(await tx`select count(*)::int n from paid_ad_daily where platform = 'Meta'`)[0].n, await metaMarks(tx), await noAdIssues(tx), await c007(tx)];
      }), [0, [true, true], ["KC-2701-902-C005", "KC-2701-902-C007"], ["boosted with no ad 4"]]);
    check("T-18: the load carries no placement at all: still \"paid not yet in\", no alert (M4 as it was)",
      await trial(async (tx) => {
        await fresh(tx, async (t) => { await wrongNames(t); await t`update pg_temp.v_paid_source set placement = case when date < '2027-01-10' then '' else null end where platform = 'Meta'`; });
        await copy(tx, at("2027-01-15", "12:00"));
        await merge(tx, at("2027-01-15", "12:00"));
        return [await metaMarks(tx), await noAdIssues(tx), await c007(tx)];
      }), [[true, false], [], ["paid not yet in 4"]]);
    check("T-18: one old row of another brand's account is enough (any account, any day), with placement facebook and 0 plays started",
      await trial(async (tx) => {
        await fresh(tx, async (t) => {
          await t`delete from pg_temp.v_paid_source where platform = 'Meta'`;
          await t`insert into pg_temp.v_paid_source (date, platform, account_id, campaign_name, ad_id, ad_name, loaded_at, views_1s, placement)
                  values ('2026-12-27', 'Meta', 'act-demo-other', 'Another demo brand', 'meta-ad-9001', 'Another demo ad', '2026-12-28T08:00:00+07:00', 0, 'facebook')`;
        });
        await copy(tx, at("2027-01-15", "12:00"));
        return metaMarks(tx);
      }), [true, true]);
    check("T-18: the view before step 2d-3 (15 columns, no views_1s and no placement): copied, both marks no, nothing failed",
      await trial(async (tx) => {
        await fresh(tx, (t) => t`alter table pg_temp.v_paid_source drop column views_1s, drop column likes, drop column comments, drop column shares,
                                 drop column saves, drop column placement, drop column ad_group_name, drop column campaign_id`);
        const r = await copy(tx, at("2027-01-15", "12:00"));
        return [r.result, await loads(tx)];
      }), ["ok", ["TikTok 2027-01-14 load-20270115 false false", "Meta 2027-01-13 load-20270115 false false"]]);
    check("T-18: a mark stays true and is not asked again; until then it is asked, and placement of Meta only",
      await trial(async (tx) => {
        const asked: string[] = [];
        const src = (has: boolean): PaidSource => ({ ...fixturePaid(at("2027-01-15", "12:00")), carries: async (p, f) => { asked.push(`${p} ${f}`); return has; } });
        const out: unknown[] = [];
        await tx`delete from paid_loads`;
        for (const [day, has] of [["15", false], ["16", true], ["17", false]] as const) {
          await copy(tx, at(`2027-01-${day}`, "12:00"), src(has));
          out.push(asked.splice(0).join(", "), await metaMarks(tx));
        }
        return out;
      }), ["TikTok views_1s, Meta views_1s, Meta placement", [false, false], "TikTok views_1s, Meta views_1s, Meta placement", [true, true], "", [true, true]]);
    check("T-18, P8: the question cannot be read for Meta: partial, Meta's row not written, TikTok's is, paid_copy_failed for Ian; the next good copy closes it",
      await trial(async (tx) => {
        await tx`delete from paid_loads`;
        const good = fixturePaid(at("2027-01-15", "12:00"));
        const r = await copy(tx, at("2027-01-15", "12:00"), { ...good, carries: async (p, f) => { if (p === "Meta") throw new Error("canceling statement due to timeout"); return good.carries(p, f); } });
        const l = await loads(tx);
        const open = (await copierIssues(tx)).filter((i) => i.startsWith("paid_copy_failed"));
        const r2 = await copy(tx, at("2027-01-16", "06:30"), good);
        return [r.result, l, open, r2.result, (await copierIssues(tx)).filter((i) => i.startsWith("paid_copy_failed")).map((i) => i.endsWith("closed"))];
      }), ["partial", ["TikTok 2027-01-14 load-20270115 true false"],
        ["paid_copy_failed: Meta (complete_to not worked out: canceling statement due to timeout)"], "ok", [true]]);
  }
  check("P1: no successful load in the log yet: skipped, nothing copied",
    await trial(async (tx) => {
      await tx`delete from paid_loads`;
      const r = await copy(tx, at("2027-01-12", "06:30"), fixturePaid(at("2027-01-12", "06:30")));
      return [r.result, r.detail, r.then];
    }), ["skipped", "skipped: no successful load in the load log yet", false]);

  console.log("   Through the job runner (spec G17 point 4: the paid copier starts the merge)");
  {
    const merges: string[] = [];
    const jobsAt = (now: Date): Record<string, JobFn> => ({
      "paid-copier": (tx, t) => runPaidCopier(tx, { trigger: t, now }),
      merge: async (_tx, t) => { merges.push(t); return { result: "ok", detail: "merge stand-in (not built until 4b-2)" }; },
    });
    const lastId = async () => (await sql`select coalesce(max(id), 0)::int as n from job_runs`)[0].n as number;
    const runsSince = async (id: number) => (await sql`select job || ' ' || trigger || ' ' || result || ': ' || left(detail, 63) as r from job_runs where id > ${id} order by id`).map((r) => r.r as string);
    let mark = await lastId();
    await runOne(sql, "paid-copier", "timer", { jobs: jobsAt(at("2027-01-15", "12:30")) });
    check("a timer run with no new load is skipped and starts no merge", [await runsSince(mark), merges], [["paid_copier timer skipped: skipped: no new load"], []]);
    mark = await lastId();
    await runOne(sql, "paid-copier", "timer", { jobs: jobsAt(at("2027-01-16", "06:30")) });
    check("a run that copies logs one line and starts the merge", [await runsSince(mark), merges], [[
      "paid_copier timer ok: load load-20270115 (copied again: first copy of the day): 5 ads",
      "merge after paid_copier ok: merge stand-in (not built until 4b-2)"], ["after paid_copier"]]);
    check("G10: that copy left the same rows as the 12:00 copy, but their copy times", await snap(sql, "loose"), loose);
  }
  await admin.end();
  await sql.end();
  console.log(fail ? "   Some paid copier checks failed." : "   All paid copier checks passed.");
  process.exit(fail);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.stack : e);
  process.exit(1);
});
