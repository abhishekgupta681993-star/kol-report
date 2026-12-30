# KOL Reporting: metric register

Version 0.23, 29 December 2026 (0.23: K32, the Unchecked mark is hidden until the weekly check exists, step T-19); 0.22, 29 December 2026 (0.22: words only, K10 and K39, step T-21); 0.20, 29 December 2026 (0.20: part 2.7, what the ad load carries is read from all of the platform's rows, step T-18; no figure changes; 0.19 is step T-17, on its own branch); 0.18, 29 December 2026 (0.18: part 2.7, campaigns not yet stored, step T-16; no figure changes); 0.17, 29 December 2026 (0.17: K05 and K06, whether a piece is boosted is read from LinkTrace, step T-15; no figure is worked out differently); 0.16, 23 December 2026 (0.16: K06, a boost planned in LinkTrace counts as organic until its ad is marked as set up, step 4h-10); 0.15, 18 December 2026, written by Abhishek's Claude (build manager) on Abhishek's instruction of the same day:
keep the logic of every dashboard figure, its source and how it is worked out, so that every assumption can be checked
later and fixed where the data does not match.

How this file works:

- One row per figure a screen shows. The build rules live in `docs/SPEC-DATA-JOBS.md` (rule numbers such as M4 point
  there); this register says the same in plain words, adds what each figure rests on, and records how far it has been
  checked. Spec rule G16: a change that changes a figure changes this file in the same commit.
- **Test value** is the figure for the invented campaign MP-2701-901 on 14 January 2027, from `test/KNOWN-TOTALS.md`
  and `test/seed/test-campaign.json` (Demo data).
- **Status**, one of:
  - Assumed: written, not yet tested.
  - Source checked: the data the figure is built from matched the platform's own figures (check, date); the site's
    own figure is not yet checked.
  - Test match: the build gives the test value on invented data (ticked in step 4a-1).
  - Checked live: matched an independent figure on a real campaign (who, when, against what).
  - Wrong: a check failed; the fix is in the change log.
  - To decide: the rule is not settled; it is not built until it is.
- **Rests on** names the assumptions in part 3 of this file (V1, V2, ...) and in the spec (O1, O2, ...).

## 1. What each platform counts as a view

The figures below rest on these definitions. Each is labelled with its source and how strong the source is. Found by
a research brief and live checks on the TikTok and Meta connectors, 17 December 2026.

| What | Platform | What it counts | Source | Strength |
|---|---|---|---|---|
| Post views (Studio, Accounts API) | TikTok, organic post | A play longer than 0 seconds, counted once per impression session; replays in the same session not added; a swipe away and back counts again. It is the total of organic and paid views | TikTok API for Business, Accounts API post list field definitions | Strong |
| Paid views on the post | TikTok | Views from Spark Ads (a boost of the creator's own post) are credited to the organic post. Ads that run as a separate ad post (not Spark) are not | TikTok Ads help, About Spark Ads (updated June 2026) | Strong |
| Public view count (`playCount` in Apify) | TikTok | Apify says only "number of times the video has been viewed". No source says whether it equals the Studio figure, or counts thumbnail displays | Apify `clockworks/tiktok-scraper` output schema; TikTok developer docs, video object | Weak |
| Video views (`video_play_actions`) | TikTok Ads | Plays started, once per impression, replays excluded | TikTok Ads help, Video play metrics (updated November 2025) | Strong |
| 1-second views | TikTok Ads | **Does not exist.** `video_watched_1s` is refused by the API ("Invalid metric fields") | Live API call, 17 December 2026 | Strong |
| 2-second views (`video_watched_2s`) | TikTok Ads | Plays of at least 2 seconds per impression session | TikTok Ads help | Strong |
| 6-second views (`video_watched_6s`) | TikTok Ads | At least 6 seconds, or the whole video if shorter, or an engagement in the first 6 seconds | TikTok Ads help | Strong |
| 6-second focused views (`engaged_view`) | TikTok Ads | At least 6 seconds, or in full if shorter, or an interaction (like, follow, share, click) in the first 6 seconds | TikTok Ads help; live API call | Strong |
| 15-second focused views (`engaged_view_15s`) | TikTok Ads | The same rule at 15 seconds | TikTok Ads help; live API call | Strong |
| Quartiles (`video_views_p25` to `p100`) | TikTok Ads | Plays reaching 25%, 50%, 75%, 100% of the length | TikTok Ads help | Strong |
| Video plays (`video_play_actions`) | Meta Ads | Plays started, once per impression, replays excluded | Meta Ads field catalogue | Strong |
| ThruPlay | Meta Ads | Played to the end, or for at least 15 seconds | Meta Ads field catalogue | Strong |
| Views | Instagram, in the app | Plays of at least 1 millisecond, plus photos and text on screen. Includes ad views of the post | Meta Business help; Instagram help | Strong |
| `views` and `total_views` | Instagram API | `views` is organic only; `total_views` adds boosted and ad views | Meta for Developers, Instagram media insights | Strong |
| `videoPlayCount`, `igPlayCount` | Instagram via Apify | "Plays for video posts" and "Instagram-specific play count". Apify does not say which equals the app's Views | Apify `instagram-reel-scraper` output schema | Weak |

Live shares from two of our TikTok ad accounts, 1 to 16 December 2026 (a beverage brand and a cereal-drink brand):
plays started were 99.0% and 98.7% of ad impressions; 2-second views 70.6% and 67.0%; 6-second views 41.3% and 30.7%;
6-second focused views 37.8% and 27.5%. Because the TikTok feed plays a video the moment it is on screen, plays started
are almost the same as times shown.

## 2. The figures

### 2.1 Views and the split

| # | Figure | Shown where | Source | How it is worked out | Empty when | Rests on | Test value | Status |
|---|---|---|---|---|---|---|---|---|
| K01 | Total views of a piece | Piece table | Apify: TikTok `playCount`; Instagram the field named in setting `instagram_views_field` (`videoPlayCount` today). Else the creator's day 7 or day 14 screenshot (Pieces AF, AH). Stored in `post_readings.views`, then `piece_daily.views_total` | The latest good reading on or before the day (not flagged `other post`). Screenshot views only where no reading exists at all, from day 7 or day 14 (M3). A story has none | No reading and no screenshot due | V1, V3 | C001: 480,000 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K02 | Views source label | Piece table | `piece_daily.views_source` | `Fetched`, `Creator screenshot` or `Not yet in` (M3) | Never | | C001: Fetched | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K03 | Views achieved (total) | Campaign tiles, curve, pace | Sum of K01 over the pieces in the sums, `campaign_daily.impressions` (the column keeps its old name) | Sum of the pieces' total views that day; organic + paid + not split always equals it (M10). The screens call this **views**, never impressions: it is the posts' own view counts (plays started) added up, organic and paid together, not ad impressions (Abhishek's review, 17 December 2026) | No piece has views yet | V1, V3, V4 | 1,516,000 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K04 | Views target | Campaign tiles | Social plan N8, `campaigns.impressions_target` (the column keeps its old name) | As typed | Cell empty | | 2,000,000 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K05 | Paid views (1-second) of a piece | Piece table, campaign tiles | `paid_ad_daily.views_1s` from Ian's load: Meta video plays; TikTok the field named in V2 | Sum over the piece's matched ads to date; Meta rows with Instagram placement only (M4). Boosted is LinkTrace's decision, else Pieces AB (spec 0.15) | No total views; or, for a piece boosted or with a matched ad: split off, day after the platform's `complete_to`, Meta without placement, boosted with no ad found, or check. A piece not boosted with no matched ad shows 0 (M4, G5) | V2, V4, O3, O5, O9 | 302,000 (C001: 272,000) | Source checked (A1, 2k-2, 17 December 2026: TikTok `video_play_actions` equal on 5 ads, Meta video plays within 0.03% on 4); Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K06 | Organic views | Piece table, campaign tiles, top and weakest three | Worked out, `piece_daily.views_organic`, `campaign_daily.views_organic` | Total views less paid views, only when the paid figures cover that day. Below 0: not shown, marked Check, issue `organic_below_zero` (M4). A piece marked Boosted in LinkTrace with no ad yet, not yet marked "Yes, set up" there: organic equals total, chip "Boost planned" (M4, spec 0.13; only where LinkTrace's view carries the set-up mark). Boosted is LinkTrace's decision, else Pieces AB (spec 0.15). Campaign: sum over pieces whose split is known (M10) | As K05; a piece not boosted with no matched ad shows organic = total views, split on or off (M4) | V1 to V4 | 709,000 (C001: 208,000) | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K07 | Not split | Campaign tiles | `campaign_daily.views_not_split` | Total views less organic less paid: boosted pieces whose paid figures are not in yet, or with no ad found (M10) | No impressions | | 505,000 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K08 | Organic share | Campaign tiles, against Social plan I9 (at least 20%) | `campaign_daily.organic_share` | Organic views / (organic + paid views), over pieces whose split is known (M13; Abhishek, 17 December 2026). Not split views are left out of both sides | No organic views | | 0.7013 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K09 | Paid 6-second focused views (TikTok) | Campaign tiles, against Social plan N11 | `paid_ad_daily.views_6s` from Ian's `focused_6s`: TikTok's 6-second focused view (`engaged_view`) | Sum over matched TikTok ads to date; shown apart, never added to the views (M4); planned against K38 | No piece posted (0 while no posted piece has a matched ad: M4 sums these whatever the state) | V6 | 75,500 | Source checked (A1, 17 December 2026; the one low TikTok account matched exactly after the full reload, 2k-2) |
| K10 | ThruPlays (Meta) | Campaign tiles | `paid_ad_daily.thruplays` | Sum over matched Meta ads, Instagram placement; shown apart (M4); plan: K39 | No piece posted (0 while no posted piece has a matched ad: M4 sums these whatever the state) | O9 | 54,000 | Source checked (A1, 17 December 2026) |
| K11 | Ad impressions | Campaign tiles | `paid_ad_daily.impressions` | Sum over matched ads; shown apart, never added | No piece posted (0 while no posted piece has a matched ad: M4 sums these whatever the state) | | 1,320,000 | Source checked (A1, 17 December 2026; the one low TikTok account matched exactly after the full reload, 2k-2) |
| K12 | Screenshot views, day 7 and day 14 | Piece table, beside the fetched figure | Pieces AF, AH | Shown as typed, as a check; used in K01 only where no reading exists (D7) | Not typed | V1 | C021: 33,000 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |

### 2.2 Engagements

| # | Figure | Shown where | Source | How it is worked out | Empty when | Rests on | Test value | Status |
|---|---|---|---|---|---|---|---|---|
| K13 | Engagements, total | Piece table | Apify: TikTok likes + comments + shares + saves (reposts apart); Instagram likes + comments. Screenshot: Pieces AG, AI | From the same reading as K01. Instagram labelled "likes and comments only". Screenshot views bring the screenshot's engagement figure (M5) | No total views; Instagram likes hidden | | C001: 26,600 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K14 | Engagements, paid | Piece table, tiles | `paid_ad_daily` likes, comments, shares (Ian's new fields) | From matched ads to date: TikTok likes + comments + shares (TikTok reports no saves), Meta likes + comments (M5), only when the piece is paid in (0 when not boosted) | As K05 | O5, V9 | 3,241 | Source checked (A1, 2k-2, 17 December 2026: likes and comments on both platforms, shares on TikTok; Meta likes are post reactions of every kind; Meta shares not checkable per ad through the connector); Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K15 | Engagements, organic | Piece table, tiles | Worked out | Total less paid, only when not boosted or paid in; below 0 left empty (M5). On TikTok it includes saves by paid viewers | As K06 | V9 | 44,319 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K16 | Engagements, blended | Tiles | Worked out | Organic + paid (M10) | Both empty | | 47,560 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K17 | Engagement rate, organic | Tiles, against Campaign B45 | Worked out | Organic engagements / organic views, over pieces whose engagements count (not likes hidden) and whose split is known (M7) | Denominator 0 or empty | | 0.0793 (target 0.05) | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K18 | Engagement rate, paid | Tiles | Worked out | Paid engagements / paid views, same pieces, paid in only (M7) | As K17 | V2, V9 | 0.0107 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K19 | Engagement rate, blended | Tiles | Worked out | (Organic + paid engagements) / (organic + paid views) of those pieces (M7) | As K17 | | 0.0552 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |

### 2.3 Money

| # | Figure | Shown where | Source | How it is worked out | Empty when | Rests on | Test value | Status |
|---|---|---|---|---|---|---|---|---|
| K20 | Creator spend | Tiles (Netlink staff; brand team only for transparent clients) | Pieces AJ (client cost), `piece_daily.creator_cost_rp` | Each piece's agreed client cost spread evenly over the days from its posting day to the campaign's last day: on a day, the fee times the days elapsed since posting (counting both) over the days from posting to the last day; 0 before posting; the whole fee from the last day on (M6, step 2j-6, Abhishek 17 December 2026) | No piece posted | | Rp 29,828,221.79 (14 January) | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K21 | Paid spend | Tiles | `paid_ad_daily.spend_rp` | Sum over matched ads to date, whatever the split state (M4) | No piece posted (0 while no posted piece has a matched ad: M4 sums these whatever the state) | O1 | Rp 24,700,000 | Source checked (A1, 17 December 2026: equal on 9 ads); Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K22 | Cost per view, organic | Tiles | Worked out | Creator cost of pieces whose organic views are known / organic views (M8) | Denominator 0 or empty | V1 | Rp 25.81 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K23 | Cost per view, paid | Tiles | Worked out | Paid spend of pieces with paid in / paid views (M8) | As K22 | V2, O1 | Rp 50.00 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K24 | Cost per view, blended | Tiles | Worked out | (Creator spend + paid spend) / total views, all pieces (M8) | As K22 | V1, O1 | Rp 35.97 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K25 | Cost per 6-second focused view | Tiles, against Social plan N (planned cost per view) | Worked out | TikTok paid spend / paid 6-second views (M8) | As K22 | V6, O1 | Rp 200.00 | Assumed |
| K26 | Cost per ThruPlay | Tiles | Worked out | Meta paid spend (Instagram placement) / ThruPlays (M8) | As K22 | O1, O9 | Rp 177.78 | Assumed |

### 2.4 Progress and trust

| # | Figure | Shown where | Source | How it is worked out | Empty when | Rests on | Test value | Status |
|---|---|---|---|---|---|---|---|---|
| K27 | Time elapsed | Pace line | Campaign B40, B42 | (Day - start + 1) / (end - start + 1), at most 1 (M9) | Before start | | 0.7143 | Assumed |
| K28 | Goal elapsed | Pace line | Worked out | Views / views target (M9); the lens chooses which views and which target (K40) | No views | | 0.7580 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K29 | Pace and status | Header, pace line | Worked out; band from Social plan I10 | Goal elapsed / time elapsed; on pace within the band (0.90 to 1.10), else ahead or behind; before start "not started"; empty while views are unknown (M9) | No views | | 1.0612, on pace | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K30 | Pieces posted of planned | Header | `campaign_daily.pieces_posted`, `pieces_planned` | Matched pieces not dropped on that day (before `dropped_on`); posted on or before the day (3.11) | Never | | 14 of 15 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K31 | Paid figures complete to | Header | `paid_loads.complete_to` per platform; `campaign_daily.paid_complete` | Newest load's day less `paid_lag_days`, capped at the latest day that has rows for every account carrying our ads (P6, O10). A test campaign uses its own campaign_daily (spec 13.3) | No load yet | O2, O3, O10 | Test copy header (seed campaign_daily, spec 13.3): 13 January 2027. paid_loads after the third morning of the job tests: TikTok 14 January, Meta 13 January 2027 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K32 | Unchecked mark | Nowhere for now (step T-19): hidden for staff and the brand team until the weekly check button exists; switch `WEEKLY_CHECK_ON` in `lib/weekly-check.ts`. Then: beside the figures and in Readings by day | `weekly_checks` | On until KOL operations marks that week checked (M11) | While the switch is off | | Hidden; all unchecked with the switch on (test:db) | Test match while it was shown (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K33 | Top three and weakest three pieces | Every level above content | `v_piece_now`; rule in `lib/figures.ts` topAndWeakest | Pieces in the sums with organic views and planned views above 0 (Pieces I), ranked by organic views / planned views, ties by content code. Top: the first three. Weakest: the last three, shown only when at least four pieces qualify, so no piece is in both lists (written in step 2j-2) | No piece with organic views and a plan | V1 | Top C003 88%, C004 70%, C001 69%; weakest C021 13%, C002 53%, C006 60% | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K35 | Platform target and pace | Tiles and table at platform level | `v_by_platform.platform_target` | The campaign views target (K04) shared out by each platform's planned views: its pieces' planned views plus its paid lines' planned 1-second views (Social plan). The platforms' targets add up to the campaign's, so platform paces sit either side of the campaign pace. Plan to date and pace as K27 to K29. Mockup v0.1 added the planned views without sharing out, which on the test data gives 5,600,000 against a 2,000,000 target and shows every platform behind (proposed in step 2j-2; approved by Abhishek, 17 December 2026) | No plan for any platform | | TikTok 1,107,143 (pace 1.0470), Instagram 892,857 (pace 1.0788) | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K36 | Planned cost per view | Cost per view tile, campaign level and above | `campaigns` creator_budget_rp, paid_budget_rp, impressions_target | (Creator budget + paid budget) / views target, over the campaigns selected, to date only (not in a date range, K37); the chip shows the blended cost per view (K24) against it, lower is better. Not shown at platform, creator or content level (proposed in step 2j-2; approved by Abhishek, 17 December 2026; the mockup used a plan to date) | No budget or target | O1 | Rp 50.00 (blended Rp 35.97 on 14 January is 28.1% below) | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K37 | Cost per view in a date range | Cost per view tile and tables, when a range is chosen | Worked out from f_piece_range | Creator spend in a range is each fee's share of the range's days (R5, K20): the running total on the end day less the day before the start. So every range with a live piece carries creator spend and organic cost per view is always worked out the same way. The plan (K36) is not compared inside a range, because it spreads the budget over the whole campaign. Decided by Abhishek, 17 December 2026: reading B, each fee from its posting day ("B is more accurate"), not all fees from the campaign's first day | As K22 to K24 | O1 | 13 to 14 January: creator spend Rp 11,585,889.13; organic Rp 30.63 (Rp 5,849,417.25 / 191,000), paid Rp 50.00, blended Rp 39.42 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K38 | TikTok paid 6-second plan | Organic, paid and blended card, beside K09 | `campaigns.paid_6s_target` (Social plan N11); at platform level `paid_lines.planned_views_6s` | The whole target is shown as "of 400K"; the plan to date (or in the range) is the target times the share of the campaign's days elapsed (or inside the range), as K27; the bar and percentage compare K09 with that plan (Abhishek's review, 17 December 2026) | No 6-second target | V6 | 75,500 of 400,000; plan to date 285,714; 26% | Assumed |
| K39 | Meta ThruPlay plan | Organic, paid and blended card, beside K10 | `campaigns.thruplay_plan` (Social plan AA62, workbook v0.8: the planned ThruPlays of the Instagram paid lines, the figure the workbook's own Report B44 shows); at platform level `paid_lines.planned_thruplays`. `campaigns.paid_thruplay_target` (N12, paid 1-second views x the ThruPlay rate I12) is stored beside it | As K38: the whole plan shown as "of 325K"; the plan to date (or in the range) is the plan times the share of the campaign's days elapsed (or inside the range); the bar and percentage compare K10 with it (Abhishek's decision, 18 December 2026, Change log row 74; spec 0.9, 3.1) | No plan at that level (AA62 empty, a single creator or piece, or a v0.6 or v0.7 workbook): "no ThruPlay plan to compare with", no comparison | O9 | 54,000 of 325,000; plan to date 232,143 (23.3%); 13 to 14 January 9,000 against a range plan of 46,429 (19.4%) (KNOWN-TOTALS section 8, step 2j-7; the v0.7 test campaign has none) | Assumed |
| K40 | The lens: Overall, Organic, Paid, Blended | Selector at top right; tiles, chart, tables | Worked out | Overall: total views against the views target (K04), with organic, paid and blended side by side. Organic: organic views (K06) against the organic views target (`campaigns.organic_views_target`), shared out to platforms by their pieces' planned views. Paid: paid 1-second views (K05) against the paid views target (`campaigns.paid_views_target`), shared out to platforms by their paid lines' planned views; creators and pieces have no paid target. Blended: total views, with blended engagement rate and cost per view. Engagement rate and cost per view follow the lens (K17 to K19, K22 to K24); organic share is shown in every lens (Abhishek's review, 17 December 2026). At creator and content level the first tile compares organic views with planned views in the Overall, Organic and Blended lenses, because the plan (Pieces I, KOL grid) is in organic views; total views show on the line beneath it; the Paid lens shows paid views with no target (step 2j-4) | As the figure chosen | | Organic, 13 to 14 January: 191,000 of 400,000, plan 57,143 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |
| K41 | Top creators | Brand, client and all-clients levels | f_piece_range grouped by creator | The ten creators with the most views of the lens over the chosen range (whole campaign when none), across the campaigns selected; one row per creator account and platform; columns as the next-level table (Abhishek's review, 17 December 2026) | No creator with views in the range | V1 | Whole campaign: tt_alpha 670,000, ig_charlie 628,000, tt_bravo 158,000, ig_delta 60,000 | Test match (4a-1, 18 December 2026: the test copy at d2721b6, walk-test-copy.js and check-screens.py, 1,084 figures, 0 differ) |

### 2.6 A date range (step 2j-5)

A date range (the pill under the title, presets counted back from the latest day with figures, or a custom range) keeps
the level path, Live or All campaigns, and the lens. Campaigns that do not run during the range drop out. Every figure
is then counted between the two days by `f_piece_range` (db/migrations/003_range.sql), which with no range gives the
to-date figures exactly; test:db checks both, and test/KNOWN-TOTALS.md section 7 holds the 13 to 14 January totals.

| Rule | In plain words |
|---|---|
| R1 | The range ends on its last day or on the campaign's latest day with figures, whichever is earlier. The plan in a range is the target times the share of the campaign's days inside it (K27 at the end less K27 on the day before the start) |
| R2 | A piece's figures in the range are its running totals on the end day less its running totals on the day before the start. A piece posted on or after the start counts from 0 |
| R3 | A piece posted before the start with views on the end day but no reading on the day before the start is counted from 0 and marked; the screen says "N counted from posting", because its figures include days before the range |
| R4 | Organic, paid and engagement figures count only when they are known on both days; otherwise the piece's views in the range are not split |
| R5 | Creator spend is a running total like the others: each fee is spread from its posting day to the campaign's last day (K20), so the range takes the end day's total less the day before the start; a piece posted inside the range counts from 0 (step 2j-6, K37) |
| R6 | Paid spend, 6-second views, ThruPlays and ad impressions are differences of running totals, as R2 |
| R7 | At creator and content level, pace in a range counts only the pieces posted inside the range, against their planned views; a piece posted earlier has no pace there. Top and weakest pieces (K33) rank organic views gained in the range against planned views |

### 2.7 What is in today and Needs attention (step 2j-3)

These are not figures but they decide whether the figures can be trusted, so their rules are kept here. The views are in
db/migrations/004_attention.sql; test:db checks them on the invented campaign.

| Part | Where | In plain words |
|---|---|---|
| Run strip | Under the title, every level, everyone | One item per morning job: Sheet reader, Apify, Views ready, Ian's ad load, Paid copier, Organic split ready. Green when the job ran today (WIB) and did all its work; amber otherwise, with the reason (for example "13 of 14 links answered; job skipped"). Views ready is green when views reach yesterday; Organic split ready when paid figures reach the same day as views. At all clients the sheet reader counts the sheets read today of LinkTrace's live campaigns, stored or not; below that, the live campaigns chosen (T-16) |
| What is in today | How it works page, staff; the detail of a source that loaded for admins; each job's detail line for all staff, addresses, logins and keys masked (T-16) | One row per source: the workbook of each live campaign, each other workbook not read with its reason, the campaigns with no sheet linked, LinkTrace codes and links, Apify for TikTok and Instagram, Ian's ad load for TikTok and Meta (including whether it carries 1-second views and, for Meta, placement, read from all of the platform's rows, not only our ads; spec P6), ad names, the merge and nightly checks, this dashboard. A check mark when it loaded; a callout saying what is missing and who acts when it did not |
| Needs attention | Bottom of every level, staff only | Every open issue of the campaigns in view (spec part 8) plus every ad not yet matched to a piece, narrowed to the platform, creator or piece chosen. Each line names who acts and what to do, with a link to the piece. Urgent first, then things to fix, then things to know. At all clients also the issues of campaigns not yet stored, by code and with no link (T-16). The screen adds its own lines: behind plan, organic share under its minimum, organic engagement rate under target, (the week not yet checked is hidden with K32, step T-19) and paid figures not yet in for the latest day |
| Who acts | `v_needs_attention.who` | As spec part 8: the KOL Planner, KOL Executive, Digital Planner, Digital ops or workbook owner by kind; data checks C4 and C5 (subjects `C4 TikTok`, `C5 Meta` and so on) to Ian, other data checks to Thalia; a dropped piece and data check C7 are for information only |

### 2.5 Proposed, not built

| # | Figure | Why it is not built | Needs |
|---|---|---|---|
| K34 | Organic 6-second views | Not needed on the screens (Abhishek, 17 December 2026). For planning, the team assumes organic 6-second views are 65% of organic 1-second views; this is an estimate and may change. Recorded here only; no figure is worked out from it | Nothing unless a screen needs it |

## 3. Assumptions to check

| # | Assumption | What it changes | How to check | Who | Status |
|---|---|---|---|---|---|
| V1 | TikTok's public view count (Apify `playCount`) is TikTok's own view figure: plays started, once per impression session, organic plus Spark paid. Abhishek's experience is that it reads higher than the creator's Studio screenshot; no source confirms or explains that yet | K01, K03, K06, every cost per view | Friday: 3 to 5 TikTok posts read by Apify and, the same hour, by TikTok's own API (the Accounts API `video_views`, which needs the post's owner to connect the account to the TikTok Social connector); for a boosted one, the Spark ad's plays started from the ads API. Studio screenshots are not expected to match exactly | Thalia, in Friday's real-link test; Abhishek decides | Open |
| V2 | Settled by Abhishek, 17 December 2026: TikTok paid views are loaded as `video_play_actions` (plays started), which counts the same way as the organic view count | K05, K06, K18, K23 | Ian's 1b-1 answer (Change log row 13, 17 December 2026): today's "views" column is 2-second views on TikTok and video plays on Meta. So TikTok needs `video_play_actions` added as `views_1s`; the API offers it. Subtracting 2-second views from a play count would overstate organic by roughly 30% of the paid plays (2-second views were 67% to 71% of plays started in two of our accounts) | Ian, step 2d-1 | Settled; waiting for the load |
| V3 | Instagram: `videoPlayCount` equals the app's Views | K01, K03 | 3 to 5 known reels: `videoPlayCount` and `igPlayCount` against the Views in the app | Thalia, Friday (2i-3); setting `instagram_views_field` | Open (already planned) |
| V4 | Every paid view of a boosted piece is inside that post's public view count, so organic = total less paid | K05, K06 | TikTok: true for Spark Ads, false for ads that run as a separate ad post. Instagram: boosts and partnership ads appear in the post's Views; ads run as a separate post do not. Kristian confirms how KOL boosts are bought; Ian whether the load says the ad type | Kristian, Ian | Open |
| V5 | Meta video plays and Instagram Views count the same thing (a play started) | K05, K06 for Instagram | Settled by source (part 1) | | Settled |
| V6 | Ian's `focused_6s` is TikTok's 6-second focused view (`engaged_view`), not `video_watched_6s` | K09, K25 | Abhishek confirmed, 17 December 2026; the API check 2k-1 confirmed the column holds `engaged_view`. The two differ by a few points (37.8% against 41.3% of impressions in one account) | Abhishek | Settled |
| V7 | Organic share is organic / (organic + paid) | K08 | Abhishek, 17 December 2026 | Abhishek | Settled |
| V8 | An organic 6-second figure | K34 | Not needed on the screens (Abhishek, 17 December 2026) | | Closed |
| V9 | Saves by paid viewers on TikTok count as organic, because TikTok's ad report has no saves metric | K14, K15, K17, K18 | Small on test data (73 of 47,560 engagements). If it matters, TikTok saves can be left out of the total as well | Abhishek | Open, built as written |

The spec's own open assumptions (O1 spend before tax, O2 the ad day, O3 when a load is complete, O5 Ian's new fields,
O6 which loads hold creative rows, O7 photo posts, O9 Meta placement) stay in part 10 of the spec and are named in
"Rests on" above.

## 4. TikTok's own API instead of Apify: what was checked (17 December 2026)

| Route | What it gives | Can it replace Apify for creators' posts? |
|---|---|---|
| TikTok ads connector (Marketing API), our ad accounts | Paid figures per ad: spend, impressions, plays started, 2-second, 6-second, focused views, quartiles, likes, comments, shares. The Spark Ads list gives each authorised post's id, caption, video length and permission dates (30 days, then expired), but **no view, like or comment counts** of the post | No: paid only. Already the source of Ian's load |
| TikTok Social connector (Accounts API) | For one TikTok account that has logged in to our app: per post `video_views`, `reach`, likes, comments, shares, favorites (saves), average watch time, full-video rate and the retention curve (which would give a measured organic 6-second share). Some figures arrive 24 to 48 hours late | Only for creators who log in and authorise our app, one by one. Today it is connected to Abhishek's personal account (no videos). TikTok has required an access application for this permission since 20 March 2026 |

Verdict for the launch on 22 December 2026: keep Apify for TikTok and Instagram. A creator authorisation route (in the creator's contract) is a later improvement for TikTok, with Apify kept as the fallback.

## 5. How each figure is checked against real numbers

The checks are defined in `docs/SPEC-DATA-JOBS.md` part 14. A passed check moves the figures it covers to Checked
live, with the date; a failed one to Wrong.

| Check | When | Figures it covers |
|---|---|---|
| A1 Paid copy against TikTok's and Meta's APIs | 2k-1, 2k-2 (Fri 18 Dec); weekly (8-1) | K05, K09, K10, K11, K14, K21, K23, K25, K26, K31 |
| A2 Apify against the app and TikTok's API | 2i-2 (Fri 18 Dec); weekly | K01, K03, K12, K13; assumptions V1, V3 |
| A3 Weekend runs on a running campaign against the workbook, Apify and staging | 4a-4 (Mon 21 Dec) | K01 to K08, K13 to K24, K27 to K30 |
| A4 First live campaign | 6b-1 (Tue 22 Dec) | All figures shown for it |
| C1 to C7 Nightly checks inside the merge | Every night from go-live (4b-5) | C1: K03, K06, K07. C2, C3: K01, K03. C4, C5: K05, K21, K31. C6: K05, K09. C7: K01, K12, V1 |

## 6. Change log of this register

| Version | Date | Change |
|---|---|---|
| 0.23 | 29 December 2026 | Step T-19 (spec 0.21): K32 and part 2.7 only, hidden until the weekly check exists. No formula or figure changes |
| 0.22 | 29 December 2026 | Step T-21, words only: K39's words for no plan are "no ThruPlay plan to compare with", as on the screen; K10 names K39 as its plan. No figure changes. Versions 0.17 to 0.21 belong to steps T-15 to T-20 |
| 0.20 | 29 December 2026 | Step T-18 (spec 0.18): part 2.7 only: what the ad load carries is read from all of the platform's rows. No figure, source or test value changes; a boosted Instagram piece with no ad found can now say so while no Meta ad is ours |
| 0.18 | 29 December 2026 | Step T-16 (spec 0.16): part 2.7 only: the strip's count, the campaigns not yet stored, the job lines for all staff. No figure, source or test value changes |
| 0.17 | 29 December 2026 | Step T-15 (spec 0.15): K05 and K06 say where "boosted" is read: LinkTrace's decision, else Pieces AB. How the figures are worked out and the test values are unchanged |
| 0.15 | 18 December 2026 | Step 4a-1 on the test copy (docs/TEST-RECORD.md): Test match on K01, K02, K03, K04, K05, K06, K07, K08, K12, K13, K14, K15, K16, K17, K18, K19, K20, K21, K22, K23, K24, K28, K29, K30, K31, K32, K33, K35, K36, K37, K40, K41. Not read by the walk, so unchanged: K09, K10, K11, K25, K26, K27, K38, K39 (the 6-second and ThruPlay card, time elapsed); K34 not on the screens |
| 0.14 | 18 December 2026 | Step 2j-7: K39 built on the screens (campaign plan from Social plan AA62, platform plan from the paid lines' planned ThruPlays, spread over the campaign's days as K38); test values from KNOWN-TOTALS section 8, matched by test:db. K10's note 'no plan yet' now means a v0.6 or v0.7 workbook. Status stays Assumed until 4a-1 checks it on the test copy |
| 0.13 | 18 December 2026 | Step 1e-8, Abhishek's decision of 18 December 2026 (Change log row 74): K39's source is Social plan AA62 of workbook v0.8 (`campaigns.thruplay_plan`, spec 0.9); shown as K38 is. Status Assumed until step 2j-7 builds it and 4a-1 checks it |
| 0.12 | 17 December 2026 | Step 1e-5 cross-check (spec 0.7): K03 says plays started; K05, K06, K14, K15 Empty when follow M4 and M5 (a piece not boosted shows paid 0, organic = total); K09, K10, K11, K21 empty only with no piece posted; K30 per day; K31 test value is one date on the test copy; K35, K36 no longer say Abhishek to confirm; K36 test value uses Rp 35.97; R3 needs views on the end day; C7 is information. Finding C4, Abhishek's decision of 17 December 2026: the screens say views and paid views, with 'plays started' in each explanation and on How it works; the workbook's 1-second plan keeps its name |
| 0.11 | 17 December 2026 | Step 2k-2 (docs/TEST-RECORD.md): K05 and K14 source checked; K09 and K11 no longer carry the low TikTok account, which matched exactly after the full reload |
| 0.10 | 17 December 2026 | Step 2j-4: the screens matched the known totals at every level, whole campaign and 13 to 14 January, in each lens (1,084 figures, test/screens, npm run test:screens); K40 records the first tile at creator and content level. Statuses stay as they are: Test match is ticked in 4a-1 on the test copy |
| 0.9 | 17 December 2026 | Step 2j-6, Abhishek's decision on K37 (reading B): each creator fee is spread evenly from its posting day to the campaign's last day (spec M6 0.6). K20, K22, K24 and K37 test values worked out again (14 January: creator spend Rp 29,828,221.79, organic cost per view Rp 25.81, blended Rp 35.97); R5 rewritten; K37 status Assumed |
| 0.8 | 17 December 2026 | Step 2j-3: part 2.7, the run strip, What is in today and Needs attention. K35 and K36 approved by Abhishek (status Assumed until the test match in 2j-4). K37: Abhishek chose to spread creator fees across the campaign days; built in step 2j-6 |
| 0.7 | 17 December 2026 | Step 2j-5, Abhishek's review: the screens say views, never impressions (K03, K04, K07, K24, K28, K29, K35, K36 reworded; database columns keep their names). Part 2.6 date range rules R1 to R7. New: K37 cost per view in a range (To decide), K38 TikTok 6-second plan, K39 Meta ThruPlay plan (To decide, no source yet), K40 the lens, K41 top creators |
| 0.6 | 17 December 2026 | Step 2j-2: K33 rule written (top and weakest three); K35 platform target (the campaign target shared out by planned views) and K36 planned cost per view proposed, both To decide. The screens read the views of db/migrations/002_views.sql; test:db section 4 checks them against the known totals |
| 0.1 | 17 December 2026 | First version: 34 figures, the platform view definitions, 8 assumptions to check |
| 0.5 | 17 December 2026 | Part 5: the nightly checks' expected results on the invented campaign are in test/KNOWN-TOTALS.md section 6 and test/fixtures/check-cases.json (spec 0.5, step 1e-4); no figure's logic changed |
| 0.4 | 17 December 2026 | New status Source checked; K09, K10, K11, K21 source checked by 2k-1 (docs/TEST-RECORD.md) |
| 0.3 | 17 December 2026 | Part 5: which accuracy check covers which figure (spec part 14) |
| 0.2 | 17 December 2026 | Abhishek's answers: paid views are plays started (V2), paid 6-second is the focused view (V6), organic share = organic / (organic + paid) (V7, K08), no organic 6-second figure (V8, K34; 65% planning estimate recorded). TikTok has no paid saves (V9). Test values updated. Part 4 added: what TikTok's own API can and cannot give |
