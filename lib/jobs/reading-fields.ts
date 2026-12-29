// The fields of an Apify answer the report uses (step T-19, audit finding A-10; spec G7 and 3.5): only these are kept
// in post_readings.raw. Everything else (display name, bio, avatar, caption, tagged people, other people's comments,
// and any field Apify adds later) is dropped before the reading is stored. A field the fetcher starts to read is added
// here and in db/trim-readings.sql; test:db fails when the two lists differ.
import type { Platform } from "./apify";

type Item = Record<string, unknown>;

export const READING_FIELDS: Record<Platform, string[]> = {
  tiktok: [
    "submittedVideoUrl", "errorCode", "id", "createTimeISO", "createTime",
    "playCount", "diggCount", "commentCount", "shareCount", "collectCount", "repostCount",
  ],
  instagram: [
    "inputUrl", "error", "shortCode", "ownerUsername", "timestamp",
    "videoPlayCount", "igPlayCount", "likesCount", "commentsCount",
  ],
};
/** Kept inside TikTok's authorMeta: the handle and the followers. */
export const AUTHOR_FIELDS = ["name", "fans"];

/** The listed fields that hold one plain value; a list or an object under a listed name is dropped too. */
function pick(from: Item, fields: string[]): Item {
  return Object.fromEntries(fields.filter((f) => from[f] !== undefined && (from[f] === null || typeof from[f] !== "object")).map((f) => [f, from[f]]));
}

/** What is stored of one answer. */
export function keptAnswer(platform: Platform, item: Item): Item {
  const kept = pick(item, READING_FIELDS[platform]);
  const author = item.authorMeta;
  if (platform === "tiktok" && author && typeof author === "object" && !Array.isArray(author)) {
    const a = pick(author as Item, AUTHOR_FIELDS);
    if (Object.keys(a).length) kept.authorMeta = a;
  }
  return kept;
}
