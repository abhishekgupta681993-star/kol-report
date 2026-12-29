// The sheet reader's reading of one sheet (lib/jobs/sheet-plan.ts) on the invented campaign, without a database:
// checks S1 to S6 against test/fixtures/sheet-cases.json, and the rows of the third morning against the end state in
// test/seed/test-campaign.json (spec part 13: written by the same reference model as test/KNOWN-TOTALS.md).
// The parts that need stored rows (R9, readings, the first dropped_on, links of other campaigns) are in
// test/db/sheet-reader.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import templateHeaders from "../fixtures/template-headers.json";
import templateHeaders08 from "../fixtures/template-headers-v0.8.json";
import templateHeaders08Release from "../fixtures/template-headers-v0.8-release.json";
import templateHeaders09 from "../fixtures/template-headers-v0.9.json";
import { codeKey, creatorKey, dropPrivateColumns, linkPlatform, normaliseLink, planFromSheet, readDate, type Headers, type PlanContext } from "../../lib/jobs/sheet-plan";
import type { LtPlacement, SheetData } from "../../lib/jobs/sheet-sources";
import { fixtureJson, fixtureSheet, ltRows, sheetCase } from "../tools/fixture-sources";

const MP = "MP-2701-901";
const lt = new Map(ltRows().map((r) => [codeKey(r.code), r]));
const ctx = (today: string, over: Partial<PlanContext> = {}): PlanContext => ({
  mp: lt.get(MP)!, lt, headers: templateHeaders as Headers, headers08: templateHeaders08 as Headers, headers08Release: templateHeaders08Release as Headers, headers09: templateHeaders09 as Headers, today, droppedBefore: new Map(), otherLinks: new Map(), ...over,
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
    if (c.reason.includes("...")) assert.equal(plan.reason, "not read: workbook version 0.5 is not 0.6, 0.7, 0.8 or 0.9");
    else assert.equal(plan.reason, c.reason, c.check);
  }
  assert.equal(sheetCase("Google 403"), "403");
});

test("sheet C (version 0.5) is not read", () => {
  const plan = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-C.json"), ctx("2027-01-13", { mp: lt.get("MP-2701-921")! }));
  assert.deepEqual(plan.ok ? null : plan.reason, "not read: workbook version 0.5 is not 0.6, 0.7, 0.8 or 0.9");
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
  // The seed is older than step T-15: its pieces have no placement, which the columns' defaults say.
  const want = seed.pieces.filter((p) => p.content_code !== "KC-2701-902-C019").map((p): Record<string, unknown> => ({ placed_line_nos: [], placed_elsewhere: false, ...p }));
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

/** The v0.8 test sheet of morning 1, rewritten to the layout released on 18 December 2026 (step 4h-8). */
function releasedSheet(change: (set: (range: number, cell: string, v: unknown) => void) => void = () => {}, h: Headers = templateHeaders08Release as Headers): SheetData {
  const sheet = structuredClone(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1-v0.8.json"));
  const tops = [1, 1, 1, 22, 4, 1];
  const set = (range: number, cell: string, v: unknown) => {
    const [, col, row] = /^([A-Z]+)(\d+)$/.exec(cell)!;
    const g = sheet.ranges[range] as unknown[][];
    const i = Number(row) - tops[range];
    const c = [...col].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
    while (g.length <= i) g.push([]);
    while (g[i].length <= c) g[i].push("");
    g[i][c] = v;
  };
  for (const [c, v] of Object.entries(h.social_plan_row_23)) set(2, `${c}23`, v);
  for (const [c, v] of Object.entries(h.kol_grid_row_22)) set(3, `${c}22`, v);
  for (const [c, v] of Object.entries(h.pieces_row_4)) set(4, `${c}4`, v);
  for (const [c, v] of Object.entries(h.linktrace_row_13 ?? {})) set(5, `${c}13`, v);
  for (const [r, code] of [[32, "S01"], [33, "S02"], [34, "S07"], [35, "S04"]] as const) {
    set(2, `O${r}`, `DP-2701-903-${code}`);
    set(2, `W${r}`, `[01/27] DP-2701-903-${code}_ID_DemoBisc_CrunchWeek_TT_CPV`);
  }
  const pcs = sheet.ranges[4] as unknown[][];
  pcs.forEach((row, i) => { const m = /^Line (\d\d)$/.exec(String(row[29] ?? "")); if (i && m) row[29] = `DP-2701-903-S${m[1]}`; });
  change(set);
  return sheet;
}

test("workbook v0.8 as released on 18 December 2026 (step 4h-8): campaign codes in Social plan O and Pieces AD", () => {
  const plan = planFromSheet(releasedSheet(), ctx("2027-01-13"));
  assert.ok(plan.ok, plan.ok ? "" : plan.reason);
  if (!plan.ok) return;
  assert.deepEqual(plan.paidLines.map((l) => [l.line_no, l.setup_code, l.in_linktrace, l.planned_thruplays]),
    [[1, "DP-2701-903-S01", true, null], [2, "DP-2701-903-S02", true, 250000], [4, "DP-2701-903-S04", false, 75000]]);
  assert.equal(plan.paidLines[0].ad_group_name, "DP-2701-903-S01_F18-34|Snacks|Java|Feed");
  assert.deepEqual(plan.paidLineCodes.map((x) => [x.setup_code, x.source, x.sheet_row]),
    [["DP-2701-903-S01", "social plan", 32], ["DP-2701-903-S02", "social plan", 33], ["DP-2701-903-S04", "social plan", 35]]);
  assert.deepEqual(plan.pieces.filter((p) => p.boosted).map((p) => p.paid_line_no), [1, 2, 2, null]);
  const kinds = plan.issues.map((i) => `${i.kind}: ${i.subject}`);
  assert.ok(kinds.includes("setup_not_in_linktrace: DP-2701-903-S04"));
  assert.ok(kinds.includes("code_does_not_match_row: Social plan row 34"));
  assert.ok(!kinds.some((k) => k.startsWith("no_setup_code") || k.startsWith("code_does_not_match_row: LinkTrace")), kinds.join("; "));
});

test("released v0.8: operations' ad group codes, reworded headers, and a piece still waiting for its final content", () => {
  const a01 = { ...lt.get("DP-2701-903-S01")!, code: "DP-2701-903-A01" };
  const sheet = releasedSheet((set) => {
    const row = ["Set-up code", "DP-2701-903-A01", "Social plan", "32", "campaign", "group", "", "", "New", "Done"];
    row.forEach((v, i) => set(5, `${String.fromCharCode(65 + i)}1500`, v));
    set(5, "N1500", "DP-2701-903-S02"); // tied to line 2, whatever row D says
    set(5, "A1501", "Placement"); set(5, "B1501", "KC-2701-902-C001"); set(5, "C1501", "Pieces"); set(5, "J1501", "Done");
    set(3, "V22", "Client cost, Rp: the final rate plus the creator's tax (worked out)");
    for (const c of ["G5", "H5", "AE5"]) set(4, c, "");
  });
  const plan = planFromSheet(sheet, ctx("2027-01-13", { lt: new Map([...lt, ["DP-2701-903-A01", a01]]) }));
  assert.ok(plan.ok, plan.ok ? "" : plan.reason);
  if (!plan.ok) return;
  assert.deepEqual(plan.paidLineCodes.filter((x) => x.source === "linktrace tab").map((x) => [x.setup_code, x.line_no, x.in_linktrace, x.sheet_row]),
    [["DP-2701-903-A01", 2, true, 1500]]);
  assert.equal(plan.paidLines[1].setup_code, "DP-2701-903-S02");
  const first = plan.pieces.find((p) => p.sheet_row === 5)!;
  assert.deepEqual([first.duration_s, first.brand_at_s, first.creative_name], [null, null, null]);
});

test("released v0.8: a header with any other text is still refused", () => {
  const plan = planFromSheet(releasedSheet((set) => set(3, "V22", "Client price")), ctx("2027-01-13"));
  assert.equal(plan.ok, false);
  if (!plan.ok) assert.match(plan.reason, /^not read: KOL grid V22 says Client price, expected Client cost/);
});

/** The same test sheet as a v0.9 workbook: its labels, its version text, and the tab as LinkTrace will write it. */
function v09Sheet(change: (set: (range: number, cell: string, v: unknown) => void) => void = () => {}): SheetData {
  return releasedSheet((set) => {
    set(0, "A1", "Social system campaign workbook, version 0.9 (approved, 23 December 2026): the flow");
    change(set);
  }, templateHeaders09 as Headers);
}

test("workbook v0.9 (step 4h-9): read as the released v0.8, with its own labels", () => {
  const plan = planFromSheet(v09Sheet(), ctx("2027-01-13"));
  assert.ok(plan.ok, plan.ok ? "" : plan.reason);
  if (!plan.ok) return;
  assert.equal(plan.version, "0.9");
  const c = plan.campaign;
  assert.deepEqual([c.workbook_version, c.thruplay_rate, c.paid_thruplay_target, c.thruplay_plan], ["0.9", 0.25, 400000, 325000]);
  assert.deepEqual(plan.paidLines.map((l) => [l.line_no, l.setup_code, l.ad_group_name, l.planned_thruplays]),
    [[1, "DP-2701-903-S01", null, null], [2, "DP-2701-903-S02", null, 250000], [4, "DP-2701-903-S04", null, 75000]]);
  assert.deepEqual(plan.pieces.filter((p) => p.boosted).map((p) => [p.paid_line_no, p.boost_code !== null]), [[1, true], [2, true], [2, true], [null, false]]);
});

test("v0.9: a campaign digital operations add (S51 upward) and their ad groups are stored on the line column N names", () => {
  const more = ["DP-2701-903-S51", "DP-2701-903-A01", "DP-2701-903-A02"].map((code) => ({ ...lt.get("DP-2701-903-S01")!, code }));
  const sheet = v09Sheet((set) => {
    const rows: [string, string, string][] = [["DP-2701-903-S51", "33", "DP-2701-903-S02"], ["DP-2701-903-A01", "32", "DP-2701-903-S01"], ["DP-2701-903-A02", "33", "DP-2701-903-S51"]];
    rows.forEach(([code, d, n], k) => {
      ["Set-up code", code, "Social plan", d, "campaign", "group", "", "", "New", "Done"].forEach((v, i) => set(5, `${String.fromCharCode(65 + i)}${40 + k}`, v));
      set(5, `N${40 + k}`, n);
    });
  });
  const plan = planFromSheet(sheet, ctx("2027-01-13", { lt: new Map([...lt, ...more.map((r) => [codeKey(r.code), r] as const)]) }));
  assert.ok(plan.ok, plan.ok ? "" : plan.reason);
  if (!plan.ok) return;
  assert.deepEqual(plan.paidLineCodes.filter((x) => x.source === "linktrace tab").map((x) => [x.setup_code, x.line_no, x.in_linktrace]),
    // A02 names S51 in N, which is not a paid line of the plan: it falls back to the line of its row D (33, line 2)
    [["DP-2701-903-S51", 2, true], ["DP-2701-903-A01", 1, true], ["DP-2701-903-A02", 2, true]]);
  assert.ok(!plan.issues.some((i) => i.kind === "code_does_not_match_row" && i.subject.startsWith("LinkTrace")));
});

test("v0.9 labels are checked in full: a v0.8 label in a v0.9 file is refused, and version 1.0 is not read", () => {
  let plan = planFromSheet(v09Sheet((set) => set(4, "AC4", "Boost code from the creator (KoLINKS)")), ctx("2027-01-13"));
  assert.equal(plan.ok, false);
  if (!plan.ok) assert.equal(plan.reason, "not read: Pieces AC4 says Boost code from the creator (KoLINKS), expected Boost code from the creator (LinkTrace)");
  plan = planFromSheet(v09Sheet((set) => set(0, "A1", "Social system campaign workbook, version 1.0: the flow")), ctx("2027-01-13"));
  assert.equal(plan.ok, false);
  if (!plan.ok) assert.equal(plan.reason, "not read: workbook version 1.0 is not 0.6, 0.7, 0.8 or 0.9");
});

test("step 4h-10: the set-up mark comes from LinkTrace's row; a view without the column is not tracked", () => {
  const code = "KC-2701-902-C001";
  const plain = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1.json"), ctx("2027-01-13"));
  assert.ok(plain.ok);
  if (plain.ok) assert.deepEqual(plain.pieces.map((p) => [p.set_up_on, p.set_up_tracked]).filter(([a, b]) => a !== null || b), []);
  const withMark = new Map([...lt].map(([k, r]) => [k, { ...r, boost_set_up_on: r.code === code ? "2027-01-10" : null }] as const));
  const plan = planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1.json"), ctx("2027-01-13", { lt: withMark }));
  assert.ok(plan.ok);
  if (!plan.ok) return;
  const inLt = plan.pieces.filter((p) => p.lt_state !== "not in linktrace");
  assert.ok(inLt.length > 0 && inLt.every((p) => p.set_up_tracked));
  assert.deepEqual(inLt.filter((p) => p.set_up_on).map((p) => [p.content_code, p.set_up_on]), [[code, "2027-01-10"]]);
  assert.ok(plan.pieces.filter((p) => p.lt_state === "not in linktrace").every((p) => !p.set_up_tracked && p.set_up_on === null));
});

test("step T-15, v0.9: the boost comes from LinkTrace, a tab behind is raised, and the placement gives the paid line and stop date", () => {
  const boosted = new Map<string, boolean | null>([["KC-2701-902-C001", true], ["KC-2701-902-C002", true], ["KC-2701-902-C005", false], ["KC-2701-902-C007", true]]);
  const ltNow = new Map([...lt].map(([k, r]) => [k, r.kind === "CONTENT" ? { ...r, boosted: boosted.get(r.code) ?? null, boost_code: boosted.get(r.code) ? `code-${r.code}` : null } : r] as const));
  const place = (content_code: string, setup_code: string, paid_line_code: string, outside: string | null): [string, LtPlacement[]] =>
    [content_code, [{ content_code, setup_code, paid_line_code, planned: false, outside, placed_at: "2027-01-09T01:00:00" }]];
  const placements = new Map<string, LtPlacement[]>([
    place("KC-2701-902-C001", "DP-2701-903-A02", "DP-2701-903-S02", "both"),
    place("KC-2701-902-C002", "DP-2701-903-A02", "DP-2701-903-S02", null),
    place("KC-2701-902-C005", "DP-2701-903-A02", "DP-2701-903-S02", null),
    place("KC-2701-902-C007", "DP-2701-977-A01", "DP-2701-977-S01", "plan_changed"),
  ]);
  const sheet = v09Sheet((set) => { set(2, "G32", "3 March 2027"); set(2, "G33", "20 February 2027"); });
  const read = (over: Partial<PlanContext>) => {
    const plan = planFromSheet(sheet, ctx("2027-01-13", { lt: ltNow, ...over }));
    assert.ok(plan.ok, plan.ok ? "" : plan.reason);
    const pick = (n: number) => { const p = plan.ok && plan.pieces.find((x) => x.content_code === `KC-2701-902-C00${n}`); return p && [p.boosted, p.boost_code, p.paid_line_no, p.placed_line_nos, p.placed_elsewhere, p.stop_date]; };
    return { pick, issues: plan.ok ? plan.issues.filter((i) => /^boost_/.test(i.kind)).map((i) => `${i.kind}: ${i.subject}: ${i.detail}`).sort() : [] };
  };
  const got = read({ placements });
  // runs in both: lines 1 (AD) and 2 are accepted, and the later end date is the stop date
  assert.deepEqual(got.pick(1), [true, "code-KC-2701-902-C001", 2, [1, 2], false, "2027-03-03"]);
  // AD is empty: the placement alone names the line, so boost_paid_line_unknown is not raised
  assert.deepEqual(got.pick(2), [true, "code-KC-2701-902-C002", 2, [2], false, "2027-02-20"]);
  // not boosted in LinkTrace: its placement is not used
  assert.deepEqual((got.pick(5) as unknown[]).slice(0, 5), [false, null, 2, [], false]);
  // placed on a line this workbook does not hold: AD is kept
  assert.deepEqual((got.pick(7) as unknown[]).slice(0, 5), [true, "code-KC-2701-902-C007", 2, [], true]);
  assert.deepEqual(got.issues, [
    "boost_tab_behind: KC-2701-902-C002: LinkTrace says Yes, Pieces AB says (empty)",
    "boost_tab_behind: KC-2701-902-C005: LinkTrace says No, Pieces AB says Yes",
    "boost_tab_behind: KC-2701-902-C015: LinkTrace is not decided, Pieces AB says Yes",
  ]);
  // placements that could not be read: AD gives the line, as before
  const ad = read({});
  assert.deepEqual(ad.pick(1), [true, "code-KC-2701-902-C001", 1, [], false, "2027-03-03"]);
  assert.ok(ad.issues.includes("boost_paid_line_unknown: KC-2701-902-C002: AD is empty"));
});

test("step T-15, an older workbook: Pieces AB stands while LinkTrace has no decision, with no tab behind", () => {
  const empty = new Map([...lt].map(([k, r]) => [k, { ...r, boosted: null, boost_code: null }] as const));
  const [before, after] = [ctx("2027-01-13"), ctx("2027-01-13", { lt: empty })].map((c) => planFromSheet(fixtureSheet("sheets/FIXTURE-SHEET-A-morning-1.json"), c));
  assert.ok(before.ok && after.ok);
  if (before.ok && after.ok) { assert.deepEqual(after.pieces, before.pieces); assert.deepEqual(after.issues, before.issues); }
});
