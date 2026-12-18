// The sheet reader's reading of one campaign sheet (docs/SPEC-DATA-JOBS.md part 4.2 to 4.4), with no database:
// the checks on the whole sheet (S1 to S6) and the rules for the rows (R1, R3 to R8, R10 to R12). What depends on
// stored rows (R9, a creator who is no longer Approved, the first dropped_on) is done when writing
// (lib/jobs/sheet-reader.ts), from the facts passed in here. Never reads a creator's name (KOL grid C, Pieces C),
// final rate (U), contacts, vetting (Z) or any Discovery column (G7).
import type { Issue } from "./issues";
import type { Cell, LtRow, SheetData } from "./sheet-sources";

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
};

export type CreatorRow = {
  mp_code: string; creator_key: string; handle: string | null; platform: string | null; followers: number | null;
  tier: string | null; size_group: string | null; planned_views: number | null; planned_engagements: number | null;
  client_cost_rp: number | null; sheet_row: number;
};

export type PaidLineRow = {
  setup_code: string; mp_code: string; platform: string | null; objective: string | null; start_date: string | null;
  end_date: string | null; budget_rp: number | null; planned_cost_per_view_rp: number | null;
  planned_views_1s: number | null; planned_views_6s: number | null; buying: string | null;
  campaign_name: string | null; ad_group_name: string | null; in_linktrace: boolean; sheet_row: number;
};

export type PieceRow = {
  content_code: string; mp_code: string; creator_key: string; piece_no: number | null; platform: string | null;
  format: string | null; duration_s: number | null; brand_at_s: number | null; planned_views: number | null;
  posting_due: string | null; date_posted: string | null; post_link: string | null; link_source: string | null;
  link_state: string; lt_state: string; match_state: string; boosted: boolean; boost_code: string | null;
  paid_line: string | null; creative_name: string | null; day7_views: number | null; day7_eng: number | null;
  day14_views: number | null; day14_eng: number | null; client_cost_rp: number | null; dropped: boolean;
  dropped_on: string | null; proof_link: string | null; stop_date: string | null; sheet_row: number;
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
};

/** What the reading of one sheet needs besides the sheet. */
export type PlanContext = {
  mp: LtRow;
  /** LinkTrace's rows by code, upper case (G13). */
  lt: Map<string, LtRow>;
  headers: Headers;
  /** The Jakarta date of the run. */
  today: string;
  /** dropped_on of the pieces stored as dropped before (set the first time only, R5). */
  droppedBefore: Map<string, string>;
  /** Normalised links of the pieces of every other campaign not completed, with the code holding each (R7). */
  otherLinks: Map<string, string[]>;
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

  // S1: the workbook version
  const a1 = text(at(flow, 1, "A", 1)) ?? "";
  const vm = /version\s+(0\.6|0\.7)\b/i.exec(a1);
  if (!vm) {
    const found = /version\s+(\S+)/i.exec(a1)?.[1]?.replace(/[^\w.]+$/, "") ?? (a1.slice(0, 40) || "(empty)");
    return notRead(`workbook version ${found} is not 0.6 or 0.7`);
  }
  const version = vm[1];

  // S2: the eleven tabs
  for (const t of ctx.headers.required_tabs) {
    if (!sheet.tabs.includes(t)) return notRead(`tab ${t} is missing`, version);
  }

  // S3: the header labels
  const checks: [string, Grid, number, string, Record<string, string>, string[] | null][] = [
    ["Social plan", social, 1, "23", ctx.headers.social_plan_row_23, version === "0.6" ? READ_COLUMNS.social_plan_row_23 : null],
    ["KOL grid", kgrid, 22, "22", ctx.headers.kol_grid_row_22, version === "0.6" ? READ_COLUMNS.kol_grid_row_22 : null],
    ["Pieces", pcs, 4, "4", ctx.headers.pieces_row_4, version === "0.6" ? READ_COLUMNS.pieces_row_4 : null],
  ];
  for (const [addr, want] of Object.entries(ctx.headers.campaign_column_a)) {
    const row = Number(addr.slice(1));
    const found = labelOf(at(camp, 1, "A", row));
    if (found !== want.trim()) return notRead(`Campaign ${addr} says ${found || "(empty)"}, expected ${want}`, version);
  }
  for (const [tab, g, top, row, labels, only] of checks) {
    for (const [col, want] of Object.entries(labels)) {
      if (only && !only.includes(col)) continue;
      const found = labelOf(at(g, top, col, Number(row)));
      if (found !== want.trim()) return notRead(`${tab} ${col}${row} says ${found || "(empty)"}, expected ${want}`, version);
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
      client_cost_rp: num(at(kgrid, 22, version === "0.7" ? "BS" : "V", r)), sheet_row: r,
    });
  }

  // Paid lines (3.3, R11): Social plan rows 32 to 61 with C filled
  const paidLines: PaidLineRow[] = [];
  for (let r = 32; r <= 61; r++) {
    const platform = text(at(social, 1, "C", r));
    if (!platform) continue;
    const want = dp ? `${dp}-S${PAD(r - 31, 2)}` : null;
    const o = text(at(social, 1, "O", r));
    if (!want || codeKey(o) !== codeKey(want)) {
      refused++;
      raise("code_does_not_match_row", `Social plan row ${r}`, `O is ${o ?? "(empty)"}, expected ${want ?? "a code under B24"}`);
      continue;
    }
    const lt = ctx.lt.get(codeKey(want));
    const inLt = !!lt && lt.kind === "SETUP";
    if (!inLt) raise("setup_not_in_linktrace", want);
    const p = listCell(platform, PLATFORMS, `Social plan C${r}`, "TikTok or Instagram");
    paidLines.push({
      setup_code: want, mp_code: mpCode, platform: p, objective: text(at(social, 1, "E", r)),
      start_date: dateCell(social, 1, "F", r, "Social plan"), end_date: dateCell(social, 1, "G", r, "Social plan"),
      budget_rp: num(at(social, 1, "M", r)), planned_cost_per_view_rp: num(at(social, 1, "N", r)),
      planned_views_1s: whole(at(social, 1, "J", r)), planned_views_6s: whole(at(social, 1, "L", r)),
      buying: text(at(social, 1, "V", r)), campaign_name: text(at(social, 1, "W", r)),
      ad_group_name: text(at(social, 1, "X", r)), in_linktrace: inLt, sheet_row: r,
    });
  }
  const lineEnd = new Map(paidLines.map((l) => [codeKey(l.setup_code), l.end_date]));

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
    const boosted = text(at(pcs, 4, "AB", r))?.toLowerCase() === "yes";
    const paidLine = text(at(pcs, 4, "AD", r));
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
      // Only for a code LinkTrace holds: a code not in LinkTrace already says "Update from the sheet" (not_in_linktrace).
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

    // R10: the stop date
    let stop: string | null = null;
    if (posted) {
      const c = [addDays(end, 1), addDays(posted, 15)];
      const le = boosted && paidLine ? lineEnd.get(codeKey(paidLine)) : null;
      if (le) c.push(le);
      stop = c.sort().at(-1)!;
    }
    // R12: a boosted piece names a paid line of this campaign
    if (boosted && (!paidLine || !lineEnd.has(codeKey(paidLine)))) raise("boost_paid_line_unknown", code, paidLine ? `AD is ${paidLine}` : "AD is empty");

    const story = format?.toLowerCase() === "story";
    pieces.push({
      content_code: code, mp_code: mpCode, creator_key: key, piece_no: whole(at(pcs, 4, "D", r)), platform, format,
      duration_s: whole(at(pcs, 4, "G", r)), brand_at_s: whole(at(pcs, 4, "H", r)),
      planned_views: story ? null : whole(at(pcs, 4, "I", r)), posting_due: dateCell(pcs, 4, "W", r, "Pieces"),
      date_posted: posted, post_link: link, link_source: source, link_state: linkState,
      lt_state: inLt ? (lt!.state ?? "live") : "not in linktrace", match_state: match, boosted,
      boost_code: text(at(pcs, 4, "AC", r)), paid_line: paidLine, creative_name: text(at(pcs, 4, "AE", r)),
      day7_views: whole(at(pcs, 4, "AF", r)), day7_eng: whole(at(pcs, 4, "AG", r)),
      day14_views: whole(at(pcs, 4, "AH", r)), day14_eng: whole(at(pcs, 4, "AI", r)),
      client_cost_rp: num(at(pcs, 4, "AJ", r)), dropped, dropped_on: droppedOn,
      proof_link: version === "0.7" ? text(at(pcs, 4, "AP", r)) : null, stop_date: stop, sheet_row: r,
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

  return { ok: true, version, campaign, creators, notApproved, paidLines, pieces, refused, issues };
}
