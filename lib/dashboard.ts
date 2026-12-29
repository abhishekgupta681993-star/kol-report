// Everything the dashboard shows for one selection: the six-step level path (client, brand, campaign, platform,
// creator, content), Live or All campaigns, a date range and a lens (Organic, Paid, Blended or Overall). Figures come
// from f_piece_range (db/migrations/003_range.sql), which with no range gives the views' to-date figures
// (db/migrations/002_views.sql); targets and plans from the views. The selection lives in the address
// (?client=&brand=&mp=&platform=&creator=&piece=&status=&from=&to=&lens=), so every screen can be linked.
import type postgres from "postgres";
import { db } from "@/lib/db";
import { addParts, paceStatus, partsOf, rates, timeElapsed, topAndWeakest, type Parts, type Rates } from "@/lib/figures";
import { addDays, dayShort, compact, mondayOf, platformName } from "@/lib/format";
import { issueItem, loadRuns, runStrip, unstoredItems, type AttentionItem, type StripItem } from "@/lib/attention";
import { brandCampaigns, costsShown, stripCosts } from "@/lib/brand-wall";
import { READ_TRACE } from "@/lib/screen-words";
import { WEEKLY_CHECK_ON } from "@/lib/weekly-check";

export const CHAIN = ["client", "brand", "mp", "platform", "creator", "piece"] as const;
export type LevelKey = (typeof CHAIN)[number];
export const LENSES = ["overall", "organic", "paid", "blended"] as const;
export type Lens = (typeof LENSES)[number];
export const LENS_NAME: Record<Lens, string> = { overall: "Overall", organic: "Organic", paid: "Paid", blended: "Blended" };
export type Selection = Record<LevelKey, string> & { status: "live" | "all"; from: string; to: string; lens: Lens };
export const LEVEL_NAME: Record<LevelKey, string> = {
  client: "Client", brand: "Brand", mp: "Campaign", platform: "Platform", creator: "Creator", piece: "Content",
};
export const ALL_NAME: Record<LevelKey, string> = {
  client: "All clients", brand: "All brands", mp: "All campaigns", platform: "All platforms", creator: "All creators", piece: "All pieces",
};
const PLURAL: Record<LevelKey, string> = {
  client: "Clients", brand: "Brands", mp: "Campaigns", platform: "Platforms", creator: "Creators", piece: "Pieces",
};

type Row = Record<string, unknown>;
const s = (v: unknown) => (v === null || v === undefined ? "" : String(v));
const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** A real calendar day: 2026-02-30 passes the pattern but would make the database refuse the whole page. */
const realDay = (x: string) => DAY.test(x) && !Number.isNaN(Date.parse(x + "T00:00:00Z")) && new Date(x + "T00:00:00Z").toISOString().slice(0, 10) === x;

export function readSelection(sp: Record<string, string | string[] | undefined>): Selection {
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v ?? "").slice(0, 120);
  };
  const lens = one("lens") as Lens;
  const sel = {
    status: one("status") === "all" ? "all" : "live",
    from: realDay(one("from")) ? one("from") : "",
    to: realDay(one("to")) ? one("to") : "",
    lens: LENSES.includes(lens) ? lens : "overall",
  } as Selection;
  if (sel.from && sel.to && sel.from > sel.to) [sel.from, sel.to] = [sel.to, sel.from];
  for (const k of CHAIN) sel[k] = one(k);
  return sel;
}

/** The deepest level chosen, or "" for all clients. */
export function levelOf(sel: Selection): LevelKey | "" {
  let l: LevelKey | "" = "";
  for (const k of CHAIN) if (sel[k]) l = k;
  return l;
}

type Change = Partial<Record<LevelKey | "status" | "from" | "to" | "lens", string>>;
/** An address for the selection with some keys changed; choosing a level clears every level below it. */
export function hrefFor(sel: Selection, change: Change): string {
  const next: Record<string, string> = { ...sel };
  for (const [k, v] of Object.entries(change)) {
    next[k] = v ?? "";
    const i = CHAIN.indexOf(k as LevelKey);
    if (i >= 0) for (const below of CHAIN.slice(i + 1)) if (!(below in change)) next[below] = "";
  }
  const q = new URLSearchParams();
  for (const k of CHAIN) if (next[k]) q.set(k, next[k]);
  if (next.status === "all") q.set("status", "all");
  if (next.from) q.set("from", next.from);
  if (next.to) q.set("to", next.to);
  if (next.lens && next.lens !== "overall") q.set("lens", next.lens);
  const t = q.toString();
  return t ? `/?${t}` : "/";
}

export type Option = { value: string; label: string };
export type Figures = {
  mode: "campaign" | "platform" | "creator" | "piece";
  lens: Lens; parts: Parts; rates: Rates;
  views: number | null; // the lens's views: total (overall, blended), organic or paid
  target: number | null; // the lens's target (campaign, platform) or planned views (creator, piece)
  plan: number | null; // plan for the range or to date (campaign, platform)
  pace: number | null; // lens views / plan, or organic / planned at creator and piece level
  status: "on pace" | "ahead" | "behind" | null;
  er: number | null; cpv: number | null; // the lens's engagement rate and cost per view
  shareMin: number | null; erTarget: number | null; planCpv: number | null;
  plan6s: number | null; // TikTok paid 6-second views planned for the range or to date
  target6s: number | null; // the whole TikTok paid 6-second target (Social plan N11, or the paid lines' planned 6-second views)
  planThru: number | null; // Meta ThruPlays planned for the range or to date (K39, step 2j-7)
  targetThru: number | null; // the whole ThruPlay plan (Social plan AA62, workbook v0.8; or the paid lines' planned ThruPlays)
  postedInRange: number; baseMissing: string[];
};
export type TableRow = {
  key: string; href: string; name: string; sub: string; fig: Figures; posted: string; statusChip?: Chip; flag: boolean;
};
export type Chip = { tone: "up" | "warn" | "flat" | "info" | "down"; text: string };
export type Curve = {
  mode: Figures["mode"]; lens: Lens; label: string; dates: string[]; plan: number[]; total: (number | null)[];
  org: (number | null)[]; paid: (number | null)[]; ns: (number | null)[]; solidTo: string | null; asOf: string | null;
};
export type Trace = { state: "ok" | "w" | "n"; title: string; text: string }[];
export type Reading = {
  date: string; views: number | null; paid: number | null; org: number | null; eng: number | null; source: string;
  paidState: string | null; fetchedAt: string | null; error: string | null; unchecked: boolean; boosted: boolean;
};
/** An ad preview of the piece, from LinkTrace (step 4h-11). Shown to the brand team too: the client reviews it. */
export type Preview = { link: string; adGroup: string | null; setUpOn: string | null };
export type Shot = { label: string; date: string; typed: number | null; fetched: number | null };
export type RankItem = { code: string; href: string; handle: string; sub: string; org: number; ratio: number };

export type Dashboard = {
  sel: Selection; level: LevelKey | ""; title: string; period: string;
  options: Record<LevelKey, Option[]>;
  campaigns: Row[]; demo: boolean; asOf: string | null; paidTo: string | null; unchecked: boolean; updatedAt: Date | null;
  rangeEnd: string | null; // the last day the figures count (rule R1)
  fig: Figures | null; piece: Row | null; curve: Curve | null;
  next: { key: LevelKey; title: string; rows: TableRow[] } | null;
  topCreators: TableRow[] | null;
  top: { top: RankItem[]; weakest: RankItem[] } | null;
  trace: Trace | null; shots: Shot[]; readings: Reading[]; previews: Preview[];
  strip: StripItem[]; // the morning's run, for everyone (step 2j-3)
  attention: AttentionItem[]; // Needs attention for the selection, for whoever runs the site (step 2j-3)
  costs: boolean; // false on a brand member's screen for a client not set as transparent: every cost is emptied (4c-2)
};

function pieceParts(p: Row): Parts {
  return partsOf({
    pieces_planned: p.c_planned, pieces_posted: p.c_posted, planned_views: p.c_planned_views, views: p.c_views,
    org: p.c_org, paid: p.c_paid, not_split: p.c_ns, eo: p.c_eo, eo_v: p.c_eo_v, ep: p.c_ep, ep_v: p.c_ep_v,
    creator_rp: p.c_creator, spend_rp: p.c_spend, cost_org_rp: p.c_cost_org, cost_paid_rp: p.c_cost_paid,
    v6s: p.c_6s, v6s_spend_rp: p.c_6s_spend, thru: p.c_thru, thru_spend_rp: p.c_thru_spend, ad_impressions: p.c_adimp,
  });
}

const minOf = (xs: (string | null)[]) => xs.filter(Boolean).sort()[0] ?? null;
const maxOf = (xs: (string | null)[]) => xs.filter(Boolean).sort().at(-1) ?? null;
const same = <T,>(xs: T[]) => (xs.length && xs.every((x) => x === xs[0]) ? xs[0] : null);
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

/** Share of a campaign's time that falls in the range (K27, rule R1): time elapsed at the end less at the day before. */
export function timeShare(c: Row, from: string, to: string): number {
  if (!c.as_of || !c.start_date || !c.end_date) return 0;
  const start = s(c.start_date), end = s(c.end_date);
  const e = to && to < s(c.as_of) ? to : s(c.as_of);
  const a = timeElapsed(e, start, end);
  const b = from ? timeElapsed(addDays(from, -1), start, end) : 0;
  return Math.max(0, a - b);
}

const lensViews = (p: Parts, lens: Lens) => (lens === "organic" ? p.org : lens === "paid" ? p.paid : p.views);
function lensRates(r: Rates, lens: Lens): { er: number | null; cpv: number | null } {
  if (lens === "organic") return { er: r.erO, cpv: r.cpvO };
  if (lens === "paid") return { er: r.erP, cpv: r.cpvP };
  if (lens === "blended") return { er: r.erB, cpv: r.cpvB };
  return { er: r.erO, cpv: r.cpvB };
}
/** A campaign's target for the lens: views (Social plan N8), organic or paid views targets. */
const campaignTarget = (c: Row, lens: Lens) =>
  num(lens === "organic" ? c.organic_views_target : lens === "paid" ? c.paid_views_target : c.impressions_target);

type Ctx = { sel: Selection; camps: Map<string, Row>; plat: Map<string, Row>; platTotals: Map<string, { pieces: number; lines: number }> };

const ranged = (ctx: Ctx) => !!(ctx.sel.from || ctx.sel.to);
function baseFig(ctx: Ctx, mode: Figures["mode"], rows: Row[], cs: Row[]): Omit<Figures, "target" | "plan" | "pace" | "status" | "planCpv" | "plan6s" | "target6s" | "planThru" | "targetThru"> {
  const lens = ctx.sel.lens;
  const parts = addParts(rows.map(pieceParts));
  const r = rates(parts);
  // K37 (step 2j-6): each creator fee is spread from its posting day to the campaign's last day (spec M6), so a
  // range carries its share of the fees and organic cost per view needs no special case.
  const { er, cpv } = lensRates(r, lens);
  return {
    mode, lens, parts, rates: r, views: lensViews(parts, lens), er, cpv,
    shareMin: same(cs.map((c) => num(c.organic_share_min))), erTarget: lens === "organic" || lens === "overall" ? same(cs.map((c) => num(c.organic_er_target))) : null,
    postedInRange: rows.reduce((a, p) => a + Number(p.c_posted_in_range ?? 0), 0),
    baseMissing: rows.filter((p) => p.base_missing === true).map((p) => s(p.content_code)),
  };
}

/** Campaign-mode figures: the lens's views against the target and the plan for the range or to date (K27 to K29). */
function campaignFigures(ctx: Ctx, rows: Row[], cs: Row[]): Figures {
  const { lens } = ctx.sel;
  const b = baseFig(ctx, "campaign", rows, cs);
  let target: number | null = null, plan: number | null = null, plan6s: number | null = null, target6s: number | null = null;
  let planThru: number | null = null, targetThru: number | null = null;
  for (const c of cs) {
    const t = campaignTarget(c, lens);
    const share = timeShare(c, ctx.sel.from, ctx.sel.to);
    if (t !== null) { target = (target ?? 0) + t; plan = (plan ?? 0) + t * share; }
    if (num(c.paid_6s_target) !== null) { target6s = (target6s ?? 0) + Number(c.paid_6s_target); plan6s = (plan6s ?? 0) + Number(c.paid_6s_target) * share; }
    // K39 (step 2j-7): the ThruPlay plan, Social plan AA62 of a v0.8 workbook, spread over the campaign's days as K38
    const tt = num(c.thruplay_plan);
    if (tt) { targetThru = (targetThru ?? 0) + tt; planThru = (planThru ?? 0) + tt * share; }
  }
  const pace = b.views !== null && plan ? b.views / plan : null;
  const band = same(cs.map((c) => num(c.pace_band))) ?? 0.1;
  const budgets = cs.reduce((a, c) => a + (num(c.creator_budget_rp) ?? 0) + (num(c.paid_budget_rp) ?? 0), 0);
  const allTarget = cs.reduce((a, c) => a + (num(c.impressions_target) ?? 0), 0);
  return {
    ...b, target, plan, pace, status: paceStatus(pace, band), plan6s, target6s, planThru, targetThru,
    // K36: (creator budget + paid budget) / views target, against the blended cost per view only
    // and only to date: the plan spreads the budget over the whole campaign, a range's spend does not (K37)
    planCpv: (lens === "overall" || lens === "blended") && !ranged(ctx) && allTarget && budgets ? budgets / allTarget : null,
  };
}

/** A platform's target for the lens (K35): the campaign's target shared out by the platform's planned views. */
function platformTarget(ctx: Ctx, mp: string, platform: string): { t: number | null; t6s: number | null; tThru: number | null } {
  const r = ctx.plat.get(`${mp}|${platform}`), c = ctx.camps.get(mp), tot = ctx.platTotals.get(mp);
  if (!r || !c || !tot) return { t: null, t6s: null, tThru: null };
  const lens = ctx.sel.lens;
  let t: number | null;
  if (lens === "organic") t = tot.pieces && num(c.organic_views_target) !== null ? Number(c.organic_views_target) * (num(r.planned_views) ?? 0) / tot.pieces : null;
  else if (lens === "paid") t = tot.lines && num(c.paid_views_target) !== null ? Number(c.paid_views_target) * (num(r.paid_line_planned_views) ?? 0) / tot.lines : null;
  else t = num(r.platform_target);
  return { t, t6s: num(r.paid_line_planned_6s), tThru: num(r.paid_line_planned_thru) || null };
}

function platformFigures(ctx: Ctx, groups: { mp: string; platform: string; rows: Row[] }[]): Figures {
  const rows = groups.flatMap((g) => g.rows);
  const cs = [...new Set(groups.map((g) => g.mp))].map((m) => ctx.camps.get(m)!).filter(Boolean);
  const b = baseFig(ctx, "platform", rows, cs);
  let target: number | null = null, plan: number | null = null, plan6s: number | null = null, target6s: number | null = null;
  let planThru: number | null = null, targetThru: number | null = null;
  for (const g of groups) {
    const c = ctx.camps.get(g.mp);
    if (!c) continue;
    const { t, t6s, tThru } = platformTarget(ctx, g.mp, g.platform);
    const share = timeShare(c, ctx.sel.from, ctx.sel.to);
    if (t !== null && t > 0) { target = (target ?? 0) + t; plan = (plan ?? 0) + t * share; }
    if (t6s) { target6s = (target6s ?? 0) + t6s; plan6s = (plan6s ?? 0) + t6s * share; }
    // K39 at platform level: the paid lines' planned ThruPlays (Social plan AA, Instagram lines of a v0.8 workbook)
    if (tThru) { targetThru = (targetThru ?? 0) + tThru; planThru = (planThru ?? 0) + tThru * share; }
  }
  const pace = b.views !== null && plan ? b.views / plan : null;
  return { ...b, target, plan, pace, status: paceStatus(pace), planCpv: null, plan6s, target6s, planThru, targetThru };
}

function plannedFigures(ctx: Ctx, mode: "creator" | "piece", rows: Row[], planned: number | null, cs: Row[]): Figures {
  const b = baseFig(ctx, mode, rows, cs);
  const paidLens = ctx.sel.lens === "paid";
  // R7: in a range, a creator's or piece's pace counts only the pieces posted inside the range, against their planned views
  let org = b.parts.org;
  if (ctx.sel.from || ctx.sel.to) {
    const inside = rows.filter((p) => Number(p.c_posted_in_range ?? 0) > 0);
    planned = inside.length ? inside.reduce((a, p) => a + (num(p.planned_views) ?? 0), 0) : null;
    org = addParts(inside.map(pieceParts)).org;
  }
  const pace = !paidLens && org !== null && planned ? org / planned : null;
  return {
    ...b, target: paidLens ? null : planned, plan: null, pace, plan6s: null, target6s: null, planThru: null, targetThru: null, planCpv: null,
    status: pace === null ? null : pace < 0.9 ? "behind" : pace > 1.1 ? "ahead" : "on pace",
  };
}

/** The status chip of one piece in the pieces table. */
export function pieceChip(p: Row, asOf: string | null, campaignState: string): Chip {
  const posted = p.date_posted && (!asOf || s(p.date_posted) <= asOf);
  if (!posted) return { tone: "flat", text: "Scheduled" };
  if (s(p.format) === "Story") return { tone: "info", text: "Story, proof link" };
  if (s(p.link_state) === "no link") return { tone: "warn", text: "No link" };
  if (s(p.link_state) === "wrong platform") return { tone: "warn", text: "Wrong platform" };
  if (s(p.link_state) === "used twice") return { tone: "warn", text: "Link used twice" };
  if (s(p.link_state) === "not a post link") return { tone: "warn", text: "Not a post link" };
  if (p.views_total === null || s(p.views_source) === "Not yet in") return { tone: "warn", text: "Read failed" };
  if (s(p.paid_state) === "boosted with no ad") return { tone: "warn", text: "Paid not matched" };
  if (s(p.paid_state) === "check") return { tone: "warn", text: "Check" };
  if (s(p.paid_state) === "paid not yet in") return { tone: "flat", text: "Paid not yet in" };
  // Step 4h-10: boosted in LinkTrace, the ad not yet marked as set up; its views count as organic until then.
  if (p.boosted === true && s(p.paid_state) === "not boosted") return { tone: "info", text: "Boost planned" };
  if (s(p.views_source) === "Creator screenshot") return { tone: "info", text: "Screenshot views" };
  if (campaignState === "completed") return { tone: "flat", text: "Closed" };
  return { tone: "up", text: "Live" };
}

/** A brand team member's view (step 4c-2): their listed brands and the clients whose costs may be shown. */
export type BrandViewer = { brands: string[]; transparentClients: string[] };

/** weeklyCheck: whether the screens say that a week is not checked yet (lib/weekly-check.ts); only the tests pass it. */
export async function loadDashboard(sel: Selection, sqlIn?: postgres.Sql, brand?: BrandViewer, weeklyCheck = WEEKLY_CHECK_ON): Promise<Dashboard> {
  const sql = sqlIn ?? db();
  const every = (await sql`select * from v_campaign_now order by client, brand, start_date, mp_code`) as unknown as Row[];
  // The brand wall (guide I5): a brand member's screens start from the visible campaigns of their brands only
  const all = brand ? brandCampaigns(every, brand.brands) : every;
  // A range keeps the campaigns that run during it, in Live and All campaigns alike
  const overlaps = (c: Row) => (!sel.from || s(c.end_date) >= sel.from) && (!sel.to || s(c.start_date) <= sel.to);
  const shown = all.filter((c) => (sel.status === "all" || s(c.state) === "live" || s(c.mp_code) === sel.mp) && (overlaps(c) || s(c.mp_code) === sel.mp));
  const byClient = shown.filter((c) => !sel.client || s(c.client) === sel.client);
  const byBrand = byClient.filter((c) => !sel.brand || s(c.brand) === sel.brand);
  const scope = byBrand.filter((c) => !sel.mp || s(c.mp_code) === sel.mp);
  const mps = scope.map((c) => s(c.mp_code));
  const campMap = new Map(scope.map((c) => [s(c.mp_code), c]));
  const from = sel.from || null, to = sel.to || null;

  const [rangeRows, platRows, thruRows, creatorRows, pieceRows, checks] = mps.length
    ? ((await Promise.all([
        sql`select * from f_piece_range(${from}::date, ${to}::date) where mp_code = any(${mps}) order by content_code`,
        sql`select b.*, (select coalesce(sum(l.planned_views_6s), 0) from paid_lines l where l.mp_code = b.mp_code and l.platform = b.platform) as paid_line_planned_6s,
                   (select coalesce(sum(l.planned_thruplays), 0) from paid_lines l where l.mp_code = b.mp_code and l.platform = b.platform) as paid_line_planned_thru
            from v_by_platform b where b.mp_code = any(${mps}) order by b.platform`,
        sql`select mp_code, thruplay_plan from campaigns where mp_code = any(${mps})`,
        sql`select mp_code, creator_key, creator_planned_views from v_creator_now where mp_code = any(${mps})`,
        sql`select * from v_piece_now where mp_code = any(${mps}) order by content_code`,
        sql`select mp_code, week_start from weekly_checks where mp_code = any(${mps})`,
      ])) as unknown as Row[][])
    : [[], [], [], [], [], []];
  // The ThruPlay plan (K39) is not in v_campaign_now; it is read beside it and added to each campaign's row
  for (const r of thruRows) { const c = campMap.get(s(r.mp_code)); if (c) c.thruplay_plan = r.thruplay_plan; }
  const checked = new Set(checks.map((r) => `${s(r.mp_code)}|${s(r.week_start)}`));
  const plat = new Map(platRows.map((r) => [`${s(r.mp_code)}|${s(r.platform)}`, r]));
  const platTotals = new Map<string, { pieces: number; lines: number }>();
  for (const r of platRows) {
    const t = platTotals.get(s(r.mp_code)) ?? { pieces: 0, lines: 0 };
    t.pieces += num(r.planned_views) ?? 0;
    t.lines = num(r.campaign_line_views) ?? t.lines + (num(r.paid_line_planned_views) ?? 0); // every paid line of the campaign
    platTotals.set(s(r.mp_code), t);
  }
  const creatorPlan = new Map(creatorRows.map((r) => [`${s(r.mp_code)}|${s(r.creator_key)}`, num(r.creator_planned_views)]));
  const ctx: Ctx = { sel, camps: campMap, plat, platTotals };
  const detail = new Map(pieceRows.map((p) => [s(p.content_code), p]));

  const inPlatform = rangeRows.filter((p) => !sel.platform || s(p.platform) === sel.platform);
  const inCreator = inPlatform.filter((p) => !sel.creator || s(p.creator_key) === sel.creator);

  const uniq = (rows: Row[], v: (r: Row) => string, l: (r: Row) => string): Option[] => {
    const m = new Map<string, string>();
    for (const r of rows) if (v(r) && !m.has(v(r))) m.set(v(r), l(r));
    return [...m].map(([value, label]) => ({ value, label }));
  };
  const options: Record<LevelKey, Option[]> = {
    client: uniq(shown, (r) => s(r.client), (r) => s(r.client)),
    brand: uniq(byClient, (r) => s(r.brand), (r) => s(r.brand)),
    mp: uniq(byBrand, (r) => s(r.mp_code), (r) => s(r.title) || s(r.mp_code)),
    platform: uniq(platRows, (r) => s(r.platform), (r) => platformName(s(r.platform))),
    creator: uniq([...inPlatform].sort((a, b) => s(a.handle).localeCompare(s(b.handle))), (r) => s(r.creator_key), (r) => `${s(r.handle)} (${platformName(s(r.platform))})`),
    piece: uniq(inCreator, (r) => s(r.content_code), (r) => `${s(r.content_code).slice(-4)} · ${s(r.handle)}`),
  };

  const level = levelOf(sel);
  const asOf = maxOf(scope.map((c) => s(c.as_of) || null));
  const rangeEnd = asOf && sel.to && sel.to < asOf ? sel.to : asOf;
  const paidTo = minOf(scope.map((c) => s(c.paid_complete_to) || null));
  const unchecked = weeklyCheck && scope.some((c) => c.as_of && !c.as_of_checked);
  const updatedAt = scope.map((c) => c.last_read_at as Date | null).filter(Boolean).sort((a, b) => +b! - +a!)[0] ?? null;
  const demo = scope.some((c) => c.is_test_data === true);

  // Grouping helpers
  const group = (items: Row[], key: (r: Row) => string) => {
    const m = new Map<string, Row[]>();
    for (const r of items) { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k)!.push(r); }
    return m;
  };
  const platGroups = (rows: Row[]) => [...group(rows, (r) => `${s(r.mp_code)}|${s(r.platform)}`)].map(([k, rs]) => ({ mp: k.split("|")[0], platform: k.split("|")[1], rows: rs }));
  const creatorFig = (rows: Row[]) => {
    const keys = [...new Set(rows.map((r) => `${s(r.mp_code)}|${s(r.creator_key)}`))];
    const planned = keys.reduce<number | null>((a, k) => (creatorPlan.get(k) == null ? a : (a ?? 0) + Number(creatorPlan.get(k))), null);
    return plannedFigures(ctx, "creator", rows, planned, [...new Set(rows.map((r) => s(r.mp_code)))].map((m) => campMap.get(m)!).filter(Boolean));
  };

  // The figures of the selection
  const piece = sel.piece ? detail.get(sel.piece) ?? null : null;
  const pieceRange = sel.piece ? rangeRows.find((p) => s(p.content_code) === sel.piece) ?? null : null;
  let fig: Figures | null = null;
  if (scope.length) {
    if (piece && pieceRange) fig = plannedFigures(ctx, "piece", [pieceRange], num(piece.planned_views), [campMap.get(s(piece.mp_code))!].filter(Boolean));
    else if (sel.creator) fig = creatorFig(inCreator);
    else if (sel.platform) fig = platformFigures(ctx, platGroups(inPlatform));
    else fig = campaignFigures(ctx, rangeRows, scope);
  }

  // Title and period
  const camp = sel.mp ? campMap.get(sel.mp) : null;
  let title = "All clients";
  if (level === "client") title = sel.client;
  if (level === "brand") title = sel.brand;
  if (level === "mp" && camp) title = s(camp.title);
  if (level === "platform") title = `${platformName(sel.platform)} · ${camp ? s(camp.title) : sel.brand || sel.client || "all clients"}`;
  if (level === "creator") { const c = inCreator[0]; title = c ? `${s(c.handle)} · ${platformName(s(c.platform))}` : "Creator"; }
  if (level === "piece" && piece) title = `${s(piece.content_code)} · ${s(piece.handle)}`;
  let period: string;
  if (camp) {
    const day = camp.as_of ? Math.round(timeElapsed(s(camp.as_of), s(camp.start_date), s(camp.end_date)) * Number(camp.days_total)) : null;
    period = `${s(camp.mp_code)} · ${dayShortYear(s(camp.start_date))} to ${dayShortYear(s(camp.end_date))} · ${
      s(camp.state) === "live" && day ? `day ${day} of ${s(camp.days_total)}` : s(camp.state)
    }`;
  } else period = plural(scope.length, "campaign");

  // The next level down
  const nextKey = (CHAIN.slice(level ? CHAIN.indexOf(level) + 1 : 0).find((k) => !sel[k]) ?? null) as LevelKey | null;
  let next: Dashboard["next"] = null;
  const posted = (f: Figures) => `${f.parts.pieces_posted} of ${f.parts.pieces_planned}`;
  if (nextKey && scope.length && level !== "piece") {
    const rows: TableRow[] = [];
    if (nextKey === "client" || nextKey === "brand" || nextKey === "mp") {
      const key = nextKey === "mp" ? "mp_code" : nextKey;
      for (const [k, cs] of group(scope, (r) => s(r[key]))) {
        const set = new Set(cs.map((c) => s(c.mp_code)));
        const f = campaignFigures(ctx, rangeRows.filter((p) => set.has(s(p.mp_code))), cs);
        const sub = nextKey === "client" ? `${plural(new Set(cs.map((c) => s(c.brand))).size, "brand")} · ${plural(cs.length, "campaign")}`
          : nextKey === "brand" ? `${s(cs[0].client)} · ${plural(cs.length, "campaign")}`
          : `${k} · ${dayShort(s(cs[0].start_date))} to ${dayShort(s(cs[0].end_date))} · ${s(cs[0].state)}`;
        rows.push({ key: k, href: hrefFor(sel, { [nextKey]: k }), name: nextKey === "mp" ? s(cs[0].title) : k, sub, fig: f, posted: posted(f), flag: f.status === "behind" });
      }
    } else if (nextKey === "platform") {
      for (const [k, rs] of group(rangeRows, (r) => s(r.platform))) {
        const f = platformFigures(ctx, platGroups(rs));
        rows.push({ key: k, href: hrefFor(sel, { platform: k }), name: platformName(k), sub: plural(new Set(rs.map((r) => `${s(r.mp_code)}|${s(r.creator_key)}`)).size, "creator account"), fig: f, posted: posted(f), flag: f.status === "behind" });
      }
    } else if (nextKey === "creator") {
      for (const [k, rs] of group(inPlatform, (r) => s(r.creator_key))) {
        const f = creatorFig(rs);
        const r0 = rs[0];
        rows.push({ key: k, href: hrefFor(sel, { creator: k, platform: sel.platform }), name: s(r0.handle), sub: `${s(r0.size_group) || s(r0.tier)} · ${platformName(s(r0.platform))} · ${compact(r0.followers)} followers`, fig: f, posted: posted(f), flag: f.status === "behind" });
      }
    } else if (nextKey === "piece") {
      for (const pr of inCreator) {
        const p = detail.get(s(pr.content_code)) ?? pr;
        const c = campMap.get(s(p.mp_code));
        const f = plannedFigures(ctx, "piece", [pr], num(p.planned_views), c ? [c] : []);
        const chip = pieceChip(p, s(c?.as_of) || null, s(c?.state));
        const sub = `${s(p.format)}${p.duration_s ? ` ${s(p.duration_s)}s` : ""} · ${p.date_posted ? `posted ${dayShort(s(p.date_posted))}` : p.posting_due ? `due ${dayShort(s(p.posting_due))}` : "not posted"}${p.boosted ? " · boosted" : ""}`;
        rows.push({ key: s(p.content_code), href: hrefFor(sel, { piece: s(p.content_code), creator: sel.creator || s(p.creator_key), platform: sel.platform || s(p.platform), mp: sel.mp || s(p.mp_code), brand: sel.brand || s(c?.brand), client: sel.client || s(c?.client) }), name: `${s(p.content_code).slice(-4)} · ${s(p.handle)}`, sub, fig: f, posted: "", statusChip: chip, flag: chip.tone === "warn" });
      }
    }
    next = { key: nextKey, title: PLURAL[nextKey], rows };
  }

  // Top creators over the range, at brand level and above (Abhishek's review, 17 December 2026)
  let topCreators: TableRow[] | null = null;
  if (scope.length && (level === "" || level === "client" || level === "brand")) {
    topCreators = [...group(inPlatform, (r) => s(r.creator_key))].map(([k, rs]) => {
      const f = creatorFig(rs);
      const r0 = rs[0];
      const nc = new Set(rs.map((r) => s(r.mp_code))).size;
      return { key: k, href: hrefFor(sel, { creator: k }), name: s(r0.handle), sub: `${s(r0.size_group) || s(r0.tier)} · ${platformName(s(r0.platform))} · ${plural(nc, "campaign")}`, fig: f, posted: posted(f), flag: f.status === "behind" };
    }).filter((r) => r.fig.views !== null).sort((a, b) => (b.fig.views ?? 0) - (a.fig.views ?? 0)).slice(0, 10);
  }

  // The chart
  let curve: Curve | null = null;
  if (fig && scope.length) curve = await buildCurve(sql, sel, fig, scope, campMap, ctx, fig.mode === "piece" && pieceRange ? [pieceRange] : fig.mode === "creator" ? inCreator : fig.mode === "platform" ? inPlatform : rangeRows, detail, paidTo, asOf, rangeEnd, platGroups);

  // Top and weakest (K33), above content level, over the range
  let top: Dashboard["top"] = null;
  if (scope.length && level !== "piece") {
    const tw = topAndWeakest(inCreator.map((p) => ({ ...p, content_code: s(p.content_code), views_organic: p.c_org, planned_views: p.planned_views })));
    const item = (p: Row & { ratio: number }): RankItem => {
      const c = campMap.get(s(p.mp_code));
      return {
        code: s(p.content_code), handle: s(p.handle), org: Number(p.c_org), ratio: p.ratio,
        sub: `${platformName(s(p.platform))} ${s(p.format).toLowerCase()} · ${s(p.content_code).slice(-4)}`,
        href: hrefFor(sel, { client: s(c?.client), brand: s(c?.brand), mp: s(p.mp_code), platform: s(p.platform), creator: s(p.creator_key), piece: s(p.content_code) }),
      };
    };
    top = { top: tw.top.map(item), weakest: tw.weakest.map(item) };
  }

  // Content level: trace, screenshots and readings by day
  let trace: Trace | null = null;
  const shots: Shot[] = [];
  const readings: Reading[] = [];
  let previews: Preview[] = [];
  if (piece) {
    const code = s(piece.content_code);
    previews = ((await sql`select preview_link, ad_group_name, set_up_on::text as set_up_on from piece_previews
                           where content_code = ${code} order by setup_code`) as unknown as Row[])
      .map((r) => ({ link: s(r.preview_link), adGroup: s(r.ad_group_name) || null, setUpOn: s(r.set_up_on) || null }))
      .filter((r) => /^https:\/\//i.test(r.link));
    const [daily, reads, ads] = (await Promise.all([
      sql`select * from v_piece_curve where content_code = ${code} order by date desc`,
      sql`select reading_date, fetched_at, views, flag, error_code, author_handle, likes_hidden from post_readings where content_code = ${code} order by reading_date desc`,
      sql`select * from v_piece_ads where content_code = ${code} order by ad_id`,
    ])) as unknown as Row[][];
    const readBy = new Map(reads.map((r) => [s(r.reading_date), r]));
    for (const d of daily) {
      if ((sel.from && s(d.date) < sel.from) || (rangeEnd && s(d.date) > rangeEnd)) continue;
      const r = readBy.get(s(d.date));
      readings.push({
        date: s(d.date), views: num(d.views_total), paid: num(d.views_paid), org: num(d.views_organic), eng: num(d.eng_total),
        source: s(d.views_source), paidState: s(d.paid_state) || null, fetchedAt: r?.fetched_at ? new Date(r.fetched_at as string).toISOString() : null,
        error: s(r?.error_code) || null, boosted: piece.boosted === true,
        unchecked: weeklyCheck && !checked.has(`${s(piece.mp_code)}|${mondayOf(s(d.date))}`),
      });
    }
    trace = buildTrace(piece, reads, ads, asOf, paidTo, unchecked);
    if (piece.date_posted) {
      for (const [label, k, add] of [["Day 7", "day7_views", 7], ["Day 14", "day14_views", 14]] as const) {
        const day = addDays(s(piece.date_posted), add);
        if (asOf && day > asOf) continue;
        const fetched = reads.find((r) => s(r.reading_date) === day && r.views !== null);
        if (piece[k] === null && !fetched) continue;
        shots.push({ label, date: day, typed: num(piece[k]), fetched: fetched ? num(fetched.views) : null });
      }
    }
  }

  if (brand) {
    // No run strip, no work lists, no trace or screenshot check for the brand team (guide I5); costs only for a
    // client set as transparent
    const d: Dashboard = {
      sel, level, title, period, options, campaigns: scope, demo, asOf, paidTo, unchecked, updatedAt, rangeEnd,
      fig, piece, curve, next, topCreators, top, trace: null, shots: [], readings, previews, strip: [], attention: [], costs: true,
    };
    return costsShown(scope, brand.transparentClients) ? d : { ...stripCosts(d), updatedAt, costs: false };
  }

  // The run strip and Needs attention (step 2j-3)
  const runs = await loadRuns(scope.filter((c) => s(c.state) === "live").map((c) => s(c.mp_code)), sql);
  const strip = runStrip(runs, level ? scope.filter((c) => s(c.state) === "live").map((c) => s(c.mp_code)) : null, asOf, paidTo);
  const attention = await loadAttention(sql, sel, scope, campMap, detail, fig, weeklyCheck);
  if (!level) {
    // T-16: the issues of campaigns not stored yet, after the selection's own, urgent first and information last
    const stored = new Set(every.map((c) => s(c.mp_code)));
    const rows = (await sql`select * from v_needs_attention where mp_code is not null`) as unknown as Row[];
    attention.push(...unstoredItems(rows, stored));
    attention.sort(byUrgency);
  }

  return {
    sel, level, title, period, options, campaigns: scope, demo, asOf, paidTo, unchecked, updatedAt, rangeEnd,
    fig, piece, curve, next, topCreators, top, trace, shots, readings, previews, strip, attention, costs: true,
  };
}

function dayShortYear(d: string) {
  return dayShort(d) + " " + d.slice(0, 4);
}

function dayRange(a: string, b: string): string[] {
  const out: string[] = [];
  if (!a || !b) return out;
  for (let d = a; d <= b; d = addDays(d, 1)) out.push(d);
  return out;
}

const LENS_LABEL: Record<Lens, string> = { overall: "Views", organic: "Organic views", paid: "Paid views", blended: "Views, blended" };

/**
 * The main chart. To date at campaign level: campaign_daily (v_campaign_curve). Otherwise, and for every range: the
 * pieces' own days (v_piece_curve), each less its value on the day before the range (rules R2 to R4), so the chart's
 * last point is the tiles' figure. The plan is the lens's target spread over the campaign's days.
 */
async function buildCurve(
  sql: postgres.Sql, sel: Selection, fig: Figures, scope: Row[], campMap: Map<string, Row>, ctx: Ctx, rows: Row[], detail: Map<string, Row>,
  paidTo: string | null, asOf: string | null, rangeEnd: string | null,
  platGroups: (rows: Row[]) => { mp: string; platform: string; rows: Row[] }[],
): Promise<Curve | null> {
  const lens = sel.lens;
  const label = fig.mode === "creator" || fig.mode === "piece" ? `${LENS_LABEL[lens]} against planned` : `${LENS_LABEL[lens]} against plan`;
  const mps = scope.map((c) => s(c.mp_code));
  const end = rangeEnd ?? asOf;
  if (!end) return null;
  // the days on the axis
  let start: string, last: string;
  if (fig.mode === "creator" || fig.mode === "piece") {
    const due = rows.map((p) => s(detail.get(s(p.content_code))?.posting_due || p.date_posted)).filter(Boolean).sort();
    start = sel.from || (due.length ? addDays(due[0], -1) : end);
    last = sel.to ? end : maxOf([addDays(end, 1), due.length ? addDays(due.at(-1)!, 1) : null]) ?? end;
  } else {
    start = sel.from || minOf(scope.map((c) => s(c.start_date))) || end;
    last = sel.to ? end : maxOf(scope.map((c) => s(c.end_date))) || end;
  }
  if (start > last) return null;
  const dates = dayRange(start, last);
  const total: (number | null)[] = dates.map(() => null), org = [...total], paid = [...total], ns = [...total];
  const add = (arr: (number | null)[], i: number, v: number) => { arr[i] = (arr[i] ?? 0) + v; };

  if (fig.mode === "campaign" && !sel.from && !sel.to) {
    const cr = (await sql`select * from v_campaign_curve where mp_code = any(${mps}) order by date`) as unknown as Row[];
    for (const r of cr) {
      const i = dates.indexOf(s(r.date));
      if (i < 0 || r.impressions === null) continue;
      add(total, i, Number(r.impressions)); add(ns, i, num(r.views_not_split) ?? 0);
      // an organic or paid figure not yet known stays empty, so the Organic and Paid lenses do not draw it as 0
      if (num(r.views_organic) !== null) add(org, i, Number(r.views_organic));
      if (num(r.views_paid) !== null) add(paid, i, Number(r.views_paid));
    }
  } else {
    const codes = rows.map((p) => s(p.content_code));
    const pr = codes.length ? ((await sql`select * from v_piece_curve where content_code = any(${codes}) and date >= ${addDays(start, -1)}::date and date <= ${end}::date order by date`) as unknown as Row[]) : [];
    const by = new Map<string, Map<string, Row>>();
    for (const r of pr) { if (!by.has(s(r.content_code))) by.set(s(r.content_code), new Map()); by.get(s(r.content_code))!.set(s(r.date), r); }
    for (const p of rows) {
      const days = by.get(s(p.content_code));
      if (!days) continue;
      const posted = s(p.date_posted);
      const zero = !sel.from || (posted && posted >= sel.from);
      const b = zero ? null : days.get(addDays(sel.from, -1));
      const base = !b || b.views_total === null ? { v: 0, o: 0 as number | null, p: 0 as number | null } : { v: Number(b.views_total), o: num(b.views_organic), p: num(b.views_paid) };
      dates.forEach((d, i) => {
        if (d > end) return;
        const r = days.get(d);
        if (!r || r.views_total === null) return;
        const dv = Number(r.views_total) - base.v;
        add(total, i, dv);
        const o = num(r.views_organic), pp = num(r.views_paid);
        if (o !== null && base.o !== null && pp !== null && base.p !== null) { add(org, i, o - base.o); add(paid, i, pp - base.p); add(ns, i, 0); }
        else add(ns, i, dv);
      });
    }
    dates.forEach((_, i) => { if (total[i] !== null) ns[i] = ns[i] ?? 0; }); // organic and paid stay empty on a day with no split
  }

  // the plan line
  let plan: number[];
  if (fig.mode === "creator" || fig.mode === "piece") {
    const items = rows.map((p) => detail.get(s(p.content_code)) ?? p);
    plan = dates.map((d) => (lens === "paid" ? 0 : items.reduce((a, p) => {
      const due = s(p.posting_due || p.date_posted);
      if (!due || due > d) return a;
      if (sel.from && due < sel.from) return a;
      return a + (num(p.planned_views) ?? 0);
    }, 0)));
  } else {
    const parts: { c: Row; t: number }[] = fig.mode === "platform"
      ? platGroups(rows).map((g) => ({ c: campMap.get(g.mp)!, t: platformTarget(ctx, g.mp, g.platform).t ?? 0 })).filter((x) => x.c)
      : scope.map((c) => ({ c, t: campaignTarget(c, lens) ?? 0 }));
    plan = dates.map((d) => Math.round(parts.reduce((a, { c, t }) => {
      const sd = s(c.start_date), ed = s(c.end_date);
      const at = timeElapsed(d, sd, ed) - (sel.from ? timeElapsed(addDays(sel.from, -1), sd, ed) : 0);
      return a + t * Math.max(0, at);
    }, 0)));
  }
  return { mode: fig.mode, lens, label, dates, plan, total, org, paid, ns, solidTo: paidTo, asOf: end };
}

function buildTrace(p: Row, reads: Row[], ads: Row[], asOf: string | null, paidTo: string | null, unchecked: boolean): Trace {
  const t: Trace = [];
  const posted = p.date_posted && (!asOf || s(p.date_posted) <= asOf);
  t.push({
    state: "ok", title: "Campaign workbook",
    text: `Pieces row ${s(p.sheet_row) || "–"}: ${s(p.content_code)}, ${s(p.format)}${p.duration_s ? ` ${s(p.duration_s)}s` : ""}, planned ${p.planned_views === null ? "none (story)" : Number(p.planned_views).toLocaleString("en-US")}; date posted ${p.date_posted ? dayShortYear(s(p.date_posted)) : `not yet, due ${dayShortYear(s(p.posting_due))}`}${p.boosted ? `; Boosted Yes, paid line ${s(p.paid_line) || "–"}` : ""}`,
  });
  const linkOk = s(p.link_state) === "ok";
  t.push({
    state: !posted ? "n" : linkOk && s(p.match_state) === "matched" ? (s(p.link_source) === "sheet" ? "w" : "ok") : "w",
    title: "LinkTrace",
    text: !posted ? "Content code recorded; no link yet"
      : s(p.link_state) === "no link" ? (s(p.format) === "Story" ? "A story has no post link; its proof is the screenshot link" : "Content code recorded; no post link in the sheet or LinkTrace")
      : !linkOk ? `Post link refused: ${s(p.link_state)}`
      : s(p.link_source) === "sheet" ? "Link read from the sheet, not LinkTrace: to be recorded in LinkTrace"
      : "Content code and post link recorded in LinkTrace",
  });
  const last = reads.find((r) => r.views !== null);
  const lastErr = reads[0] && reads[0].views === null ? s(reads[0].error_code) : "";
  t.push({
    state: s(p.format) === "Story" ? "n" : !last ? (posted && linkOk ? "w" : "n") : lastErr || last.flag ? "w" : "ok",
    title: READ_TRACE,
    text: s(p.format) === "Story" ? "A story is never read; the proof link stands for it"
      : !last ? (posted && linkOk ? `No reading yet${lastErr ? `: ${lastErr}` : ""}` : "Nothing to read yet")
      : `Reading for ${dayShortYear(s(last.reading_date))}: ${Number(last.views).toLocaleString("en-US")} views${last.flag ? `; flag: ${s(last.flag)}` : ""}${last.likes_hidden ? "; likes hidden" : ""}${lastErr ? `; latest read failed: ${lastErr}` : ""}`,
  });
  const paidViews = ads.reduce((a, r) => a + (num(r.views_1s) ?? 0), 0);
  t.push({
    state: ads.length ? (p.boosted ? "ok" : "w") : p.boosted ? "w" : "n",
    title: "Ad match",
    text: ads.length
      ? `${ads.length === 1 ? "1 ad carries" : `${ads.length} ads carry`} the content code: ${ads.map((a) => `${s(a.ad_id)} (${s(a.platform)}${a.setup_code ? `, ${s(a.setup_code)}` : ", no set-up code"})`).join("; ")}; ${paidViews.toLocaleString("en-US")} paid views (plays started)${paidTo ? ` to ${dayShortYear(paidTo)}` : ""}${p.boosted ? "" : "; the piece is not marked Boosted"}`
      : p.boosted && s(p.paid_state) === "not boosted" ? "Boost planned: not yet marked as set up in LinkTrace, and no ad carries this content code; organic equals total until then"
      : p.boosted ? "Boosted Yes, but no ad carries this content code yet" : "Not boosted: organic equals total",
  });
  const org = num(p.views_organic), tot = num(p.views_total), paid = num(p.views_paid);
  t.push({
    state: org !== null ? "ok" : tot === null ? "n" : "w",
    title: "Merge",
    text: org !== null ? `Organic = ${tot?.toLocaleString("en-US")} total less ${(paid ?? 0).toLocaleString("en-US")} paid = ${org.toLocaleString("en-US")}${asOf ? ` (${dayShortYear(asOf)})` : ""}`
      : tot === null ? "No figures yet" : `Not split (${s(p.paid_state)}): organic not shown, never the total`,
  });
  t.push({
    state: unchecked ? "w" : "ok", title: "This screen",
    text: `Shown at all six levels${asOf && unchecked ? `; the week of ${dayShortYear(mondayOf(asOf))} carries the Unchecked mark until KOL operations checks it` : ""}`,
  });
  return t;
}

const byUrgency = (a: AttentionItem, b: AttentionItem) => Number(b.urgent) - Number(a.urgent) || Number(a.know) - Number(b.know);

/**
 * Needs attention for the selection (step 2j-3): the open issues and unmatched ads of the campaigns in view (spec
 * part 8), and the campaign rules the screens work out (behind plan, organic share under the minimum, organic
 * engagement rate under target, weeks not checked once the weekly check is on, paid figures behind the views). At content level only that piece's.
 * Urgent first, then what someone must fix, then what is for information.
 */
async function loadAttention(sql: postgres.Sql, sel: Selection, scope: Row[], campMap: Map<string, Row>, detail: Map<string, Row>, fig: Figures | null, weeklyCheck: boolean): Promise<AttentionItem[]> {
  const mps = scope.map((c) => s(c.mp_code));
  if (!mps.length) return [];
  const rows = (await sql`select * from v_needs_attention where mp_code = any(${mps}) or mp_code is null order by urgent desc, last_seen desc nulls last, id`) as unknown as Row[];
  const testOnly = scope.every((c) => c.is_test_data === true);
  const items: AttentionItem[] = [];
  for (const r of rows) {
    if (!r.mp_code && r.is_test_data !== testOnly) continue; // an unmatched ad shows with campaigns of its own kind
    const p = detail.get(s(r.subject));
    if (sel.piece && s(r.subject) !== sel.piece) continue;
    if (sel.creator && (!p || s(p.creator_key) !== sel.creator)) continue;
    if (sel.platform && p && s(p.platform) !== sel.platform) continue;
    const c = p ? campMap.get(s(p.mp_code)) : null;
    const href = p && c ? hrefFor(sel, { client: s(c.client), brand: s(c.brand), mp: s(p.mp_code), platform: s(p.platform), creator: s(p.creator_key), piece: s(p.content_code) }) : null;
    const label = p ? [s(p.handle), `${platformName(s(p.platform))} ${s(p.format).toLowerCase()}`, s(p.content_code).slice(-4)].filter(Boolean).join(" · ") : null;
    items.push(issueItem(r, href, label));
  }
  // The campaign rules, at campaign level and above (not for a single piece or creator)
  if (!sel.creator && !sel.piece) {
    for (const c of scope.filter((x) => s(x.state) === "live")) {
      const mp = s(c.mp_code);
      const href = hrefFor(sel, { client: s(c.client), brand: s(c.brand), mp });
      const f = fig && scope.length === 1 && !sel.platform ? fig : null;
      if (f && f.status === "behind" && f.pace !== null)
        items.push({ id: `pace:${mp}`, title: `Behind plan by ${Math.round((1 - f.pace) * 100)}%`, sub: `${s(c.title)} · ${compact(f.views)} of ${compact(f.plan === null ? null : Math.round(f.plan))} planned`, who: "KOL Planner", todo: "Open the campaign", urgent: false, know: false, href, mp });
      if (f && f.rates.share !== null && f.shareMin !== null && f.rates.share < f.shareMin)
        items.push({ id: `share:${mp}`, title: `Organic share ${Math.round(f.rates.share * 100)}%, minimum ${Math.round(f.shareMin * 100)}%`, sub: `${s(c.title)} · paid views carry the campaign`, who: "KOL Planner", todo: "Open the campaign", urgent: false, know: false, href, mp });
      if (f && f.rates.erO !== null && f.erTarget !== null && f.rates.erO < f.erTarget)
        items.push({ id: `er:${mp}`, title: `Organic engagement rate ${(f.rates.erO * 100).toFixed(1)}%, target ${(f.erTarget * 100).toFixed(1)}%`, sub: s(c.title), who: "KOL Planner", todo: "Open the campaign", urgent: false, know: false, href, mp });
      if (weeklyCheck && c.as_of && !c.as_of_checked)
        items.push({ id: `week:${mp}`, title: `Week of ${dayShort(mondayOf(s(c.as_of)))} not checked`, sub: `${s(c.title)} · figures keep the Unchecked mark`, who: "KOL operations", todo: "Mark the week checked on Monday", urgent: false, know: false, href, mp });
      if (c.as_of && c.paid_complete_to && s(c.paid_complete_to) < s(c.as_of))
        items.push({ id: `paid:${mp}`, title: `Paid figures for ${dayShort(s(c.as_of))} not yet in`, sub: `${s(c.title)} · complete to ${dayShort(s(c.paid_complete_to))}; organic shown to then`, who: "Ian", todo: "See the load log", urgent: false, know: true, href: "/how", mp });
    }
  }
  return items.sort(byUrgency);
}
