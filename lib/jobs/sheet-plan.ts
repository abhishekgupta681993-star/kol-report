// The sheet reader's reading of one campaign sheet (docs/SPEC-DATA-JOBS.md part 4.2 to 4.4), with no database:
// the checks on the whole sheet (S1 to S6) and the rules for the rows (R1, R3 to R8, R10 to R13), for workbook
// versions 0.6, 0.7 and 0.8 (spec 0.9, step 2h-6: paid lines by number, set-up codes from the LinkTrace tab, the
// ThruPlay plan). What depends on
// stored rows (R9, a creator who is no longer Approved, the first dropped_on) is done when writing
// (lib/jobs/sheet-reader.ts), from the facts passed in here. Never reads a creator's name (KOL grid C, Pieces C),
// final rate (U), contacts, vetting (Z) or any Discovery column (G7).
import { boostOf, placedLines } from "./boost";
import type { Issue } from "./issues";
import type { Cell, LtPlacement, LtRow, SheetData } from "./sheet-sources";

// ---------------------------------------------------------------------------------------------------------------
// Cells
// ---------------------------------------------------------------------------------------------------------------
export function colIndex(letters: string): number {
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

type Grid = Cell[][];

/** The cell at a sheet row and column of a range whose first row is `top`. Empty text is empty. */
function at(g: Grid, top: number, col: string, row: number): Cell {
  const v = g[row - top]?.[colIndex(col)];
  if (v === undefined || v === null) return null;
  if (typeof v === "string" && v.trim() === "") return null;
  return v;
}

function text(v: Cell): string | null {
  if (v === null) return null;
  const s = String(v).trim();
  return s === "" ? null : s;
}

function num(v: Cell): number | null {
  if (v === null || typeof v === "boolean") return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = v.replace(/[\s,]/g, "");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function whole(v: Cell): number | null {
  const n = num(v);
  return n === null ? null : Math.round(n);
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

function iso(y: number, m: number, d: number): string | null {
  const t = Date.UTC(y, m - 1, d);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.toISOString().slice(0, 10);
}

/**
 * A date cell (spec 4.2.2): a serial number (day 0 is 30 December 1899), or text in the forms "15 December 2026"
 * and "2026-12-15" only. Empty gives null; anything else gives "bad".
 */
export function readDate(v: Cell): string | null | "bad" {
  if (v === null) return null;
  if (typeof v === "number") {
    if (!Number.isFinite(v) || v < 1) return "bad";
    return new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86_400_000).toISOString().slice(0, 10);
  }
  if (typeof v !== "string") return "bad";
  const s = v.trim();
  if (s === "") return null;
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) return iso(+m[1], +m[2], +m[3]) ?? "bad";
  m = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(s);
  if (m) {
    const mi = MONTHS.indexOf(m[2].toLowerCase());
    if (mi >= 0) return iso(+m[3], mi + 1, +m[1]) ?? "bad";
  }
  return "bad";
}

export function addDays(day: string, n: number): string {
  const t = Date.parse(`${day}T00:00:00Z`) + n * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

/** The Jakarta date of a moment (spec G3: WIB, UTC+7, no summer time). */
export function jakartaDate(at: Date): string {
  return new Date(at.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------------------------------------------
// Codes, keys and links
// ---------------------------------------------------------------------------------------------------------------
/** Codes are compared without regard to capital letters, after trimming (G13). */
export function codeKey(v: string | null | undefined): string {
  return (v ?? "").trim().toUpperCase();
}

/** A creator key, stored lower case: handle without "@", " | ", platform (G13): "sample_creator_01 | tiktok". */
export function creatorKey(v: string | null): string | null {
  if (!v) return null;
  const i = v.lastIndexOf("|");
  if (i < 0) return v.trim().replace(/^@/, "").toLowerCase() || null;
  const handle = v.slice(0, i).trim().replace(/^@/, "").toLowerCase();
  const platform = v.slice(i + 1).trim().toLowerCase();
  return handle && platform ? `${handle} | ${platform}` : null;
}

/** A link as compared and stored (R6): https, host lower case, no query string or fragment, no trailing slash. */
export function normaliseLink(v: string | null): string | null {
  if (!v) return null;
  let s = v.trim();
  if (s === "") return null;
  s = s.replace(/^http:\/\//i, "https://");
  if (!/^https:\/\//i.test(s)) s = s.replace(/^\/\//, "");
  const m = /^(https:\/\/)?([^/?#]+)([^?#]*)/i.exec(s);
  if (!m) return s;
  const path = m[3].replace(/\/+$/, "");
  return `https://${m[2].toLowerCase()}${path}`;
}

/** Which platform a normalised link is a post link of, or null when it is no post link (R6). */
export function linkPlatform(link: string): "tiktok" | "instagram" | null {
  if (/^https:\/\/www\.tiktok\.com\/@[^/]+\/(video|photo)\/\d+$/.test(link)) return "tiktok";
  if (/^https:\/\/www\.instagram\.com\/(reel|reels|p)\/[^/]+$/.test(link)) return "instagram";
  return null;
}

/** The file id between /d/ and the next slash of a Google Sheets link. */
export function sheetFileId(url: string | null): string | null {
  const m = /\/d\/([^/?#]+)/.exec(url ?? "");
  return m ? m[1] : null;
}

// ---------------------------------------------------------------------------------------------------------------
// What a reading gives
// ---------------------------------------------------------------------------------------------------------------
export type { Issue };

export type CampaignRow = {
  mp_code: string; kc_code: string; dp_code: string | null; st_code: string | null; client: string | null;
  brand: string | null; brand_short: string | null; title: string | null; start_date: string; end_date: string;
  state: string | null; live_on: string | null; impressions_target: number | null; organic_views_target: number | null;
  paid_views_target: number | null; paid_6s_target: number | null; organic_share_min: number | null;
  pace_band: number | null; creator_budget_rp: number | null; paid_budget_rp: number | null;
  organic_er_target: number | null; sheet_file_id: string | null; workbook_version: string;
  /** v0.8 only (spec 0.9, 3.1): Social plan I12, N12, AA62 (the plan of K39) and S12. Empty for v0.6 and v0.7. */
  thruplay_rate: number | null; paid_thruplay_target: number | null; thruplay_plan: number | null;
  planned_cost_per_thruplay_rp: number | null;
};

export type CreatorRow = {
  mp_code: string; creator_key: string; handle: string | null; platform: string | null; followers: number | null;
  tier: string | null; size_group: string | null; planned_views: number | null; planned_engagements: number | null;
  client_cost_rp: number | null; sheet_row: number;
};

/** 3.3, keyed by campaign and line number (spec 0.9). setup_code: the line's first code; empty while it has none. */
export type PaidLineRow = {
  mp_code: string; line_no: number; setup_code: string | null; platform: string | null; objective: string | null;
  start_date: string | null; end_date: string | null; budget_rp: number | null; planned_cost_per_view_rp: number | null;
  planned_cost_per_thruplay_rp: number | null; planned_views_1s: number | null; planned_views_6s: number | null;
  buying: string | null; buying_exception: string | null; thruplay_rate: number | null;
  planned_thruplays: number | null; line_check: string | null; campaign_name: string | null;
  ad_group_name: string | null; in_linktrace: boolean; sheet_row: number;
};

/** 3.3a: every set-up code of every paid line, from Social plan O (v0.6, v0.7) or the LinkTrace tab (v0.8). */
export type PaidLineCodeRow = {
  setup_code: string; mp_code: string; line_no: number; in_linktrace: boolean; campaign_name: string | null;
  ad_group_name: string | null; source: "social plan" | "linktrace tab"; sheet_row: number;
};

export type PieceRow = {
  content_code: string; mp_code: string; creator_key: string; piece_no: number | null; platform: string | null;
  format: string | null; duration_s: number | null; brand_at_s: number | null; planned_views: number | null;
  posting_due: string | null; date_posted: string | null; post_link: string | null; link_source: string | null;
  link_state: string; lt_state: string; match_state: string; boosted: boolean; boost_code: string | null;
  paid_line: string | null; paid_line_no: number | null; creative_name: string | null; day7_views: number | null; day7_eng: number | null;
  day14_views: number | null; day14_eng: number | null; client_cost_rp: number | null; dropped: boolean;
  dropped_on: string | null; proof_link: string | null; stop_date: string | null; sheet_row: number;
  /** Step 4h-10: the day the piece was marked as set up in LinkTrace, and whether LinkTrace's view carries that mark. */
  set_up_on: string | null; set_up_tracked: boolean;
  /** Step T-15: every paid line its ads may sit on (LinkTrace's placements), and a placement on none of ours. */
  placed_line_nos: number[]; placed_elsewhere: boolean;
};

export type Plan =
  | { ok: false; reason: string; version: string | null }
  | {
      ok: true;
      version: string;
      campaign: CampaignRow;
      creators: CreatorRow[];
      /** Creator keys on the KOL grid that are not Approved (part 3.2: kept only if a piece has a reading). */
      notApproved: Set<string>;
      paidLines: PaidLineRow[];
      paidLineCodes: PaidLineCodeRow[];
      pieces: PieceRow[];
      refused: number;
      issues: Issue[];
    };

export type Headers = {
  required_tabs: string[];
  campaign_column_a: Record<string, string>;
  social_plan_row_23: Record<string, string>;
  kol_grid_row_22: Record<string, string>;
  pieces_row_4: Record<string, string>;
  /** v0.8 only: the LinkTrace tab's header row (A13 Kind to M13 Note; N13 in the released v0.8). */
  linktrace_row_13?: Record<string, string>;
  /** Other labels a cell of that row may carry: headers reworded in place, the column unchanged (step 4h-8). */
  also_accepted?: { social_plan_row_23?: Record<string, string[]>; kol_grid_row_22?: Record<string, string[]>; pieces_row_4?: Record<string, string[]> };
};

/** What the reading of one sheet needs besides the sheet. */
export type PlanContext = {
  mp: LtRow;
  /** LinkTrace's rows by code, upper case (G13). */
  lt: Map<string, LtRow>;
  /** The labels of the blank v0.7 template (S3; v0.6 sheets match them for the columns read). */
  headers: Headers;
  /** The labels of the v0.8 draft of 17 December 2026 (S3, spec 0.9: test/fixtures/template-headers-v0.8.json). */
  headers08: Headers;
  /**
   * The labels of the v0.8 template as released on 18 December 2026 (step 4h-8). It also says "version 0.8", but its
   * Social plan O holds the campaign code again (<DP>-S<nn>, as v0.7) and Pieces AD a campaign code.
   */
  headers08Release: Headers;
  /** The labels of the v0.9 template (step 4h-9: test/fixtures/template-headers-v0.9.json). */
  headers09: Headers;
  /** The Jakarta date of the run. */
  today: string;
  /** dropped_on of the pieces stored as dropped before (set the first time only, R5). */
  droppedBefore: Map<string, string>;
  /** Normalised links of the pieces of every other campaign not completed, with the code holding each (R7). */
  otherLinks: Map<string, string[]>;
  /** Step T-15: LinkTrace's placements by content code, upper case; not given when they could not be read. */
  placements?: Map<string, LtPlacement[]>;
};

// The columns read by the sheet reader: in a version 0.6 sheet only these must carry the template's labels (S3).
const READ_COLUMNS = {
  social_plan_row_23: ["C", "E", "F", "G", "J", "L", "M", "N", "O", "V", "W", "X"],
  kol_grid_row_22: ["B", "D", "E", "H", "I", "P", "Q", "V", "Y", "AN"],
  pieces_row_4: ["B", "D", "E", "F", "G", "H", "I", "W", "X", "Y", "AB", "AC", "AD", "AE", "AF", "AG", "AH", "AI", "AJ", "AK"],
};

const PAD = (n: number, w: number) => String(n).padStart(w, "0");
// The values each listed cell may hold, read without regard to capital letters, stored as on the right.
const PLATFORMS = new Map([["tiktok", "tiktok"], ["instagram", "instagram"]]);
const SIZE_GROUPS = new Map(["Mega", "Macro", "Micro", "Nano"].map((v) => [v.toLowerCase(), v]));
const STATES = new Map(["planning", "live", "completed"].map((v) => [v, v]));

function labelOf(v: Cell): string {
  return v === null ? "" : String(v).trim();
}

// ---------------------------------------------------------------------------------------------------------------
// Private columns, dropped on arrival (spec 4.2 step 1, G7)
// ---------------------------------------------------------------------------------------------------------------
/**
 * Clears the private cells the moment a sheet arrives, before anything else reads it: KOL grid C (name), U (final
 * rate) and Z (vetting), as spec 0.10 part 4.2 step 1 asks ("dropped on arrival, never stored, logged or put in an
 * issue", G7); and Pieces C (the creator's name, looked up from the KOL grid), an addition of Thalia's Claude in step
 * 2h-4, for the same reason. The header rows (KOL grid 22, Pieces 4) are kept: they hold labels, which check S3 reads.
 */
export function dropPrivateColumns(sheet: SheetData): SheetData {
  const clear = (g: Cell[][] | undefined, cols: string[]) => {
    if (!g) return;
    for (let i = 1; i < g.length; i++) for (const c of cols) if (g[i] && colIndex(c) < g[i].length) g[i][colIndex(c)] = null;
  };
  clear(sheet.ranges[3], ["C", "U", "Z"]); // 'KOL grid'!A22:BW222: row 22 is the header
  clear(sheet.ranges[4], ["C"]); // Pieces!A4:AQ404: row 4 is the header
  return sheet;
}

// ---------------------------------------------------------------------------------------------------------------
// The reading
// ---------------------------------------------------------------------------------------------------------------
export function planFromSheet(sheet: SheetData, ctx: PlanContext): Plan {
  const [flow, camp, social, kgrid, pcs, ltTab] = sheet.ranges as Grid[];
  const mpCode = ctx.mp.code;
  const notRead = (reason: string, version: string | null = null): Plan => ({ ok: false, reason: `not read: ${reason}`, version });

  // S1: the workbook version (0.8 from spec 0.9, step 2h-6)
  const a1 = text(at(flow, 1, "A", 1)) ?? "";
  const vm = /version\s+(0\.6|0\.7|0\.8|0\.9)\b/i.exec(a1);
  if (!vm) {
    const found = /version\s+(\S+)/i.exec(a1)?.[1]?.replace(/[^\w.]+$/, "") ?? (a1.slice(0, 40) || "(empty)");
    return notRead(`workbook version ${found} is not 0.6, 0.7, 0.8 or 0.9`);
  }
  const version = vm[1];
  const v09 = version === "0.9"; // step 4h-9: no cell moved from the released v0.8; the labels are its own
  const v08 = version === "0.8" || v09; // read as v0.8: the ThruPlay plan, the LinkTrace tab
  // Two layouts say "version 0.8" (step 4h-8). The one released on 18 December 2026 is told by its label on Social
  // plan O23 or on Pieces AD4; any other v0.8 sheet is checked against the 17 December draft, whose O held the line's
  // number ("Line 01").
  const rel = ctx.headers08Release;
  const released = labelOf(at(social, 1, "O", 23)) === rel.social_plan_row_23.O || labelOf(at(pcs, 4, "AD", 4)) === rel.pieces_row_4.AD;
  const draft08 = version === "0.8" && !released;
  const codesInPlan = !draft08; // Social plan O holds the line's code: v0.6, v0.7 and the released v0.8
  const headers = !v08 ? ctx.headers : v09 ? ctx.headers09 : draft08 ? ctx.headers08 : rel;

  // S2: the eleven tabs
  for (const t of headers.required_tabs) {
    if (!sheet.tabs.includes(t)) return notRead(`tab ${t} is missing`, version);
  }

  // S3: the header labels. A v0.8 sheet against the v0.8 template's labels, its LinkTrace tab's row 13 included
  // when the tab is there (a sheet before its first upload has none, spec 4.2 step 1).
  const also = headers.also_accepted ?? {};
  const checks: [string, Grid, number, string, Record<string, string>, string[] | null, Record<string, string[]>?][] = [
    ["Social plan", social, 1, "23", headers.social_plan_row_23, version === "0.6" ? READ_COLUMNS.social_plan_row_23 : null, also.social_plan_row_23],
    ["KOL grid", kgrid, 22, "22", headers.kol_grid_row_22, version === "0.6" ? READ_COLUMNS.kol_grid_row_22 : null, also.kol_grid_row_22],
    ["Pieces", pcs, 4, "4", headers.pieces_row_4, version === "0.6" ? READ_COLUMNS.pieces_row_4 : null, also.pieces_row_4],
  ];
  if (v08 && headers.linktrace_row_13 && sheet.tabs.includes("LinkTrace")) {
    checks.push(["LinkTrace", ltTab ?? [], 1, "13", headers.linktrace_row_13, null]);
  }
  for (const [addr, want] of Object.entries(headers.campaign_column_a)) {
    const row = Number(addr.slice(1));
    const found = labelOf(at(camp, 1, "A", row));
    if (found !== want.trim()) return notRead(`Campaign ${addr} says ${found || "(empty)"}, expected ${want}`, version);
  }
  for (const [tab, g, top, row, labels, only, others] of checks) {
    for (const [col, want] of Object.entries(labels)) {
      if (only && !only.includes(col)) continue;
      const found = labelOf(at(g, top, col, Number(row)));
      if (found !== want.trim() && !others?.[col]?.includes(found)) return notRead(`${tab} ${col}${row} says ${found || "(empty)"}, expected ${want}`, version);
    }
  }

  // S4: B22 is the MP code LinkTrace links this sheet to
  const b22 = text(at(camp, 1, "B", 22));
  if (codeKey(b22) !== codeKey(mpCode)) return notRead(`B22 is ${b22 ?? "(empty)"}, LinkTrace links this sheet to ${mpCode}`, version);

  // S5: B23 a KC under B22; B24 a DP under B22 when given; B25 the MP's parent when given
  const sitsUnder = (cell: string, kind: string): string | null | false => {
    const v = text(at(camp, 1, "B", Number(cell.slice(1))));
    if (!v) return null;
    const r = ctx.lt.get(codeKey(v));
    return r && r.kind === kind && codeKey(r.parent_code) === codeKey(mpCode) ? r.code : false;
  };
  const kc = sitsUnder("B23", "KC");
  if (!kc) return notRead(`B23 ${text(at(camp, 1, "B", 23)) ?? "(empty)"} does not sit under ${mpCode}`, version);
  const dp = sitsUnder("B24", "DP");
  if (dp === false) return notRead(`B24 ${text(at(camp, 1, "B", 24))} does not sit under ${mpCode}`, version);
  const b25 = text(at(camp, 1, "B", 25));
  if (b25 && (!ctx.mp.parent_code || codeKey(b25) !== codeKey(ctx.mp.parent_code))) {
    return notRead(`B25 ${b25} does not sit under ${mpCode}`, version);
  }
  const st = b25 ? ctx.mp.parent_code : null;

  // S6: the campaign dates
  const start = readDate(at(camp, 1, "B", 40));
  const end = readDate(at(camp, 1, "B", 42));
  if (!start || !end || start === "bad" || end === "bad" || end < start) return notRead("the campaign dates are missing or reversed", version);

  const issues: Issue[] = [];
  const raise = (kind: string, subject: string, detail: string | null = null) => issues.push({ kind, subject, detail });
  let refused = 0;
  const dateCell = (g: Grid, top: number, col: string, row: number, tab: string): string | null => {
    const d = readDate(at(g, top, col, row));
    if (d !== "bad") return d;
    // Ruling R1 (spec 4.2.2): a date in any other form: the row is kept, the cell stored empty, issue unreadable_cell.
    raise("unreadable_cell", `${tab} ${col}${row}`, `"${String(at(g, top, col, row)).slice(0, 40)}" is not a date`);
    return null;
  };
  /** Ruling R1 (spec 4.2.4): a value outside its list: the row is kept, the cell stored empty, issue unreadable_cell. */
  const listCell = (value: string | null, allowed: Map<string, string>, subject: string, what: string): string | null => {
    if (value === null) return null;
    const found = allowed.get(value.toLowerCase());
    if (found) return found;
    raise("unreadable_cell", subject, `"${value.slice(0, 40)}" is not ${what}`);
    return null;
  };

  // The campaign row (3.1)
  const liveOn = dateCell(ltTab ?? [], 1, "B", 8, "LinkTrace");
  const state = listCell(text(at(camp, 1, "B", 48)), STATES, "Campaign B48", "Planning, Live or Completed");
  const campaign: CampaignRow = {
    mp_code: ctx.mp.code, kc_code: kc, dp_code: dp || null, st_code: st, client: ctx.mp.client, brand: ctx.mp.brand,
    brand_short: ctx.mp.brand_short, title: text(at(camp, 1, "B", 14)), start_date: start, end_date: end,
    state, live_on: liveOn,
    impressions_target: whole(at(social, 1, "N", 8)), organic_views_target: whole(at(social, 1, "N", 9)),
    paid_views_target: whole(at(social, 1, "N", 10)), paid_6s_target: whole(at(social, 1, "N", 11)),
    organic_share_min: num(at(social, 1, "I", 9)), pace_band: num(at(social, 1, "I", 10)),
    creator_budget_rp: num(at(camp, 1, "B", 43)), paid_budget_rp: num(at(camp, 1, "B", 44)),
    organic_er_target: num(at(camp, 1, "B", 45)), sheet_file_id: sheetFileId(ctx.mp.google_sheet_url),
    workbook_version: version,
    thruplay_rate: v08 ? num(at(social, 1, "I", 12)) : null,
    paid_thruplay_target: v08 ? whole(at(social, 1, "N", 12)) : null,
    thruplay_plan: v08 ? whole(at(social, 1, "AA", 62)) : null,
    planned_cost_per_thruplay_rp: v08 ? num(at(social, 1, "S", 12)) : null,
  };

  // Creators (3.2): KOL grid rows 23 to 222, only Approved ones stored
  const creators: CreatorRow[] = [];
  const approved = new Set<string>();
  const notApproved = new Set<string>();
  for (let r = 23; r <= 222; r++) {
    const key = creatorKey(text(at(kgrid, 22, "B", r)));
    if (!key) continue;
    const status = text(at(kgrid, 22, "Y", r));
    if (status?.toLowerCase() !== "approved") {
      if (!approved.has(key)) notApproved.add(key);
      continue;
    }
    if (approved.has(key)) continue; // the first Approved row of a key is the one kept
    approved.add(key);
    notApproved.delete(key);
    const platform = listCell(text(at(kgrid, 22, "E", r)), PLATFORMS, `KOL grid E${r}`, "TikTok or Instagram");
    const size = listCell(text(at(kgrid, 22, "AN", r)), SIZE_GROUPS, `KOL grid AN${r}`, "Mega, Macro, Micro or Nano");
    creators.push({
      mp_code: mpCode, creator_key: key, handle: text(at(kgrid, 22, "D", r))?.replace(/^@/, "") ?? null,
      platform, followers: whole(at(kgrid, 22, "H", r)),
      tier: text(at(kgrid, 22, "I", r)), size_group: size,
      planned_views: whole(at(kgrid, 22, "P", r)), planned_engagements: whole(at(kgrid, 22, "Q", r)),
      // BS from v0.7 on (column map v0.8 section 11 keeps it); V only in a v0.6 sheet. SPEC-QUESTIONS, step 2h-6 Q1.
      client_cost_rp: num(at(kgrid, 22, version === "0.6" ? "V" : "BS", r)), sheet_row: r,
    });
  }

  // Paid lines (3.3, R11): Social plan rows 32 to 61 with C filled, keyed by line number (the row less 31).
  // v0.6, v0.7 and the released v0.8: O is the line's own code (in v0.8 the campaign code, with every ad group of the
  // campaign under it). The v0.8 draft: O is the line's number ("Line 01"); its codes are on the LinkTrace tab (3.3a,
  // below). In the released v0.8 the tab adds the ad group codes digital operations make (<DP>-A<nn>).
  /** Whether LinkTrace holds a code as a set-up code under B24 (3.3a in_linktrace). */
  const setupInLt = (code: string) => {
    const row = ctx.lt.get(codeKey(code));
    return !!row && row.kind === "SETUP" && !!dp && codeKey(row.parent_code) === codeKey(dp);
  };
  const lineRef = (n: number) => `Line ${PAD(n, 2)}`;
  const paidLines: PaidLineRow[] = [];
  const paidLineCodes: PaidLineCodeRow[] = [];
  const refusedLineRows = new Set<number>();
  for (let r = 32; r <= 61; r++) {
    const platform = text(at(social, 1, "C", r));
    if (!platform) continue;
    const lineNo = r - 31;
    const want = !codesInPlan ? lineRef(lineNo) : dp ? `${dp}-S${PAD(lineNo, 2)}` : null;
    const o = text(at(social, 1, "O", r));
    if (!want || codeKey(o) !== codeKey(want)) {
      refused++;
      refusedLineRows.add(r);
      raise("code_does_not_match_row", `Social plan row ${r}`, `O is ${o ?? "(empty)"}, expected ${want ?? "a code under B24"}`);
      continue;
    }
    let inLt = false;
    if (codesInPlan) {
      inLt = setupInLt(want);
      if (!inLt) raise("setup_not_in_linktrace", want);
    }
    const p = listCell(platform, PLATFORMS, `Social plan C${r}`, "TikTok or Instagram");
    const buying = text(at(social, 1, "V", r));
    // v0.8: on an Instagram line bought on CPV, N is the cost per ThruPlay, not per view (3.3).
    const perThruplay = v08 && p === "instagram" && buying?.toUpperCase() === "CPV";
    const n = num(at(social, 1, "N", r));
    // The released v0.8 holds the ad group's parts in X; LinkTrace puts the line's code in front (template note, N3).
    const x = text(at(social, 1, "X", r));
    // v0.9: every ad group has a code of its own (-A and two digits) on the LinkTrace tab, with its name.
    const adGroup = !codesInPlan || v09 ? null : v08 ? (x ? `${want}_${x}` : null) : x;
    const line: PaidLineRow = {
      mp_code: mpCode, line_no: lineNo, setup_code: codesInPlan ? want : null, platform: p,
      objective: text(at(social, 1, "E", r)),
      start_date: dateCell(social, 1, "F", r, "Social plan"), end_date: dateCell(social, 1, "G", r, "Social plan"),
      budget_rp: num(at(social, 1, "M", r)),
      planned_cost_per_view_rp: perThruplay ? null : n, planned_cost_per_thruplay_rp: perThruplay ? n : null,
      planned_views_1s: whole(at(social, 1, "J", r)), planned_views_6s: whole(at(social, 1, "L", r)), buying,
      buying_exception: v08 ? text(at(social, 1, "Y", r)) : null,
      thruplay_rate: v08 ? num(at(social, 1, "Z", r)) : null,
      planned_thruplays: v08 ? whole(at(social, 1, "AA", r)) : null,
      line_check: v08 ? text(at(social, 1, "AB", r)) : null,
      // The v0.8 draft: W and X hold a count and the ad group's parts; the names belong to each code (3.3a).
      campaign_name: codesInPlan ? text(at(social, 1, "W", r)) : null, ad_group_name: adGroup,
      in_linktrace: inLt, sheet_row: r,
    };
    paidLines.push(line);
    if (codesInPlan) {
      paidLineCodes.push({
        setup_code: want, mp_code: mpCode, line_no: lineNo, in_linktrace: inLt, campaign_name: line.campaign_name,
        ad_group_name: line.ad_group_name, source: "social plan", sheet_row: r,
      });
    }
  }

  // 3.3a and R11, v0.8: the set-up codes recorded on the LinkTrace tab (rows 14 on; header row 13): A "Set-up code",
  // C "Social plan", D the line's Social plan row, I not "Dropped", J "Done". A "Not done" row is not a code yet.
  if (v08) {
    const lineAtRow = new Map(paidLines.map((l) => [l.sheet_row, l]));
    const shape = dp ? new RegExp(`^${codeKey(dp).replace(/[^A-Z0-9]/g, "\\$&")}-${codesInPlan ? "[SA]" : "S"}\\d{2}$`) : null;
    const lower = (v: Cell) => text(v)?.toLowerCase() ?? null;
    for (let r = 14; r <= (codesInPlan ? 3000 : 1000); r++) {
      if (lower(at(ltTab ?? [], 1, "A", r)) !== "set-up code" || lower(at(ltTab ?? [], 1, "C", r)) !== "social plan") continue;
      if (lower(at(ltTab ?? [], 1, "I", r)) === "dropped" || lower(at(ltTab ?? [], 1, "J", r)) !== "done") continue;
      const typed = text(at(ltTab ?? [], 1, "B", r));
      const dCell = text(at(ltTab ?? [], 1, "D", r));
      const dRow = dCell !== null && /^\d+$/.test(dCell) ? Number(dCell) : null;
      if (dRow !== null && refusedLineRows.has(dRow)) continue; // R11: a refused line's tab rows are not stored
      if (!typed || !shape || !shape.test(codeKey(typed))) {
        raise("code_does_not_match_row", `LinkTrace row ${r}`, `B is ${typed ?? "(empty)"}, expected ${dp ? `${dp}-S${codesInPlan ? " or -A" : ""} and two digits` : "a code under B24"}`);
        continue;
      }
      // The released v0.8 and v0.9: a line's own code is stored from Social plan O above; its row on the tab only
      // repeats it. Stored from the tab: digital operations' ad groups (-A) and the campaigns they add (-S51 upward,
      // the set-up code flow of 23 December 2026), each on the line column N names.
      if (codesInPlan && paidLines.some((l) => codeKey(l.setup_code) === codeKey(typed))) continue;
      // Column N (released v0.8) names the line an ad group is tied to, by its campaign code; D is its row.
      const tied = codesInPlan ? codeKey(text(at(ltTab ?? [], 1, "N", r))) : "";
      const line = (tied && paidLines.find((l) => codeKey(l.setup_code) === tied)) || (dRow === null ? undefined : lineAtRow.get(dRow));
      if (!line) {
        // Silent in spec 0.9: a code on a row that holds no paid line. SPEC-QUESTIONS, step 2h-6 Q3.
        raise("code_does_not_match_row", `LinkTrace row ${r}`, `D is ${dCell ?? "(empty)"}: no paid line on that Social plan row`);
        continue;
      }
      // A code on two tab rows: the first row is kept (setup_code is the key). SPEC-QUESTIONS, step 2h-6 Q4.
      if (paidLineCodes.some((c) => codeKey(c.setup_code) === codeKey(typed))) continue;
      const inLt = setupInLt(typed);
      if (!inLt) raise("setup_not_in_linktrace", codeKey(typed));
      paidLineCodes.push({
        setup_code: ctx.lt.get(codeKey(typed))?.code ?? codeKey(typed), mp_code: mpCode, line_no: line.line_no,
        in_linktrace: inLt, campaign_name: text(at(ltTab ?? [], 1, "E", r)), ad_group_name: text(at(ltTab ?? [], 1, "F", r)),
        source: "linktrace tab", sheet_row: r,
      });
    }
    for (const l of codesInPlan ? [] : paidLines) {
      const codes = paidLineCodes.filter((c) => c.line_no === l.line_no);
      l.setup_code = codes[0]?.setup_code ?? null; // the first on the tab
      l.in_linktrace = codes.some((c) => c.in_linktrace);
      // R13: a live campaign's line with a budget and no recorded code: digital operations make it in LinkTrace.
      if (state === "live" && (l.budget_rp ?? 0) > 0 && !codes.length) {
        raise("no_setup_code", lineRef(l.line_no), "no set-up code recorded in LinkTrace for this paid line");
      }
    }
  }
  /** The paid line a piece's AD names (R12): its code; its number in the v0.8 draft. */
  const lineByRef = new Map(paidLines.map((l) => [codeKey(codesInPlan ? l.setup_code : lineRef(l.line_no)), l]));
  /** Every code of every paid line, with its line number: a placement names its paid line by code (step T-15). */
  const lineOfCode = new Map([...paidLineCodes, ...paidLines.filter((l) => l.setup_code)].map((c) => [codeKey(c.setup_code), c.line_no]));
  const lineByNo = new Map(paidLines.map((l) => [l.line_no, l]));

  // Pieces (3.4, R1, R3 to R8, R10, R12): rows 5 to 404 with a creator key in B
  const pieces: PieceRow[] = [];
  for (let r = 5; r <= 404; r++) {
    const key = creatorKey(text(at(pcs, 4, "B", r)));
    if (!key) continue;
    const want = `${kc}-C${PAD(r - 4, 3)}`;
    const e = text(at(pcs, 4, "E", r));
    if (codeKey(e) !== codeKey(want)) {
      refused++;
      raise("code_does_not_match_row", `Pieces row ${r}`, `E is ${e ?? "(empty)"}, expected ${want}`);
      continue;
    }
    const code = want;
    const lt = ctx.lt.get(codeKey(code));
    const inLt = !!lt && lt.kind === "CONTENT";
    let match = "matched";
    if (!inLt) {
      match = "not in linktrace";
      raise("not_in_linktrace", code);
    } else if (creatorKey(lt!.creator_key) !== key) {
      match = "creator differs";
      raise("creator_differs", code, `the sheet has ${key}, LinkTrace ${creatorKey(lt!.creator_key) ?? "(none)"}`);
    } else if (!approved.has(key)) {
      match = "creator not approved";
      raise("creator_not_approved", code, key);
    }
    const platform = key.split(" | ")[1] ?? null;
    const format = text(at(pcs, 4, "F", r));
    const posted = dateCell(pcs, 4, "X", r, "Pieces");
    // Step T-15: LinkTrace decides the boost; Pieces AB is the cross check (v0.9) or the fallback (lib/jobs/boost.ts)
    const { boosted, code: boostCode, tabBehind } = boostOf(inLt ? lt! : null, text(at(pcs, 4, "AB", r)), text(at(pcs, 4, "AC", r)), v09);
    if (tabBehind) raise("boost_tab_behind", code, tabBehind);
    const paidLine = text(at(pcs, 4, "AD", r));
    const adLine = paidLine ? lineByRef.get(codeKey(paidLine)) : undefined;
    // R12: a boosted piece's paid line is its placement's in LinkTrace when there is one, else the one AD names
    const placed = placedLines(boosted ? (ctx.placements?.get(codeKey(code)) ?? []) : [], adLine?.line_no ?? null, lineOfCode);
    const line = placed.main === null ? adLine : lineByNo.get(placed.main);
    const dropped = text(at(pcs, 4, "AK", r))?.toLowerCase() === "yes" || (inLt && lt!.state?.toLowerCase() === "cancelled");
    const droppedOn = dropped ? (ctx.droppedBefore.get(code) ?? addDays(ctx.today, -1)) : null;
    if (dropped && addDays(droppedOn!, 1 + 7) > ctx.today) raise("dropped", code, `dropped on ${droppedOn}`);

    // R6: the link
    const ltLink = inLt ? normaliseLink(lt!.post_link) : null;
    const yLink = normaliseLink(text(at(pcs, 4, "Y", r)));
    let link: string | null = null;
    let source: string | null = null;
    if (ltLink) {
      link = ltLink;
      source = "linktrace";
      if (yLink && yLink !== ltLink) raise("link_differs", code, `the sheet has ${yLink}`);
    } else if (yLink) {
      link = yLink;
      source = "sheet";
      // Only for a code LinkTrace holds: a code not in LinkTrace already says "Refresh from the sheet" (not_in_linktrace).
      if (inLt) raise("link_only_in_sheet", code);
    }
    let linkState = "ok";
    if (!link) {
      linkState = "no link";
      // R8: posted with no link (a story has a proof link, not a post link)
      if (posted && format?.toLowerCase() !== "story") raise("posted_no_link", code);
    } else {
      const lp = linkPlatform(link);
      if (!lp) linkState = "not a post link";
      else if (lp !== platform) linkState = "wrong platform";
    }

    // R10: the stop date (when boosted, the latest end date among the paid lines its ads may sit on)
    let stop: string | null = null;
    if (posted) {
      const c = [addDays(end, 1), addDays(posted, 15)];
      const own = placed.lines.length ? placed.lines.map((n) => lineByNo.get(n)) : [line];
      for (const l of boosted ? own : []) if (l?.end_date) c.push(l.end_date);
      stop = c.sort().at(-1)!;
    }
    // R12: a boosted piece names a paid line of this campaign
    if (boosted && !line) raise("boost_paid_line_unknown", code, paidLine ? `AD is ${paidLine}` : "AD is empty");

    const story = format?.toLowerCase() === "story";
    pieces.push({
      content_code: code, mp_code: mpCode, creator_key: key, piece_no: whole(at(pcs, 4, "D", r)), platform, format,
      duration_s: whole(at(pcs, 4, "G", r)), brand_at_s: whole(at(pcs, 4, "H", r)),
      planned_views: story ? null : whole(at(pcs, 4, "I", r)), posting_due: dateCell(pcs, 4, "W", r, "Pieces"),
      date_posted: posted, post_link: link, link_source: source, link_state: linkState,
      lt_state: inLt ? (lt!.state ?? "live") : "not in linktrace", match_state: match, boosted,
      boost_code: boostCode, paid_line: paidLine, paid_line_no: line?.line_no ?? null,
      creative_name: text(at(pcs, 4, "AE", r)),
      day7_views: whole(at(pcs, 4, "AF", r)), day7_eng: whole(at(pcs, 4, "AG", r)),
      day14_views: whole(at(pcs, 4, "AH", r)), day14_eng: whole(at(pcs, 4, "AI", r)),
      client_cost_rp: num(at(pcs, 4, "AJ", r)), dropped, dropped_on: droppedOn,
      // AP from v0.7 on (column map v0.8 keeps it). SPEC-QUESTIONS, step 2h-6 Q1.
      proof_link: version === "0.6" ? null : text(at(pcs, 4, "AP", r)), stop_date: stop, sheet_row: r,
      set_up_on: (inLt && lt!.boost_set_up_on) || null, set_up_tracked: inLt && lt!.boost_set_up_on !== undefined,
      placed_line_nos: placed.lines, placed_elsewhere: placed.elsewhere,
    });
  }

  // R7: a link on one piece only, across every campaign not completed
  const holders = new Map<string, PieceRow[]>();
  for (const p of pieces) {
    if (!p.post_link || p.link_state === "not a post link") continue;
    holders.set(p.post_link, [...(holders.get(p.post_link) ?? []), p]);
  }
  for (const [link, ps] of holders) {
    const others = ctx.otherLinks.get(link) ?? [];
    if (ps.length + others.length < 2) continue;
    const names = [...ps.map((p) => `Pieces row ${p.sheet_row}`), ...others];
    for (const p of ps) {
      if (p.link_state !== "ok") continue;
      p.link_state = "used twice";
      raise("bad_link", p.content_code, `used twice: ${names.join(", ")}`);
    }
  }
  for (const p of pieces) {
    if (p.link_state === "not a post link" || p.link_state === "wrong platform") raise("bad_link", p.content_code, `${p.link_state}: ${p.post_link}`);
  }

  return { ok: true, version, campaign, creators, notApproved, paidLines, paidLineCodes, pieces, refused, issues };
}
