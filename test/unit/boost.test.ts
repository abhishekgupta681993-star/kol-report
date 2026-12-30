// The boost of one piece (lib/jobs/boost.ts, spec 0.15, step T-15): decided in LinkTrace, its paid line from LinkTrace's
// placements. Invented codes only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { boostOf, placedLines } from "../../lib/jobs/boost";
import type { LtPlacement, LtRow } from "../../lib/jobs/sheet-sources";

const row = (over: Partial<LtRow>) => ({ code: "KC-2701-902-C001", kind: "CONTENT", ...over }) as LtRow;

test("v0.9: LinkTrace decides; Pieces AB is a cross check", () => {
  const v9 = (boosted: boolean | null, ab: string | null) => boostOf(row({ boosted, boost_code: "lt-code" }), ab, "typed", true);
  assert.deepEqual(v9(true, "Yes"), { boosted: true, code: "lt-code", tabBehind: null });
  assert.deepEqual(v9(false, "No"), { boosted: false, code: "lt-code", tabBehind: null });
  assert.deepEqual(v9(null, ""), { boosted: false, code: "lt-code", tabBehind: null });
  assert.deepEqual(v9(false, null), { boosted: false, code: "lt-code", tabBehind: null });
  assert.deepEqual(v9(true, null), { boosted: true, code: "lt-code", tabBehind: "LinkTrace says Yes, Pieces AB says (empty)" });
  assert.deepEqual(v9(true, "No"), { boosted: true, code: "lt-code", tabBehind: "LinkTrace says Yes, Pieces AB says No" });
  assert.deepEqual(v9(false, "Yes"), { boosted: false, code: "lt-code", tabBehind: "LinkTrace says No, Pieces AB says Yes" });
  assert.deepEqual(v9(null, " yes "), { boosted: false, code: "lt-code", tabBehind: "LinkTrace is not decided, Pieces AB says yes" });
  assert.equal(boostOf(row({ boosted: true, boost_code: null }), "Yes", "typed", true).code, null);
});

test("an older workbook: AB stands until someone decides in LinkTrace, and nothing is raised", () => {
  const old = (boosted: boolean | null, ab: string) => boostOf(row({ boosted, boost_code: null }), ab, "typed", false);
  assert.deepEqual(old(null, "Yes"), { boosted: true, code: "typed", tabBehind: null });
  assert.deepEqual(old(null, "No"), { boosted: false, code: "typed", tabBehind: null });
  assert.deepEqual(old(false, "Yes"), { boosted: false, code: "typed", tabBehind: null });
  assert.deepEqual(old(true, "No"), { boosted: true, code: "typed", tabBehind: null });
  assert.equal(boostOf(row({ boosted: true, boost_code: "lt-code" }), "Yes", "typed", false).code, "lt-code");
});

test("a view without the columns, or a piece LinkTrace does not hold: the workbook, whatever its version", () => {
  for (const v09 of [true, false]) {
    assert.deepEqual(boostOf(row({}), "Yes", "typed", v09), { boosted: true, code: "typed", tabBehind: null });
    assert.deepEqual(boostOf(null, "Yes", "typed", v09), { boosted: true, code: "typed", tabBehind: null });
  }
});

const lines = new Map([["DP-2701-903-S01", 1], ["DP-2701-903-S02", 2], ["DP-2701-903-S04", 4], ["DP-2701-903-A09", 4]]);
const at = (setup: string, paid: string | null, over: Partial<LtPlacement> = {}): LtPlacement =>
  ({ content_code: "KC-2701-902-C001", setup_code: setup, paid_line_code: paid, planned: false, outside: null, placed_at: "2027-01-09T01:00:00", ...over });
const S = (n: number) => `DP-2701-903-S0${n}`;

test("no placement, or only the planned row that repeats Pieces AD: AD's line stands", () => {
  const none = { main: null, lines: [], elsewhere: false };
  assert.deepEqual(placedLines([], 1, lines), none);
  assert.deepEqual(placedLines([at(S(2), S(2), { planned: true })], 1, lines), none);
});

test("a placement gives the paid line; codes are read without regard to capitals", () => {
  assert.deepEqual(placedLines([at("DP-2701-903-A01", "dp-2701-903-s02", { planned: true })], 2, lines), { main: 2, lines: [2], elsewhere: false });
  assert.deepEqual(placedLines([at("DP-2701-903-A01", S(2))], null, lines), { main: 2, lines: [2], elsewhere: false });
  // no paid line in the view, but the workbook's tab ties the ad group's own code to a line
  assert.deepEqual(placedLines([at("DP-2701-903-A09", null)], 1, lines), { main: 4, lines: [4], elsewhere: false });
});

test("the plan changed: the placement's line replaces AD's; runs in both: AD's line is accepted too", () => {
  assert.deepEqual(placedLines([at("DP-2701-903-A02", S(2), { outside: "plan_changed" })], 1, lines), { main: 2, lines: [2], elsewhere: false });
  assert.deepEqual(placedLines([at("DP-2701-903-A02", S(2), { outside: "both" })], 1, lines), { main: 2, lines: [1, 2], elsewhere: false });
  assert.deepEqual(placedLines([at("DP-2701-903-A02", S(2), { outside: "both" }), at("DP-2701-903-A01", S(1), { planned: true })], 1, lines),
    { main: 1, lines: [1, 2], elsewhere: false });
});

test("several placements: every line is accepted; the main one is AD's, else the latest", () => {
  const a = at("DP-2701-903-A01", S(1), { placed_at: "2027-01-08T01:00:00" });
  const b = at("DP-2701-903-A02", S(2), { placed_at: "2027-01-09T01:00:00" });
  assert.deepEqual(placedLines([a, b], 1, lines), { main: 1, lines: [1, 2], elsewhere: false });
  assert.deepEqual(placedLines([a, b], 4, lines), { main: 2, lines: [1, 2], elsewhere: false });
  assert.deepEqual(placedLines([a, { ...b, outside: "plan_changed" }], 1, lines), { main: 2, lines: [1, 2], elsewhere: false });
});

test("a placement on a line the workbook does not hold: AD is kept and marked as not to be checked", () => {
  assert.deepEqual(placedLines([at("DP-2701-977-A01", "DP-2701-977-S01", { outside: "plan_changed" })], 1, lines), { main: null, lines: [], elsewhere: true });
  assert.deepEqual(placedLines([at("DP-2701-903-A77", null)], 1, lines), { main: null, lines: [], elsewhere: true });
  assert.deepEqual(placedLines([at("DP-2701-903-A77", null), at("DP-2701-903-A02", S(2))], 1, lines), { main: 2, lines: [2], elsewhere: true });
});
