// Job 1, the sheet reader (docs/SPEC-DATA-JOBS.md part 4): at 00:05 and on a Refresh click it reads each KOL
// campaign's Google Sheet into campaigns, creators, paid_lines, paid_line_codes and pieces, logs sheet_reads, and raises and closes its
// issues (part 8). The reading of one sheet is lib/jobs/sheet-plan.ts; this file chooses the campaigns (4.1) and
// writes (4.5). Each campaign is written inside its own savepoint, so one campaign's failure leaves its last good
// state and never stops the others (G10, G11). Test campaigns are never touched (G15). Then the merge starts
// (scripts/run-job.ts, JOBS["sheet-reader"].then).
import type postgres from "postgres";
import templateHeaders from "../../test/fixtures/template-headers.json";
import templateHeaders08 from "../../test/fixtures/template-headers-v0.8.json";
import templateHeaders08Release from "../../test/fixtures/template-headers-v0.8-release.json";
import templateHeaders09 from "../../test/fixtures/template-headers-v0.9.json";
import { raiseIssues as raise, type Issue } from "./issues";
import { codeKey, dropPrivateColumns, jakartaDate, planFromSheet, sheetFileId, type Headers } from "./sheet-plan";
import { previewRows } from "./previews";
import { dbLinkTrace, googleSheets, SheetUnreadable, type LinkTraceSource, type LtPlacement, type LtRow, type SheetSource } from "./sheet-sources";
import type { JobOutcome, Trigger } from "./index";

type Tx = postgres.TransactionSql;

export type SheetReaderOptions = {
  trigger: Trigger;
  /** The moment of the run; its Jakarta date is the run's day (G3). */
  now?: Date;
  sheets?: SheetSource;
  linkTrace?: LinkTraceSource;
  headers?: Headers;
  headers08?: Headers;
  headers08Release?: Headers;
  headers09?: Headers;
  /** A Refresh click on one campaign: only that one is read, even when completed (4.1.2). */
  onlyMp?: string;
};

const RAISED_BY = "sheet_reader";
const raiseIssues = (tx: Tx, mp: string, issues: Issue[], day: string) => raise(tx, mp, RAISED_BY, issues, day);

const CAMPAIGN_COLS = [
  "mp_code", "kc_code", "dp_code", "st_code", "client", "brand", "brand_short", "title", "start_date", "end_date",
  "state", "live_on", "impressions_target", "organic_views_target", "paid_views_target", "paid_6s_target",
  "organic_share_min", "pace_band", "creator_budget_rp", "paid_budget_rp", "organic_er_target", "sheet_file_id",
  "workbook_version", "thruplay_rate", "paid_thruplay_target", "thruplay_plan", "planned_cost_per_thruplay_rp",
];
const CREATOR_COLS = [
  "mp_code", "creator_key", "handle", "platform", "followers", "tier", "size_group", "planned_views",
  "planned_engagements", "client_cost_rp", "sheet_row",
];
const PAID_LINE_COLS = [
  "mp_code", "line_no", "setup_code", "platform", "objective", "start_date", "end_date", "budget_rp",
  "planned_cost_per_view_rp", "planned_cost_per_thruplay_rp", "planned_views_1s", "planned_views_6s", "buying",
  "buying_exception", "thruplay_rate", "planned_thruplays", "line_check", "campaign_name", "ad_group_name",
  "in_linktrace", "sheet_row",
];
const PAID_LINE_CODE_COLS = [
  "setup_code", "mp_code", "line_no", "in_linktrace", "campaign_name", "ad_group_name", "source", "sheet_row",
];
// Every column of 3.4 but platform_post_id, which the fetcher sets.
const PIECE_COLS = [
  "content_code", "mp_code", "creator_key", "piece_no", "platform", "format", "duration_s", "brand_at_s",
  "planned_views", "posting_due", "date_posted", "post_link", "link_source", "link_state", "lt_state", "match_state",
  "boosted", "boost_code", "paid_line", "paid_line_no", "creative_name", "day7_views", "day7_eng", "day14_views", "day14_eng",
  "client_cost_rp", "dropped", "dropped_on", "proof_link", "stop_date", "sheet_row", "set_up_on", "set_up_tracked",
  "placed_line_nos", "placed_elsewhere",
];

type Row = Record<string, unknown>;

/**
 * Inserts each row, or updates it when a stored row with its key differs in any column given. A row that is the
 * same is left alone, updated_at included, so a second run changes nothing (G10). Counts what was added and changed.
 */
async function upsert(tx: Tx, table: string, key: string[], cols: string[], rows: Row[]) {
  const rest = cols.filter((c) => !key.includes(c));
  const q = (c: string) => `"${c}"`;
  const set = rest.map((c) => `${q(c)} = excluded.${q(c)}`).join(", ");
  const mine = rest.map((c) => `${q(table)}.${q(c)}`).join(", ");
  const theirs = rest.map((c) => `excluded.${q(c)}`).join(", ");
  let added = 0;
  let changed = 0;
  for (const row of rows) {
    const res = await tx`
      insert into ${tx(table)} ${tx(row, cols)}
      on conflict (${tx(key)}) do update set ${tx.unsafe(set)}, updated_at = now()
      where (${tx.unsafe(mine)}) is distinct from (${tx.unsafe(theirs)})
      returning (xmax = 0) as inserted`;
    if (!res.length) continue;
    if (res[0].inserted) added++;
    else changed++;
  }
  return { added, changed };
}

/** Closes this job's open issues for a campaign that did not come up again (4.5). Test rows are never touched. */
async function closeOthers(tx: Tx, mp: string, keep: string[], now: Date) {
  await tx`
    update issues set resolved_at = ${now}, updated_at = now()
    where raised_by = ${RAISED_BY} and mp_code = ${mp} and resolved_at is null and not is_test_data
      and not ((kind || '|' || subject) = any(${keep}))`;
}

/**
 * T-16 (4.5, part 8): a campaign never stored has no good read to close its issues. After each run its "no sheet linked"
 * or "sheet not read" stays open only while it is what this run found; both close once LinkTrace no longer lists the
 * campaign as live. A Refresh click on one campaign (only) looks at that one alone. Stored campaigns are not touched.
 */
async function closeUnstored(tx: Tx, mps: LtRow[], only: string | undefined, now: Date) {
  const keep = mps.map((m) => `${m.code}|${sheetFileId(m.google_sheet_url) ? "sheet_not_read" : "no_sheet_linked"}`);
  await tx`
    update issues i set resolved_at = ${now}, updated_at = now()
    where i.raised_by = ${RAISED_BY} and i.kind in ('no_sheet_linked', 'sheet_not_read') and i.resolved_at is null
      and not i.is_test_data and i.mp_code is not null
      and (${only ?? null}::text is null or lower(i.mp_code) = lower(${only ?? null}::text))
      and not exists (select 1 from campaigns c where c.mp_code = i.mp_code)
      and not (i.mp_code || '|' || i.kind = any(${keep}::text[]))`;
}

type Result = "read" | "not read" | "no sheet" | "failed";

async function readOne(tx: Tx, mp: LtRow, lt: Map<string, LtRow>, placements: Map<string, LtPlacement[]> | undefined, o: Required<Omit<SheetReaderOptions, "onlyMp">>): Promise<Result> {
  const now = o.now;
  const today = jakartaDate(now);
  const started = new Date();
  const fileId = sheetFileId(mp.google_sheet_url);

  // 4.1.3: no sheet linked. Any stored plan stays.
  if (!fileId) {
    await raiseIssues(tx, mp.code, [{ kind: "no_sheet_linked", subject: mp.code, detail: null }], today);
    return "no sheet";
  }

  let sheet = null;
  let reason: string | null = null;
  try {
    sheet = dropPrivateColumns(await o.sheets.read(fileId)); // G7: private cells cleared on arrival
  } catch (e) {
    if (!(e instanceof SheetUnreadable)) throw e;
    reason = `not read: ${e.message}`;
  }

  const [dropRows, linkRows] = await Promise.all([
    tx`select content_code, dropped_on from pieces where mp_code = ${mp.code} and dropped and dropped_on is not null`,
    tx`select p.post_link, p.content_code, p.mp_code from pieces p join campaigns c on c.mp_code = p.mp_code
       where p.mp_code <> ${mp.code} and p.post_link is not null and not c.is_test_data
         and c.state is distinct from 'completed'`,
  ]);
  const otherLinks = new Map<string, string[]>();
  for (const r of linkRows) otherLinks.set(r.post_link, [...(otherLinks.get(r.post_link) ?? []), `${r.content_code} (${r.mp_code})`]);
  const plan = sheet
    ? planFromSheet(sheet, {
        mp, lt, headers: o.headers, headers08: o.headers08, headers08Release: o.headers08Release, headers09: o.headers09, today, otherLinks, placements,
        droppedBefore: new Map(dropRows.map((r) => [r.content_code as string, r.dropped_on as string])),
      })
    : ({ ok: false, reason: reason!, version: null } as const);

  // 4.3: a sheet that fails a check is not read; yesterday's plan stays.
  if (!plan.ok) {
    await tx`update campaigns set last_read_at = ${now}, last_read_result = ${plan.reason}, updated_at = now()
             where mp_code = ${mp.code} and not is_test_data`;
    await tx`insert into sheet_reads (mp_code, started_at, finished_at, trigger, result, reason, workbook_version)
             values (${mp.code}, ${started}, ${new Date()}, ${o.trigger === "refresh" ? "refresh" : "timer"}, 'not read',
                     ${plan.reason}, ${plan.version})`;
    await raiseIssues(tx, mp.code, [{ kind: "sheet_not_read", subject: mp.code, detail: plan.reason }], today);
    return "not read";
  }

  // 4.5: write, in this campaign's savepoint
  const issues = [...plan.issues];
  const c = plan.campaign as unknown as Row;
  await tx`
    insert into campaigns ${tx({ ...c, first_seen_at: now }, [...CAMPAIGN_COLS, "first_seen_at"])}
    on conflict (mp_code) do update set ${tx.unsafe(CAMPAIGN_COLS.slice(1).map((k) => `"${k}" = excluded."${k}"`).join(", "))},
      updated_at = now()
    where (${tx.unsafe(CAMPAIGN_COLS.slice(1).map((k) => `campaigns."${k}"`).join(", "))})
      is distinct from (${tx.unsafe(CAMPAIGN_COLS.slice(1).map((k) => `excluded."${k}"`).join(", "))})`;
  await tx`update campaigns set last_read_at = ${now}, last_read_result = 'ok' where mp_code = ${mp.code}`;

  let added = 0;
  let changed = 0;
  let dropped = 0;
  const count = (r: { added: number; changed: number }) => {
    added += r.added;
    changed += r.changed;
  };

  // Creators (3.2): a creator no longer Approved is deleted, unless one of its pieces has a reading.
  count(await upsert(tx, "creators", ["mp_code", "creator_key"], CREATOR_COLS, plan.creators as unknown as Row[]));
  const keepCreators = plan.creators.map((r) => r.creator_key);
  const goneCreators = await tx`
    select c.creator_key,
      exists (select 1 from pieces p join post_readings pr on pr.content_code = p.content_code
              where p.mp_code = c.mp_code and p.creator_key = c.creator_key) as has_readings
    from creators c where c.mp_code = ${mp.code} and not (c.creator_key = any(${keepCreators}))`;
  for (const g of goneCreators) {
    if (g.has_readings) {
      issues.push({ kind: "creator_not_approved", subject: g.creator_key, detail: "no longer Approved on the KOL grid; kept, as its pieces have readings" });
    } else {
      await tx`delete from creators where mp_code = ${mp.code} and creator_key = ${g.creator_key}`;
      dropped++;
    }
  }

  // Paid lines (3.3), keyed by campaign and line number (spec 0.9). A set-up code is unique across lines, so a stored
  // line whose code is about to change gives it up first: a code that moves to another line, or a line read from a
  // v0.7 copy and then a v0.8 copy, can never meet its old row. The upsert then counts the line as changed.
  const lineNos = plan.paidLines.map((l) => l.line_no);
  const gone = await tx`delete from paid_lines where mp_code = ${mp.code} and not (line_no = any(${lineNos})) returning line_no`;
  dropped += gone.length;
  for (const l of plan.paidLines) {
    await tx`update paid_lines set setup_code = null
             where setup_code is not null and setup_code is distinct from ${l.setup_code}
               and mp_code = ${mp.code} and line_no = ${l.line_no}`;
  }
  count(await upsert(tx, "paid_lines", ["mp_code", "line_no"], PAID_LINE_COLS, plan.paidLines as unknown as Row[]));

  // Paid line codes (3.3a): every set-up code of every line. Not counted in sheet_reads: 4.5 counts creators, paid
  // lines and pieces (SPEC-QUESTIONS, step 2h-6 Q2).
  const codes08 = plan.paidLineCodes.map((c) => c.setup_code);
  await tx`delete from paid_line_codes where mp_code = ${mp.code} and not (setup_code = any(${codes08}))`;
  await upsert(tx, "paid_line_codes", ["setup_code"], PAID_LINE_CODE_COLS, plan.paidLineCodes as unknown as Row[]);

  // Pieces (3.4), then R9: a piece no longer in the sheet is kept if it has readings, else deleted.
  count(await upsert(tx, "pieces", ["content_code"], PIECE_COLS, plan.pieces as unknown as Row[]));
  const codes = plan.pieces.map((p) => p.content_code);
  const missing = await tx`
    select p.content_code, p.match_state,
      exists (select 1 from post_readings pr where pr.content_code = p.content_code) as has_readings
    from pieces p where p.mp_code = ${mp.code} and not (p.content_code = any(${codes}))`;
  for (const m of missing) {
    if (m.has_readings) {
      issues.push({ kind: "missing_from_sheet", subject: m.content_code, detail: "kept: it has readings" });
      if (m.match_state !== "missing from sheet") {
        await tx`update pieces set match_state = 'missing from sheet', updated_at = now() where content_code = ${m.content_code}`;
        dropped++;
      }
    } else {
      await tx`delete from pieces where content_code = ${m.content_code}`;
      dropped++;
    }
  }

  const keep = await raiseIssues(tx, mp.code, issues, today);
  await closeOthers(tx, mp.code, keep, now);
  await tx`insert into sheet_reads (mp_code, started_at, finished_at, trigger, result, reason, workbook_version,
                                    rows_added, rows_changed, rows_dropped, rows_refused)
           values (${mp.code}, ${started}, ${new Date()}, ${o.trigger === "refresh" ? "refresh" : "timer"}, 'ok', null,
                   ${plan.version}, ${added}, ${changed}, ${dropped}, ${plan.refused})`;
  return "read";
}

/** The sheet reader, as one function (G14). The caller holds the job's lock and logs the run in job_runs. */
export async function runSheetReader(tx: Tx, opts: SheetReaderOptions): Promise<JobOutcome> {
  const o = {
    trigger: opts.trigger,
    now: opts.now ?? new Date(),
    sheets: opts.sheets ?? googleSheets(),
    linkTrace: opts.linkTrace ?? dbLinkTrace(tx),
    headers: opts.headers ?? (templateHeaders as Headers),
    headers08: opts.headers08 ?? (templateHeaders08 as Headers),
    headers08Release: opts.headers08Release ?? (templateHeaders08Release as Headers),
    headers09: opts.headers09 ?? (templateHeaders09 as Headers),
  };
  const rows = await o.linkTrace.rows();
  const lt = new Map(rows.map((r) => [codeKey(r.code), r]));
  // Step T-15: the placements give a boosted piece its paid line; when they cannot be read, Pieces AD does.
  const placed = (await o.linkTrace.placements?.()) ?? null;
  let placements: Map<string, LtPlacement[]> | undefined;
  if (placed) {
    placements = new Map();
    for (const p of placed) placements.set(codeKey(p.content_code), [...(placements.get(codeKey(p.content_code)) ?? []), p]);
  }

  // 4.1.1: every MP in use that has a KOL plan in use
  const live = (r: LtRow) => (r.state ?? "").toLowerCase() === "live";
  const withKc = new Set(rows.filter((r) => r.kind === "KC" && live(r)).map((r) => codeKey(r.parent_code)));
  let mps = rows.filter((r) => r.kind === "MP" && live(r) && withKc.has(codeKey(r.code))).sort((a, b) => a.code.localeCompare(b.code));
  if (opts.onlyMp) mps = mps.filter((m) => codeKey(m.code) === codeKey(opts.onlyMp));

  const stored = new Map(
    (await tx`select mp_code, state, is_test_data from campaigns`).map((r) => [codeKey(r.mp_code), r]),
  );
  const tally: Record<Result | "skipped", number> = { read: 0, "not read": 0, "no sheet": 0, failed: 0, skipped: 0 };
  const failures: string[] = [];
  for (const mp of mps) {
    const s = stored.get(codeKey(mp.code));
    if (s?.is_test_data) { tally.skipped++; continue; } // G15
    if (s?.state === "completed" && !(opts.trigger === "refresh" && opts.onlyMp)) { tally.skipped++; continue; } // 4.1.2
    try {
      tally[await tx.savepoint((sp) => readOne(sp, mp, lt, placements, o))]++;
    } catch (e) {
      // G11: recorded, and the job moves on. The savepoint has undone this campaign's writes.
      const msg = (e instanceof Error ? e.message : String(e)).replace(/postgres(ql)?:\/\/\S+/gi, "<address>").slice(0, 200);
      failures.push(`${mp.code}: ${msg}`);
      tally.failed++;
      await tx.savepoint(async (sp) => {
        const reason = `not read: the sheet reader failed (${msg})`;
        await sp`insert into sheet_reads (mp_code, started_at, finished_at, trigger, result, reason)
                 values (${mp.code}, ${o.now}, ${new Date()}, ${o.trigger === "refresh" ? "refresh" : "timer"}, 'not read', ${reason})`;
        await raiseIssues(sp, mp.code, [{ kind: "sheet_not_read", subject: mp.code, detail: reason }], jakartaDate(o.now));
      });
    }
  }
  await closeUnstored(tx, mps, opts.onlyMp, o.now);
  // Step 4h-11: the ad preview links LinkTrace holds, for the pieces stored (never a test campaign's, G15). Left as
  // they are when LinkTrace's view cannot be read.
  const previews = (await o.linkTrace.previews?.()) ?? null;
  if (previews) {
    const held = (await tx`select p.content_code from pieces p join campaigns c on c.mp_code = p.mp_code where not c.is_test_data`).map((r) => r.content_code as string);
    const want = previewRows(previews, held);
    await tx`delete from piece_previews where content_code = any(${held}::text[])`;
    if (want.length) await tx`insert into piece_previews ${tx(want as unknown as Row[], "content_code", "setup_code", "ad_group_name", "preview_link", "set_up_on")}`;
  }
  const parts = [`${mps.length} campaigns: ${tally.read} read`, `${tally["not read"]} not read`, `${tally["no sheet"]} no sheet linked`];
  if (tally.skipped) parts.push(`${tally.skipped} skipped (completed or test data)`);
  if (o.linkTrace.placements && !placed) parts.push("LinkTrace's ad placements could not be read, so planned paid lines come from the workbook");
  if (tally.failed) parts.push(`${tally.failed} failed (${failures.join("; ")})`);
  const result = tally["not read"] || tally["no sheet"] || tally.failed ? "partial" : "ok";
  return { result, detail: parts.join(", ").slice(0, 300) };
}
