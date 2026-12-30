// The words of step T-21: what the screens say about the time of the reading, the ThruPlay plan and LinkTrace's button.
// The old words must not come back in the site's code. Invented rows only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ISSUE_TEXT, runStrip, sourceStatus, type Runs } from "../../lib/attention";

const ROOT = join(__dirname, "../..");
const files = ["app", "lib"].flatMap((d) => (readdirSync(join(ROOT, d), { recursive: true }) as string[])
  .filter((f) => /\.tsx?$/.test(f)).map((f) => join(d, f)));
const source = (f: string) => readFileSync(join(ROOT, f), "utf8");
const none: Runs = { jobs: new Map(), fetches: [], reads: [], loads: [] } as unknown as Runs;

test("the old words are nowhere in app/ and lib/", () => {
  // "Link differs from LinkTrace" keeps its line until step T-20, which rewords it, is merged.
  const left = files.flatMap((f) => source(f).split("\n").map((l, i) => ({ at: `${f}:${i + 1}`, l })))
    .filter(({ l }) => /06:00 WIB|00:15|added in version 0\.8|Update from the sheet|Types Boosted/.test(l) && !/^\s*link_differs:/.test(l));
  assert.deepEqual(left.map((x) => x.at), []);
});

test("the run strip says when the reading is taken, with no clock time", () => {
  const tip = runStrip(none, [], null, null).find((x) => x.name === "Apify")!.tip;
  assert.equal(tip, "Just after midnight WIB, when the sheet reader ends: every posted piece's link goes to Apify; the reading counts for the day before");
});

test("LinkTrace's button has one name on every screen", () => {
  for (const kind of ["not_in_linktrace", "setup_not_in_linktrace", "link_only_in_sheet"])
    assert.equal(ISSUE_TEXT[kind].todo, "Refresh from the sheet in LinkTrace");
  const row = sourceStatus(none, [], [], null, null).find((x) => x.name === "LinkTrace codes and links")!;
  assert.match(row.detail!, /clicks Refresh from the sheet$/);
});

test("the Latest reading and ThruPlay cards, which the brand team sees too", async () => {
  const w = await import("../../lib/screen-words");
  assert.equal(w.READ_TIP, "Each night, just after midnight WIB, the piece's link goes to Apify. A reading counts for the day before it was taken.");
  assert.equal(w.READ_BY, "Fetched by Apify after the day ended");
  assert.equal(w.READ_TRACE, "Apify, just after midnight WIB");
  assert.equal(w.NO_THRUPLAY_PLAN, "no ThruPlay plan to compare with");
  assert.doesNotMatch([w.READ_TIP, w.READ_BY, w.NO_THRUPLAY_PLAN, w.THRUPLAY_TIP].join(" "), /sheet reader|paid copier|ad load/i); // the brand wall
  const page = source("app/page.tsx");
  for (const name of ["READ_TIP", "READ_BY", "NO_THRUPLAY_PLAN", "THRUPLAY_TIP"]) assert.ok(page.split(name).length > 2, `${name} is used on the page`);
  assert.ok(source("lib/dashboard.ts").includes("title: READ_TRACE"));
});
