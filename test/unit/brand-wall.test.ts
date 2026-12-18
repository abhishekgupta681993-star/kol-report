// npm test: the brand wall (step 4c-2, guide I5). Invented clients and brands only (Demo data).
import { test } from "node:test";
import assert from "node:assert/strict";
import { brandCampaigns, costsLeft, costsShown, stripCosts } from "../../lib/brand-wall";

const camps = [
  { mp_code: "MP-2701-901", client: "Demo Client", brand: "Demo Biscuit", visible_to_brand: true, creator_spend_rp: 100 },
  { mp_code: "MP-2701-902", client: "Demo Client", brand: "Demo Biscuit", visible_to_brand: false, creator_spend_rp: 100 },
  { mp_code: "MP-2701-903", client: "Demo Client", brand: "Demo Wafer", visible_to_brand: true, creator_spend_rp: 100 },
  { mp_code: "MP-2701-904", client: "Other Client", brand: "Other Brand", visible_to_brand: true, creator_spend_rp: 100 },
];

test("a brand member sees only visible campaigns of their brands", () =>
  assert.deepEqual(brandCampaigns(camps, ["Demo Biscuit"]).map((c) => c.mp_code), ["MP-2701-901"]));
test("two brands, two campaigns", () =>
  assert.deepEqual(brandCampaigns(camps, ["Demo Biscuit", "Demo Wafer"]).map((c) => c.mp_code), ["MP-2701-901", "MP-2701-903"]));
test("no brands, nothing", () => assert.equal(brandCampaigns(camps, []).length, 0));
test("costs only when every campaign's client is transparent", () => {
  assert.equal(costsShown(camps.slice(0, 1), ["Demo Client"]), true);
  assert.equal(costsShown(camps, ["Demo Client"]), false);
  assert.equal(costsShown(camps.slice(0, 1), []), false);
  assert.equal(costsShown([], ["Demo Client"]), false);
});
test("every cost is emptied at any depth, the rest kept", () => {
  const d = {
    when: new Date("2027-01-14T00:00:00Z"),
    fig: { views: 10, cpv: 3, planCpv: 4, parts: { org: 5, creator_rp: 1, spend_rp: 2, thru_spend_rp: 3 }, rates: { share: 0.5, spend: 3, cpvO: 1, cost6s: 2, costThru: 1 } },
    campaigns: [{ title: "Crunch Week", cpv_blended: 9, cost_per_6s: 1, paid_budget_rp: 5, impressions: 7 }],
    rows: [{ fig: { cpv: 1, parts: { client_cost_rp: 8 } } }],
    nothing: null,
  };
  const out = stripCosts(d);
  assert.deepEqual(costsLeft(out), []);
  assert.ok(costsLeft(d).length >= 12);
  assert.equal(out.fig.views, 10);
  assert.equal(out.fig.parts.org, 5);
  assert.equal(out.campaigns[0].impressions, 7);
  assert.ok(out.when instanceof Date);
});
test("rows with no prototype are stripped too", () => {
  const r = Object.assign(Object.create(null), { cpv_paid: 4, views: 1 });
  assert.deepEqual(costsLeft(stripCosts([r])), []);
});
