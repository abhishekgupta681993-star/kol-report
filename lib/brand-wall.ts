// The brand wall (step 4c-2, guide I5; whiteboard v0.3 section 10): what a brand team member's screen may hold.
// Pure functions, tested in test/unit/brand-wall.test.ts. The wall is applied to the data before the page is drawn,
// so nothing behind it reaches the browser, not only what the screen shows.

type Row = Record<string, unknown>;

/** The campaigns a brand member may see: those of their listed brands that an admin marked visible to the brand. */
export function brandCampaigns<T extends Row>(rows: T[], brands: string[]): T[] {
  const set = new Set(brands);
  return rows.filter((c) => c.visible_to_brand === true && set.has(String(c.brand ?? "")));
}

/** Costs show only when every campaign on the screen belongs to a client set as transparent (no margin). */
export function costsShown(rows: Row[], transparentClients: string[]): boolean {
  const set = new Set(transparentClients);
  return rows.length > 0 && rows.every((c) => set.has(String(c.client ?? "")));
}

function plain(v: unknown): v is Row {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const p = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
}

const COST_KEYS = new Set(["cpv", "planCpv", "spend", "cpvO", "cpvP", "cpvB", "cost6s", "costThru"]);

/** A key that holds money or a cost per view: every *_rp column, cpv_*, cost_per_*, and the figures' cost fields. */
export function isCostKey(k: string): boolean {
  return COST_KEYS.has(k) || k.endsWith("_rp") || k.startsWith("cpv_") || k.startsWith("cost_per");
}

/** A copy with every cost emptied, at any depth. Dates and other objects that are not plain stay as they are. */
export function stripCosts<T>(v: T): T {
  if (Array.isArray(v)) return v.map((x) => stripCosts(x)) as T;
  if (plain(v)) {
    const out: Row = {};
    for (const [k, x] of Object.entries(v as Row)) out[k] = isCostKey(k) ? null : stripCosts(x);
    return out as T;
  }
  return v;
}

/** Every key path that still holds a cost (for the tests). */
export function costsLeft(v: unknown, path = ""): string[] {
  if (Array.isArray(v)) return v.flatMap((x, i) => costsLeft(x, `${path}[${i}]`));
  if (plain(v)) {
    return Object.entries(v as Row).flatMap(([k, x]) =>
      isCostKey(k) && x !== null && x !== undefined ? [`${path}.${k}`] : costsLeft(x, `${path}.${k}`));
  }
  return [];
}
