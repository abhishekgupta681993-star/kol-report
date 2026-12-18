// Step 4a-1: the walk pasted into the browser on the test copy is generated from test/screens/walk-core.js; this
// fails while it is out of date, so the test copy is walked exactly as npm run test:screens walks the local copy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

test("walk-test-copy.js is up to date with walk-core.js", () => {
  assert.doesNotThrow(() => execFileSync("node", ["test/screens/make-walk.js", "--check"], { stdio: "pipe" }));
});
