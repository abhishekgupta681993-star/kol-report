// What is kept of an Apify answer (lib/jobs/reading-fields.ts; step T-19, spec G7 and 3.5). Invented answers only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { AUTHOR_FIELDS, READING_FIELDS, keptAnswer } from "../../lib/jobs/reading-fields";
import { FULL_INSTAGRAM, FULL_TIKTOK, KEPT_INSTAGRAM, KEPT_TIKTOK } from "../tools/full-answers";

test("a full answer keeps only the fields the report uses, on both platforms", () => {
  assert.deepEqual(keptAnswer("tiktok", FULL_TIKTOK), KEPT_TIKTOK);
  assert.deepEqual(keptAnswer("instagram", FULL_INSTAGRAM), KEPT_INSTAGRAM);
});

test("the full invented answers hold every listed field, so the check above covers the whole list", () => {
  assert.deepEqual(Object.keys(KEPT_TIKTOK).sort(), [...READING_FIELDS.tiktok, "authorMeta"].sort());
  assert.deepEqual(Object.keys(KEPT_TIKTOK.authorMeta).sort(), [...AUTHOR_FIELDS].sort());
  assert.deepEqual(Object.keys(KEPT_INSTAGRAM).sort(), [...READING_FIELDS.instagram].sort());
});

test("a failed answer keeps its error; a list or an object under a listed name is dropped; nothing is added", () => {
  assert.deepEqual(keptAnswer("tiktok", { submittedVideoUrl: "u", errorCode: "POST_NOT_FOUND_OR_PRIVATE", error: "long text" }),
    { submittedVideoUrl: "u", errorCode: "POST_NOT_FOUND_OR_PRIVATE" });
  assert.deepEqual(keptAnswer("tiktok", { id: { a: 1 }, playCount: [1], authorMeta: { nickName: "Demo Person" } }), {});
  assert.deepEqual(keptAnswer("tiktok", { authorMeta: "text" }), {});
  assert.deepEqual(keptAnswer("instagram", { inputUrl: "u", error: "not_found", likesCount: null }), { inputUrl: "u", error: "not_found", likesCount: null });
});
