# RESEARCH BRIEF: Apify actors for daily post-level metrics (TikTok and Instagram Reels)

Prepared 16 December 2026 by researcher-internal for 04-kol-team (system build). Internal working research, not for clients.
All facts read on 16 December 2026. Main source is Apify's own public actor records (store pages, input schema, output dataset schema, README and pricing record of the latest build), read through Apify's public API (`GET https://api.apify.com/v2/acts/<owner>~<name>` and `.../builds/<buildId>`), which return the same definitions the store pages render. Builds read: tiktok-scraper 0.0.676 (built 15 December 2026), instagram-reel-scraper 0.0.691 (15 December 2026). Prices are in US dollars as Apify states them; no Rupiah conversion is made because no exchange rate was briefed.

**Question:** what must be sent to, and what comes back from, `clockworks/tiktok-scraper` and `apify/instagram-reel-scraper` (plus the alternatives) when a daily job fetches metrics for N given post URLs.

**Answer:**
1. TikTok: send `postURLs` (array of video links) and leave every download, comment, follower and AI option off. Each video comes back with exact-named counts `playCount`, `diggCount` (likes), `commentCount`, `shareCount`, `collectCount` (saves), `repostCount`, plus `isAd`, `isSponsored`, `authorMeta.fans` (followers). A dead or private post comes back as an error item with `errorCode` `POST_NOT_FOUND_OR_PRIVATE`.
2. Instagram Reels: send `username` (required; it takes direct reel URLs too). There is no `directUrls` field on this actor. Counts returned: `videoPlayCount`, `igPlayCount`, `fbPlayCount`, `likesCount`, `commentsCount`. No `videoViewCount`, no save count, no follower count. Shares only with paid add-on `includeSharesCount` (USD 0.004 to 0.007 per reel, paying plans only).
3. Both actors are pay per event with no platform usage charge. TikTok: USD 0.0037 (Free) to 0.0017 (Business tier) per result plus USD 0.001 per run start. Reels: USD 0.0026 to 0.0010 per reel plus USD 0.001 per run start.
4. Run asynchronously with `POST /v2/actors/<actor>/runs` plus a Base64 webhook, then read `GET /v2/datasets/<defaultDatasetId>/items`. The synchronous endpoint returns HTTP 408 after 300 seconds.
5. No actor returns reach, unique viewers, watch time or audience demographics. Confirmed against the full output schemas.

**Confidence:** Verified for field names, defaults and prices (read from the actors' own build records). Directional for behaviour on edge cases (not documented; needs a test run).

## A. Input: what to send

### A1. `clockworks/tiktok-scraper`: no field is required (`required: []`)

| Field (exact) | Default | Our value | Why |
|---|---|---|---|
| `postURLs` | none | array of video URLs | "Add the URLs of tiktok videos you want to scrape." |
| `resultsPerPage` | 1 | leave out (or 1) | Applies to hashtags, profiles, search; for `postURLs` it only caps related videos |
| `scrapeRelatedVideos` | false | **false** | When true, adds related videos (extra paid results) |
| `shouldDownloadVideos` | false | **false** | "This is a charged add-on" (event `video-download`) |
| `shouldDownloadCovers`, `shouldDownloadSlideshowImages`, `shouldDownloadAvatars`, `shouldDownloadMusicCovers` | false | **false** | Storage and run time; no separate charge event listed |
| `downloadSubtitlesOptions` | `NEVER_DOWNLOAD_SUBTITLES` | keep | Transcripts charged per started minute |
| `aiVideoDescription`, `aiVideoSummary` | false | **false** | Charged per video-second |
| `commentsPerPost`, `topLevelCommentsPerPost`, `maxRepliesPerComment`, `maxFollowersPerProfile`, `maxFollowingPerProfile` | none (prefill 0) | **0** | Each comment or follower row is a charged event |
| `scrapeAdditionalAuthorMeta` | false | false | Adds author createTime, roomId only |
| `proxyCountryCode` | `"None"` | `"None"` | Setting a country triggers the charged event "Add-on: Scrape as in country" (inference from the event name) |
| Date or likes filters (`oldestPostDateUnified`, `newestPostDate`, `leastDiggs`, `mostDiggs`) | none | leave out | "Optional charged filter" |

There is no `proxyConfiguration` field on this actor.

```json
{
  "postURLs": [
    "https://www.tiktok.com/@creator1/video/7500000000000000001",
    "https://www.tiktok.com/@creator2/video/7500000000000000002",
    "https://www.tiktok.com/@creator3/video/7500000000000000003"
  ],
  "scrapeRelatedVideos": false,
  "shouldDownloadVideos": false,
  "shouldDownloadCovers": false,
  "shouldDownloadSlideshowImages": false,
  "shouldDownloadAvatars": false,
  "shouldDownloadMusicCovers": false,
  "downloadSubtitlesOptions": "NEVER_DOWNLOAD_SUBTITLES",
  "commentsPerPost": 0,
  "proxyCountryCode": "None"
}
```

### A2. `apify/instagram-reel-scraper`: `username` is required

| Field (exact) | Default | Our value | Note |
|---|---|---|---|
| `username` | none (required) | array of reel URLs | "Add Instagram usernames, profile URLs, IDs, or direct reel URLs. Each item will be processed individually." |
| `resultsLimit` | none (prefill 25) | leave out | "This setting is ignored when scraping direct reel URLs." |
| `includeSharesCount` | false | true only if shares are wanted | "Available for paying users only. Upgrade to the Starter plan." Paid per reel |
| `includeTranscript` | false | **false** | Charged per started minute |
| `includeDownloadedVideo` | false | **false** | Charged per started 1 MB |
| `onlyPostsNewerThan`, `skipPinnedPosts`, `skipTrialReels` | none, false, false | leave out | Profile-feed options |

No `directUrls`, `proxyConfiguration` or `shouldDownload...` fields exist on this actor.

```json
{
  "username": [
    "https://www.instagram.com/reel/AAAAAAAAAAA/",
    "https://www.instagram.com/reel/BBBBBBBBBBB/",
    "https://www.instagram.com/reel/CCCCCCCCCCC/"
  ],
  "includeSharesCount": false,
  "includeTranscript": false,
  "includeDownloadedVideo": false
}
```

### A3. Alternatives (input in one line each)
- `clockworks/tiktok-video-scraper` (current name "TikTok Video Scraper", not deprecated): `postURLs` is **required**; same download options as A1; no comments, followers or filters. Simplest fit for "these URLs only".
- `apify/instagram-scraper`: `directUrls` (array; "/p/ for posts and comments, /reel/ for reels") plus `resultsType` (default `"posts"`; enum `posts, details, comments, reels, mentions, stories`) and `resultsLimit`.
- `apify/instagram-post-scraper`: `username` (required; "You can also paste the post URLs"), `dataDetailLevel` (default `detailedData`, "Detailed data are paid extra"; or `basicData`), `includeMusicData` (paid). Whether `basicData` still returns play counts: not stated.

## B. Output: fields of one result item

| What | TikTok (`tiktok-scraper` and `tiktok-video-scraper`) | Instagram Reel scraper |
|---|---|---|
| Post id | `id` (string) | `id`; also `shortCode`, `pk` |
| URL returned | `webVideoUrl`, canonical form `https://www.tiktok.com/@user/video/<id>`; your input echoed in `submittedVideoUrl` and `input` | `url`, shown as `https://www.instagram.com/p/<shortCode>/` even for reels in the README samples; your input in `inputUrl`; `redirectedFromUrl` when redirected |
| Author handle / id | `authorMeta.name` / `authorMeta.id` | `ownerUsername` / `ownerId` (also `ownerFullName`) |
| Follower count | `authorMeta.fans` | **not returned** (profile data needs `instagram-scraper` with `resultsType: "details"`, field `followersCount`) |
| Caption | `text` (and `textLanguage`) | `caption` |
| Published time | `createTime` (Unix seconds) and `createTimeISO` (ISO 8601, sample ends in `Z`, so UTC) | `timestamp` (ISO 8601, samples end in `.000Z`, UTC) |
| Duration | `videoMeta.duration` (labelled "Duration (seconds)") | `videoDuration` (seconds) |
| Plays / views | `playCount`: "Number of times the video has been viewed" | `videoPlayCount`: "Number of plays for video posts"; `igPlayCount`: "Instagram-specific play count"; `fbPlayCount`: "Number of Facebook plays". **No `videoViewCount`** in this actor's schema. Which one equals the "views" shown in the app: not stated |
| Likes | `diggCount` | `likesCount`; **-1 when the owner hides likes** (stated in the Post Scraper FAQ; a -1 example appears in the Reel scraper README) |
| Comments | `commentCount` | `commentsCount` |
| Shares | `shareCount` | `sharesCount` only with `includeSharesCount`; `reshareCount` also in the schema, but the Instagram Scraper schema calls it "Deprecated: always empty" |
| Saves | `collectCount` ("saved/bookmarked", view label "Bookmarks") | **not available** in any of the three Instagram actors |
| Reposts | `repostCount` | none (`sharesCount` is described as "shares/reposts") |
| Ad or sponsored | `isAd` ("sponsored advertisement"), `isSponsored` ("contains sponsored content"), `hasTikTokShopProduct` | `paidPartnership`, `sponsors`, `affiliate` |
| Music | `musicMeta.musicName`, `.musicAuthor`, `.musicId`, `.musicOriginal` | `musicInfo` (object, e.g. `artist_name`, `song_name`) |
| Hashtags | `hashtags` (array of objects with `name`) | `hashtags` (array of strings) |
| Post type | `isSlideshow`, `slideshowImageLinks` | `type` (Image, Video, Sidecar), `productType` (e.g. `clips`) |
| Error marker | error item with `url`, `input`, `error`, `errorCode` | `error` (e.g. `not_found`), `errorDescription`, `requestErrorMessages` |

**Exact or rounded:** neither actor says. The Instagram FAQ says counts are what a logged-out visitor sees, so they "can be higher" when logged in, and they are a snapshot at run time. All schema types are plain numbers, not strings like "1.1M".

## C. Running and reading through the Apify API v2

| Step | Method and URL |
|---|---|
| Start a run (async) | `POST https://api.apify.com/v2/actors/<owner>~<name>/runs` with the input JSON as body. Query: `timeout`, `memory` (power of 2, minimum 128), `maxItems`, `maxTotalChargeUsd`, `waitForFinish` (default 0, maximum 60 seconds), `webhooks`, `build` |
| Run and wait (sync) | `POST https://api.apify.com/v2/actors/<owner>~<name>/run-sync-get-dataset-items`. "If the Actor run exceeds 300 seconds, the HTTP response will return the 408 status code." Accepts `format` (json, jsonl, csv, xlsx...), `fields`, `clean` |
| Webhook | `webhooks` query parameter: "a Base64-encoded JSON array" of webhook objects (`eventTypes`, `requestUrl`) |
| Check a run | `GET https://api.apify.com/v2/actor-runs/<runId>` (page linked from docs, pattern not opened this session) |
| Read results | `GET https://api.apify.com/v2/datasets/<defaultDatasetId>/items` (docs say pass the `defaultDatasetId` from the run object) |
| Run statuses | `READY`, `RUNNING`, `SUCCEEDED`, `FAILED`, `TIMING-OUT`, `TIMED-OUT`, `ABORTING`, `ABORTED` |
| Cost of a run | run object fields `usageTotalUsd` and `chargedEventCounts` |

The docs now use `/v2/actors/`; the older `/v2/acts/` path still answered on 16 December 2026. Token: the two pages read do not say how to pass it (header or `token` query parameter); check the API authentication page. Defaults: TikTok scraper timeout 0 (no limit), memory 4,096 MB (allowed 1,024 to 16,384). Reel scraper timeout 20,000 seconds, memory 1,024 MB in run options (allowed 128 to 4,096; the build sets memory automatically from the input size).

## D. Pricing today (all pay per event; "not charged for the Apify platform usage")

Per 1,000 results, USD. Tiers are Apify's internal FREE / BRONZE / SILVER / GOLD. The Reel README ties FREE to the Free plan and BRONZE to Starter. Reading SILVER as Scale and GOLD as Business is an assumption.

| Actor | Primary event | FREE | BRONZE | SILVER | GOLD | Start fee per run | Price record since |
|---|---|---|---|---|---|---|---|
| tiktok-scraper | `result` | 3.70 | 3.00 | 2.30 | 1.70 | USD 0.001 (`actor-start`) | 18 August 2026 |
| tiktok-video-scraper | `result` ("Video") | 3.00 | 2.00 | 1.50 | 1.00 | none listed | 29 June 2026 |
| instagram-reel-scraper | `reel` | 2.60 | 2.30 | 1.40 | 1.00 | USD 0.001 | 11 March 2026 |
| instagram-scraper | `result` | 2.70 | 2.30 | 1.90 | 1.50 | none listed | 20 February 2026 |
| instagram-post-scraper | `post` + `post-details` (detailed data) | 1.70 + 1.00 | 1.50 + 0.80 | 1.30 + 0.70 | 1.00 + 0.60 | none listed | 7 October 2026 |

Add-ons to keep off (per unit, FREE to GOLD): TikTok video download, date filter, scrape-as-in-country, AI description or summary: 0.0013 to 0.0006 each; comment row 0.00125 to 0.0005; follower row 0.004 to 0.0015; transcript 0.048 to 0.027 per started minute. Reel: **shares count 0.007 / 0.006 / 0.005 / 0.004 per reel** ("Add-on: Shares count", Starter and above only); transcript 0.048 to 0.027 per started minute; video download 0.02 to 0.01 per started MB.

## E. Known limits and failure modes

- **Private or deleted (TikTok):** error item, `POST_NOT_FOUND_OR_PRIVATE` ("Post URL is gone or private"); `PROFILE_PRIVATE`. **Age or sensitive:** `POST_SENSITIVE` ("Post is flagged as sensitive content"). Whether error items are charged: not stated.
- **Private or deleted (Instagram):** "The scraper only works for public reels." Error item `error: not_found`, "Post does not exist" (schema example). Deleted-post handling is otherwise not described.
- **Region (TikTok):** `proxyCountryCode` is for "posts only available for some country" and is charged.
- **Photo posts (TikTok):** returned with `isSlideshow: true` and `slideshowImageLinks`; whether `playCount` is filled for them: not stated.
- **Instagram non-Reel posts:** the Reel scraper is documented for "direct reel URLs"; behaviour on `/p/` image or carousel links is not stated. Use `instagram-scraper` or `instagram-post-scraper` for those.
- **Hidden likes:** `likesCount` = -1. **Logged-out view:** counts can be lower than what a logged-in user sees.
- **Maximum URLs per run, rate limits:** not stated for any actor.
- **Reliability, last 30 days (Apify run stats):** tiktok-scraper 6,073,441 runs, 126,854 failed, 35,571 timed out (about 2.7% not succeeded). Reel scraper 2,616,292 runs, 404 failed, 7,269 timed out (about 0.3%). These figures cover all users and all input types, not URL-only runs.
- **Issues tab:** not read (gap).

## F. Reach, unique viewers, watch time, audience

**None of the five actors return any of these.** The full output schemas of tiktok-scraper and instagram-reel-scraper hold no reach, impressions, unique viewer, watch time, completion rate or audience demographic field. The alternatives' schemas were searched for count fields and show none either. TikTok README: the scrapers "do not extract any private user data, such as email addresses, gender, or location." These metrics come only from the creator's own insights (or an authorised platform API).

## Conflicts between sources
- Reel store header says "from $1.00 / 1,000 reels"; the README says USD 2.60 (Free) and 2.30 (Starter). Both are right: 1.00 is the GOLD tier.
- TikTok input schema: `resultsPerPage` default 1, store sample shows 3 or 100 (prefill). Irrelevant for `postURLs`.
- `reshareCount` is in the Reel and Post scraper schemas without a warning, but the Instagram Scraper schema says it is deprecated and always empty.

## Gaps
Which Instagram play field matches the app's "views"; whether counts are ever rounded; whether error items are charged; maximum URLs per run; behaviour of the Reel scraper on `/p/` links; how the API token is passed; issues-tab failure reports. **A five-URL test run per actor, compared with a logged-out browser view, settles all but the token question** (one more docs page).

## Budget used
8 of 10 web page reads (6 Apify store, schema and pricing pages, 2 API docs pages). Also 10 public Apify API JSON calls (actor and build records), which returned the store's own schema and pricing data. These are counted separately because the rendered pricing tabs showed no figures.

## Sources (all read 16 December 2026)
1. TikTok Scraper input schema, https://apify.com/clockworks/tiktok-scraper/input-schema
2. TikTok Scraper store page and README, https://apify.com/clockworks/tiktok-scraper
3. TikTok Scraper pricing tab, https://apify.com/clockworks/tiktok-scraper/pricing (figures not rendered)
4. Instagram Reel Scraper input schema, https://apify.com/apify/instagram-reel-scraper/input-schema
5. Instagram Reel Scraper store page and README, https://apify.com/apify/instagram-reel-scraper
6. Instagram Reel Scraper pricing tab, https://apify.com/apify/instagram-reel-scraper/pricing
7. Actor records (pricing, run options, stats): https://api.apify.com/v2/acts/clockworks~tiktok-scraper, .../clockworks~tiktok-video-scraper, .../apify~instagram-reel-scraper, .../apify~instagram-scraper, .../apify~instagram-post-scraper
8. Latest build records (input schema, dataset schema, README): https://api.apify.com/v2/acts/clockworks~tiktok-scraper/builds/Rbob1ubuJ7xyq0oVY ; .../apify~instagram-reel-scraper/builds/WMSzo9ZOktxCbfabi ; .../clockworks~tiktok-video-scraper/builds/ocWqqHy2SwlcO7ksW ; .../apify~instagram-scraper/builds/MfjebE9Q4kpQ5ln21 ; .../apify~instagram-post-scraper/builds/neQqxNBNWvoYX2DRV
9. Apify API, Run Actor synchronously and get dataset items, https://docs.apify.com/api/v2/act-run-sync-get-dataset-items-post
10. Apify API, Run Actor, https://docs.apify.com/api/v2/actors-runs-post
