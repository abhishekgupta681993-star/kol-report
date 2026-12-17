// The figures of one selection, worked out from additive parts (the c_ columns of v_piece_now, summed by the grouped
// views), so any groups can be added together and the rates are always worked out the same way (docs/METRICS.md
// part 2: K06 to K08, K13 to K26). A rate whose denominator is empty or 0 is empty, never 0 (M7, M8).

export type Parts = {
  pieces_planned: number; pieces_posted: number; planned_views: number | null;
  views: number | null; org: number | null; paid: number | null; not_split: number | null;
  eo: number | null; eo_v: number | null; ep: number | null; ep_v: number | null;
  creator_rp: number | null; spend_rp: number | null; cost_org_rp: number | null; cost_paid_rp: number | null;
  v6s: number | null; v6s_spend_rp: number | null; thru: number | null; thru_spend_rp: number | null;
  ad_impressions: number | null;
};

export const PART_KEYS: (keyof Parts)[] = [
  "pieces_planned", "pieces_posted", "planned_views", "views", "org", "paid", "not_split", "eo", "eo_v", "ep", "ep_v",
  "creator_rp", "spend_rp", "cost_org_rp", "cost_paid_rp", "v6s", "v6s_spend_rp", "thru", "thru_spend_rp", "ad_impressions",
];

const n = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));

/** Reads the parts from a database row (numeric columns arrive as text). */
export function partsOf(row: Record<string, unknown>): Parts {
  const p = {} as Record<string, number | null>;
  for (const k of PART_KEYS) p[k] = n(row[k]);
  p.pieces_planned = p.pieces_planned ?? 0;
  p.pieces_posted = p.pieces_posted ?? 0;
  return p as Parts;
}

/** Adds parts; an empty part stays empty only when it is empty in every group. */
export function addParts(list: Parts[]): Parts {
  const out = {} as Record<string, number | null>;
  for (const k of PART_KEYS) {
    let s: number | null = null;
    for (const p of list) if (p[k] !== null && p[k] !== undefined) s = (s ?? 0) + Number(p[k]);
    out[k] = s;
  }
  out.pieces_planned = out.pieces_planned ?? 0;
  out.pieces_posted = out.pieces_posted ?? 0;
  return out as Parts;
}

const div = (a: number | null, b: number | null): number | null => (a === null || b === null || b === 0 ? null : a / b);
const plus = (a: number | null, b: number | null): number | null => (a === null && b === null ? null : (a ?? 0) + (b ?? 0));

export type Rates = {
  share: number | null; // K08 organic / (organic + paid)
  erO: number | null; erP: number | null; erB: number | null; // K17 to K19
  engO: number | null; engP: number | null; engB: number | null; // K15, K14, K16 (pieces whose engagements count)
  spend: number | null; // creator + paid
  cpvO: number | null; cpvP: number | null; cpvB: number | null; // K22 to K24
  cost6s: number | null; costThru: number | null; // K25, K26
};

export function rates(p: Parts): Rates {
  const sharePaid = plus(p.org, p.paid);
  return {
    share: p.org === null ? null : div(p.org, sharePaid),
    erO: div(p.eo, p.eo_v),
    erP: div(p.ep, p.ep_v),
    erB: div(plus(p.eo, p.ep), plus(p.eo_v, p.ep_v)),
    engO: p.eo, engP: p.ep, engB: plus(p.eo, p.ep),
    spend: plus(p.creator_rp, p.spend_rp),
    cpvO: div(p.cost_org_rp, p.org),
    cpvP: div(p.cost_paid_rp, p.paid),
    cpvB: div(plus(p.creator_rp, p.spend_rp), p.views),
    cost6s: div(p.v6s_spend_rp, p.v6s),
    costThru: div(p.thru_spend_rp, p.thru),
  };
}

/** Time elapsed on a day (K27): (day - start + 1) / (end - start + 1), between 0 and 1. */
export function timeElapsed(day: string, start: string, end: string): number {
  const d = (a: string) => Date.UTC(+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)) / 864e5;
  const len = d(end) - d(start) + 1;
  return Math.max(0, Math.min(1, (d(day) - d(start) + 1) / len));
}

/** Pace status (K29): on pace within the band, else ahead or behind. */
export function paceStatus(pace: number | null, band = 0.1): "on pace" | "ahead" | "behind" | null {
  if (pace === null) return null;
  if (pace < 1 - band - 1e-9) return "behind";
  if (pace > 1 + band + 1e-9) return "ahead";
  return "on pace";
}

/**
 * Top three and weakest three pieces (K33, written in step 2j-2): pieces in the sums with organic views and planned
 * views above 0, ranked by organic views / planned views, ties by content code. The weakest three are shown only when
 * at least four pieces qualify, so no piece is in both lists.
 */
export function topAndWeakest<T extends { content_code: string; views_organic: unknown; planned_views: unknown }>(
  pieces: T[],
): { top: (T & { ratio: number })[]; weakest: (T & { ratio: number })[] } {
  const ranked = pieces
    .filter((p) => p.views_organic !== null && p.views_organic !== undefined && Number(p.planned_views) > 0)
    .map((p) => ({ ...p, ratio: Number(p.views_organic) / Number(p.planned_views) }))
    .sort((a, b) => b.ratio - a.ratio || a.content_code.localeCompare(b.content_code));
  if (ranked.length === 0) return { top: [], weakest: [] };
  const top = ranked.slice(0, 3);
  const weakest = ranked.length >= 4 ? ranked.slice(-Math.min(3, ranked.length - 3)).reverse() : [];
  return { top, weakest };
}
