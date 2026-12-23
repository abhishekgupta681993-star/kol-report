# KOL reporting system: data flow and design (whiteboard v0.3)

A readable copy of the whiteboard approved on 17 December 2026, made from its elements by
`context/build/whiteboard-reporting/export_md.py`. The board itself is a Claude artifact; this copy lets any
Claude session read the design. Box colours: blue LinkTrace, green the reporting system (new), orange bought or
outside tools, purple data in Supabase owned by others, gray people and the workbook.

## KOL reporting system: how the data flows (v0.3, audited, for review)

- [gray] Words used on this board

| Word | What it means here |
|---|---|
| Supabase | The company's database service. One database, split into named areas |
| Area (schema) | A named part of the database with its own tables |
| View | A saved question over tables. It stores nothing itself |
| Apify, actor | A bought service that reads public post pages. An actor is one of its readers |
| Webhook | A call Apify makes to our site to say a run has finished |
| Service account | A robot Google account that the site uses to read the sheets |
| Loader | Ian's daily job that reads ad figures straight from the TikTok and Meta APIs into Supabase (not through BigQuery since 19 December 2026) |
| ThruPlay | Meta's count of views that reached 15 seconds or the end |
| Content code, set-up code | The code of one creator piece, and of one paid line. Both are made in the workbook and recorded in LinkTrace |

Target: open for use on Tuesday 22 December 2026. Nothing is built yet; this board is the design to approve first. The campaign workbook stays the master of the plan. LinkTrace stays the register of codes and post links. A new, separate reporting site reads both every morning, asks Apify for each posted piece's figures, takes the paid figures from the ad data that Ian loads, and shows results against the plan to Netlink staff and to the brand team. Impressions and pace need only Apify, so they can show from the first post. The split into organic and paid needs more fields in the paid data (section 11, item 1). The team types nothing new: it reads, checks and corrects in the reporting site. Version 0.3 follows an audit of version 0.1 and takes in workbook v0.7, approved on 16 December 2026: both v0.6.1 and v0.7 sheets are read. Section 12 holds ten decisions, each with my recommendation, and the open questions. Read sections 1 to 4 down the left, then 5 to 12 down the right.

- [blue] Blue: LinkTrace, in use today

- [green] Green: the reporting system, new

- [orange] Orange: bought or outside tools

- [purple] Purple: data in Supabase owned by others

- [gray] Gray: people and the workbook

## 1. The big picture: every system and what flows between them

- [gray] **Campaign workbook v0.6.1 or v0.7**
One Google Sheet per campaign. Master of the plan, date posted, post link, boost and day 7 and 14 figures

- [blue] **LinkTrace site**
Issues ST, MP, KC, DP. Records content codes, set-up codes, names and post links. Mark as live

- [blue] **code_site.kolinks_codes**
A view: one row per code, with post link and the sheet's address

- [green] **Sheet reader**
05:30. Reads each campaign's sheet and checks every code against LinkTrace

- [green] **Plan tables**
campaigns, creators, pieces, paid_lines

- [green] **Merge**
Runs after each arrival.

Impressions = the posts' total views.

Organic = total less paid, per piece and per day, shown only once the paid figures cover that day.

Then campaign totals, costs and pace

- [gray] KOL Planner, KOL Executive, Digital Planner

- [gray] Netlink staff: every campaign

- [green] **Stored results**
piece_daily: a row per piece per day
campaign_daily: a row per campaign per day

- [green] **The site's screens**
Dashboard, needs attention, unmatched ads, weekly check, download

- [orange] **TikTok and Instagram**
Public post pages

- [orange] **Apify** (bought)
clockworks/tiktok-scraper
apify/instagram-reel-scraper

- [green] **Apify fetcher**
06:00. Sends every posted piece's link, stores what comes back

- [green] **post_readings**
One row per piece, per day, per source. Never overwritten

- [gray] Digital ops: name each boosted ad with the creative name

- [gray] Brand team: own brands only

- [orange] **Ad accounts**
TikTok Ads, Meta Ads

- [orange] **TikTok and Meta APIs**
Read directly by the loader (not through BigQuery)

- [purple] **Loader (Ian)**
Copies each ad's daily figures into Supabase once a day

- [purple] **bq_myr_rpt_creative_daily**
One ad, one day. Filled in staging only today

- [green] **Paid copier**
After Ian's load. Copies the ads of our campaigns, matched by ad

- [green] **paid_ad_daily**
One row per ad per day in our campaigns

Also part of the picture

- [orange] **Google**
Sign-in for staff. Sheets API with a service account for the morning read

- [orange] **Mail sender**
Sends the 6-digit sign-in code to a brand team member

- [orange] **Server (Hostinger, Jakarta)**
The new site runs beside LinkTrace. Timers on the server start the jobs

- [purple] **KoLINKS tables (public and staging)**
2,165 creators and imported history. Not connected for Tuesday. Later: each creator's results flow back after a campaign closes

- [orange] **TikTok's own data route (later)**
Needs each brand's business account connected. Can give reach for posts that mention the brand. A cross-check, not the main route

- [gray] **Not in this build**
No entry screen, no upload of the workbook to the reporting site (decision D2), no write-back into the sheet's Report tab yet, no reading of buzzer posts

Arrows:

- Digital ops: name each boosted ad with the creative name -> **Ad accounts**
- **TikTok and Meta APIs** -> **Loader (Ian)**
- **Sheet reader** -> **Plan tables**
- **Paid copier** -> **paid_ad_daily**
- **Merge** -> **Stored results**
- **post_readings** -> a point
- **The site's screens** -> Netlink staff: every campaign
- **Campaign workbook v0.6.1 or v0.7** -> **Sheet reader**
- **Apify** (bought) -> **TikTok and Instagram**
- **Apify fetcher** -> **Apify** (bought)
- **Apify fetcher** -> **post_readings**
- **Stored results** -> **The site's screens**
- **code_site.kolinks_codes** -> **Sheet reader**
- **The site's screens** -> Brand team: own brands only
- **paid_ad_daily** -> a point
- **LinkTrace site** -> **code_site.kolinks_codes**
- **Ad accounts** -> **TikTok and Meta APIs**
- **Campaign workbook v0.6.1 or v0.7** -> **LinkTrace site**
- **Plan tables** -> a point
- **bq_myr_rpt_creative_daily** -> **Paid copier**
- KOL Planner, KOL Executive, Digital Planner -> **Campaign workbook v0.6.1 or v0.7**
- **Loader (Ian)** -> **bq_myr_rpt_creative_daily**

## The KOL reporting system (new site, its own database area)

Arrows:

- **Sheet reader** -> **Plan tables**
- **Paid copier** -> **paid_ad_daily**
- **Merge** -> **Stored results**
- **post_readings** -> a point
- **The site's screens** -> Netlink staff: every campaign
- **Apify fetcher** -> **Apify** (bought)
- **Apify fetcher** -> **post_readings**
- **Stored results** -> **The site's screens**
- **The site's screens** -> Brand team: own brands only
- **paid_ad_daily** -> a point
- **Plan tables** -> a point

## 2. Who does what: one path across the workbook, LinkTrace and the reporting site

Read top to bottom. The team types only in the workbook and LinkTrace, as today. In the reporting site it reads, checks and corrects. Steps 6, 10 and 14 need nobody.

| # | When | Who | Where | What the person does | What the systems do |
|---|---|---|---|---|---|
| 1 | Approval | Client | Outside | Approves the plan | Nothing yet |
| 2 | Codes | Client lead or planning lead | LinkTrace | Gets ST, MP, KC and DP in one step | LinkTrace issues the four codes and marks KC and DP as Social system |
| 3 | Sheet | Planning lead | Workbook | Copies the template as a Google Sheet; pastes the four codes (Campaign B22 to B25) and the approval date (B54) | Nothing yet |
| 4 | Plan | KOL Planner, Digital Planner | Workbook | Fill Campaign, Social plan, KOL grid and Pieces | The workbook makes every content code, set-up code and name |
| 5 | Record | Workbook owner | LinkTrace | Upload: links the Google Sheet (not a file), reads the preview, submits | LinkTrace records the codes and names, writes its tab into the sheet, and keeps the sheet's address |
| 6 | First read | Nobody | Reporting | Nothing. This replaces the upload of the workbook to KoLINKS (decision D2) | Next morning at 05:30 the reporting site finds the new campaign in LinkTrace, reads its sheet and shows "Plan loaded" |
| 7 | Start | KOL Planner | LinkTrace; workbook | Clicks Mark as live in LinkTrace when the first piece or paid line runs; sets the state to Live in the workbook (Campaign B48) | The state comes from the workbook. The live date comes from LinkTrace through the sheet's LinkTrace tab, at the next Update |
| 8 | Posting | KOL Executive | Workbook | Types the date posted (Pieces X) and the post link (Pieces Y) | Read the next morning. Daily reads of that post start |
| 9 | Record the link | Workbook owner | LinkTrace | Clicks Update from the sheet | LinkTrace records the link and locks it. Until then the reporting site reads the link from the sheet and flags it |
| 10 | Every morning | Nobody | Reporting, Apify | Nothing | 05:30 the sheet is read. 06:00 every posted piece's link goes to Apify. The answer is stored as yesterday's reading |
| 11 | Every morning | KOL Executive | Reporting | Opens Needs attention and corrects the sheet | Lists, the same morning: reads that failed, pieces posted with no link, links used twice or of the wrong platform, pieces that do not match LinkTrace, campaigns with no sheet linked |
| 12 | Boost decision | Digital Planner | Workbook | Types Boosted, the boost code and the paid line (Pieces AB, AC, AD) | Read the next morning |
| 13 | Ad set-up | Digital ops | Ad account | Names the campaign, ad group and ad exactly as the Digital ops tab shows. The ad's name is the creative name | Nothing: the name is the only link between the ad and the piece |
| 14 | Every day | Nobody (Ian's loader) | Supabase | Nothing | The ads' daily figures are loaded. The reporting site copies the ads of our campaigns |
| 15 | When listed | Digital ops | Reporting, ad account | Opens Unmatched ads and Boosted with no ad; corrects the name in the ad account | At the next load the ad is matched, with all its earlier days |
| 16 | Day 7 and day 14 | KOL Executive | Workbook | Types the screenshot's views and its engagement total (Pieces AF to AI) | Shown beside the fetched figure as a check |
| 17 | Any time | Staff, brand team | Reporting | Open the dashboard | Plan against achieved; organic, paid and blended; pace. Figures not yet checked carry an Unchecked mark |
| 18 | Every Monday | KOL operations; KOL Planner | Reporting | A KOL operations member marks the week as checked. The Planner writes the three-line reading, before or after | The week's figures are saved as they stood, and the Unchecked mark goes for that week |
| 19 | Any time | Anyone signed in | Reporting | Clicks Download | An Excel file in the layout of the workbook's Report tab |
| 20 | Close | KOL Planner | Workbook | Sets the state to Completed (Campaign B48) | Daily reads stop the next morning |

## 3. The daily run, Jakarta time

Time runs left to right. A reading taken at 06:00 counts for the day before (see decision D10). Bars are jobs; hollow bars are estimates.

05:00

06:00

07:00

08:00

09:00

- [green] 

05:30 Sheet reader: every campaign that is not Completed

- [green] 

06:00 Apify fetcher: one run for TikTok, one for Instagram

- [green] 

Merge: impressions and pace are ready here

- [purple] 

Ian's loader. The load log shows it finishing at 07:00 one day and 11:50 another: to fix with Ian

- [green] 

Paid copier, then Merge: the organic and paid split is ready here

The stop date of a piece: reads run to the later of the day after the campaign ends (Campaign B42) and the day after day 14 from posting, and on to the end date of its paid line if it is boosted. They stop when the campaign is set to Completed.

| Job | Starts | Reads | Writes | If it fails |
|---|---|---|---|---|
| Sheet reader | 05:30, and on a Refresh click | LinkTrace view (which sheets); each Google Sheet: Campaign, Social plan, KOL grid, Pieces, LinkTrace tab | campaigns, creators, pieces, paid_lines; one line in sheet_reads | Yesterday's plan stays. The campaign shows "Sheet not read today" with the reason |
| Apify fetcher | 06:00 | pieces with a checked post link, not dropped, up to the stop date | post_readings, fetch_runs (links sent, answered, failed, cost in US dollars) | A run with no answer in 30 minutes is started once more the same morning. A post that fails is listed the same morning and tried again the next |
| Paid copier | When Ian's load is logged as done; checked every 30 minutes | The paid table and its load log, through two read-only views: every day of every ad in our campaigns | paid_ad_daily, unmatched ads, and the day the paid figures are complete to, per platform | Paid figures show "Not yet in"; organic stays empty, never a guess |
| Merge | After each of the three | pieces, post_readings, paid_ad_daily | piece_daily, campaign_daily | The last good result stays, with its time shown |

## 4. The tables, what each column holds, and how they connect

Arrows show the main flow. Every reporting table hangs on one of three keys: the media plan code, the content code and the set-up code. A second copy of the green tables, kol_report_test, is for testing against LinkTrace's test copy.

- [blue] code_site.kolinks_codes (view, exists)

- [green] campaigns (one row per campaign)

- [green] creators (one row per creator account in a campaign)

- [green] paid_lines (one row per paid line)

- [green] Housekeeping tables

| Column | What it holds, and where it comes from |
|---|---|
| code, kind | The code and its kind: ST, MP, KC, DP, SETUP, CONTENT |
| parent_code | The code above: CONTENT to KC to MP to ST |
| client, brand, brand_short, brand_category | Who the work is for |
| title, start_date, end_date | Campaign title and plan dates |
| state | draft, live (in use), closed or cancelled. Only codes in use are read; a dropped piece is cancelled |
| creator_key, piece_no | On a content code: handle / platform, and the piece number |
| post_link | On a content code: the link, once recorded. Locked after |
| creative_name | On a content code: KOL_<content code>_<seconds>s_Brand@<n>s |
| campaign_name, ad_group_name | On a set-up code: the names for the ad account |
| google_sheet_url | The campaign's current Google Sheet. Empty when the workbook came as a file |
| Not in the view | The live date and when each link was recorded (see section 9) |

| Column | What it holds, and where it comes from |
|---|---|
| mp_code (key) | Campaign B22. Must be in use in LinkTrace |
| kc_code, dp_code, st_code | Campaign B23, B24, B25 |
| client, brand, brand_short | From LinkTrace |
| title | Campaign B14 |
| start_date, end_date | Campaign B40, B42. Pace counts its days from these |
| state | Campaign B48: Planning, Live, Completed. The one master of the state |
| live_on | The date marked in LinkTrace, read from the sheet's LinkTrace tab (B8) |
| impressions_target | Social plan N8, the governing target |
| organic_views_target, paid_views_target | Social plan N9, N10 |
| paid_6s_target | Social plan N11 (TikTok) |
| organic_share_min, pace_band | Social plan I5 to I11 (20% and 10% today). Read from the sheet, not kept as a site setting |
| creator_budget_rp, paid_budget_rp | Campaign B43, B44, before tax |
| organic_er_target | Campaign B45 |
| sheet_file_id | From LinkTrace's current sheet |
| workbook_version | Flow A1: version 0.6 (which covers 0.6.1) or version 0.7. Both are read; every cell read is in the same place |
| visible_to_brand | Set by an admin. Off for practice campaigns |
| last_read_at, last_read_result | Set by the sheet reader |

| Column | What it holds, and where it comes from |
|---|---|
| mp_code + creator_key (key) | KOL grid B: handle / platform |
| handle, platform | KOL grid D, E |
| followers, tier, size_group | KOL grid H, I, AN |
| planned_views | KOL grid P |
| planned_engagements | KOL grid Q |
| client_cost_rp | KOL grid BS in a v0.7 sheet (it splits a combined deal or a bundle); KOL grid V in a v0.6.1 sheet |
| client_status | KOL grid Y: only Approved rows are read |
| Not read, on purpose | The creator's final rate (KOL grid U), contacts, vetting |

| Column | What it holds, and where it comes from |
|---|---|
| setup_code (key) | Social plan O, rows 32 to 61. Must be in LinkTrace |
| mp_code | The campaign |
| platform, objective | Social plan C, E |
| start_date, end_date | Social plan F, G. The end date extends a boosted piece's stop date |
| budget_rp | Social plan M |
| planned_cost_per_view_rp | Social plan N: per 6-second view on TikTok, per 1-second view on Instagram |
| planned_views_1s, planned_views_6s | Social plan J, L |
| buying | Social plan V: CPV, CPM, RF |
| campaign_name, ad_group_name | Social plan W, X |

| Column | What it holds, and where it comes from |
|---|---|
| users | email, name, role: admin, staff, brand |
| brand_access | Which brands each brand-team email may see |
| settings | Reading hours; which clients are transparent |
| sheet_reads | Each read: when, rows added, changed, dropped, refused and why |
| fetch_runs | Each Apify run: links sent, answered, failed, cost |
| paid_loads | Per platform: the last day the paid figures are complete to |
| unmatched_ads | Ads in our campaigns whose name carries no known content code |
| weekly_checks | campaign, week, checked by, checked at, the reading, and a saved copy of the week's figures as they stood |
| audit_log | Who signed in, who checked, who changed a setting |

- [gray] How the tables join

- [green] pieces (one row per agreed piece)

- [green] post_readings (rows are only added)

- [green] piece_daily (stored, rebuilt on arrival)

- [green] campaign_daily (stored, rebuilt on arrival)

| From | To | Joined on |
|---|---|---|
| kolinks_codes | campaigns | code = mp_code, kind MP, in use |
| kolinks_codes | pieces | code = content_code, kind CONTENT, in use |
| kolinks_codes | paid_lines | code = setup_code, kind SETUP |
| campaigns | creators, pieces, paid_lines | mp_code |
| creators | pieces | mp_code + creator_key |
| pieces | post_readings | content_code |
| pieces | paid_ad_daily | content_code, found in the ad name |
| paid_lines | paid_ad_daily | setup_code, found in the campaign name |
| post_readings, paid_ad_daily | piece_daily | content_code + day |
| piece_daily | campaign_daily | mp_code + day |

| Column | What it holds, and where it comes from |
|---|---|
| content_code (key) | Pieces E. Must be in use in LinkTrace |
| mp_code, creator_key, piece_no | The campaign; Pieces B, D |
| platform | From the creator key |
| format, duration_s, brand_at_s | Pieces F, G, H |
| planned_views | Pieces I. Empty for a story, which has no views target |
| posting_due | Pieces W |
| date_posted | Pieces X |
| post_link, link_source | LinkTrace's link when recorded; else Pieces Y, marked "sheet" |
| link_state | ok, or why it is not read: no link, wrong platform, used twice, not in LinkTrace |
| boosted, boost_code, paid_line | Pieces AB, AC, AD (typed in the sheet) |
| creative_name | Pieces AE |
| day7_views, day7_eng | Pieces AF, AG: the screenshot's views and its one engagement total |
| day14_views, day14_eng | Pieces AH, AI |
| client_cost_rp | Pieces AJ, counted on the day the piece posts |
| dropped | Pieces AK |
| proof_link | Pieces AP (v0.7): the screenshot that proves a story |
| platform_post_id | From Apify's first answer; later answers must match it |
| stop_date | Worked out: the last day to read |

| Column | What it holds, and where it comes from |
|---|---|
| content_code + reading_date + source (key) | One reading per piece, per Jakarta day, per source |
| source | apify today. TikTok's own route later |
| fetched_at | When the answer arrived |
| views | TikTok playCount; Instagram videoPlayCount |
| likes, comments | TikTok diggCount, commentCount; Instagram likesCount, commentsCount |
| shares, saves, reposts | TikTok shareCount, collectCount, repostCount; Instagram: empty |
| likes_hidden | Yes when Instagram returns -1 for likes |
| followers | TikTok authorMeta.fans; Instagram: empty |
| error_code | For example POST_NOT_FOUND_OR_PRIVATE |
| apify_run_id, raw | The run, and the full answer as received |

| Column | What it holds, and where it comes from |
|---|---|
| content_code + date (key) | One row per piece per day from the day it posts |
| views_total | The latest reading up to that day |
| views_paid | Sum of its matched ads' 1-second views up to that day |
| views_organic | views_total less views_paid, once the paid figures cover that day |
| paid_state | not boosted; paid in; paid not yet in; boosted with no ad found |
| eng_total, eng_paid, eng_organic | The same kinds of engagement on both sides (section 7) |
| views_paid_6s, thruplays, ad_impressions | TikTok 6-second views; Meta ThruPlays; the ads' impressions. Shown apart |
| paid_spend_rp | Sum of its matched ads' spend |
| creator_cost_rp | The piece's client cost, from the day it posts |
| source labels | Fetched, Creator screenshot, Ad account, Not yet in |
| checked | Yes once the week is marked as checked |

| Column | What it holds, and where it comes from |
|---|---|
| mp_code + date (key) | One row per campaign per day |
| pieces_posted | Count of pieces with a date posted |
| impressions | Sum of the pieces' total views, against the target N8 |
| views_organic, views_paid | Sums over the pieces, once the paid figures are in |
| views_paid_6s, thruplays, ad_impressions | Shown apart, never added |
| eng_organic, eng_paid, eng_blended | Sums over the pieces |
| er_organic, er_paid, er_blended | Engagements / 1-second views of the same kind |
| creator_spend_rp, paid_spend_rp | Money before tax |
| cpv_organic, cpv_paid, cpv_blended | Cost per 1-second view, three ways |
| cost_per_6s, cost_per_thruplay | TikTok and Meta buying measures |
| time_elapsed, goal_elapsed, pace, status | Pace against the impressions target |

- [purple] staging.bq_myr_rpt_creative_daily (exists, Ian's loader)

- [green] paid_ad_daily (one row per ad per day in our campaigns)

The paid figures reach piece_daily from here

| Column | What it holds, and where it comes from |
|---|---|
| date, platform, account_id, ad_id | One ad on one day. No rule stops a row appearing twice |
| ad_name | Must be the creative name, so it carries the content code |
| campaign_name | Must carry the set-up code after the month |
| spend, impressions, clicks | Exists |
| focused_6s | TikTok 6-second views. Exists |
| thruplays, video_100 | Meta ThruPlays; full views. Exist |
| OWED: views_1s | TikTok video views; Meta video plays. Not there today |
| OWED: ad_group_name, campaign_id | Not there today |
| OWED: likes, comments, shares, saves | Paid engagements. Not there today |
| OWED: placement | Instagram or Facebook, for Meta rows |
| OWED: loaded into public | Today only staging holds rows |

| Column | What it holds, and where it comes from |
|---|---|
| date + platform + account_id + ad_id + placement (key) | Copied through the read-only view. A row that appears twice is kept once and flagged |
| ad_name, campaign_name | As loaded |
| content_code | Read out of the ad's latest name, and applied to all of that ad's days |
| setup_code | Read out of the campaign name |
| spend_rp, impressions | As loaded |
| views_1s, views_6s, thruplays | As loaded, once Ian adds views_1s |
| likes, comments, shares, saves | As loaded, once added |
| match_state | matched, unmatched, code unknown, Facebook placement (not counted) |
| copied_at | Every day of our ads is copied again each morning, so restated figures are picked up |

Arrows:

- e112 -> e114
- e96 -> e98
- e106 -> e108
- e108 -> e110
- e104 -> e106
- e114 -> e108
- e94 -> e96

## 5. The matching rules: what must equal what, and what happens when it does not

The content code is the one key from the workbook to LinkTrace, to the post, to the ad. A content code is the KC code, then -C, then the Pieces row less 4.

- [blue] A. Sheet to LinkTrace (every morning, 05:30)

- [orange] B. Post link to Apify's answer (every morning, 06:00)

- [purple] C. Ad to piece and to paid line (after each load)

| Step | Rule | Example (invented codes) | If it does not match |
|---|---|---|---|
| 1 | The campaign must be linked in LinkTrace as a Google Sheet, and the sheet must say version 0.6 or version 0.7 (Flow A1) | google_sheet_url is filled; version 0.6.1 | A campaign recorded from a file is listed as "No sheet linked". A sheet of another version is not read. Both show the reason |
| 2 | The sheet's media plan code (Campaign B22) must be an MP code in use in LinkTrace; the KC (B23) and DP (B24) must sit under it | MP-2701-021 with KC-2701-014 and DP-2701-031 | The sheet is not read. The campaign shows the reason |
| 3 | Each content code (Pieces E) must be in use in LinkTrace with the same creator key. This is also the moved-row check | KC-2701-014-C007, creator key sample_creator_01 / TikTok | The piece is listed as "Does not match LinkTrace". Its stored readings stay; no new reading until it matches |
| 4 | The post link: LinkTrace's link if it has one; otherwise the sheet's link (Pieces Y), flagged | LinkTrace empty, sheet filled: read from the sheet, flag "Click Update from the sheet" | If both exist and differ, LinkTrace's link is used and the piece is flagged |
| 5 | The link must be a TikTok or Instagram post link of the piece's platform, and sit on one piece only | A TikTok link on an Instagram piece; one link on two rows | Not sent to Apify. Listed the same morning |
| 6 | A piece cancelled in LinkTrace or marked Dropped (Pieces AK) is not read, and leaves the sums from that day | state cancelled | Its earlier readings stay in store and it is listed under Dropped. Its cost follows the sheet |

| Step | Rule | Example (invented codes) | If it does not match |
|---|---|---|---|
| 1 | Each link sent is matched to the answer that echoes it | TikTok: submittedVideoUrl. Instagram: inputUrl | No answer for a link: a failed read, listed the same morning |
| 2 | The first answer's post id is stored on the piece; every later answer must carry the same id | TikTok id; Instagram shortCode | Flagged: the link now points to another post |
| 3 | The author's handle is compared with the creator key | authorMeta.name or ownerUsername = sample_creator_01 | Flagged for the KOL Executive; figures still stored |
| 4 | The post's time is turned from UTC into Jakarta time and compared with the date posted | 23:30 UTC on the 14th is the 15th in Jakarta | A different day is flagged; the sheet's date is used |
| 5 | An error answer stores no figures | POST_NOT_FOUND_OR_PRIVATE, not_found | Listed the same morning; tried again next morning; three in a row is marked urgent |
| 6 | Videos and reels are read. Photos, carousels and TikTok photo posts are tested on Friday. A story is never read: it has no views target and its link dies after a day. A live has no public figures | Pieces F: Video, Photo, Carousel, Story, Live | A story shows its proof link (Pieces AP) and counts as posted; no day 7 or day 14 figure is expected for it |

| Step | Rule | Example (invented codes) | If it does not match |
|---|---|---|---|
| 1 | The ad's name must contain a content code. Matching is by ad: once an ad's latest name carries a code, all of that ad's days count | KOL_KC-2701-014-C007_15s_Brand@2s | If its campaign is ours: listed under Unmatched ads. Otherwise it cannot be seen |
| 2 | That content code must be one of our pieces | KC-2701-014-C007 is in pieces | Listed as "code unknown" |
| 3 | The campaign's name must contain a set-up code | [01/27] DP-2701-031-S01_ID_Brand_Title_TT_CPV | Spend cannot be tied to a paid line: listed |
| 4 | Cross-check: the piece's paid line (Pieces AD) equals that set-up code, and Boosted is Yes | AD = DP-2701-031-S01 | Counted, and flagged for the Digital Planner |
| 5 | A piece marked Boosted with no matched ad, once the paid figures for that day are in | Boosted = Yes, no ad found | Listed as "Boosted with no ad". Its organic figure shows "Paid not matched", never the total |
| 6 | On Meta only Instagram placement is subtracted from an Instagram post | placement = Facebook | Kept and shown apart, not counted |
| 7 | One piece may have several ads; their figures are added | Two ad groups, one creative | Not applicable |

## 6. Apify: exactly what is sent and what comes back

Two runs each morning, one per platform, each with all that platform's links. Neither actor returns reach, watch time or audience data: those exist only in the creator's own insights, or later through TikTok's own route.

- [orange] Sent to clockworks/tiktok-scraper

- [orange] Back from TikTok

- [orange] Sent to apify/instagram-reel-scraper

- [orange] Back from Instagram

| Field sent | Value | Why |
|---|---|---|
| postURLs | Every posted TikTok piece's link, as a list | The only thing we ask for |
| scrapeRelatedVideos | false | True would add other videos, each charged |
| shouldDownloadVideos | false | A charged add-on |
| shouldDownloadCovers, shouldDownloadSlideshowImages, shouldDownloadAvatars, shouldDownloadMusicCovers | false | No files are needed |
| downloadSubtitlesOptions | NEVER_DOWNLOAD_SUBTITLES | Transcripts are charged |
| commentsPerPost | 0 | Each comment row is charged |
| proxyCountryCode | None | A country is a charged add-on |

| Field that comes back | Stored in post_readings as | Note |
|---|---|---|
| submittedVideoUrl | Matched to the piece's post_link | The link as we sent it |
| id | platform_post_id | Checked every day |
| playCount | views | The post's total views. That it includes views from ads is assumed: Friday's test |
| diggCount | likes |  |
| commentCount | comments |  |
| shareCount | shares |  |
| collectCount | saves |  |
| repostCount | reposts | Kept, not counted as an engagement |
| authorMeta.name, authorMeta.fans | handle check, followers |  |
| createTimeISO | Compared with the date posted | UTC, turned into Jakarta time first |
| errorCode | error_code | POST_NOT_FOUND_OR_PRIVATE, POST_SENSITIVE |

| Field sent | Value | Why |
|---|---|---|
| username | Every posted Instagram reel's link, as a list | This field takes direct reel links |
| includeSharesCount | false | Agreed 16 December 2026: the add-on costs more than twice the read itself |
| includeTranscript | false | Charged |
| includeDownloadedVideo | false | Charged |

| Field that comes back | Stored in post_readings as | Note |
|---|---|---|
| inputUrl | Matched to the piece's post_link | The link as we sent it |
| shortCode | platform_post_id | Checked every day |
| videoPlayCount | views | To confirm in Friday's test against igPlayCount: which one equals the views shown in the app |
| likesCount | likes | -1 means the creator hides likes: stored as empty, and the piece's engagements are marked "likes hidden" |
| commentsCount | comments |  |
| Not returned | shares, saves, followers | The day 7 and day 14 screenshots give one engagement total that includes them |
| ownerUsername | handle check |  |
| timestamp | Compared with the date posted | UTC, turned into Jakarta time first |
| error | error_code | For example not_found |

| How a run works | What happens |
|---|---|
| Start a run | The site sends the fields above to https://api.apify.com/v2/actors/clockworks~tiktok-scraper/runs (and apify~instagram-reel-scraper), with the address Apify should call when it finishes (the webhook) |
| When it ends | Apify calls that address; the site then reads the answers from https://api.apify.com/v2/datasets/<dataset id>/items |
| What is kept | Every answer in full (raw), the figures in their columns, and the run's cost from usageTotalUsd |
| The key | One company Apify key, kept only in the server's settings file, never in the code or on this board |
| Price | The builders' test of 10 December 2026 fits Apify's Starter plan: USD 3.00 per 1,000 TikTok posts read and USD 2.30 per 1,000 Instagram reels, plus USD 0.001 per run. At the builders' rate of Rp 18,383 per US dollar: about Rp 55,000 and Rp 42,000 per 1,000 reads |

## 7. How impressions, organic, paid and blended are worked out and shown

- [orange] **Total views**
what the post shows, from Apify

- [purple] **Paid 1-second views**
from the ads that carry the piece's code

- [green] **Organic views**
worked out, per piece and per day

The posts' total views are the impressions, set against the plan.

less

=

| Figure | How it is worked out | Comes from | Shown as |
|---|---|---|---|
| Total views of a piece | The latest reading's views | Apify: TikTok playCount, Instagram videoPlayCount | Label: Fetched |
| Impressions achieved | Sum of the total views of every piece. Organic + paid always equals it, so it needs no paid data | Apify | Against the target (Social plan N8). Ready from the first post |
| Paid 1-second views of a piece | Sum of views_1s over its matched ads, to date | paid_ad_daily: TikTok video views, Instagram video plays (owed by Ian) | Label: Ad account |
| Organic views of a piece | Total less paid. For a boosted piece a day's figure shows only once the paid figures cover that day. A result below 0 is not shown: it is marked Check | Worked out | "Paid not yet in" or "Paid not matched" until then |
| Organic share | Organic views / impressions | Worked out | Target: at least 20% (Social plan) |
| TikTok paid 6-second views | Sum of focused_6s over matched TikTok ads | paid_ad_daily | Against N11; never added to impressions |
| Meta ThruPlays; ad impressions | Sums over matched ads | paid_ad_daily | Shown apart; never added |
| Engagements, total | TikTok: likes + comments + shares + saves. Instagram daily: likes + comments only | Apify | Instagram is labelled "likes and comments only" |
| Engagements, paid and organic | Paid from the ad's own fields, counting the same kinds as the total; organic = total less paid | paid_ad_daily (owed by Ian) | "Not yet in" until the fields arrive |
| Instagram engagements with shares and saves | The screenshot's one engagement total on day 7 and day 14 | Pieces AG, AI | Label: Creator screenshot |
| Engagement rate: organic, paid, blended | Engagements / 1-second views of the same kind | Worked out | Organic against the target (Campaign B45) |
| Creator spend | Sum of the client cost of the pieces posted, each counted on the day it posts | Pieces AJ | Rupiah, before tax |
| Paid spend | Sum of spend over matched ads | paid_ad_daily | Rupiah, before tax (currency to confirm with Ian) |
| Cost per view: organic, paid, blended | Creator spend / organic views; paid spend / paid views; both spends / all views | Worked out | Per 1-second view |
| Cost per 6-second view; cost per ThruPlay | TikTok paid spend / 6-second views; Meta paid spend / ThruPlays | Worked out | The buying measures, shown apart |
| Pace | Time elapsed = days elapsed / days from campaign start to end. Goal elapsed = impressions / target. Pace = goal elapsed / time elapsed | campaign_daily | On pace within the band (10%), else Ahead or Behind |
| If the ad fields come late | The split for the whole campaign can come from the paid table by campaign, which has a views column today (its meaning to confirm with Ian) | bq_myr_campaign_daily, by set-up code | A fallback: no split per piece |
| Buzzer packages (workbook v0.7) | Not read. The Buzzers tab, its posts and its cost stay out of every figure here; the plan side is creators and paid lines only, as in the Report's rows 26 to 43 | Not applicable | A later decision: up to 3,000 posts a day would have to be read |
| A figure not yet known | Left empty or "Not yet in". Never shown as 0 |  |  |
| Unchecked | Every figure shows as soon as it arrives. It carries the mark until KOL operations checks that week | weekly_checks | A small mark beside the figure |
| Screenshot views (day 7, day 14) | Shown beside the fetched figure as a check. Used in the sums only where no fetched figure exists (decision D7) | Pieces AF, AH | Label: Creator screenshot |

## 8. The views the screens read

Screens read views, never the raw tables, so a rule changes in one place.

| What the screen reads | Built from | Used for |
|---|---|---|
| v_campaign_now | campaigns + the latest day of campaign_daily | The campaign header, the tiles and the pace line |
| v_campaign_curve | campaign_daily, every day | The daily curve of plan against achieved |
| v_piece_now | pieces + creators + the latest day of piece_daily | The piece table; the top three and weakest three on organic views against plan |
| v_creator_now | v_piece_now, grouped by creator key | The by-creator table |
| v_by_size, v_by_platform | v_piece_now, grouped by size group and by platform | The two summary tables |
| v_needs_attention | pieces, post_readings, sheet_reads, unmatched_ads | The work lists for the KOL Executive and Digital ops |
| v_paid_source, v_load_log | Read-only windows on Ian's ad table and its load log, made by those tables' owner | The only way the site touches Ian's tables. They are closed to other logins, so without these views the site would read nothing |
| Brand team's versions | The same views, cut to the brands in brand_access for the signed-in email, and to campaigns marked visible to the brand | The brand wall. Final rates and contacts are never stored, so they cannot leak |
| code_site.kolinks_codes | LinkTrace's existing view, read with the existing read-only role | Codes, links, sheet addresses |

## 9. The database areas that exist: what each does now and later

| Area (schema) | What it holds (read 16 December 2026) | In this build | Later |
|---|---|---|---|
| code_site | LinkTrace: 4 codes, 10 users, no workbook recorded yet | Read through the view kolinks_codes. Two small changes proposed (decision D9) | Two more columns on the view: the live date and when each link was recorded |
| code_site_test | LinkTrace's test copy: 63 codes from practice uploads | Read by the reporting site's test copy | Unchanged |
| staging | KoLINKS test tables, and the only filled copy of the paid ad tables | Paid figures are read from here until Ian loads public (decision D6) | Test copy only |
| public | KoLINKS tables: 2,165 creators and imported history. Paid tables empty | Paid figures are read from here once Ian loads it | The creator database gets each creator's results when a campaign closes; checked weeks can be saved to campaign_report |
| kol_report (new) | Does not exist yet | Every green table of section 4 | Grows with X, Threads and other clients |
| kol_report_test (new) | Does not exist yet | The same tables for testing, fed from code_site_test | Unchanged |
| bq_tv tables | TV data | Not used | Not used |

## 10. Who gets in, and the brand wall

- [gray] **Netlink staff**
Sign in with the company Google account

- [green] **Sees every campaign**
and the work lists

- [gray] **Brand team member**
The admin lists the email and its brands first

- [orange] **Types the email, gets a 6-digit code by email, types the code**

- [green] **Sees only those brands**
No self-registration

| A brand team member sees | Never sees |
|---|---|
| The campaigns of the brands listed for their email, once an admin has marked the campaign visible to the brand | Any other brand or client; practice campaigns |
| Running figures with the Unchecked mark, and checked weeks | Creator contacts, vetting and internal notes |
| For a transparent client (no margin): client cost, paid spend and every cost per view | The creator's final rate: it is never loaded |
| For a client not set as transparent: no cost, spend or cost per view | The work lists (failed reads, unmatched ads) |
| Top and weakest pieces; the Planner's three-line reading |  |

Arrows:

- **Netlink staff** -> **Sees every campaign**
- **Brand team member** -> **Types the email, gets a 6-digit code by email, types the code**
- **Types the email, gets a 6-digit code by email, types the code** -> **Sees only those brands**

## 11. What others must provide, and by when

The dates are what Tuesday needs. Nobody on this list has agreed to them yet.

| # | What is needed | From | Needed by | Why |
|---|---|---|---|---|
| 1 | The loader adds, per ad per day: 1-second views (TikTok video views, Meta video plays), ad group name, campaign id, likes, comments, shares, saves, and Instagram or Facebook placement. It needs new columns through the data team's own change process, and the same load into public | Ian | Fri 18 Dec | Without the 1-second views there is no organic and paid split per piece. Answered by Ian, 17 December 2026: the loader reads the platforms' APIs directly and carries these fields |
| 2 | Answers: is spend in Rupiah before tax; which time zone cuts a day; how many days back each load rewrites; how late the data is; what "views" means in the table by campaign | Ian | Thu 17 Dec | To time the paid copier, to know when a day is complete, and for the fallback |
| 3 | Two addresses with HTTPS on the server (for use and for testing), two services, the timers, the settings file and the deploy key for the new repository | Ian | Fri 18 Dec | The new site runs beside LinkTrace. Needs decision D4 first |
| 4 | Run the set-up script in Supabase: areas kol_report and kol_report_test, two logins, read access to the LinkTrace view, and two read-only views on the paid table and its load log. Proof: a row count through the new login | Asfa (Claude writes the script) | Thu 17 Dec | Nothing can be stored before this. Needs decision D1 first |
| 5 | The company Apify key placed in the server's settings file | Asfa | Fri 18 Dec | The daily reads |
| 6 | A Google service account; each campaign folder shared with it as Viewer (not the whole shared drive) | Abhishek, or the Google Workspace admin he names | Fri 18 Dec | The unattended morning read of each sheet |
| 7 | A Google sign-in client for the two new addresses | The same person | Fri 18 Dec | Staff sign-in |
| 8 | A mail sender for the sign-in codes (the company's Google Workspace mail relay) | The same person | Fri 18 Dec | Brand team sign-in, tested on Monday |
| 9 | Yes to a new private repository in the Netlink IT organisation | Abhishek | Thu 17 Dec | Where the code lives |
| 10 | The brand team's emails and the brands each may see | The client lead of the first campaign (name from Abhishek) | Fri 18 Dec | The brand wall, tested on Monday |
| 11 | Every boosted ad named with the creative name, every campaign with the set-up code | The digital ops lead (name from Abhishek) | From the first boost | The only link between an ad and a piece |
| 12 | Friday's test: five real TikTok links and five real Instagram links, one of each boosted, with the creators' own view counts | The KOL Executive of the first campaign; Claude runs the test | Fri 18 Dec | Settles which play figure to use, whether counts are rounded, and whether paid views are inside the public count |
| 13 | The first campaign in LinkTrace (the copy in use): codes issued, its Google Sheet linked. LinkTrace's stored template setting must accept version 0.6 and version 0.7 | The planning lead; the LinkTrace admin | Mon 21 Dec | Nothing can be reported before a campaign is recorded. On 15 December the stored setting still said version 0.5 |

## 12. Decisions for you, and open questions

| # | Decision | Recommended | The other way, or what it changes |
|---|---|---|---|
| D1 | Where the reporting tables live | Their own areas, kol_report and kol_report_test, set up the way LinkTrace's were | Inside public through the db-migrations repository: it follows the data team's rule for shared tables, but each change needs a pull request, a test run and a promotion |
| D2 | How the plan reaches the reporting site | The site reads each campaign's Google Sheet itself every morning. No upload | This replaces the ruling of 11 December that the workbook is uploaded to KoLINKS after every change. The other way: keep that upload. The moved-row check is kept either way, against LinkTrace's record |
| D3 | When a piece enters reporting | Only once its content code is recorded in LinkTrace. Its link comes from LinkTrace, or from the sheet with a flag until recorded | Read everything from the sheet and ignore LinkTrace: faster, but unapproved plans would show |
| D4 | The site's name and address | KOL Reporting at kolreport.uplink.id (test: kolreport-test.uplink.id) | Another name of your choice |
| D5 | Brand team sign-in | A 6-digit code by email; the admin lists each email and its brands; nobody registers themselves | Google sign-in only: simpler, but a brand email without a Google account cannot enter |
| D6 | Paid figures before Ian loads public | Read them from staging, where they are loaded today | Risk: the builders proposed a nightly copy of public into staging. If that is switched on, staging's paid rows are wiped. The other way: wait for public |
| D7 | Screenshot or fetched figure | The fetched figure is used in the sums; the screenshot is shown beside it as a check, and used only where no fetched figure exists | This changes the ruling of 8 December that the screenshot is the exact figure. Reason: your screenshots of 11 December show TikTok's is rounded to the thousand and Instagram's includes views from ads. Friday's test checks that Apify's counts are not rounded |
| D8 | What is in on Tuesday | Dashboard with impressions and pace, needs attention, unmatched ads, weekly check, download, staff and brand sign-in. The organic and paid split per piece as soon as Ian's fields arrive | If time runs short I cut in this order: download in the Report tab's layout (a plain table first), the weekly check, brand sign-in. After Tuesday: day 3 boost candidates, write-back into the sheet, the creator database, TikTok's own route, and the new v0.7 fields (event and phase views, working and non-working media) |
| D9 | Two small changes to LinkTrace in this build | (a) Its message telling users to upload the workbook to KoLINKS is reworded. (b) An admin can correct a wrongly recorded post link, with a reason, kept in the history | Without (b) a wrong link that was recorded is read for good, because LinkTrace locks it. The other way: leave LinkTrace as it is until after Tuesday |
| D10 | The hour of the daily read | Keep 06:00 until Ian confirms when the ad accounts cut their day. If they cut at midnight Jakarta time, move the read to just after midnight so both are cut together | At 06:00 a boosted piece's total holds six more hours of views than its paid figure, so organic reads slightly high |

Open questions

Can the loader carry the extra fields by Friday 18 December? (Ian) Answered: yes. It reads the TikTok and Meta APIs directly, not BigQuery

Is the paid spend in Rupiah before tax? How many days back does a load rewrite, and how late is the data? (Ian)

Are all campaign sheets in the company shared drive, one folder per campaign? (Abhishek)

Who is the Google Workspace admin for items 6 to 8, and who are the client lead and the digital ops lead of the first campaign? (Abhishek)

Which Instagram play figure equals the views shown in the app, and is the public count of a boosted post inclusive of paid views? (Friday's test)

The workbook's Report uses two bases for organic cost per view: spend so far in the summary, full client cost in the tables by creator. The dashboard uses spend so far everywhere. Agreed? (Abhishek)

Instagram Views lines are labelled CPM in campaign names; the team was told CPV. Which stands? (template owner)

## Notes placed between sections

