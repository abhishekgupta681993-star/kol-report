// The settings command's rules without a database (lib/settings-command.ts, step 4b-4, guide F7): only the six
// settings of spec part 2, only values of their kind, and who ran it as the audit line shows it (A1). The writes and
// the VPS wrapper are checked on a database by test/db/run.sh section 5.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SETTING_KEYS, describe, parseSetting, whoRan } from "../../lib/settings-command";

const value = (k: string, v?: string) => { const p = parseSetting(k, v); return p.ok ? p.value : p.why; };

test("the six settings of spec part 2, and no other", () => {
  assert.deepEqual(SETTING_KEYS, ["split_on", "read_photo_posts", "instagram_views_field", "paid_lag_days", "paid_restate_days", "transparent_clients"]);
  assert.match(String(value("pace_band", "0.2")), /^Refused: "pace_band" is not a setting/);
  assert.match(String(value("Split_On", "true")), /is not a setting/); // keys are exact
});

test("true or false for the two switches, whatever the capital letters", () => {
  assert.equal(value("split_on", "true"), true);
  assert.equal(value("split_on", " FALSE "), false);
  assert.equal(value("read_photo_posts", "True"), true);
  assert.match(String(value("split_on", "yes")), /takes true or false, not "yes"/);
  assert.match(String(value("split_on")), /takes true or false/);
});

test("the Instagram views field is one of the two Apify fields (S-Q1)", () => {
  assert.equal(value("instagram_views_field", "igplaycount"), "igPlayCount");
  assert.equal(value("instagram_views_field", "videoPlayCount"), "videoPlayCount");
  assert.match(String(value("instagram_views_field", "likesCount")), /videoPlayCount or igPlayCount/);
});

test("days are whole numbers within their range (S-Q2)", () => {
  assert.equal(value("paid_lag_days", "1"), 1);
  assert.equal(value("paid_lag_days", "0"), 0);
  assert.match(String(value("paid_lag_days", "15")), /from 0 to 14/);
  assert.match(String(value("paid_lag_days", "1.5")), /whole number/);
  assert.equal(value("paid_restate_days", "14"), 14);
  assert.match(String(value("paid_restate_days", "-1")), /from 0 to 90/);
});

test("transparent clients: a list of names, cleaned and sorted (S-Q3)", () => {
  assert.deepEqual(value("transparent_clients", '[" Demo Client ", "A Client", "Demo Client"]'), ["A Client", "Demo Client"]);
  assert.deepEqual(value("transparent_clients", "[]"), []);
  assert.match(String(value("transparent_clients", "Demo Client")), /a list of client names/);
  assert.match(String(value("transparent_clients", '[""]')), /a list of client names/);
});

test("A1: the audit line names the person who ran it under sudo, not the site's user", () => {
  assert.equal(whoRan({ SUDO_USER: "ian", USER: "kolreport" }), "vps: ian");
  assert.equal(whoRan({ USER: "asfa" }), "vps: asfa");
});

test("it says plainly what it did", () => {
  assert.equal(describe("split_on", { changed: true, old: false, value: true }, "kol_report_test"),
    "split_on: false to true (schema kol_report_test); one audit_log line written.");
  assert.equal(describe("split_on", { changed: false, old: true, value: true }, "kol_report"),
    "split_on: already true (schema kol_report); nothing changed, no audit_log line.");
});
