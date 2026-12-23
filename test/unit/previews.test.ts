// The ad preview links (lib/jobs/previews.ts, spec 0.14, step 4h-11): what may be shown, and one row per piece and
// ad group. Invented links only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { previewRows, safePreviewLink } from "../../lib/jobs/previews";

test("a preview link is shown only when it is a plain https link", () => {
  assert.equal(safePreviewLink(" https://example.com/preview/1?x=1 "), "https://example.com/preview/1?x=1");
  for (const bad of ["http://example.com/a", "javascript:alert(1)", "example.com/a", "https://exa mple.com", 'https://example.com/"onmouseover', "https://example.com/<b>", "", null, undefined, `https://example.com/${"a".repeat(500)}`]) {
    assert.equal(safePreviewLink(bad), null, String(bad).slice(0, 40));
  }
});

test("one row per piece and ad group, for the pieces we hold; codes compared without regard to capitals", () => {
  const rows = previewRows([
    { content_code: "kc-2701-902-c001", setup_code: "dp-2701-903-a01", ad_group_name: " Group one ", preview_link: "https://example.com/p/1", set_up_on: "2027-01-10" },
    { content_code: "KC-2701-902-C001", setup_code: "DP-2701-903-A01", ad_group_name: "Group one again", preview_link: "https://example.com/p/1b", set_up_on: null },
    { content_code: "KC-2701-902-C001", setup_code: "DP-2701-903-A02", ad_group_name: null, preview_link: "https://example.com/p/2", set_up_on: null },
    { content_code: "KC-2701-902-C002", setup_code: "DP-2701-903-A01", ad_group_name: "x", preview_link: "http://example.com/not-https", set_up_on: null },
    { content_code: "KC-2701-999-C001", setup_code: "DP-2701-903-A01", ad_group_name: "x", preview_link: "https://example.com/other", set_up_on: null },
    { content_code: "KC-2701-902-C003", setup_code: "DP-2701-903-A01", ad_group_name: "x", preview_link: null, set_up_on: null },
  ], ["KC-2701-902-C001", "KC-2701-902-C002", "KC-2701-902-C003"]);
  assert.deepEqual(rows, [
    { content_code: "KC-2701-902-C001", setup_code: "DP-2701-903-A01", ad_group_name: "Group one", preview_link: "https://example.com/p/1", set_up_on: "2027-01-10" },
    { content_code: "KC-2701-902-C001", setup_code: "DP-2701-903-A02", ad_group_name: null, preview_link: "https://example.com/p/2", set_up_on: null },
  ]);
});
