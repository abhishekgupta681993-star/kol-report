// npm run test:db, section 6: the sheet reader (step 2h-2) on the three mornings of test/KNOWN-TOTALS.md, in a
// throwaway local database (guide G4), through the real LinkTrace source (a stand-in view in code_site_test) and the
// fixture sheets. Invented data only. Before each morning the readings of the earlier mornings are put in from the
// seed, as the fetcher would have left them (R9 and part 3.2 look at readings).
//   DATABASE_URL: the test login (search_path kol_report_test); ADMIN_URL: the same database as postgres, to fill the
//   stand-in view. Never pointed at the VPS or Supabase.
import postgres from "postgres";
import { connect, tryJobLock } from "../../lib/db";
import { addDays } from "../../lib/jobs/sheet-plan";
import { runSheetReader, type SheetReaderOptions } from "../../lib/jobs/sheet-reader";
import { dbLinkTrace, type SheetData, type SheetSource } from "../../lib/jobs/sheet-sources";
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

async function main() {
  const sql = connect(process.env.DATABASE_URL!, { max: 1, prepare: false });
  const admin = postgres(process.env.ADMIN_URL!, { max: 1, onnotice: () => {} });
  try {
    await admin`insert into code_site_test.kolinks_codes ${admin(ltRows() as unknown as Record<string, unknown>[])}`;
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
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from pieces x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at' - 'id')::text from issues x) s`;
      return h as string;
    };
    const plan = async (tx: postgres.Sql | postgres.TransactionSql) => {
      const [{ h }] = await tx`select md5(string_agg(t, '|' order by t)) as h from (
        select (to_jsonb(x) - 'created_at' - 'updated_at' - 'last_read_at' - 'last_read_result')::text t from campaigns x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from creators x
        union all select (to_jsonb(x) - 'created_at' - 'updated_at')::text from paid_lines x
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
      }
    }

    console.log("   After the third morning, against test/KNOWN-TOTALS.md section 1 and test/seed/test-campaign.json");
    const n = async (t: string) => (await sql`select count(*)::int as n from ${sql(t)}`)[0].n;
    check("rows: campaigns, creators, paid_lines, pieces", [await n("campaigns"), await n("creators"), await n("paid_lines"), await n("pieces")], [1, 4, 3, 20]);
    check("sheet_reads", (await sql`select mp_code || ' ' || result || coalesce(': ' || reason, '') as r, count(*)::int as n from sheet_reads group by 1 order by 1`).map((r) => `${r.r} x${r.n}`),
      [`${MP} ok x3`, "MP-2701-921 not read: not read: workbook version 0.5 is not 0.6 or 0.7 x3"]);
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
