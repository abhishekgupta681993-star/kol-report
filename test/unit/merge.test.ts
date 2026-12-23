// The merge's arithmetic without a database (lib/jobs/merge.ts buildCampaign, spec part 7, step 4b-2): the seed's
// inputs after the third morning (pieces, post_readings, matched paid_ad_daily rows, paid_loads of KNOWN-TOTALS
// section 1) must give the seed's piece_daily and campaign_daily, compared at the precision each column is stored with,
// and KNOWN-TOTALS sections 2 to 4. The job itself, with its writes and issues, is checked on a database by
// test/db/paid-copier.ts (the three mornings).
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildCampaign, creatorCost, weekStart, type MergeIn } from "../../lib/jobs/merge";
import { readSeed } from "../../lib/test-campaign";

const T = readSeed().tables;
type Row = Record<string, unknown>;
function seedIn(change?: (m: MergeIn) => void): MergeIn {
  const m = {
    campaign: T.campaigns[0], pieces: T.pieces, readings: T.post_readings,
    ads: T.paid_ad_daily.filter((r) => r.match_state === "matched"),
    loads: { TikTok: { complete_to: "2027-01-14", has_placement: false }, Meta: { complete_to: "2027-01-13", has_placement: true } },
    splitOn: true, checkedWeeks: new Set<string>(),
  } as unknown as MergeIn;
  change?.(m);
  return m;
}
/** The scale each column is stored with (db/migrations/001_tables.sql); integers and text compare exactly. */
const SCALE: Record<string, number> = {
  paid_spend_rp: 2, creator_cost_rp: 2, creator_spend_rp: 2, er_organic: 6, er_paid: 6, er_blended: 6,
  cpv_organic: 4, cpv_paid: 4, cpv_blended: 4, cost_per_6s: 4, cost_per_thruplay: 4, organic_share: 6,
  time_elapsed: 4, goal_elapsed: 4, pace: 4,
};
const same = (k: string, a: unknown, b: unknown) =>
  a === null || b === null || a === undefined || b === undefined ? (a ?? null) === (b ?? null)
    : k in SCALE ? Number(Number(a).toFixed(SCALE[k])) === Number(Number(b).toFixed(SCALE[k])) : a === b;
function diffs(got: Row[], want: Row[], key: (r: Row) => string) {
  const w = new Map(want.map((r) => [key(r), r]));
  const out: string[] = [];
  for (const g of got) {
    const r = w.get(key(g));
    if (!r) { out.push(`${key(g)} not in the seed`); continue; }
    for (const k of Object.keys(r)) if (!same(k, g[k], r[k])) out.push(`${key(g)} ${k}: ${g[k]} (seed ${r[k]})`);
  }
  return out;
}

test("piece_daily: 75 rows, every column equal to the seed's (KNOWN-TOTALS section 2)", () => {
  const got = buildCampaign(seedIn()).pieceDays as unknown as Row[];
  assert.equal(got.length, 75);
  assert.deepEqual(diffs(got, T.piece_daily, (r) => `${r.content_code} ${r.date}`), []);
});

test("campaign_daily: 5 to 14 January, every column equal to the seed's (KNOWN-TOTALS section 3)", () => {
  const got = buildCampaign(seedIn()).campaignDays as unknown as Row[];
  assert.deepEqual(got.map((r) => r.date), T.campaign_daily.map((r) => r.date));
  assert.deepEqual(diffs(got, T.campaign_daily, (r) => String(r.date)), []);
});

test("KNOWN-TOTALS section 3, 14 January: the headline figures", () => {
  const d = buildCampaign(seedIn()).campaignDays.find((r) => r.date === "2027-01-14")!;
  assert.deepEqual([d.pieces_planned, d.pieces_posted, d.impressions, d.views_organic, d.views_paid, d.views_not_split],
    [15, 14, 1516000, 709000, 302000, 505000]);
  assert.deepEqual([d.eng_organic, d.eng_paid, d.eng_blended, d.creator_spend_rp, d.paid_spend_rp], [44319, 3241, 47560, 29828221.79, 24700000]);
  assert.deepEqual([d.er_organic!.toFixed(4), d.cpv_organic!.toFixed(2), d.cpv_blended!.toFixed(2), d.pace!.toFixed(4), d.status, d.paid_complete],
    ["0.0793", "25.81", "35.97", "1.0612", "on pace", false]);
});

test("issues 24 and 25 (KNOWN-TOTALS 1): boosted_no_ad C007; organic_below_zero C005, 12 January 2027", () => {
  const issues = buildCampaign(seedIn()).issues;
  const uniq = [...new Set(issues.map((i) => `${i.kind}: ${i.subject}${i.detail ? ` (${i.detail})` : ""}`))].sort();
  assert.deepEqual(uniq, ["boosted_no_ad: KC-2701-902-C007", "organic_below_zero: KC-2701-902-C005 (12 January 2027)"]);
});

test("KNOWN-TOTALS section 4: the split off; no boosted_no_ad or organic_below_zero", () => {
  const b = buildCampaign(seedIn((m) => { m.splitOn = false; }));
  const pick = (day: string) => {
    const d = b.campaignDays.find((r) => r.date === day)!;
    return [d.views_organic, d.views_paid, d.views_not_split, d.eng_organic, d.eng_paid, d.eng_blended, d.er_organic!.toFixed(4),
      d.er_paid, d.cpv_organic!.toFixed(2), d.cpv_paid, d.organic_share!.toFixed(4)];
  };
  assert.deepEqual(pick("2027-01-12"), [220000, 0, 900000, 6170, 0, 6170, "0.0617", null, "13.64", null, "1.0000"]);
  assert.deepEqual(pick("2027-01-13"), [353000, 0, 1074000, 12335, 0, 12335, "0.0566", null, "19.87", null, "1.0000"]);
  assert.deepEqual(pick("2027-01-14"), [341000, 0, 1175000, 10960, 0, 10960, "0.0574", null, "24.66", null, "1.0000"]);
  assert.deepEqual(b.issues, []);
  // unchanged with the split off: impressions, spend, 6-second views, ThruPlays, ad impressions, blended cost, pace
  const on = buildCampaign(seedIn()).campaignDays, off = b.campaignDays;
  for (const k of ["impressions", "paid_spend_rp", "views_paid_6s", "thruplays", "ad_impressions", "cpv_blended", "cost_per_6s", "cost_per_thruplay", "pace", "paid_complete"] as const) {
    assert.deepEqual(off.map((r) => r[k]), on.map((r) => r[k]), k);
  }
});

test("M4: Meta without placement leaves Instagram pieces paid not yet in; a day after complete_to is not covered", () => {
  const b = buildCampaign(seedIn((m) => { m.loads.Meta!.has_placement = false; }));
  assert.equal(b.pieceDays.filter((r) => ["KC-2701-902-C005", "KC-2701-902-C007"].includes(r.content_code)).every((r) => r.paid_state === "paid not yet in"), true);
  const c001 = buildCampaign(seedIn((m) => { m.loads.TikTok!.complete_to = "2027-01-12"; })).pieceDays.filter((r) => r.content_code === "KC-2701-902-C001");
  assert.deepEqual(c001.filter((r) => r.date >= "2027-01-12").map((r) => r.paid_state), ["paid in", "paid not yet in", "paid not yet in"]);
});

test("M1: before the first reading nothing is built; G5: test values only from the inputs", () => {
  assert.deepEqual(buildCampaign(seedIn((m) => { m.readings = []; })), { pieceDays: [], campaignDays: [], issues: [] });
});

test("M3: from day 14 the day 14 screenshot counts over day 7's (no fetched reading)", () => {
  const b = buildCampaign(seedIn((m) => {
    m.pieces = m.pieces.map((p) => (p.content_code === "KC-2701-902-C021" ? { ...p, day14_views: 40000, day14_eng: 1800 } : p));
    m.readings = [...m.readings, { ...m.readings[0], reading_date: "2027-01-20" }]; // a later reading date
  })).pieceDays.filter((r) => r.content_code === "KC-2701-902-C021");
  assert.deepEqual(b.filter((r) => ["2027-01-13", "2027-01-19", "2027-01-20"].includes(r.date)).map((r) => `${r.date} ${r.views_total} ${r.eng_total} ${r.views_source}`),
    ["2027-01-13 33000 1500 Creator screenshot", "2027-01-19 33000 1500 Creator screenshot", "2027-01-20 40000 1800 Creator screenshot"]);
});

test("M6: a fee spread from the posting day to the last day, both counted; whole on and after the last day", () => {
  assert.equal(creatorCost(8000000, "2027-01-08", "2027-01-18", "2027-01-14"), 5090909.09); // 7 of 11 days
  assert.equal(creatorCost(8000000, "2027-01-08", "2027-01-18", "2027-01-07"), 0);
  assert.equal(creatorCost(8000000, "2027-01-08", "2027-01-18", "2027-01-18"), 8000000);
  assert.equal(creatorCost(8000000, "2027-01-20", "2027-01-18", "2027-01-20"), 8000000); // posted after the last day
  assert.equal(creatorCost(null, "2027-01-08", "2027-01-18", "2027-01-14"), null);
});

test("M11: a weekly check marks every day of its week, Monday to Sunday", () => {
  assert.equal(weekStart("2027-01-14"), "2027-01-11"); // a Thursday
  assert.equal(weekStart("2027-01-11"), "2027-01-11");
  assert.equal(weekStart("2027-01-17"), "2027-01-11"); // a Sunday
  const b = buildCampaign(seedIn((m) => { m.checkedWeeks = new Set(["2027-01-11"]); }));
  assert.deepEqual([...new Set(b.pieceDays.filter((r) => r.checked).map((r) => r.date))].sort()[0], "2027-01-11");
  assert.equal(b.pieceDays.some((r) => r.checked && r.date < "2027-01-11"), false);
});

test("M4 (spec 0.13, step 4h-10): a boost planned in LinkTrace is organic only until it is marked as set up", () => {
  const C007 = "KC-2701-902-C007"; // boosted, no ad carries its code (issue 24 under the earlier rule)
  const of = (set: Row) => {
    const b = buildCampaign(seedIn((m) => { m.pieces = m.pieces.map((p) => (p.content_code === C007 ? { ...p, ...set } : p)); }));
    return { days: b.pieceDays.filter((r) => r.content_code === C007), issue: b.issues.some((i) => i.kind === "boosted_no_ad" && i.subject === C007), last: b.campaignDays.at(-1)! };
  };
  // LinkTrace's view has no set-up mark: the earlier rule, as the known totals
  const before = of({});
  assert.ok(before.issue && before.days.some((r) => r.paid_state === "boosted with no ad"));
  // tracked, not marked: every day organic only, no issue, and the piece does not hold paid_complete back
  const planned = of({ set_up_tracked: true, set_up_on: null });
  assert.ok(!planned.issue);
  assert.ok(planned.days.length > 0 && planned.days.every((r) => r.paid_state === "not boosted" && r.views_organic === r.views_total && r.views_paid === (r.views_total === null ? null : 0)));
  assert.equal(planned.last.views_organic! - before.last.views_organic!, planned.days.at(-1)!.views_total); // its views join organic
  assert.equal(planned.last.views_not_split! - before.last.views_not_split!, -planned.days.at(-1)!.views_total!);
  // marked as set up on its second day: organic only before, the earlier rule from that day on
  const day2 = String(before.days[1].date);
  const marked = of({ set_up_tracked: true, set_up_on: day2 });
  assert.deepEqual(marked.days.filter((r) => String(r.date) < day2).map((r) => r.paid_state), ["not boosted"]);
  assert.deepEqual(marked.days.filter((r) => String(r.date) >= day2).map((r) => r.paid_state), before.days.slice(1).map((r) => r.paid_state));
  assert.ok(marked.issue);
  // a piece with a matched ad is never "planned", whatever the mark
  const b = buildCampaign(seedIn((m) => { m.pieces = m.pieces.map((p) => ({ ...p, set_up_tracked: true, set_up_on: null })); }));
  assert.ok(b.pieceDays.some((r) => r.paid_state === "paid in"));
});
