// The boost of one piece (spec 0.15, step T-15): whether it is boosted and its boost code, from LinkTrace's view
// kolinks_codes; its paid line, from LinkTrace's placements. Pure functions; the reading of the sheet
// (lib/jobs/sheet-plan.ts) calls them.
import type { LtPlacement, LtRow } from "./sheet-sources";

export type BoostDecision = { boosted: boolean; code: string | null; tabBehind: string | null };

/**
 * LinkTrace decides when it holds the piece and its view carries the decision. A v0.9 workbook copies the decision
 * from its LinkTrace tab, so an empty decision means not boosted, and Pieces AB is only a cross check: tabBehind says
 * how the two differ. An older workbook's AB is typed by hand: it stands until someone decides in LinkTrace.
 */
export function boostOf(lt: LtRow | null, ab: string | null, ac: string | null, v09: boolean): BoostDecision {
  const typed = ab?.trim().toLowerCase() === "yes";
  const code = lt?.boost_code === undefined ? ac : v09 ? lt.boost_code : (lt.boost_code ?? ac);
  if (!lt || lt.boosted === undefined) return { boosted: typed, code, tabBehind: null };
  if (!v09) return { boosted: lt.boosted ?? typed, code, tabBehind: null };
  const boosted = lt.boosted === true;
  const says = lt.boosted === null ? "is not decided" : `says ${boosted ? "Yes" : "No"}`;
  return { boosted, code, tabBehind: typed === boosted ? null : `LinkTrace ${says}, Pieces AB says ${ab?.trim() || "(empty)"}` };
}

export type PlacedLines = {
  /** The one paid line shown for the piece; null when its placements name none of the workbook's. */
  main: number | null;
  /** Every paid line its ads may sit on, in order; empty when it has no placement. */
  lines: number[];
  /** A placement in an ad group whose paid line the workbook does not hold. */
  elsewhere: boolean;
};

const key = (v: string | null | undefined) => (v ?? "").trim().toUpperCase();

/**
 * The paid lines of a boosted piece's placements. A planned row in the paid line's own code only repeats Pieces AD as
 * LinkTrace last recorded it: it is no placement by itself, and it adds its line only beside a real one.
 * The main line: the latest placement answered "the plan changed", else AD's line when the piece is placed there,
 * else the latest placement's. "Runs in both" adds AD's line.
 */
export function placedLines(placements: LtPlacement[], adLine: number | null, lineOf: Map<string, number>): PlacedLines {
  const line = (p: LtPlacement) => lineOf.get(key(p.paid_line_code)) ?? lineOf.get(key(p.setup_code)) ?? null;
  const repeatsAd = (p: LtPlacement) => p.planned === true && key(p.setup_code) === key(p.paid_line_code);
  const real = placements.filter((p) => !repeatsAd(p))
    .sort((a, b) => (b.placed_at ?? "").localeCompare(a.placed_at ?? "") || a.setup_code.localeCompare(b.setup_code));
  if (!real.length) return { main: null, lines: [], elsewhere: false };
  const known = real.filter((p) => line(p) !== null);
  const elsewhere = known.length < real.length;
  if (!known.length) return { main: null, lines: [], elsewhere };
  const lines = new Set(placements.map(line).filter((n): n is number => n !== null));
  if (adLine !== null && real.some((p) => p.outside === "both")) lines.add(adLine);
  const changed = known.find((p) => p.outside === "plan_changed");
  const main = changed ? line(changed) : known.some((p) => line(p) === adLine) ? adLine : line(known[0]);
  return { main, lines: [...lines].sort((a, b) => a - b), elsewhere };
}
