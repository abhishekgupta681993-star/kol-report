// Everything the dashboard shows for one selection on the six-step level path (client, brand, campaign, platform,
// creator, content), read from the views of db/migrations/002_views.sql. The selection lives in the address
// (?client=&brand=&mp=&platform=&creator=&piece=&status=), so every screen can be linked and refreshed.
import type postgres from "postgres";
import { db } from "@/lib/db";
import { addParts, paceStatus, partsOf, rates, timeElapsed, topAndWeakest, type Parts, type Rates } from "@/lib/figures";
import { addDays, dayShort, compact, mondayOf, platformName } from "@/lib/format";

export const CHAIN = ["client", "brand", "mp", "platform", "creator", "piece"] as const;
export type LevelKey = (typeof CHAIN)[number];
export type Selection = Record<LevelKey, string> & { status: "live" | "all" };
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

export function readSelection(sp: Record<string, string | string[] | undefined>): Selection {
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v ?? "").slice(0, 120);
  };
  const sel = { status: one("status") === "all" ? "all" : "live" } as Selection;
  for (const k of CHAIN) sel[k] = one(k);
  return sel;
}

/** The deepest level chosen, or "" for all clients. */
export function levelOf(sel: Selection): LevelKey | "" {
  let l: LevelKey | "" = "";
  for (const k of CHAIN) if (sel[k]) l = k;
  return l;
}

/** An address for the selection with some keys changed; choosing a level clears every level below it. */
export function hrefFor(sel: Selection, change: Partial<Record<LevelKey | "status", string>>): string {
  const next: Record<string, string> = { ...sel };
  for (const [k, v] of Object.entries(change)) {
    next[k] = v ?? "";
    const i = CHAIN.indexOf(k as LevelKey);
    if (i >= 0) for (const below of CHAIN.slice(i + 1)) if (!(below in change)) next[below] = "";
  }
  const q = new URLSearchParams();
  for (const k of CHAIN) if (next[k]) q.set(k, next[k]);
  if (next.status === "all") q.set("status", "all");
  const t = q.toString();
  return t ? `/?${t}` : "/";
}

export type Option = { value: string; label: string };
export type Figures = {
  mode: "campaign" | "platform" | "creator" | "piece";
  parts: Parts; rates: Rates;
  target: number | null; // impressions target (campaign, platform) or planned views (creator, piece)
  plan: number | null; // plan to date (campaign, platform)
  pace: number | null; // achieved / plan to date, or organic / planned at creator and piece level
  status: "on pace" | "ahead" | "behind" | null;
  shareMin: number | null; erTarget: number | null; planCpv: number | null;
};
export type TableRow = {
  key: string; href: string; name: string; sub: string; fig: Figures; posted: string; statusChip?: Chip; flag: boolean;
};
export type Chip = { tone: "up" | "warn" | "flat" | "info" | "down"; text: string };
export type Curve = {
  mode: Figures["mode"]; label: string; dates: string[]; plan: number[]; total: (number | null)[];
  org: (number | null)[]; paid: (number | null)[]; ns: (number | null)[]; solidTo: string | null; asOf: string | null;
};
export type Trace = { state: "ok" | "w" | "n"; title: string; text: string }[];
export type Reading = {
  date: string; views: number | null; paid: number | null; org: number | null; eng: number | null; source: string;
  paidState: string | null; fetchedAt: string | null; error: string | null; unchecked: boolean; boosted: boolean;
};
export type Shot = { label: string; date: string; typed: number | null; fetched: number | null };

export type Dashboard = {
  sel: Selection; level: LevelKey | ""; title: string; period: string;
  options: Record<LevelKey, Option[]>;
  campaigns: Row[]; demo: boolean; asOf: string | null; paidTo: string | null; unchecked: boolean; updatedAt: Date | null;
  fig: Figures | null; piece: Row | null; curve: Curve | null;
  next: { key: LevelKey; title: string; rows: TableRow[] } | null;
  top: { top: RankItem[]; weakest: RankItem[] } | null;
  trace: Trace | null; shots: Shot[]; readings: Reading[];
};
export type RankItem = { code: string; href: string; handle: string; sub: string; org: number; ratio: number };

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

/** Campaign-mode figures for a set of campaigns: impressions against the target and the plan to date (K27 to K29). */
function campaignFigures(camps: Row[], sums: Map<string, Parts>): Figures {
  const parts = addParts(camps.map((c) => sums.get(s(c.mp_code))).filter(Boolean) as Parts[]);
  let target: number | null = null, plan: number | null = null;
  for (const c of camps) {
    const t = num(c.impressions_target);
    if (t === null) continue;
    target = (target ?? 0) + t;
    if (c.as_of && c.start_date && c.end_date) plan = (plan ?? 0) + t * timeElapsed(s(c.as_of), s(c.start_date), s(c.end_date));
  }
  const pace = parts.views !== null && plan ? parts.views / plan : null;
  const band = same(camps.map((c) => num(c.pace_band))) ?? 0.1;
  const budgets = camps.reduce((a, c) => a + (num(c.creator_budget_rp) ?? 0) + (num(c.paid_budget_rp) ?? 0), 0);
  return {
    mode: "campaign", parts, rates: rates(parts), target, plan, pace, status: paceStatus(pace, band),
    shareMin: same(camps.map((c) => num(c.organic_share_min))), erTarget: same(camps.map((c) => num(c.organic_er_target))),
    planCpv: target && budgets ? budgets / target : null, // K36: (creator budget + paid budget) / impressions target
  };
}

function platformFigures(rows: Row[], camps: Map<string, Row>): Figures {
  const parts = addParts(rows.map(partsOf));
  let target: number | null = null, plan: number | null = null;
  for (const r of rows) {
    const t = num(r.platform_target) ?? 0; // K35
    if (!t) continue;
    target = (target ?? 0) + t;
    const c = camps.get(s(r.mp_code));
    if (c?.as_of && c.start_date && c.end_date) plan = (plan ?? 0) + t * timeElapsed(s(c.as_of), s(c.start_date), s(c.end_date));
  }
  const pace = parts.views !== null && plan ? parts.views / plan : null;
  const cs = rows.map((r) => camps.get(s(r.mp_code))).filter(Boolean) as Row[];
  return {
    mode: "platform", parts, rates: rates(parts), target, plan, pace, status: paceStatus(pace),
    shareMin: same(cs.map((c) => num(c.organic_share_min))), erTarget: same(cs.map((c) => num(c.organic_er_target))), planCpv: null,
  };
}

function plannedFigures(mode: "creator" | "piece", parts: Parts, planned: number | null, cs: Row[]): Figures {
  const pace = parts.org !== null && planned ? parts.org / planned : null;
  return {
    mode, parts, rates: rates(parts), target: planned, plan: null, pace,
    status: pace === null ? null : pace < 0.9 ? "behind" : pace > 1.1 ? "ahead" : "on pace",
    shareMin: same(cs.map((c) => num(c.organic_share_min))), erTarget: same(cs.map((c) => num(c.organic_er_target))), planCpv: null,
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
  if (s(p.views_source) === "Creator screenshot") return { tone: "info", text: "Screenshot views" };
  if (campaignState === "completed") return { tone: "flat", text: "Closed" };
  return { tone: "up", text: "Live" };
}

export async function loadDashboard(sel: Selection, sqlIn?: postgres.Sql): Promise<Dashboard> {
  const sql = sqlIn ?? db();
  const all = (await sql`select * from v_campaign_now order by client, brand, start_date, mp_code`) as unknown as Row[];
  const shown = all.filter((c) => sel.status === "all" || s(c.state) === "live" || s(c.mp_code) === sel.mp);
  const byClient = shown.filter((c) => !sel.client || s(c.client) === sel.client);
  const byBrand = byClient.filter((c) => !sel.brand || s(c.brand) === sel.brand);
  const scope = byBrand.filter((c) => !sel.mp || s(c.mp_code) === sel.mp);
  const mps = scope.map((c) => s(c.mp_code));
  const campMap = new Map(scope.map((c) => [s(c.mp_code), c]));

  const [sumRows, platRows, creatorRows, pieceRows, checks] = mps.length
    ? await Promise.all([
        sql`select * from v_campaign_sums where mp_code = any(${mps})`,
        sql`select * from v_by_platform where mp_code = any(${mps}) order by platform`,
        sql`select * from v_creator_now where mp_code = any(${mps}) order by handle`,
        sql`select * from v_piece_now where mp_code = any(${mps}) order by content_code`,
        sql`select mp_code, week_start from weekly_checks where mp_code = any(${mps})`,
      ]) as unknown as Row[][]
    : [[], [], [], [], []];
  const sums = new Map(sumRows.map((r) => [s(r.mp_code), partsOf(r)]));
  const checked = new Set(checks.map((r) => `${s(r.mp_code)}|${s(r.week_start)}`));

  const plats = platRows.filter((r) => !sel.platform || s(r.platform) === sel.platform);
  const creators = creatorRows.filter((r) => !sel.platform || s(r.platform) === sel.platform);
  const inSums = pieceRows.filter((p) => p.in_sums === true);
  const pieces = inSums.filter((p) => (!sel.platform || s(p.platform) === sel.platform) && (!sel.creator || s(p.creator_key) === sel.creator));
  const scopedCreators = creators.filter((r) => !sel.creator || s(r.creator_key) === sel.creator);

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
    creator: uniq(creators, (r) => s(r.creator_key), (r) => `${s(r.handle)} (${platformName(s(r.platform))})`),
    piece: uniq(pieces.length || !sel.piece ? pieces : inSums, (r) => s(r.content_code), (r) => `${s(r.content_code).slice(-4)} · ${s(r.handle)}`),
  };

  const level = levelOf(sel);
  const asOf = maxOf(scope.map((c) => s(c.as_of) || null));
  const paidTo = minOf(scope.map((c) => s(c.paid_complete_to) || null));
  const unchecked = scope.some((c) => c.as_of && !c.as_of_checked);
  const updatedAt = scope.map((c) => c.last_read_at as Date | null).filter(Boolean).sort((a, b) => +b! - +a!)[0] ?? null;
  const demo = scope.some((c) => c.is_test_data === true);

  // The figures of the selection
  const piece = sel.piece ? pieceRows.find((p) => s(p.content_code) === sel.piece) ?? null : null;
  let fig: Figures | null = null;
  if (scope.length) {
    if (piece) fig = plannedFigures("piece", pieceParts(piece), num(piece.planned_views), [campMap.get(s(piece.mp_code))!].filter(Boolean));
    else if (sel.creator) {
      const rows = scopedCreators;
      const planned = rows.reduce<number | null>((a, r) => (num(r.creator_planned_views) === null ? a : (a ?? 0) + Number(r.creator_planned_views)), null);
      fig = plannedFigures("creator", addParts(rows.map(partsOf)), planned, rows.map((r) => campMap.get(s(r.mp_code))!).filter(Boolean));
    } else if (sel.platform) fig = platformFigures(plats, campMap);
    else fig = campaignFigures(scope, sums);
  }

  // Title and period
  const camp = sel.mp ? campMap.get(sel.mp) : null;
  let title = "All clients";
  if (level === "client") title = sel.client;
  if (level === "brand") title = sel.brand;
  if (level === "mp" && camp) title = s(camp.title);
  if (level === "platform") title = `${platformName(sel.platform)} · ${camp ? s(camp.title) : sel.brand || sel.client || "all clients"}`;
  if (level === "creator") { const c = scopedCreators[0]; title = c ? `${s(c.handle)} · ${platformName(s(c.platform))}` : "Creator"; }
  if (level === "piece" && piece) title = `${s(piece.content_code)} · ${s(piece.handle)}`;
  let period: string;
  if (camp) {
    const day = camp.as_of ? Math.round(timeElapsed(s(camp.as_of), s(camp.start_date), s(camp.end_date)) * Number(camp.days_total)) : null;
    period = `${s(camp.mp_code)} · ${dayShortLong(s(camp.start_date))} to ${dayShortLong(s(camp.end_date))} · ${
      s(camp.state) === "live" && day ? `day ${day} of ${s(camp.days_total)}` : s(camp.state)
    }`;
  } else period = `${scope.length} campaign${scope.length === 1 ? "" : "s"}`;

  // The next level down
  const nextKey = (CHAIN.slice(level ? CHAIN.indexOf(level) + 1 : 0).find((k) => !sel[k]) ?? null) as LevelKey | null;
  let next: Dashboard["next"] = null;
  if (nextKey && scope.length && level !== "piece") {
    const rows: TableRow[] = [];
    const group = (items: Row[], key: (r: Row) => string) => {
      const m = new Map<string, Row[]>();
      for (const r of items) { const k = key(r); if (!m.has(k)) m.set(k, []); m.get(k)!.push(r); }
      return m;
    };
    const posted = (f: Figures) => `${f.parts.pieces_posted} of ${f.parts.pieces_planned}`;
    if (nextKey === "client" || nextKey === "brand" || nextKey === "mp") {
      const key = nextKey === "mp" ? "mp_code" : nextKey;
      for (const [k, cs] of group(scope, (r) => s(r[key]))) {
        const f = campaignFigures(cs, sums);
        const sub = nextKey === "client" ? `${plural(new Set(cs.map((c) => s(c.brand))).size, "brand")} · ${plural(cs.length, "campaign")}`
          : nextKey === "brand" ? `${s(cs[0].client)} · ${plural(cs.length, "campaign")}`
          : `${k} · ${dayShort(s(cs[0].start_date))} to ${dayShort(s(cs[0].end_date))} · ${s(cs[0].state)}`;
        rows.push({ key: k, href: hrefFor(sel, { [nextKey]: k }), name: nextKey === "mp" ? s(cs[0].title) : k, sub, fig: f, posted: posted(f), flag: f.status === "behind" });
      }
    } else if (nextKey === "platform") {
      for (const [k, rs] of group(platRows, (r) => s(r.platform))) {
        const f = platformFigures(rs, campMap);
        rows.push({ key: k, href: hrefFor(sel, { platform: k }), name: platformName(k), sub: plural(rs.reduce((a, r) => a + Number(r.creators), 0), "creator account"), fig: f, posted: posted(f), flag: f.status === "behind" });
      }
    } else if (nextKey === "creator") {
      for (const [k, rs] of group(creators, (r) => s(r.creator_key))) {
        const planned = rs.reduce<number | null>((a, r) => (num(r.creator_planned_views) === null ? a : (a ?? 0) + Number(r.creator_planned_views)), null);
        const f = plannedFigures("creator", addParts(rs.map(partsOf)), planned, rs.map((r) => campMap.get(s(r.mp_code))!).filter(Boolean));
        const r0 = rs[0];
        rows.push({ key: k, href: hrefFor(sel, { creator: k, platform: sel.platform }), name: s(r0.handle), sub: `${s(r0.size_group) || s(r0.tier)} · ${platformName(s(r0.platform))} · ${compact(r0.followers)} followers`, fig: f, posted: posted(f), flag: f.status === "behind" });
      }
    } else if (nextKey === "piece") {
      for (const p of pieces) {
        const c = campMap.get(s(p.mp_code));
        const f = plannedFigures("piece", pieceParts(p), num(p.planned_views), c ? [c] : []);
        const chip = pieceChip(p, s(c?.as_of) || null, s(c?.state));
        const sub = `${s(p.format)}${p.duration_s ? ` ${s(p.duration_s)}s` : ""} · ${p.date_posted ? `posted ${dayShort(s(p.date_posted))}` : p.posting_due ? `due ${dayShort(s(p.posting_due))}` : "not posted"}${p.boosted ? " · boosted" : ""}`;
        rows.push({ key: s(p.content_code), href: hrefFor(sel, { piece: s(p.content_code), creator: sel.creator || s(p.creator_key), platform: sel.platform || s(p.platform), mp: sel.mp || s(p.mp_code), brand: sel.brand || s(c?.brand), client: sel.client || s(c?.client) }), name: `${s(p.content_code).slice(-4)} · ${s(p.handle)}`, sub, fig: f, posted: "", statusChip: chip, flag: chip.tone === "warn" });
      }
    }
    next = { key: nextKey, title: PLURAL[nextKey], rows };
  }

  // The chart
  let curve: Curve | null = null;
  if (fig && scope.length) {
    if (fig.mode === "campaign") {
      const cr = (await sql`select * from v_campaign_curve where mp_code = any(${mps}) order by date`) as unknown as Row[];
      curve = sumCurve("campaign", "Impressions against plan", cr.map((r) => ({
        date: s(r.date), plan: num(r.plan_to_date) ?? 0, total: num(r.impressions), org: num(r.views_organic), paid: num(r.views_paid), ns: num(r.views_not_split),
      })), paidTo, asOf);
    } else {
      const codes = (fig.mode === "piece" && piece ? [piece] : pieces).map((p) => s(p.content_code));
      const pr = codes.length ? ((await sql`select * from v_piece_curve where content_code = any(${codes}) order by date`) as unknown as Row[]) : [];
      const pts = pr.map((r) => ({ date: s(r.date), plan: 0, total: num(r.views_total), org: num(r.views_organic), paid: num(r.views_paid), ns: num(r.views_not_split) }));
      if (fig.mode === "platform") {
        const days = scope.flatMap((c) => dayRange(s(c.start_date), s(c.end_date)));
        for (const d of days) pts.push({ date: d, plan: 0, total: null, org: null, paid: null, ns: null });
        const c0 = sumCurve("platform", "Views against plan", pts, paidTo, asOf);
        c0.plan = c0.dates.map((d) => plats.reduce((a, r) => {
          const c = campMap.get(s(r.mp_code));
          const t = num(r.platform_target) ?? 0;
          return c ? a + t * timeElapsed(d, s(c.start_date), s(c.end_date)) : a;
        }, 0)).map(Math.round);
        curve = c0;
      } else {
        const sel2 = fig.mode === "piece" && piece ? [piece] : pieces;
        const due = sel2.map((p) => s(p.posting_due || p.date_posted)).filter(Boolean).sort();
        const start = due.length ? addDays(due[0], -1) : asOf ?? "";
        const end = maxOf([asOf ? addDays(asOf, 1) : null, due.length ? addDays(due.at(-1)!, 1) : null]) ?? start;
        for (const d of dayRange(start, end)) pts.push({ date: d, plan: 0, total: null, org: null, paid: null, ns: null });
        const c0 = sumCurve(fig.mode, "Views against planned", pts.filter((p) => p.date >= start && p.date <= end), paidTo, asOf);
        c0.plan = c0.dates.map((d) => sel2.reduce((a, p) => a + (s(p.posting_due || p.date_posted) && s(p.posting_due || p.date_posted) <= d ? num(p.planned_views) ?? 0 : 0), 0));
        curve = c0;
      }
    }
  }

  // Top and weakest (K33), above content level
  let top: Dashboard["top"] = null;
  if (scope.length && level !== "piece") {
    const tw = topAndWeakest(pieces.map((p) => ({ ...p, content_code: s(p.content_code), views_organic: p.views_organic, planned_views: p.planned_views })));
    const item = (p: Row & { ratio: number }): RankItem => {
      const c = campMap.get(s(p.mp_code));
      return {
        code: s(p.content_code), handle: s(p.handle), org: Number(p.views_organic), ratio: p.ratio,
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
  if (piece) {
    const code = s(piece.content_code);
    const c = campMap.get(s(piece.mp_code));
    const [daily, reads, ads] = (await Promise.all([
      sql`select * from v_piece_curve where content_code = ${code} order by date desc`,
      sql`select reading_date, fetched_at, views, flag, error_code, author_handle, likes_hidden from post_readings where content_code = ${code} order by reading_date desc`,
      sql`select * from v_piece_ads where content_code = ${code} order by ad_id`,
    ])) as unknown as Row[][];
    const readBy = new Map(reads.map((r) => [s(r.reading_date), r]));
    for (const d of daily) {
      const r = readBy.get(s(d.date));
      readings.push({
        date: s(d.date), views: num(d.views_total), paid: num(d.views_paid), org: num(d.views_organic), eng: num(d.eng_total),
        source: s(d.views_source), paidState: s(d.paid_state) || null, fetchedAt: r?.fetched_at ? new Date(r.fetched_at as string).toISOString() : null,
        error: s(r?.error_code) || null, boosted: piece.boosted === true,
        unchecked: !checked.has(`${s(piece.mp_code)}|${mondayOf(s(d.date))}`),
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
    void c;
  }

  return {
    sel, level, title, period, options, campaigns: scope, demo, asOf, paidTo, unchecked, updatedAt,
    fig, piece, curve, next, top, trace, shots, readings,
  };
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

function dayShortLong(d: string) {
  return dayShort(d) + " " + d.slice(0, 4);
}

function dayRange(a: string, b: string): string[] {
  const out: string[] = [];
  if (!a || !b) return out;
  for (let d = a; d <= b; d = addDays(d, 1)) out.push(d);
  return out;
}

type Pt = { date: string; plan: number; total: number | null; org: number | null; paid: number | null; ns: number | null };
function sumCurve(mode: Curve["mode"], label: string, pts: Pt[], solidTo: string | null, asOf: string | null): Curve {
  const m = new Map<string, Pt>();
  const add = (a: number | null, b: number | null) => (a === null && b === null ? null : (a ?? 0) + (b ?? 0));
  for (const p of pts) {
    const q = m.get(p.date);
    if (!q) m.set(p.date, { ...p });
    else m.set(p.date, { date: p.date, plan: q.plan + p.plan, total: add(q.total, p.total), org: add(q.org, p.org), paid: add(q.paid, p.paid), ns: add(q.ns, p.ns) });
  }
  const rows = [...m.values()].sort((a, b) => a.date.localeCompare(b.date));
  return {
    mode, label, dates: rows.map((r) => r.date), plan: rows.map((r) => r.plan), total: rows.map((r) => r.total),
    org: rows.map((r) => (r.total === null ? null : r.org ?? 0)), paid: rows.map((r) => (r.total === null ? null : r.paid ?? 0)),
    ns: rows.map((r) => (r.total === null ? null : r.ns ?? 0)), solidTo, asOf,
  };
}

function buildTrace(p: Row, reads: Row[], ads: Row[], asOf: string | null, paidTo: string | null, unchecked: boolean): Trace {
  const t: Trace = [];
  const posted = p.date_posted && (!asOf || s(p.date_posted) <= asOf);
  t.push({
    state: "ok", title: "Campaign workbook",
    text: `Pieces row ${s(p.sheet_row) || "–"}: ${s(p.content_code)}, ${s(p.format)}${p.duration_s ? ` ${s(p.duration_s)}s` : ""}, planned ${p.planned_views === null ? "none (story)" : Number(p.planned_views).toLocaleString("en-US")}; date posted ${p.date_posted ? dayShortLong(s(p.date_posted)) : `not yet, due ${dayShortLong(s(p.posting_due))}`}${p.boosted ? `; Boosted Yes, paid line ${s(p.paid_line) || "–"}` : ""}`,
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
    title: "Apify, 06:00 WIB",
    text: s(p.format) === "Story" ? "A story is never read; the proof link stands for it"
      : !last ? (posted && linkOk ? `No reading yet${lastErr ? `: ${lastErr}` : ""}` : "Nothing to read yet")
      : `Reading for ${dayShortLong(s(last.reading_date))}: ${Number(last.views).toLocaleString("en-US")} views${last.flag ? `; flag: ${s(last.flag)}` : ""}${last.likes_hidden ? "; likes hidden" : ""}${lastErr ? `; latest read failed: ${lastErr}` : ""}`,
  });
  const paidViews = ads.reduce((a, r) => a + (num(r.views_1s) ?? 0), 0);
  t.push({
    state: ads.length ? (p.boosted ? "ok" : "w") : p.boosted ? "w" : "n",
    title: "Ad match",
    text: ads.length
      ? `${ads.length === 1 ? "1 ad carries" : `${ads.length} ads carry`} the content code: ${ads.map((a) => `${s(a.ad_id)} (${s(a.platform)}${a.setup_code ? `, ${s(a.setup_code)}` : ", no set-up code"})`).join("; ")}; ${paidViews.toLocaleString("en-US")} paid 1-second views${paidTo ? ` to ${dayShortLong(paidTo)}` : ""}${p.boosted ? "" : "; the piece is not marked Boosted"}`
      : p.boosted ? "Boosted Yes, but no ad carries this content code yet" : "Not boosted: organic equals total",
  });
  const org = num(p.views_organic), tot = num(p.views_total), paid = num(p.views_paid);
  t.push({
    state: org !== null ? "ok" : tot === null ? "n" : "w",
    title: "Merge",
    text: org !== null ? `Organic = ${tot?.toLocaleString("en-US")} total less ${(paid ?? 0).toLocaleString("en-US")} paid = ${org.toLocaleString("en-US")}${asOf ? ` (${dayShortLong(asOf)})` : ""}`
      : tot === null ? "No figures yet" : `Not split (${s(p.paid_state)}): organic not shown, never the total`,
  });
  t.push({
    state: unchecked ? "w" : "ok", title: "This screen",
    text: `Shown at all six levels${asOf && unchecked ? `; the week of ${dayShortLong(mondayOf(asOf))} carries the Unchecked mark until KOL operations checks it` : ""}`,
  });
  return t;
}
