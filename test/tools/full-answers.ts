// Two invented Apify answers in full, with the personal fields a real answer carries and the report must not keep
// (step T-19), and what is kept of each. Every person, handle and address is invented.
export const PERSONAL = "Demo Person"; // appears in every field that must go

export const KEPT_TIKTOK = {
  submittedVideoUrl: "https://www.tiktok.com/@tt_alpha/video/7450000000000000001", errorCode: null, id: "7450000000000000001",
  createTimeISO: "2027-01-08T05:00:00.000Z", createTime: 1799384400, playCount: 1000, diggCount: 90, commentCount: 8,
  shareCount: 7, collectCount: 6, repostCount: 5, authorMeta: { name: "tt_alpha", fans: 12345 },
};
export const FULL_TIKTOK = {
  ...KEPT_TIKTOK,
  authorMeta: {
    ...KEPT_TIKTOK.authorMeta, id: "1", nickName: PERSONAL, signature: `Bio of ${PERSONAL}`, avatar: `https://img.example/${PERSONAL}.jpg`,
    originalAvatarUrl: `https://img.example/${PERSONAL}.jpg`, bioLink: `https://bio.example/${PERSONAL}`, verified: false, heart: 99,
  },
  text: `Caption by ${PERSONAL}`, webVideoUrl: "https://www.tiktok.com/@tt_alpha/video/7450000000000000001", mentions: [`@${PERSONAL}`],
  detailedMentions: [{ nickName: PERSONAL }], comments: [{ text: `Hello from ${PERSONAL}` }], error: `Text about ${PERSONAL}`,
  musicMeta: { musicAuthor: PERSONAL }, aFieldApifyAddsLater: PERSONAL,
};

export const KEPT_INSTAGRAM = {
  inputUrl: "https://www.instagram.com/reel/DmoC005xyz", error: null, shortCode: "DmoC005xyz", ownerUsername: "ig_charlie",
  timestamp: "2027-01-08T12:00:00.000Z", videoPlayCount: 2000, igPlayCount: 2060, likesCount: 150, commentsCount: 12,
};
export const FULL_INSTAGRAM = {
  ...KEPT_INSTAGRAM,
  type: "Video", ownerFullName: PERSONAL, ownerId: "2", caption: `Caption by ${PERSONAL}`, taggedUsers: [{ full_name: PERSONAL }],
  coauthorProducers: [{ username: PERSONAL }], firstComment: `Hello from ${PERSONAL}`, latestComments: [{ ownerUsername: PERSONAL, text: "Hi" }],
  displayUrl: `https://img.example/${PERSONAL}.jpg`, locationName: `House of ${PERSONAL}`, aFieldApifyAddsLater: PERSONAL,
};
