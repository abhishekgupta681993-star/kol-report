// npm run test:db, section 6: the sheet reader (step 2h-2) on the three mornings of test/KNOWN-TOTALS.md, in a
// throwaway local database (guide G4), through the real LinkTrace source (a stand-in view in code_site_test) and the
// fixture sheets. Invented data only. Before each morning the readings of the earlier mornings are put in from the
// seed, as the fetcher would have left them (R9 and part 3.2 look at readings).
//   DATABASE_URL: the test login (search_path kol_report_test); ADMIN_URL: the same database as postgres, to fill the
//   stand-in view. Never pointed at the VPS or Supabase.
import postgres from "postgres";
import { connect, tryJobLock } from "../../lib/db";
import { loadDashboard, readSelection } from "../../lib/dashboard";
import { addDays, colIndex } from "../../lib/jobs/sheet-plan";
import { runSheetReader, type SheetReaderOptions } from "../../lib/jobs/sheet-reader";
import { dbLinkTrace, type Cell, type LtRow, type SheetData, type SheetSource } from "../../lib/jobs/sheet-sources";
import { readSeed } from "../../lib/test-campaign";
import { fixtureSheets, ltRows, sheetCase } from "../tools/fixture-sources";

const A = "FIXTURE-SHEET-A";
const C = "FIXTURE-SHEET-C";
const MP = "MP-2701-901";
const wib = (day: string, hm = "00:05") => new Date(`${day}T${hm}:00+07:00`);
const MORNINGS = [
  { m: 1, day: "2027-01-13" },
  { m: 2, day: "2027-01-14" },
  { m: 3, day: "2027-01-15" },
];

let fail = 0;
function check(what: string, got: unknown, want: unknown) {
  const g = typeof got === "string" ? got : JSON.stringify(got);
  const w = typeof want === "string" ? want : JSON.stringify(want);
  if (g === w) console.log(`  ok   ${what}: ${g.length > 160 && !process.env.CHECKS_FULL ? g.slice(0, 157) + "..." : g}`);
  else {
    console.log(`  FAIL ${what}:\n       got  ${g}\n       want ${w}`);
    fail = 1;
  }
}

class Rollback extends Error {}

/** Runs fn inside a transaction that is always rolled back, and gives back what fn returned. */
const trialOn = <T,>(sql: postgres.Sql, fn: (tx: postgres.TransactionSql) => Promise<T>) =>
  sql.begin(async (tx) => { throw Object.assign(new Rollback(), { v: await fn(tx) }); })
    .catch((e) => (e instanceof Rollback ? (e as Rollback & { v: T }).v : Promise.reject(e)));

type Run = (tx: postgres.TransactionSql, sheets: SheetSource, day: string, extra?: Partial<SheetReaderOptions>) => Promise<unknown>;

/**
 * test/KNOWN-TOTALS.md section 8 (step 2h-6, spec 0.9): the v0.8 copy of morning 1, read on 13 January at 00:05 over
 * the rows the v0.7 copy gave that morning, changes only what section 8 lists; then its five variations, each on its
 * own copy. Every case is rolled back.
 */
async function version08(sql: postgres.Sql, run: Run) {
  console.log("   Workbook version 0.8: morning 1 from the v0.8 copy (KNOWN-TOTALS section 8, step 2h-6)");
  const V08 = `sheets/${A}-morning-1-v0.8.json`;
  const day = "2027-01-13";
  const v08Sheet = () => fixtureSheets({ [A]: V08 }).read(A);
  const DROP = ["created_at", "updated_at", "last_read_at", "last_read_result"];
  const rowsOf = async (tx: postgres.Sql | postgres.TransactionSql, table: string, key: string) =>
    new Map((await tx`select to_jsonb(x) as j from ${tx(table)} x`).map((r) => {
      const j = r.j as Record<string, unknown>;
      for (const d of DROP) delete j[d];
      return [String(j[key]), j] as const;
    }));
  const openIssues = async (tx: postgres.Sql | postgres.TransactionSql) =>
    (await tx`select kind || ': ' || subject as k from issues where resolved_at is null order by 1`).map((r) => r.k as string);
  /** The columns of each row that differ between two readings, as "key column value". */
  const diff = (a: Map<string, Record<string, unknown>>, b: Map<string, Record<string, unknown>>) => {
    const out: string[] = [];
    for (const k of new Set([...a.keys(), ...b.keys()])) {
      const x = a.get(k), y = b.get(k);
      if (!x || !y) { out.push(`${k} ${x ? "gone" : "new"}`); continue; }
      for (const c of Object.keys(y)) if (JSON.stringify(x[c]) !== JSON.stringify(y[c])) out.push(`${k} ${c} ${JSON.stringify(y[c])}`);
    }
    return out.sort();
  };

  const v07 = {
    campaigns: await rowsOf(sql, "campaigns", "mp_code"), creators: await rowsOf(sql, "creators", "creator_key"),
    paid_lines: await rowsOf(sql, "paid_lines", "line_no"), pieces: await rowsOf(sql, "pieces", "content_code"),
    issues: await openIssues(sql),
  };
  const got = await trialOn(sql, async (tx) => {
    await run(tx, fixtureSheets({ [A]: V08, [C]: `sheets/${C}.json` }), day);
    return {
      campaigns: diff(v07.campaigns, await rowsOf(tx, "campaigns", "mp_code")),
      creators: diff(v07.creators, await rowsOf(tx, "creators", "creator_key")),
      paidOther: diff(v07.paid_lines, await rowsOf(tx, "paid_lines", "line_no")).filter((d) => /^\d+ (objective|start_date|end_date|budget_rp|platform|sheet_row|mp_code|planned_views_1s|planned_views_6s) /.test(d)),
      paid: (await tx`select line_no, sheet_row, platform, buying, setup_code, planned_cost_per_view_rp::float8 cpv,
                       planned_cost_per_thruplay_rp::float8 cpt, planned_views_1s, planned_views_6s, thruplay_rate::float8 tr,
                       planned_thruplays, buying_exception, campaign_name, ad_group_name, in_linktrace, line_check
                     from paid_lines order by line_no`).map((r) => Object.values(r).map((v) => (v === null ? "" : String(v))).join(" | ")),
      codes: (await tx`select setup_code || ' line ' || line_no || ' tab row ' || sheet_row || ' ' || source || ' in_linktrace ' || in_linktrace
                         || ' ' || coalesce(campaign_name, '-') || ' ' || coalesce(ad_group_name, '-') as c from paid_line_codes order by 1`).map((r) => r.c),
      pieces: diff(v07.pieces, await rowsOf(tx, "pieces", "content_code")),
      boosted: (await tx`select right(content_code, 4) || ':' || coalesce(paid_line_no::text, '-') as b from pieces where boosted order by 1`).map((r) => r.b),
      issues: await openIssues(tx),
      read: (await tx`select workbook_version, result from sheet_reads where mp_code = ${MP} order by id desc limit 1`)[0],
    };
  });
  check("v0.8 campaigns: workbook_version and the ThruPlay plan only (I12, N12, AA62, S12)", got.campaigns, [
    `${MP} paid_thruplay_target 400000`, `${MP} planned_cost_per_thruplay_rp 80`, `${MP} thruplay_plan 325000`,
    `${MP} thruplay_rate 0.25`, `${MP} workbook_version "0.8"`,
  ]);
  check("v0.8 creators: the same as the v0.7 copy", got.creators, []);
  check("v0.8 paid lines: line, row, platform, buying, setup_code, cost per view, cost per ThruPlay, 1-second and 6-second views, ThruPlay rate, ThruPlays, exception, names, in_linktrace, check", got.paid, [
    "1 | 32 | tiktok | CPV | DP-2701-903-S01 | 50 |  | 1600000 | 400000 |  |  |  |  |  | true | OK",
    "2 | 33 | instagram | CPV | DP-2701-903-S02 |  | 80 | 1000000 |  | 0.25 | 250000 |  |  |  | true | OK",
    "4 | 35 | instagram | RF |  | 10 |  | 300000 |  | 0.25 | 75000 |  |  |  | false | OK",
  ]);
  check("v0.8 paid lines: every other column the same as the v0.7 copy", got.paidOther, []);
  check("v0.8 paid_line_codes: two rows from the LinkTrace tab; S04 is Not done, not stored", got.codes, [
    "DP-2701-903-S01 line 1 tab row 18 linktrace tab in_linktrace true [01/27] DP-2701-903-S01_ID_DemoBisc_CrunchWeek_TT_CPV DP-2701-903-S01_F18-34|Snacks|Java|Feed",
    "DP-2701-903-S02 line 2 tab row 19 linktrace tab in_linktrace true [01/27] DP-2701-903-S02_ID_DemoBisc_CrunchWeek_IG_CPV DP-2701-903-S02_F18-34|Snacks|Java|Reels",
  ]);
  check("v0.8 pieces: only paid_line as typed (Line nn); paid_line_no 1, 2, 2 and empty for Line 09", got.pieces, [
    'KC-2701-902-C001 paid_line "Line 01"', 'KC-2701-902-C005 paid_line "Line 02"', 'KC-2701-902-C007 paid_line "Line 02"',
    'KC-2701-902-C015 paid_line "Line 09"',
  ]);
  check("v0.8 paid_line_no on the boosted pieces (Line 09 names no line)", got.boosted, ["C001:1", "C005:2", "C007:2", "C015:-"]);
  check("v0.8 open issues: setup_not_in_linktrace DP-2701-903-S04 not raised, no_setup_code Line 04 raised, every other the same",
    [v07.issues.filter((i) => !got.issues.includes(i)), got.issues.filter((i) => !v07.issues.includes(i))],
    [["setup_not_in_linktrace: DP-2701-903-S04"], ["no_setup_code: Line 04"]]);
  check("v0.8 sheet_reads: read ok, workbook_version 0.8", [got.read.result, got.read.workbook_version], ["ok", "0.8"]);

  // The five variations of section 8, each on its own copy of the v0.8 file.
  const cell = (g: Cell[][], row: number, col: string, v: Cell) => {
    while (g.length < row) g.push([]);
    const r = g[row - 1];
    while (r.length <= colIndex(col)) r.push("");
    r[colIndex(col)] = v;
  };
  const variation = async (change: (s: SheetData) => void, extra: Partial<SheetReaderOptions> = {}) => {
    const s = await v08Sheet();
    change(s);
    return trialOn(sql, async (tx) => {
      await run(tx, fixtureSheets({ [A]: s, [C]: `sheets/${C}.json` }), day, extra);
      return {
        lines: (await tx`select line_no || ':' || coalesce(setup_code, '-') || ':' || in_linktrace as l from paid_lines order by line_no`).map((r) => r.l),
        codes: (await tx`select setup_code || ':line ' || line_no || ':' || in_linktrace as c from paid_line_codes order by 1`).map((r) => r.c),
        issues: (await openIssues(tx)).filter((i) => /^(setup_not_in_linktrace|no_setup_code): |^sheet_not_read: MP-2701-901$/.test(i)),
        read: (await tx`select result, reason from sheet_reads where mp_code = ${MP} order by id desc limit 1`)[0],
      };
    });
  };
  const LT = 5; // the LinkTrace tab's range (LinkTrace!A1:M1000)
  let v = await variation((s) => cell(s.ranges[LT], 20, "J", "Done"));
  check("v0.8 variation: LinkTrace tab row 20 (DP-2701-903-S04) J Done: stored on line 4, not in LinkTrace; setup_not_in_linktrace, no no_setup_code",
    [v.lines, v.codes, v.issues], [["1:DP-2701-903-S01:true", "2:DP-2701-903-S02:true", "4:DP-2701-903-S04:false"],
      ["DP-2701-903-S01:line 1:true", "DP-2701-903-S02:line 2:true", "DP-2701-903-S04:line 4:false"], ["setup_not_in_linktrace: DP-2701-903-S04"]]);
  const s03 = { ...ltRows().find((r) => r.code === "DP-2701-903-S01")!, code: "DP-2701-903-S03" };
  v = await variation(
    (s) => ["Set-up code", "DP-2701-903-S03", "Social plan", "32", "", "", "", "", "New", "Done"].forEach((x, i) => cell(s.ranges[LT], 21, "ABCDEFGHIJ"[i], x)),
    { linkTrace: { rows: async () => [...ltRows(), s03] } },
  );
  check("v0.8 variation: a second tab row for line 1 (DP-2701-903-S03, in LinkTrace): line 1 has two codes, setup_code stays DP-2701-903-S01",
    [v.lines[0], v.codes.filter((c) => c.includes("line 1:"))], ["1:DP-2701-903-S01:true", ["DP-2701-903-S01:line 1:true", "DP-2701-903-S03:line 1:true"]]);
  v = await variation((s) => cell(s.ranges[1], 48, "B", "Planning"));
  check("v0.8 variation: Campaign B48 Planning: no no_setup_code", v.issues, []);
  v = await variation((s) => cell(s.ranges[0], 1, "A", String(s.ranges[0][0][0]).replace("version 0.8", "version 1.0")));
  check("v0.8 variation: Flow A1 says version 1.0: not read", [v.read.result, v.read.reason], ["not read", "not read: workbook version 1.0 is not 0.6, 0.7, 0.8 or 0.9"]);
  v = await variation((s) => cell(s.ranges[2], 23, "O", "Set-up code (made here)"));
  check("v0.8 variation: Social plan O23 has the v0.7 label: not read", [v.read.result, v.read.reason],
    ["not read", "not read: Social plan O23 says Set-up code (made here), expected Paid line (number)"]);
}

async function main() {
  const sql = connect(process.env.DATABASE_URL!, { max: 1, prepare: false });
  const admin = postgres(process.env.ADMIN_URL!, { max: 1, onnotice: () => {} });
  try {
    await admin`insert into code_site_test.kolinks_codes ${admin(ltRows() as unknown as Record<string, unknown>[])}`;
    // Step 4h-11: LinkTrace's placements with their ad previews (invented). One good link, one that is not https, one
    // for a piece nobody holds, one placement with no link yet.
    await admin`create table code_site_test.kolinks_placements (setup_code text, content_code text, ad_group_name text,
                  set_up_at timestamptz, preview_link text, paid_line_code text, planned boolean, outside text, placed_at timestamptz)`;
    await admin`grant select on code_site_test.kolinks_placements to kol_report_test_app`;
    // The paid lines are those of Pieces AD, so the known totals stand (step T-15).
    await admin`insert into code_site_test.kolinks_placements values
      ('DP-2701-903-A01', 'KC-2701-902-C001', 'DP-2701-903-A01_F18-34|Snacks|Java|Feed', '2027-01-09 20:30+00', 'https://example.com/preview/a01-c001', 'DP-2701-903-S01', true, null, '2027-01-09 10:00+00'),
      ('DP-2701-903-A02', 'KC-2701-902-C001', 'DP-2701-903-A02_F18-34|Snacks|Java|Feed_budget split', null, 'http://example.com/not-https', 'DP-2701-903-S01', false, null, '2027-01-09 11:00+00'),
      ('DP-2701-903-A01', 'KC-2701-999-C001', 'x', null, 'https://example.com/preview/unknown-piece', 'DP-2701-903-S01', false, null, '2027-01-09 12:00+00'),
      ('DP-2701-903-A03', 'KC-2701-902-C005', 'x', null, null, 'DP-2701-903-S02', false, null, '2027-01-09 13:00+00')`;
    await admin.end();
    process.env.LINKTRACE_SCHEMA = "code_site_test";
    const seed = readSeed();

    const run = (tx: postgres.TransactionSql, sheets: SheetSource, day: string, extra: Partial<SheetReaderOptions> = {}) =>
      runSheetReader(tx, { trigger: "timer", now: wib(day), sheets, linkTrace: dbLinkTrace(tx), ...extra });
    const sheetsFor = (m: number, a?: string | SheetData) =>
      fixtureSheets({ [A]: a ?? `sheets/${A}-morning-${m}.json`, [C]: `sheets/${C}.json` });
    /** Every row of the plan tables and the issues, without the times a run sets (created_at, updated_at, ids). */
    const snap = async (tx: postgres.Sql | postgres.TransactionSql) => {
      const [{ h }] = await tx`select md5(string_agg(t, '|' order by t)) as h from (
        select (to_jsonb(x) - 'created_at' - 'updated_at')::text t from campaigns x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from creators x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from paid_lines x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from paid_line_codes x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from pieces x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at' - 'id')::text from issues x) s`;
      return h as string;
    };
    const plan = async (tx: postgres.Sql | postgres.TransactionSql) => {
      const [{ h }] = await tx`select md5(string_agg(t, '|' order by t)) as h from (
        select (to_jsonb(x) - 'created_at' - 'updated_at' - 'last_read_at' - 'last_read_result')::text t from campaigns x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from creators x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from paid_lines x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from paid_line_codes x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from pieces x) s`;
      return h as string;
    };
    const counts = async () =>
      (await sql`select rows_added, rows_changed, rows_dropped, rows_refused from sheet_reads where mp_code = ${MP}
                 order by id desc limit 1`)[0];

    for (const { m, day } of MORNINGS) {
      console.log(`   Morning ${m} (${day}, 00:05 WIB)`);
      // The readings the fetcher left on the earlier mornings: reading dates up to two days before this morning.
      const readings = seed.tables.post_readings.filter((r) => (r.reading_date as string) <= addDays(day, -2));
      await sql`delete from post_readings`;
      if (readings.length) await sql`insert into post_readings ${sql(readings.map((r) => ({ ...r, raw: sql.json(r.raw as postgres.JSONValue) })))}`;
      const out = await sql.begin(async (tx) => {
        if (!(await tryJobLock(tx, "sheet_reader"))) throw new Error("lock held");
        return run(tx, sheetsFor(m), day);
      });
      check(`morning ${m} job result`, out, { result: "partial", detail: "3 campaigns: 1 read, 1 not read, 1 no sheet linked" });
      check(`morning ${m} sheet_reads counts for ${MP} (added, changed, dropped, refused)`, Object.values(await counts()),
        m === 1 ? [27, 0, 0, 2] : m === 2 ? [0, 0, 0, 2] : [0, 1, 1, 2]);
      // Run twice (G10, KNOWN-TOTALS section 5): same inputs and the same "now" change no row; the only table a second
      // run adds to is sheet_reads, one row per campaign read or not read (ruling R2; job_runs is the runner's).
      const before = await snap(sql);
      const again = await sql.begin(async (tx) => {
        const n0 = (await tx`select count(*)::int n from sheet_reads`)[0].n;
        await run(tx, sheetsFor(m), day);
        const v = [await snap(tx), (await tx`select count(*)::int n from sheet_reads`)[0].n - n0];
        throw Object.assign(new Rollback(), { v });
      }).catch((e) => (e instanceof Rollback ? (e as Rollback & { v: unknown[] }).v : Promise.reject(e)));
      check(`morning ${m} run twice leaves the same rows; sheet_reads gains one row per campaign (R2: MP-2701-901, MP-2701-921)`, again, [before, 2]);

      if (m === 1) {
        // The sheet cases, each on its own copy of morning 1, read the next morning: not read, yesterday's plan stays.
        const kept = await plan(sql);
        for (const c of ["S1", "S2", "S3", "S4", "S5", "S6", "Google 403"]) {
          const got = await sql.begin(async (tx) => {
            const o = await run(tx, sheetsFor(1, sheetCase(c)), "2027-01-14");
            const [r] = await tx`select result, reason from sheet_reads where mp_code = ${MP} order by id desc limit 1`;
            const [i] = await tx`select detail from issues where kind = 'sheet_not_read' and subject = ${MP} and resolved_at is null`;
            const [cm] = await tx`select last_read_result from campaigns where mp_code = ${MP}`;
            throw Object.assign(new Rollback(), { v: [o.result, r.result, r.reason === i?.detail && r.reason === cm.last_read_result, (await plan(tx)) === kept, r.reason] });
          }).catch((e) => (e instanceof Rollback ? (e as Rollback & { v: unknown[] }).v : Promise.reject(e)));
          check(`sheet case ${c}: not read, issue and campaign say why, plan kept`, got.slice(0, 4), ["partial", "not read", true, true]);
          console.log(`         reason: ${got[4]}`);
        }
        await version08(sql, run);
      }
    }

    console.log("   After the third morning, against test/KNOWN-TOTALS.md section 1 and test/seed/test-campaign.json");
    const n = async (t: string) => (await sql`select count(*)::int as n from ${sql(t)}`)[0].n;
    check("rows: campaigns, creators, paid_lines, paid_line_codes, pieces", [await n("campaigns"), await n("creators"), await n("paid_lines"), await n("paid_line_codes"), await n("pieces")], [1, 4, 3, 3, 20]);
    check("sheet_reads", (await sql`select mp_code || ' ' || result || coalesce(': ' || reason, '') as r, count(*)::int as n from sheet_reads group by 1 order by 1`).map((r) => `${r.r} x${r.n}`),
      [`${MP} ok x3`, "MP-2701-921 not read: not read: workbook version 0.5 is not 0.6, 0.7, 0.8 or 0.9 x3"]);
    const T = seed.tables;
    const same = async (table: string, key: string, skip: string[]) => {
      const rows = await sql`select to_jsonb(t) as j from ${sql(table)} t order by ${sql(key)}`;
      const want = [...T[table]].sort((a, b) => String(a[key]).localeCompare(String(b[key])));
      const cols = Object.keys(want[0]).filter((c) => !skip.includes(c));
      const pick = (r: Record<string, unknown>) => Object.fromEntries(cols.map((c) => [c, r[c] ?? null]));
      const bad = want.map((w, i) => [w[key], JSON.stringify(pick(rows[i]?.j ?? {})) === JSON.stringify(pick(w))] as const).filter((x) => !x[1]);
      check(`${table} equal the seed (${cols.length} columns${skip.length ? `; not ${skip.join(", ")}` : ""})`, bad.length ? bad.map((b) => b[0]) : rows.length, want.length);
    };
    await same("campaigns", "mp_code", ["is_test_data", "last_read_at", "first_seen_at"]);
    await same("creators", "creator_key", []);
    await same("paid_lines", "setup_code", []);
    await same("paid_line_codes", "setup_code", []);
    await same("pieces", "content_code", ["platform_post_id"]);
    const [cm] = await sql`select first_seen_at, last_read_at, last_read_result, visible_to_brand, is_test_data from campaigns`;
    check("campaign first seen on morning 1, last read on morning 3, ok, not visible to the brand, not test data",
      [cm.first_seen_at.toISOString(), cm.last_read_at.toISOString(), cm.last_read_result, cm.visible_to_brand, cm.is_test_data],
      [wib("2027-01-13").toISOString(), wib("2027-01-15").toISOString(), "ok", false, false]);
    const open = (await sql`select kind || ': ' || subject as k from issues where resolved_at is null order by 1`).map((r) => r.k);
    check("open issues: numbers 1 to 18 of the known totals (the sheet reader's)", open, [
      "bad_link: KC-2701-902-C012", "bad_link: KC-2701-902-C013", "bad_link: KC-2701-902-C014",
      "boost_paid_line_unknown: KC-2701-902-C015", "code_does_not_match_row: Pieces row 22",
      "code_does_not_match_row: Social plan row 34", "creator_differs: KC-2701-902-C016",
      "creator_not_approved: KC-2701-902-C011", "dropped: KC-2701-902-C010", "link_differs: KC-2701-902-C004",
      "link_only_in_sheet: KC-2701-902-C003", "missing_from_sheet: KC-2701-902-C019", "no_sheet_linked: MP-2701-911",
      "not_in_linktrace: KC-2701-902-C017", "posted_no_link: KC-2701-902-C009", "posted_no_link: KC-2701-902-C021",
      "setup_not_in_linktrace: DP-2701-903-S04", "sheet_not_read: MP-2701-921",
    ]);
    check("issues first seen: morning 1, except dropped and missing from sheet (morning 3)",
      (await sql`select string_agg(distinct first_seen::text || ' ' || case when kind in ('dropped','missing_from_sheet') then 'm3' else 'm1' end, ', ') as s from issues`)[0].s,
      "2027-01-13 m1, 2027-01-15 m3");
    check("no issue closed over the three mornings", await n("issues") - open.length, 0);
    const kept = await snap(sql);

    console.log("   Further cases (each rolled back)");
    const trial = <T,>(fn: (tx: postgres.TransactionSql) => Promise<T>) =>
      sql.begin(async (tx) => { throw Object.assign(new Rollback(), { v: await fn(tx) }); })
        .catch((e) => (e instanceof Rollback ? (e as Rollback & { v: T }).v : Promise.reject(e)));
    check("G15: a campaign marked test data is never read", await trial(async (tx) => {
      await tx`update campaigns set is_test_data = true`;
      const before = await plan(tx);
      const o = await run(tx, sheetsFor(1), "2027-01-16");
      const reads = (await tx`select count(*)::int n from sheet_reads where mp_code = ${MP}`)[0].n;
      return [o.detail, reads, (await plan(tx)) === before];
    }), ["3 campaigns: 0 read, 1 not read, 1 no sheet linked, 1 skipped (completed or test data)", 3, true]);
    check("4.1.2: a completed campaign is skipped by the timer, read on a Refresh click on it", await trial(async (tx) => {
      await tx`update campaigns set state = 'completed'`;
      const t = await run(tx, sheetsFor(3), "2027-01-16");
      const r = await run(tx, sheetsFor(3), "2027-01-16", { trigger: "refresh", onlyMp: MP });
      const last = (await tx`select trigger, result from sheet_reads order by id desc limit 1`)[0];
      return [t.detail, r.detail, last.trigger, last.result];
    }), ["3 campaigns: 0 read, 1 not read, 1 no sheet linked, 1 skipped (completed or test data)", "1 campaigns: 1 read, 0 not read, 0 no sheet linked", "refresh", "ok"]);
    check("G11: a campaign whose read fails keeps its plan; the others go on", await trial(async (tx) => {
      const broken: SheetSource = { read: async (id) => { if (id === A) throw new Error("socket hang up"); return fixtureSheets({ [C]: `sheets/${C}.json` }).read(id); } };
      const before = await plan(tx);
      const o = await run(tx, broken, "2027-01-16");
      const i = (await tx`select detail from issues where kind = 'sheet_not_read' and subject = ${MP} and resolved_at is null`)[0]?.detail;
      const c = (await tx`select count(*)::int n from sheet_reads where mp_code = 'MP-2701-921'`)[0].n;
      return [o.result, i, c, (await plan(tx)) === before];
    }), ["partial", "not read: the sheet reader failed (socket hang up)", 4, true]);
    check("4.5: issues that no longer come up are closed (morning 1's sheet read again on 16 January)", await trial(async (tx) => {
      await run(tx, sheetsFor(1), "2027-01-16");
      return (await tx`select kind || ': ' || subject as k from issues where resolved_at is not null order by 1`).map((r) => r.k);
    }), ["dropped: KC-2701-902-C010", "missing_from_sheet: KC-2701-902-C019"]);
    // T-16: the campaigns never stored (MP-2701-911 has no sheet, MP-2701-921 is refused). LinkTrace is given as rows.
    const unreadOpen = async (tx: postgres.TransactionSql) =>
      (await tx`select kind || ': ' || mp_code as k from issues where resolved_at is null and mp_code <> ${MP} order by 1`).map((r) => r.k).join(", ");
    const lt = (change: (r: LtRow) => LtRow | null) => ({ rows: async () => ltRows().map(change).filter((r): r is LtRow => !!r) });
    check("T-16: a campaign never stored: once its sheet is linked, 'no sheet linked' closes; the refusal takes its place", await trial(async (tx) => {
      await run(tx, sheetsFor(3), "2027-01-16", { linkTrace: lt((r) => (r.code === "MP-2701-911" ? { ...r, google_sheet_url: `https://docs.google.com/spreadsheets/d/${C}/edit` } : r)) });
      return unreadOpen(tx);
    }), "sheet_not_read: MP-2701-911, sheet_not_read: MP-2701-921");
    check("T-16: a campaign never stored and no longer live in LinkTrace has its issue closed", await trial(async (tx) => {
      await run(tx, sheetsFor(3), "2027-01-16", { linkTrace: lt((r) => (r.code === "MP-2701-921" ? { ...r, state: "cancelled" } : r)) });
      return unreadOpen(tx);
    }), "no_sheet_linked: MP-2701-911");
    check("T-16: a Refresh of one campaign closes nothing of the others; a stored campaign no longer live keeps its issues (T-20)", await trial(async (tx) => {
      const n0 = (await tx`select count(*)::int n from issues where resolved_at is null`)[0].n;
      await run(tx, sheetsFor(3), "2027-01-15", { trigger: "refresh", onlyMp: MP });
      const n1 = (await tx`select count(*)::int n from issues where resolved_at is null`)[0].n;
      await run(tx, sheetsFor(3), "2027-01-15", { linkTrace: lt((r) => (r.code === MP ? { ...r, state: "cancelled" } : r)) });
      const n2 = (await tx`select count(*)::int n from issues where resolved_at is null`)[0].n;
      return [n0 === n1, n1 === n2];
    }), [true, true]);
    check("T-16: the screen at all clients shows both and counts LinkTrace's live campaigns; below it, and for the brand, nothing new", await trial(async (tx) => {
      const now = new Date();
      await runSheetReader(tx, { trigger: "timer", now, sheets: sheetsFor(3), linkTrace: dbLinkTrace(tx) });
      await tx`insert into job_runs (job, trigger, started_at, finished_at, result, detail) values ('sheet_reader', 'timer', ${now}, ${now}, 'partial', 'x')`;
      await tx`update campaigns set visible_to_brand = true`;
      const q = tx as unknown as postgres.Sql;
      const [c] = await tx`select client, brand from campaigns`;
      const see = (d: Awaited<ReturnType<typeof loadDashboard>>) => [d.strip[0]?.text ?? "", d.attention.filter((a) => /MP-2701-9[12]1/.test(a.sub)).map((a) => a.title).join(", ")];
      const all = see(await loadDashboard(readSelection({}), q));
      const one = see(await loadDashboard(readSelection({ client: c.client }), q));
      const brand = await loadDashboard(readSelection({}), q, { brands: [c.brand], transparentClients: [] });
      await tx`update campaigns set state = 'completed'`;
      const none = await loadDashboard(readSelection({}), q);
      return [all, one, [brand.campaigns.length, brand.strip.length, brand.attention.length], [none.campaigns.length, see(none)[1]]];
    }), [["1 of 3 sheets read; job partial", "No sheet linked in LinkTrace, Sheet not read today"], ["1 of 1 sheets read; job partial", ""], [1, 0, 0],
      [0, "No sheet linked in LinkTrace, Sheet not read today"]]);
    check("R9: a piece that leaves the sheet with no reading is deleted", await trial(async (tx) => {
      await tx`delete from post_readings where content_code = 'KC-2701-902-C019'`;
      await run(tx, sheetsFor(3), "2027-01-16");
      return (await tx`select count(*)::int n from pieces where content_code = 'KC-2701-902-C019'`)[0].n;
    }), 0);
    check("3.2: a creator no longer Approved with readings stays, with an issue; without readings is deleted", await trial(async (tx) => {
      const s = (await sheetsFor(3).read(A));
      s.ranges[3][24 - 22][24] = "Waiting client"; // KOL grid Y24: tt_bravo
      s.ranges[3][26 - 22][24] = "Waiting client"; // KOL grid Y26: ig_delta
      await tx`delete from post_readings where content_code in (select content_code from pieces where creator_key = 'ig_delta | instagram')`;
      await run(tx, fixtureSheets({ [A]: s, [C]: `sheets/${C}.json` }), "2027-01-16");
      const left = (await tx`select creator_key from creators order by 1`).map((r) => r.creator_key);
      const iss = (await tx`select subject from issues where kind = 'creator_not_approved' and resolved_at is null and subject like '%|%'`).map((r) => r.subject);
      return [left, iss];
    }), [["ig_charlie | instagram", "tt_alpha | tiktok", "tt_bravo | tiktok"], ["tt_bravo | tiktok"]]);
    check("the rolled back cases left the tables as they were", await snap(sql), kept);
    // Step 4h-11: the ad previews
    console.log("   Ad previews from LinkTrace's placements (step 4h-11)");
    const pv = await trialOn(sql, async (tx) => {
      await run(tx, sheetsFor(1), "2027-01-13");
      const first = (await tx`select content_code, setup_code, preview_link, set_up_on::text as d from piece_previews order by 1, 2`).map((r) => `${r.content_code} ${r.setup_code} ${r.preview_link} ${r.d}`);
      const missing = await dbLinkTrace(tx, "no_such_schema").previews!();
      const usable = (await tx`select count(*)::int as n from pieces`)[0].n > 0;
      // a second read with LinkTrace's view out of reach leaves the stored previews as they are
      await run(tx, sheetsFor(1), "2027-01-13", { linkTrace: { rows: () => dbLinkTrace(tx).rows(), previews: async () => null } });
      const kept = (await tx`select count(*)::int as n from piece_previews`)[0].n;
      return { first, missing, usable, kept };
    });
    check("one row per piece and ad group: https links of pieces we hold only; the set-up day in Jakarta time",
      pv.first, ["KC-2701-902-C001 DP-2701-903-A01 https://example.com/preview/a01-c001 2027-01-10"]);
    check("a view that cannot be read gives no previews and leaves the transaction usable; the stored rows stay",
      [pv.missing, pv.usable, pv.kept], [null, true, 1]);
    // Step T-15: the boost and the paid line from LinkTrace, through the real view source
    console.log("   The boost from LinkTrace (step T-15)");
    const t15 = await trialOn(sql, async (tx) => {
      const pieces = async () => (await tx`select right(content_code, 4) || ' ' || boosted || ' ' || coalesce(boost_code, '-') || ' line ' || coalesce(paid_line_no::text, '-') || ' accepts ' || placed_line_nos::text || ' ' || placed_elsewhere as p
        from pieces where content_code in ('KC-2701-902-C001', 'KC-2701-902-C002', 'KC-2701-902-C005') order by content_code`).map((r) => r.p as string);
      const source = dbLinkTrace(tx);
      const plain = await source.rows();
      const first = await run(tx, sheetsFor(1), "2027-01-13");
      const lines = await pieces();
      const again = await plan(tx);
      await run(tx, sheetsFor(1), "2027-01-13");
      const same = (await plan(tx)) === again;
      // LinkTrace decides: C002 boosted there, C005 not; C001 runs in both paid lines
      const rows = async () => plain.map((r) => (r.kind === "CONTENT" ? { ...r, boosted: r.code.endsWith("C002") ? true : r.code.endsWith("C005") ? false : null, boost_code: r.code.endsWith("C002") ? "lt-code" : null } : r));
      const base = { content_code: "KC-2701-902-C001", planned: false, placed_at: "2027-01-09T10:00:00" };
      await run(tx, sheetsFor(1), "2027-01-13", { linkTrace: { rows, placements: async () => [{ ...base, setup_code: "DP-2701-903-A02", paid_line_code: "DP-2701-903-S02", outside: "both" }] } });
      const decided = await pieces();
      const denied = await run(tx, sheetsFor(1), "2027-01-13", { linkTrace: { rows: source.rows, placements: dbLinkTrace(tx, "no_such_schema").placements } });
      await tx`insert into issues (kind, mp_code, subject, detail) values ('boost_tab_behind', ${MP}, 'x', 'LinkTrace says Yes, Pieces AB says No'),
        ('boost_mismatch', ${MP}, 'y', 'ad 1, piece not marked Boosted'), ('boost_mismatch', ${MP}, 'z', 'ad 1, set-up code S is not a code of paid line 1')`;
      const who = (await tx`select subject || ' ' || who as w from v_needs_attention where subject in ('x', 'y', 'z') order by subject`).map((r) => r.w);
      return { columns: plain.some((r) => "boosted" in r || "boost_code" in r), first: first.detail, lines, same, decided, denied: denied.detail, after: await pieces(), who };
    });
    check("a view with no boost columns leaves the boost to the workbook; the placements name the same lines as Pieces AD",
      [t15.columns, t15.first, t15.lines.map((l) => l.replace(/^(\S+ \S+) \S+/, "$1"))],
      [false, "3 campaigns: 1 read, 1 not read, 1 no sheet linked", ["C001 true line 1 accepts {1} false", "C002 false line - accepts {} false", "C005 true line 2 accepts {2} false"]]);
    check("a second read changes nothing", t15.same, true);
    check("LinkTrace's decision wins: C002 boosted with its code, C005 not; C001 runs in both, line 2 with 1 and 2 accepted",
      t15.decided.map((l) => l.replace(/^(C00[15] \S+) \S+/, "$1")), ["C001 true line 2 accepts {1,2} false", "C002 true lt-code line - accepts {} false", "C005 false line 2 accepts {} false"]);
    check("placements that cannot be read: Pieces AD again, and the job's line says so",
      [t15.denied, t15.after[0].replace(/^(\S+ \S+) \S+/, "$1")], ["3 campaigns: 1 read, 1 not read, 1 no sheet linked, LinkTrace's ad placements could not be read, so planned paid lines come from the workbook", "C001 true line 1 accepts {} false"]);
    check("who acts: tab behind and a piece not marked Boosted, the KOL Executive; another paid line, the Digital Planner",
      t15.who, ["x KOL Executive", "y KOL Executive", "z Digital Planner"]);
  } finally {
    await sql.end();
  }
  console.log(fail ? "   Some sheet reader checks failed." : "   All sheet reader checks passed.");
  process.exit(fail);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.stack : e);
  process.exit(1);
});
