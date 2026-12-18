// The sheet reader's reading of one sheet (lib/jobs/sheet-plan.ts) on the invented campaign, without a database:
// checks S1 to S6 against test/fixtures/sheet-cases.json, and the rows of the third morning against the end state in
// test/seed/test-campaign.json (spec part 13: written by the same reference model as test/KNOWN-TOTALS.md).
// The parts that need stored rows (R9, readings, the first dropped_on, links of other campaigns) are in
// test/db/sheet-reader.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import templateHeaders from "../fixtures/template-headers.json";
import templateHeaders08 from "../fixtures/template-headers-v0.8.json";
import { codeKey, creatorKey, dropPrivateColumns, linkPlatform, normaliseLink, planFromSheet, readDate, type Headers, type PlanContext } from "../../lib/jobs/sheet-plan";
import type { SheetData } from "../../lib/jobs/sheet-sources";
import { fixtureJson, fixtureSheet, ltRows, sheetCase } from "../tools/fixture-sources";

const MP = "MP-2701-901";
const lt = new Map(ltRows().map((r) => [codeKey(r.code), r]));
const ctx = (today: string, over: Partial<PlanContext> = {}): PlanContext => ({
  mp: lt.get(MP)!, lt, headers: templateHeaders as Headers, headers08: templateHeaders08 as Headers, today, droppedBefore: new Map(), otherLinks: new Map(), ...over,
});
type Seed = { tables: Record<string, Record<string, unknown>[]> };
const seed = fixtureJson<Seed>("../seed/test-campaign.json").tables;

test("dates: serial numbers from 30 December 1899, and only two text forms", () => {
  assert.equal(readDate(46395), "2027-01-08");
  assert.equal(readDate(46395.75), "2027-01-08");
  assert.equal(readDate("8 January 2027"), "2027-01-08");
  assert.equal(readDate("2027-01-08"), "2027-01-08");
  assert.equal(readDate(""), null);
  assert.equal(readDate(null), null);
  for (const bad of ["08/01/2027", "Jan 8, 2027", "31 February 2027", "8 Januari 2027", true]) assert.equal(readDate(bad), "bad");
});

test("creator keys are stored lower case, handle without @ (G13)", () => {
  assert.equal(creatorKey("tt_alpha | TikTok"), "tt_alpha | tiktok");
  assert.equal(creatorKey(" @Sample_Creator_01|Instagram "), "sample_creator_01 | instagram");
  assert.equal(creatorKey(""), null);
  assert.equal(codeKey(" kc-2701-902-c001 "), "KC-2701-902-C001");
});

test("links: normalised, then a post link of one platform or none (R6)", () => {
  assert.equal(normaliseLink("http://WWW.TikTok.com/@a/video/123/?is_from_webapp=1#x"), "https://www.tiktok.com/@a/video/123");
  assert.equal(normaliseLink("https://www.instagram.com/reel/DmoC005xyz/"), "https://www.instagram.com/reel/DmoC005xyz");
  assert.equal(linkPlatform("https://www.tiktok.com/@a/video/123"), "tiktok");
  assert.equal(linkPlatform("https://www.tiktok.com/@a/photo/123"), "tiktok");
  for (const p of ["reel", "reels", "p"]) assert.equal(linkPlatform(`https://www.instagram.com/${p}/AbC1`), "instagram");
  for (const bad of ["https://vt.tiktok.com/ZS123", "https://instagr.am/p/x", "https://www.tiktok.com/@a", "https://www.instagram.com/someone"]) {
    assert.equal(linkPlatform(normaliseLink(bad)!), null, bad);
  }
});

test("sheet cases S1 to S6 and Google 403: not read, with the reason (spec 4.3)", () => {
  const cases = fixtureJson<{ cases: { check: string; reason: string }[] }>("sheet-cases.json").cases;
  assert.equal(cases.length, 7);
  for (const c of cases.filter((x) => x.check !== "Google 403")) {
    const plan = planFromSheet(sheetCase(c.check) as SheetData, ctx("2027-01-13"));
    assert.equal(plan.ok, false, c.check);
    if (plan.ok) continue;
    if (c.reason.includes("...")) assert.equal(plan.reason, "not read: workbook version 0.5 is not 0.6, 0.7 or 0.8");
    else assert.equal(plan.reason, c.reason, c.check);
  }
  assert.equal(sheetCase("Google 403"), "403");
});

test("sheet C (version 0.5) is not read", () => {
  const plan = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-C.json"), ctx("2027-01-13", { mp: lt.get("MP-2701-921")! }));
  assert.deepEqual(plan.ok ? null : plan.reason, "not read: workbook version 0.5 is not 0.6, 0.7 or 0.8");
});

test("third morning: campaign, creators, paid lines and pieces equal the seed's end state", () => {
  const plan = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-3.json"), ctx("2027-01-15"));
  assert.ok(plan.ok);
  if (!plan.ok) return;
  const pick = (r: Record<string, unknown>, cols: string[]) => Object.fromEntries(cols.map((c) => [c, r[c] ?? null]));
  const cc = Object.keys(plan.campaign);
  assert.deepEqual(pick(plan.campaign, cc), pick(seed.campaigns[0], cc));
  const crCols = Object.keys(plan.creators[0]);
  assert.deepEqual(plan.creators.map((r) => pick(r, crCols)), seed.creators.map((r) => pick(r, crCols)));
  assert.deepEqual([...plan.notApproved], ["tt_echo | tiktok"]);
  const plCols = Object.keys(plan.paidLines[0]);
  assert.deepEqual(plan.paidLines.map((r) => pick(r, plCols)), seed.paid_lines.map((r) => pick(r, plCols)));
  // C019's row is empty on the third morning: kept as missing from sheet by the writer (R9), so not in this reading.
  const pcCols = Object.keys(plan.pieces[0]);
  const want = seed.pieces.filter((p) => p.content_code !== "KC-2701-902-C019");
  assert.deepEqual(plan.pieces.map((r) => pick(r, pcCols)), want.map((r) => pick(r, pcCols)));
  assert.equal(plan.refused, 2); // Pieces row 22 and Social plan row 34
});

test("third morning: the sheet reader's issues of the known totals", () => {
  const plan = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-3.json"), ctx("2027-01-15"));
  assert.ok(plan.ok);
  if (!plan.ok) return;
  const got = plan.issues.map((i) => `${i.kind}: ${i.subject}`).sort();
  const want = [
    "code_does_not_match_row: Pieces row 22", "code_does_not_match_row: Social plan row 34",
    "not_in_linktrace: KC-2701-902-C017", "setup_not_in_linktrace: DP-2701-903-S04",
    "creator_differs: KC-2701-902-C016", "creator_not_approved: KC-2701-902-C011", "dropped: KC-2701-902-C010",
    "link_only_in_sheet: KC-2701-902-C003", "link_differs: KC-2701-902-C004", "bad_link: KC-2701-902-C012",
    "bad_link: KC-2701-902-C013", "bad_link: KC-2701-902-C014", "posted_no_link: KC-2701-902-C009",
    "posted_no_link: KC-2701-902-C021", "boost_paid_line_unknown: KC-2701-902-C015",
  ].sort();
  assert.deepEqual(got, want);
  assert.match(plan.issues.find((i) => i.subject === "KC-2701-902-C013")!.detail!, /used twice: Pieces row 17, Pieces row 18/);
});

test("a dropped piece keeps its first dropped_on; its issue closes after 7 days (R5)", () => {
  const sheet = fixtureSheet("sheets/FIXTURE-SHEET-A-morning-3.json");
  const first = planFromSheet(sheet, ctx("2027-01-15"));
  const c010 = first.ok && first.pieces.find((p) => p.content_code === "KC-2701-902-C010");
  assert.equal(c010 && c010.dropped_on, "2027-01-14");
  const later = planFromSheet(sheet, ctx("2027-01-21", { droppedBefore: new Map([["KC-2701-902-C010", "2027-01-14"]]) }));
  assert.ok(later.ok && later.pieces.find((p) => p.content_code === "KC-2701-902-C010")!.dropped_on === "2027-01-14");
  assert.ok(later.ok && later.issues.some((i) => i.kind === "dropped"));
  const after = planFromSheet(sheet, ctx("2027-01-22", { droppedBefore: new Map([["KC-2701-902-C010", "2027-01-14"]]) }));
  assert.ok(after.ok && !after.issues.some((i) => i.kind === "dropped"));
});

test("a link held by a piece of another campaign is used twice (R7)", () => {
  const link = "https://www.tiktok.com/@tt_alpha/video/7450000000000000001";
  const plan = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1.json"),
    ctx("2027-01-13", { otherLinks: new Map([[link, ["KC-2701-999-C001 (MP-2701-998)"]]]) }));
  assert.ok(plan.ok);
  if (!plan.ok) return;
  assert.equal(plan.pieces.find((p) => p.content_code === "KC-2701-902-C001")!.link_state, "used twice");
  assert.match(plan.issues.find((i) => i.kind === "bad_link" && i.subject === "KC-2701-902-C001")!.detail!, /KC-2701-999-C001 \(MP-2701-998\)/);
});

test("ruling R1: an unreadable date, platform, size group or campaign state keeps its row, empty, with unreadable_cell", () => {
  const sheet = fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1.json");
  const put = (range: number, top: number, col: number, row: number, v: string) => { sheet.ranges[range][row - top][col] = v; };
  put(4, 4, 23, 5, "8 Jan 27"); // Pieces X5: a date in another form
  put(3, 22, 4, 23, "YouTube"); // KOL grid E23: a platform outside the list
  put(3, 22, 39, 24, "Huge"); // KOL grid AN24: a size group outside the list
  put(3, 22, 39, 25, "macro"); // KOL grid AN25: in the list, other capitals: read as Macro
  put(2, 1, 2, 33, "Facebook"); // Social plan C33: a paid line's platform outside the list
  put(1, 1, 1, 48, "Paused"); // Campaign B48: a state outside the list
  const plan = planFromSheet(sheet, ctx("2027-01-13"));
  assert.ok(plan.ok);
  if (!plan.ok) return;
  assert.deepEqual(plan.issues.filter((i) => i.kind === "unreadable_cell").map((i) => `${i.subject}: ${i.detail}`).sort(), [
    'Campaign B48: "Paused" is not Planning, Live or Completed',
    'KOL grid AN24: "Huge" is not Mega, Macro, Micro or Nano',
    'KOL grid E23: "YouTube" is not TikTok or Instagram',
    'Pieces X5: "8 Jan 27" is not a date',
    'Social plan C33: "Facebook" is not TikTok or Instagram',
  ]);
  assert.equal(plan.campaign.state, null);
  assert.equal(plan.creators.find((c) => c.sheet_row === 23)!.platform, null);
  assert.equal(plan.creators.find((c) => c.sheet_row === 24)!.size_group, null);
  assert.equal(plan.creators.find((c) => c.sheet_row === 25)!.size_group, "Macro");
  assert.equal(plan.paidLines.find((l) => l.sheet_row === 33)!.platform, null);
  const c001 = plan.pieces.find((p) => p.content_code === "KC-2701-902-C001")!;
  assert.equal(c001.date_posted, null); // kept, with the cell empty
  assert.ok(!plan.issues.some((i) => i.kind === "unreadable_date"));
});

test("G7 (spec 0.10, 4.2): KOL grid C, U, Z and Pieces C are cleared on arrival; the header rows stay for check S3", () => {
  const sheet = dropPrivateColumns(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1.json"));
  const grid = sheet.ranges[3];
  for (const r of grid.slice(1)) for (const c of [2, 20, 25]) assert.equal(r[c] ?? null, null);
  for (const r of sheet.ranges[4].slice(1)) assert.equal(r[2] ?? null, null);
  assert.equal(grid[0][2], "Name"); // KOL grid C22, the label
  assert.equal(sheet.ranges[4][0][2], "Name"); // Pieces C4, the label
  assert.ok(!JSON.stringify(sheet).includes("(name not read)") && !JSON.stringify(sheet).includes("(rate not read)"));
  const plan = planFromSheet(sheet, ctx("2027-01-13"));
  assert.ok(plan.ok); // the header check S3 still passes
});

test("workbook v0.8 (spec 0.9, KNOWN-TOTALS section 8): lines by number, codes from the LinkTrace tab, ThruPlay plan", () => {
  const plan = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1-v0.8.json"), ctx("2027-01-13"));
  assert.ok(plan.ok);
  if (!plan.ok) return;
  assert.equal(plan.version, "0.8");
  const c = plan.campaign;
  assert.deepEqual([c.workbook_version, c.thruplay_rate, c.paid_thruplay_target, c.thruplay_plan, c.planned_cost_per_thruplay_rp], ["0.8", 0.25, 400000, 325000, 80]);
  assert.deepEqual(plan.paidLines.map((l) => [l.line_no, l.setup_code, l.planned_cost_per_view_rp, l.planned_cost_per_thruplay_rp, l.planned_thruplays, l.in_linktrace]),
    [[1, "DP-2701-903-S01", 50, null, null, true], [2, "DP-2701-903-S02", null, 80, 250000, true], [4, null, 10, null, 75000, false]]);
  assert.deepEqual(plan.paidLineCodes.map((x) => [x.setup_code, x.line_no, x.source, x.sheet_row]),
    [["DP-2701-903-S01", 1, "linktrace tab", 18], ["DP-2701-903-S02", 2, "linktrace tab", 19]]);
  assert.deepEqual(plan.pieces.filter((p) => p.boosted).map((p) => [p.paid_line, p.paid_line_no]),
    [["Line 01", 1], ["Line 02", 2], ["Line 02", 2], ["Line 09", null]]);
  const kinds = plan.issues.map((i) => `${i.kind}: ${i.subject}`);
  assert.ok(kinds.includes("no_setup_code: Line 04"));
  assert.ok(kinds.includes("code_does_not_match_row: Social plan row 34"));
  assert.ok(!kinds.some((k) => k.startsWith("setup_not_in_linktrace")));
});
