// The paid copier's parts that need no database (lib/jobs/paid-copier.ts, spec part 6, step 4b-1): the codes read out
// of names (P2), the latest-name rule (P3), match states and unmatched ads (P4), one row per key (P5), complete_to (P6)
// and the cross-check against the piece's paid line (P7), on the invented fixtures. The job itself, with P1 and the
// writes, is checked on a database by test/db/paid-copier.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONTENT_CODE, DP_CODE, SETUP_CODE, codeIn, completeTo, placementOf, planAds, type Ours, type SourceRow } from "../../lib/jobs/paid-copier";
import { readSeed } from "../../lib/test-campaign";
import { paidAt, paidRows } from "../tools/fixture-paid";

const T = readSeed().tables;
const at = (day: string, hm: string) => new Date(`${day}T${hm}:00+07:00`);
/** Our campaign as the seed holds it after the third morning (pieces, paid_line_codes, the DP code). */
function seedOurs(change?: (o: Ours) => void): Ours {
  const o: Ours = {
    pieces: new Map(T.pieces.map((p) => [String(p.content_code), { mp_code: String(p.mp_code), boosted: !!p.boosted, paid_line_no: (p.paid_line_no as number) ?? null }])),
    setupCodes: new Map(T.paid_line_codes.map((c) => [String(c.setup_code), { mp_code: String(c.mp_code), line_no: Number(c.line_no) }])),
    dpCodes: new Map(T.campaigns.map((c) => [String(c.dp_code), String(c.mp_code)])),
  };
  change?.(o);
  return o;
}
const morning3 = () => paidAt(at("2027-01-15", "12:00")).rows;

test("P2: codes are read out of names by their pattern, first match, whatever the capital letters", () => {
  assert.equal(codeIn("KOL_kc-2701-902-c001_30s_Brand@2s KC-2701-902-C002", CONTENT_CODE), "KC-2701-902-C001");
  assert.equal(codeIn("C001 draft boost", CONTENT_CODE), null);
  assert.equal(codeIn("[01/27] dp-2701-903-s01_ID_DemoBisc_CrunchWeek_TT_CPV", SETUP_CODE), "DP-2701-903-S01");
  assert.equal(codeIn("[01/27] DP-2701-903 boost_ID_DemoBisc", SETUP_CODE), null);
  assert.equal(codeIn("[01/27] DP-2701-903-A02_ID_DemoBisc_CrunchWeek_TT_CPV", SETUP_CODE), "DP-2701-903-A02"); // operations' own campaign
  assert.equal(codeIn("[01/27] DP-2701-903 boost_ID_DemoBisc", DP_CODE), "DP-2701-903");
  assert.equal(codeIn(null, CONTENT_CODE), null);
});

test("3.7: placement is stored as '' when the source gives null or nothing, and compared without capital letters", () => {
  assert.equal(placementOf(null), "");
  assert.equal(placementOf(undefined), "");
  assert.equal(placementOf(" Instagram "), "instagram");
  assert.equal(placementOf("FACEBOOK"), "facebook");
});

test("after the third morning: 5 of our ads, 29 rows: 16 matched, 4 code unknown, 3 unmatched, 6 facebook placement (KNOWN-TOTALS 1)", () => {
  const plans = planAds(morning3(), seedOurs());
  assert.deepEqual(plans.map((a) => a.ad_id), ["meta-ad-2001", "tt-ad-1001", "tt-ad-1002", "tt-ad-1003", "tt-ad-1004"]);
  const rows = plans.flatMap((a) => a.rows);
  assert.equal(rows.length, 29);
  const n = (s: string) => rows.filter((r) => r.match_state === s).length;
  assert.deepEqual([n("matched"), n("code unknown"), n("unmatched"), n("facebook placement")], [16, 4, 3, 6]);
  // tt-ad-7001 (another brand's campaign and code) is not ours
  assert.equal(rows.some((r) => r.ad_id === "tt-ad-7001"), false);
});

test("P3 and P5: tt-ad-1001 has 7 days, C001 on all of them; its 10 January key is kept once, the later load, Rp 2,100,000", () => {
  const ad = planAds(morning3(), seedOurs()).find((a) => a.ad_id === "tt-ad-1001")!;
  assert.deepEqual(ad.rows.map((r) => r.date.slice(8) + ":" + r.content_code), ["08", "09", "10", "11", "12", "13", "14"].map((d) => `${d}:KC-2701-902-C001`));
  const d10 = ad.rows.find((r) => r.date === "2027-01-10")!;
  assert.deepEqual([d10.duplicate_rows, d10.spend_rp, d10.loaded_at], [2, 2100000, "2027-01-12T08:05:00+07:00"]);
  // 3.7: ad_name as loaded (the first two days still carry the draft name)
  assert.deepEqual(ad.rows.slice(0, 3).map((r) => r.ad_name), ["C001 draft boost", "C001 draft boost", "KOL_KC-2701-902-C001_30s_Brand@2s"]);
});

test("every copied row equals the seed's paid_ad_daily but copied_at, and ad_name as loaded on tt-ad-1001's first two days", () => {
  const got = planAds(morning3(), seedOurs()).flatMap((a) => a.rows);
  const key = (r: Record<string, unknown>) => `${r.ad_id} ${r.date} ${r.placement}`;
  const want = new Map(T.paid_ad_daily.map((r) => [key(r), r]));
  assert.equal(got.length, want.size);
  const diffs: string[] = [];
  for (const r of got) {
    const w = want.get(key(r))!;
    for (const k of Object.keys(r)) if (JSON.stringify((r as Record<string, unknown>)[k]) !== JSON.stringify(w[k] ?? null)) diffs.push(`${key(r).trim()} ${k}`);
  }
  assert.deepEqual(diffs, ["tt-ad-1001 2027-01-08 ad_name", "tt-ad-1001 2027-01-09 ad_name"]);
});

test("P4: three ads need a name fixed, as the seed's unmatched_ads; the facebook rows of a matched ad do not", () => {
  const u = planAds(morning3(), seedOurs()).map((a) => a.unmatched).filter((x) => x);
  const want = T.unmatched_ads.map((w) => Object.fromEntries(Object.entries(w).filter(([k]) => k !== "resolved_at" && k !== "is_test_data")));
  assert.deepEqual(u.sort((a, b) => b!.spend_rp - a!.spend_rp), want);
});

test("issues 22 and 23 (KNOWN-TOTALS 1): boost_mismatch for C002 (tt-ad-1004) and duplicate_paid_rows for tt-ad-1001, 10 January", () => {
  const issues = planAds(morning3(), seedOurs()).flatMap((a) => a.issues);
  assert.deepEqual(issues.map((i) => `${i.kind}: ${i.subject} (${i.mp})`).sort(), [
    "boost_mismatch: KC-2701-902-C002 (MP-2701-901)", "duplicate_paid_rows: tt-ad-1001, 10 January 2027 (MP-2701-901)"]);
  assert.equal(issues.find((i) => i.kind === "boost_mismatch")!.detail, "ad tt-ad-1004, piece not marked Boosted");
});

test("P7 (spec 0.9): an ad's set-up code is checked against every code of its piece's paid line", () => {
  const recamp = (rows: SourceRow[], code: string) => rows.map((r) => (r.ad_id === "tt-ad-1001" ? { ...r, campaign_name: `[01/27] ${code}_ID_DemoBisc_CrunchWeek_TT_CPV` } : r));
  const mismatch = (rows: SourceRow[], o: Ours) => planAds(rows, o).flatMap((a) => a.issues).filter((i) => i.kind === "boost_mismatch").map((i) => `${i.subject}: ${i.detail}`);
  // C001 sits on paid line 1; an ad in line 2's campaign is a mismatch
  assert.deepEqual(mismatch(recamp(morning3(), "DP-2701-903-S02"), seedOurs()), [
    "KC-2701-902-C001: ad tt-ad-1001, set-up code DP-2701-903-S02 is not a code of paid line 1", "KC-2701-902-C002: ad tt-ad-1004, piece not marked Boosted"]);
  // v0.8: line 1 has a second code (KNOWN-TOTALS 8, second variation): an ad in that code's campaign is no mismatch
  const s03 = (o: Ours) => o.setupCodes.set("DP-2701-903-S03", { mp_code: "MP-2701-901", line_no: 1 });
  assert.deepEqual(mismatch(recamp(morning3(), "DP-2701-903-S03"), seedOurs(s03)), ["KC-2701-902-C002: ad tt-ad-1004, piece not marked Boosted"]);
  // a set-up code of no paid line of ours, under our DP code: still ours (P2), and a mismatch
  assert.deepEqual(mismatch(recamp(morning3(), "DP-2701-903-S09"), seedOurs()).length, 2);
});

test("P4: only a Meta row can be a facebook placement; an ad with Facebook rows only needs no name fixed", () => {
  const rows = morning3().filter((r) => r.ad_id === "meta-ad-2001" && r.placement === "facebook").map((r) => ({ ...r, ad_name: "Crunch boost FB" }));
  const tt = morning3().filter((r) => r.ad_id === "tt-ad-1001").map((r) => ({ ...r, placement: "Facebook" }));
  const plans = planAds([...rows, ...tt], seedOurs());
  const meta = plans.find((a) => a.ad_id === "meta-ad-2001")!;
  assert.deepEqual([meta.rows.every((r) => r.match_state === "facebook placement"), meta.unmatched], [true, null]);
  assert.equal(plans.find((a) => a.ad_id === "tt-ad-1001")!.rows.every((r) => r.match_state === "matched" && r.placement === "facebook"), true);
});

test("G15 and P2: with no campaign of ours (a test campaign is never ours) nothing is copied", () => {
  assert.deepEqual(planAds(morning3(), { pieces: new Map(), setupCodes: new Map(), dpCodes: new Map() }), []);
});

test("before Ian's fields (paid-source-today.json): spend, impressions, 6-second views and ThruPlays still copied, the new fields empty", () => {
  const plans = planAds(paidAt(at("2027-01-15", "12:00"), paidRows("paid-source-today.json")).rows, seedOurs());
  const tt = plans.filter((a) => a.platform === "TikTok").flatMap((a) => a.rows);
  assert.equal(tt.length, 17);
  assert.equal(tt.reduce((s, r) => s + (r.spend_rp ?? 0), 0), 16900000);
  assert.equal(tt.every((r) => r.views_1s === null && r.likes === null && r.comments === null && r.shares === null && r.saves === null && r.placement === ""), true);
  assert.equal(tt.find((r) => r.ad_id === "tt-ad-1001" && r.date === "2027-01-14")!.views_6s, 5000);
});

test("P7 (step T-15): an ad on any paid line LinkTrace places the piece on is right; elsewhere is not checked", () => {
  const on = (code: string, over: object) => planAds(morning3().map((r) => (r.ad_id === "tt-ad-1001" ? { ...r, campaign_name: `[01/27] ${code}_ID_DemoBisc_CrunchWeek_TT_CPV` } : r)),
    seedOurs((o) => o.pieces.set("KC-2701-902-C001", { ...o.pieces.get("KC-2701-902-C001")!, ...over })))
    .flatMap((a) => a.issues).filter((i) => i.kind === "boost_mismatch" && i.subject === "KC-2701-902-C001").map((i) => i.detail);
  assert.deepEqual(on("DP-2701-903-S02", { placed_line_nos: [1, 2] }), []);
  assert.deepEqual(on("DP-2701-903-S04", { placed_line_nos: [1, 2] }), ["ad tt-ad-1001, set-up code DP-2701-903-S04 is not a code of paid line 1 or 2"]);
  assert.deepEqual(on("DP-2701-903-S01", { paid_line_no: 2, placed_line_nos: [2] }), ["ad tt-ad-1001, set-up code DP-2701-903-S01 is not a code of paid line 2"]);
  assert.deepEqual(on("DP-2701-903-S02", { placed_line_nos: [], placed_elsewhere: true }), []);
  assert.deepEqual(on("DP-2701-903-S02", { paid_line_no: null }), []); // P-Q5, as before
});

test("P6: complete_to is the load's Jakarta day less the lag, capped by the newest day of each account carrying our ads", () => {
  // the three mornings (KNOWN-TOTALS 1: TikTok 14 and Meta 13 January after the third)
  assert.equal(completeTo("2027-01-13T08:10:00+07:00", 1, ["2027-01-12"]), "2027-01-12");
  assert.equal(completeTo("2027-01-14T07:40:00+07:00", 1, ["2027-01-13", "2027-01-13"]), "2027-01-13");
  assert.equal(completeTo("2027-01-15T11:50:00+07:00", 1, ["2027-01-14"]), "2027-01-14");
  assert.equal(completeTo("2027-01-15T11:50:00+07:00", 1, ["2027-01-13"]), "2027-01-13");
  // a load that ends between 00:00 and 06:59 WIB is still the day before in UTC: the Jakarta day counts (G3)
  assert.equal(completeTo(new Date("2027-01-14T18:30:00Z"), 1, []), "2027-01-14");
  // assumption P-Q4: no account of ours on the platform: the load's day less the lag
  assert.equal(completeTo("2027-01-15T11:50:00+07:00", 2, []), "2027-01-13");
});
