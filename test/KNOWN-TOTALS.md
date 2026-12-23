# KOL Reporting: known totals of the invented test campaign

Step 1e-2, 17 December 2026, written by Abhishek's Claude (build manager) with `test/tools/make_fixtures.py`, which also wrote `test/fixtures/`. Every name, code, link and figure is invented (Demo data). Specification: `docs/SPEC-DATA-JOBS.md` version 0.9 (the nightly checks of section 6 from 0.5; creator fees spread in sections 2, 3 and 7 from 0.6; paid states and the run times checked in step 1e-5, 0.7; workbook version 0.8 in section 8 from 0.9).

Every build of the jobs runs the three mornings below on the fixtures and must give exactly these figures. A figure that does not match is a fault in the build, or a question for the build manager; it is never fixed by editing this file or the fixtures (guide G5).

## How to run the three mornings

Settings: `test/fixtures/settings.json` (split on). LinkTrace: `linktrace-codes.json`. "Now" is set by the test, in Jakarta time.

| Morning | Sheet reader | Fetcher (reading date) | Paid copier | Then |
|---|---|---|---|---|
| 1 | 13 January 2027 00:05: `sheets/FIXTURE-SHEET-A-morning-1.json`, `sheets/FIXTURE-SHEET-C.json` | 00:15 (12 January): `apify/morning-1-*.json` | 08:30, after `load-20270113` (rows with loaded_at up to 13 January 08:10) | fetcher after the sheet reader, merge after the fetcher and the paid copier (spec G17) |
| 2 | 14 January 2027 00:05: `sheets/FIXTURE-SHEET-A-morning-2.json`, sheet C again | 00:15 (13 January); Instagram run 1 still RUNNING at 00:45, aborted, run 2 answers | 08:00, after `load-20270114b` (`load-20270114a` failed, ignored) | fetcher after the sheet reader, merge after the fetcher and the paid copier (spec G17) |
| 3 | 15 January 2027 00:05: `sheets/FIXTURE-SHEET-A-morning-3.json` (C010 dropped, row 23 emptied), sheet C again | 00:15 (14 January) | 12:00, after `load-20270115` (TikTok rows only) | fetcher after the sheet reader, merge after the fetcher and the paid copier (spec G17) |

The sheet cases in `sheet-cases.json` are run separately, each on its own copy of morning 1.

## 1. Tables after the third morning

| Table | Rows | Detail |
|---|---|---|
| campaigns | 1 | MP-2701-901: state live, workbook 0.7, impressions target 2,000,000, organic share min 0.20, pace band 0.10, live on 8 January 2027, last read ok. MP-2701-911 and MP-2701-921 have no row (never read) |
| creators | 4 | tt_alpha, tt_bravo, ig_charlie, ig_delta (tt_echo is Waiting client: not stored) |
| paid_lines | 3 | DP-2701-903-S01 and -S02 in LinkTrace; DP-2701-903-S04 with in_linktrace no. Social plan row 34 refused |
| pieces | 20 | Pieces rows 5 to 25 less row 22 (refused) |

Pieces after the third morning:

| Content code | match_state | link_state | link_source | dropped | Note |
|---|---|---|---|---|---|
| KC-2701-902-C001 | matched | ok | linktrace | no |  |
| KC-2701-902-C002 | matched | ok | linktrace | no |  |
| KC-2701-902-C003 | matched | ok | sheet | no |  |
| KC-2701-902-C004 | matched | ok | linktrace | no |  |
| KC-2701-902-C005 | matched | ok | linktrace | no |  |
| KC-2701-902-C006 | matched | ok | linktrace | no |  |
| KC-2701-902-C007 | matched | ok | linktrace | no |  |
| KC-2701-902-C008 | matched | no link | empty | no | a story: proof link only; not flagged as posted with no link |
| KC-2701-902-C009 | matched | no link | empty | no |  |
| KC-2701-902-C010 | matched | ok | linktrace | yes | dropped_on 14 January 2027 |
| KC-2701-902-C011 | creator not approved | no link | empty | no | not posted |
| KC-2701-902-C012 | matched | wrong platform | linktrace | no |  |
| KC-2701-902-C013 | matched | used twice | linktrace | no |  |
| KC-2701-902-C014 | matched | used twice | linktrace | no |  |
| KC-2701-902-C015 | matched | no link | empty | no | not posted |
| KC-2701-902-C016 | creator differs | ok | linktrace | no |  |
| KC-2701-902-C017 | not in linktrace | ok | sheet | no |  |
| KC-2701-902-C019 | missing from sheet | ok | linktrace | no | kept: has readings |
| KC-2701-902-C020 | matched | ok | linktrace | no |  |
| KC-2701-902-C021 | matched | no link | empty | no | screenshot views from 13 January |

| Table | Rows | Detail |
|---|---|---|
| post_readings | 27 | 23 with figures, 4 errors only (C020 on all three days, C002 on 13 January). Flags: C003 handle differs (3 rows); C004 posting day differs (2 rows); C019 on 13 January other post (1 row). C006: likes empty and likes_hidden yes (3 rows). C004 has no row for 12 January (no item came back) |
| fetch_runs | 7 | links_sent, answered (an item came back), failed (no figures): morning 1 TikTok 6, 5, 2 (C004 no item, C020 error), unmatched_items 1; Instagram 4, 4, 0. Morning 2 TikTok 6, 6, 2 (C002, C020 errors); Instagram attempt 1 aborted at the 30-minute check (4 sent, none read), attempt 2 4, 4, 0. Morning 3 TikTok 5, 5, 1 (C020); Instagram 3, 3, 0. Total cost_usd 0.0843 |
| paid_ad_daily | 29 | 4 code unknown, 6 facebook placement, 16 matched, 3 unmatched. tt-ad-1001: 7 days, content code C001 on all of them (named with the code from 10 January); its 10 January key kept once with duplicate_rows 2 and spend Rp 2,100,000. tt-ad-7001 (another brand) is not copied |
| unmatched_ads | 3 | tt-ad-1002 code unknown (spend to date Rp 1,200,000); tt-ad-1003 no content code (Rp 600,000); tt-ad-1004 no set-up code (Rp 1,500,000; still counted for C002) |
| paid_loads | 2 | TikTok complete_to 14 January 2027, has_views_1s yes; Meta complete_to 13 January 2027, has_views_1s yes, has_placement yes; last load load-20270115 |
| sheet_reads | 6 | MP-2701-901: 3 ok. MP-2701-921: 3 not read, reason S1 (version 0.5) |

Open issues after the third morning (kind: subject):

| # | Kind | Subject |
|---|---|---|
| 1 | no_sheet_linked | MP-2701-911 |
| 2 | sheet_not_read | MP-2701-921 (S1) |
| 3 | code_does_not_match_row | Pieces row 22 |
| 4 | code_does_not_match_row | Social plan row 34 |
| 5 | not_in_linktrace | KC-2701-902-C017 |
| 6 | setup_not_in_linktrace | DP-2701-903-S04 |
| 7 | creator_differs | KC-2701-902-C016 |
| 8 | creator_not_approved | KC-2701-902-C011 |
| 9 | missing_from_sheet | KC-2701-902-C019 |
| 10 | dropped | KC-2701-902-C010 |
| 11 | link_only_in_sheet | KC-2701-902-C003 |
| 12 | link_differs | KC-2701-902-C004 |
| 13 | bad_link | KC-2701-902-C012 (wrong platform) |
| 14 | bad_link | KC-2701-902-C013 (used twice) |
| 15 | bad_link | KC-2701-902-C014 (used twice) |
| 16 | posted_no_link | KC-2701-902-C009 |
| 17 | posted_no_link | KC-2701-902-C021 |
| 18 | boost_paid_line_unknown | KC-2701-902-C015 |
| 19 | read_failed | KC-2701-902-C020 (urgent: three days) |
| 20 | handle_differs | KC-2701-902-C003 |
| 21 | posting_day_differs | KC-2701-902-C004 |
| 22 | boost_mismatch | KC-2701-902-C002 (ad tt-ad-1004, piece not marked Boosted) |
| 23 | duplicate_paid_rows | tt-ad-1001, 10 January 2027 |
| 24 | boosted_no_ad | KC-2701-902-C007 |
| 25 | organic_below_zero | KC-2701-902-C005 (12 January 2027) |
| 26 | data_check_failed | C3 (14 January 2027: 7 of 8 readings, 87.5%) |

Closed by the third morning: read_failed C004 (morning 1, read on morning 2), read_failed C002 (morning 2, read on morning 3), link_points_elsewhere C019 (morning 2; not fetched on morning 3). data_check_failed C3 was raised on morning 1 and is still open (section 6). Not raised by these fixtures: sheet_not_read for S2 to S6 and Google 403 (the sheet cases), paid_copy_failed and merge_failed (only when a fault is injected).

## 2. piece_daily on 14 January 2027

| Piece | views_total | source | paid_state | views_paid | views_organic | eng_total | eng_paid | eng_organic | paid_spend_rp | creator_cost_rp |
|---|---|---|---|---|---|---|---|---|---|---|
| KC-2701-902-C001 | 480,000 | Fetched | paid in | 272,000 | 208,000 | 26,600 | 2,917 | 23,683 | 13,600,000 | 5,090,909.09 |
| KC-2701-902-C002 | 190,000 | Fetched | paid in | 30,000 | 160,000 | 10,000 | 324 | 9,676 | 1,500,000 | 4,800,000 |
| KC-2701-902-C003 | 88,000 | Fetched | not boosted | 0 | 88,000 | 5,570 | 0 | 5,570 | 0 | 1,666,666.67 |
| KC-2701-902-C004 | 70,000 | Fetched | not boosted | 0 | 70,000 | 3,890 | 0 | 3,890 | 0 | 1,666,666.67 |
| KC-2701-902-C005 | 445,000 | Fetched | paid not yet in | empty | empty | 15,700 | empty | empty | 9,600,000 | 3,181,818.18 |
| KC-2701-902-C006 | 150,000 | Fetched | not boosted | 0 | 150,000 | empty | empty | empty | 0 | 3,000,000 |
| KC-2701-902-C007 | 60,000 | Fetched | paid not yet in | empty | empty | 2,550 | empty | empty | 0 | 750,000 |
| KC-2701-902-C008 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 642,857.14 |
| KC-2701-902-C009 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 3,428,571.43 |
| KC-2701-902-C012 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 1,000,000 |
| KC-2701-902-C013 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 428,571.43 |
| KC-2701-902-C014 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 428,571.43 |
| KC-2701-902-C020 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 1,666,666.67 |
| KC-2701-902-C021 | 33,000 | Creator screenshot | not boosted | 0 | 33,000 | 1,500 | 0 | 1,500 | 0 | 2,076,923.08 |

Not on 14 January: C010 (dropped; its rows run 9 to 13 January), C015 (not posted). Other days that test a rule:

| Piece and day | What it shows |
|---|---|
| KC-2701-902-C005, 12 January | views 300,000 (Fetched), check, organic empty: paid views to date exceed the total: check |
| KC-2701-902-C005, 13 January | views 420,000 (Fetched), paid in, organic 48,000: paid in |
| KC-2701-902-C007, 12 January | views 40,000 (Fetched), boosted with no ad, organic empty: Meta covers the day and no ad: boosted with no ad |
| KC-2701-902-C002, 13 January | views 150,000 (Fetched), paid in, organic 130,000: the 13 January read failed: the 12 January reading carries |
| KC-2701-902-C021, 12 January | views empty (Not yet in), not boosted, organic empty: screenshot not yet due (day 7 is 13 January) |
| KC-2701-902-C021, 13 January | views 33,000 (Creator screenshot), not boosted, organic 33,000: screenshot views |
| KC-2701-902-C010, 13 January | views 46,000 (Fetched), not boosted, organic 46,000: last day of the dropped piece |

## 3. campaign_daily for MP-2701-901

5 to 11 January: no reading yet, so impressions, every view and engagement figure, the engagement rates, cpv_organic, cpv_paid, cpv_blended, organic_share, goal_elapsed, pace and status are empty (spec M8, M9). pieces_planned, time_elapsed and paid_complete are filled every day; pieces_posted, creator_spend_rp, paid_spend_rp, views_paid_6s, thruplays, ad_impressions, cost_per_6s and cost_per_thruplay count from each piece's posting day (spec M4, M6; creator fees spread from the posting day to 18 January); on 11 January they are 11 pieces, creator spend Rp 12,449,388.12, paid spend Rp 14,500,000 and 40,500 6-second views. Every day is in `test/seed/test-campaign.json`. From 12 January:

| Column | 12 January | 13 January | 14 January |
|---|---|---|---|
| pieces_planned | 16 | 16 | 15 |
| pieces_posted | 15 | 15 | 14 |
| impressions | 1,120,000 | 1,427,000 | 1,516,000 |
| views_organic | 558,000 | 731,000 | 709,000 |
| views_paid | 222,000 | 644,000 | 302,000 |
| views_not_split | 340,000 | 52,000 | 505,000 |
| views_paid_6s | 55,500 | 68,000 | 75,500 |
| thruplays | 45,000 | 54,000 | 54,000 |
| ad_impressions | 1,040,000 | 1,260,000 | 1,320,000 |
| eng_organic | 33,643 | 52,788 | 44,319 |
| eng_paid | 2,377 | 7,297 | 3,241 |
| eng_blended | 36,020 | 60,085 | 47,560 |
| er_organic | 0.0768 | 0.0886 | 0.0793 |
| er_paid | 0.0107 | 0.0113 | 0.0107 |
| er_blended | 0.0546 | 0.0485 | 0.0552 |
| creator_spend_rp | 18,242,332.66 | 24,035,277.23 | 29,828,221.79 |
| paid_spend_rp | 19,100,000 | 23,200,000 | 24,700,000 |
| cpv_organic | 17.63 | 24.77 | 25.81 |
| cpv_paid | 50.00 | 36.02 | 50.00 |
| cpv_blended | 33.34 | 33.10 | 35.97 |
| cost_per_6s | 200.00 | 200.00 | 200.00 |
| cost_per_thruplay | 177.78 | 177.78 | 177.78 |
| organic_share | 0.7154 | 0.5316 | 0.7013 |
| time_elapsed | 0.5714 | 0.6429 | 0.7143 |
| goal_elapsed | 0.5600 | 0.7135 | 0.7580 |
| pace | 0.9800 | 1.1099 | 1.0612 |
| status | on pace | ahead | on pace |
| paid_complete | yes | yes | no |

Rates and costs are shown to 4 and 2 decimals; a build compares them to at least that many.

## 4. The same campaign with the split off (split_on false)

Every piece that is boosted or has a matched ad is `paid not yet in`, so `boosted_no_ad` (KC-2701-902-C007) and `organic_below_zero` (KC-2701-902-C005) are not raised. The figures below change; impressions, spend, 6-second views, ThruPlays, ad impressions, the blended cost per view, cost per 6-second view, cost per ThruPlay, pace and paid_complete are as in section 3.

| Column | 12 January | 13 January | 14 January |
|---|---|---|---|
| views_organic | 220,000 | 353,000 | 341,000 |
| views_paid | 0 | 0 | 0 |
| views_not_split | 900,000 | 1,074,000 | 1,175,000 |
| eng_organic | 6,170 | 12,335 | 10,960 |
| eng_paid | 0 | 0 | 0 |
| eng_blended | 6,170 | 12,335 | 10,960 |
| er_organic | 0.0617 | 0.0566 | 0.0574 |
| er_paid | empty | empty | empty |
| er_blended | 0.0617 | 0.0566 | 0.0574 |
| cpv_organic | 13.64 | 19.87 | 24.66 |
| cpv_paid | empty | empty | empty |
| organic_share | 1.0000 | 1.0000 | 1.0000 |

## 5. Run twice

Running any job a second time straight after the first, with the same inputs and the same "now", changes no row of any table except `job_runs` and `sheet_reads`, which gain one row per run (spec G10; ruling R2, step 1e-7, 18 December 2026).

## 6. The nightly accuracy checks (spec part 14.2)

The merge runs checks C1 to C7 after rebuilding the campaign (spec M14). On the invented campaign, after the third morning (today 15 January 2027):

| Check | Fires? | Subject | Detail or why not |
|---|---|---|---|
| C1 | no | | impressions equal organic + paid + not split on every day from 12 January (5 to 11 January have no impressions and are skipped) |
| C2 | no | | no fetched reading falls more than 5% from the piece's previous one (KC-2701-902-C002 is compared with 12 January across its failed 13 January read; KC-2701-902-C019's other post reading is left out) |
| C3 | yes | C3 | 14 January 2027: 7 of 8 readings, 87.5% |
| C4 | no | | paid_ad_daily and v_paid_source agree: TikTok Rp 16,900,000 to 14 January, Meta Rp 12,000,000 to 13 January (one row per key: tt-ad-1001's duplicated 10 January key counts once, Rp 2,100,000) |
| C5 | no | | TikTok complete_to is 1 day old and Meta's 2 days old; a check fires only above 2 |
| C6 | no | | C001: paid plays 272,000 of 540,000 ad impressions, 6-second 68,000; C002: paid plays 30,000 of 60,000 ad impressions, 6-second 7,500; C005: paid plays 372,000 of 720,000 ad impressions, no 6-second figure (Meta) |
| C7 | no | | KC-2701-902-C021 has a day 7 screenshot (13 January) but no link, so no fetched reading to compare; no other piece has a screenshot |

By morning, for the two checks that depend on the night (C1, C2, C4, C6 and C7 fire on no morning):

| Morning | Reading date | C3 | C5 |
|---|---|---|---|
| 1 (13 January 2027) | 12 January 2027 | fires, raised: 12 January 2027: 8 of 10 readings, 80.0% | passes |
| 2 (14 January 2027) | 13 January 2027 | fires, kept open, detail updated: 13 January 2027: 7 of 10 readings, 70.0% | passes |
| 3 (15 January 2027) | 14 January 2027 | fires, kept open, detail updated: 14 January 2027: 7 of 8 readings, 87.5% | passes |

C3 counts the links sent that night (`fetch_runs.links_sent`, last attempt per platform) against that reading date's `post_readings` with views and no `other post` flag. On 13 January KC-2701-902-C019's reading is an other post, so 7 of 10 (70.0%, not urgent: urgent is below 70%). The open issue is number 26 in section 1.

One case per check, each a change to the inputs or to a stored table with the issues it must raise, is in `test/fixtures/check-cases.json`:

| Case | Change | data_check_failed raised |
|---|---|---|
| check-C1 | The stored campaign_daily row of 14 January 2027 says views_paid 312,000 instead of 302,000 (a merge fault), read by the checks after the rebuild. | C1 14 January 2027: impressions 1,516,000; organic + paid + not split 1,526,000 (plus C3 as above) |
| check-C2 | The third morning's TikTok answer gives KC-2701-902-C003 playCount 70,000 instead of 88,000 (75,000 the day before). | C2 KC-2701-902-C003: 14 January 2027: 70,000 views, 6.7% below 75,000 on 13 January 2027 (plus C3 as above) |
| check-C3 | The third morning's Instagram run succeeds but returns no items (3 links sent). | C3: 14 January 2027: 4 of 8 readings, 50.0% (urgent) |
| check-C4 | The paid_ad_daily row of tt-ad-1001 for 12 January 2027 is deleted after the paid copy (a copy that lost a row). | C4 TikTok: spend to 14 January 2027: paid_ad_daily Rp 14,400,000, v_paid_source Rp 16,900,000, Rp 2,500,000 apart (plus C3 as above) |
| check-C5 | The checks run on 17 January 2027 with nothing newer loaded (Ian's load stopped). | C5 TikTok: complete_to 14 January 2027, 3 days before 17 January 2027; C5 Meta: complete_to 13 January 2027, 4 days before 17 January 2027 (plus C3 as above) |
| check-C6 | The paid source gives tt-ad-1001 on 14 January 2027 focused_6s 300,000 instead of 5,000. | C6 KC-2701-902-C001: paid 6-second focused views 363,000 exceed paid plays started 272,000 (plus C3 as above) |
| check-C7 | A fetched reading of KC-2701-902-C021 for 13 January 2027 (its day 7) is added with 25,000 views; the creator's day 7 screenshot says 33,000. | C7 KC-2701-902-C021: 13 January 2027 (day 7): screenshot 33,000, fetched 25,000, 32.0% apart (plus C3 as above) |

## 7. A date range: 13 to 14 January 2027 (step 2j-5)

Each piece's figures in the range are its running totals on 14 January less those on 12 January; a piece posted in the range starts from 0; organic, paid and engagements count only when known on both days; creator spend is the fees' share of the range's days, each fee spread from its posting day to 18 January (docs/METRICS.md part 2.6, R1 to R6, M6). With no range the figures are section 3's for 14 January.

| Figure | Campaign | TikTok | Instagram |
|---|---|---|---|
| Pieces in the sums | 15 | 7 | 8 |
| Posted in the range | 0 | 0 | 0 |
| Views | 436,000 | 208,000 | 228,000 |
| Organic | 191,000 | 128,000 | 63,000 |
| Paid | 80,000 | 80,000 | 0 |
| Not split | 165,000 | empty | 165,000 |
| Organic engagements | 12,866 | 11,366 | 1,500 |
| Organic views behind the engagement rate | 161,000 | 128,000 | 33,000 |
| Paid engagements | 864 | 864 | empty |
| Creator spend (Rp) | 11,585,889.13 | 7,340,259.75 | 4,245,629.38 |
| Creator spend behind organic cost per view (Rp) | 5,849,417.25 | 4,387,878.79 | 1,461,538.46 |
| Paid spend (Rp) | 5,600,000 | 4,000,000 | 1,600,000 |

Counted from 0 because the piece has no reading on 12 January (rule R3): KC-2701-902-C004, KC-2701-902-C021.

## 8. Workbook version 0.8: morning 1 read from a v0.8 copy (step 1e-8)

The sheet reader on `sheets/FIXTURE-SHEET-A-morning-1-v0.8.json` (13 January 2027 00:05; spec 0.9, rules S1, S3, R11, R12 and 3.3a) gives the same rows as on the v0.7 copy of morning 1 (sheet reader only, before the fetcher), except for what this section lists. Labels: `test/fixtures/template-headers-v0.8.json`.

| Table | What differs from the v0.7 copy |
|---|---|
| campaigns | workbook_version 0.8; thruplay_rate 0.25 (I12); paid_thruplay_target 400,000 (N12); thruplay_plan 325,000 (AA62); planned_cost_per_thruplay_rp 80 (S12). Every other column the same |
| paid_lines | The three rows below. Social plan row 34 is refused as before: O says `Line 07`, expected `Line 03` (issue code_does_not_match_row, Social plan row 34) |
| paid_line_codes | Two rows, from the LinkTrace tab (source `linktrace tab`): DP-2701-903-S01 on line 1 (tab row 18) and DP-2701-903-S02 on line 2 (tab row 19), both in_linktrace yes, with the tab's campaign and ad group names. DP-2701-903-S04 (tab row 20) is `Not done`: not a code yet, not stored |
| pieces | Same 19 rows and states; paid_line holds the typed `Line 01`, `Line 02`, `Line 09`; paid_line_no 1 for KC-2701-902-C001, 2 for KC-2701-902-C005 and KC-2701-902-C007, empty for KC-2701-902-C015 (issue boost_paid_line_unknown, as before) |
| issues | setup_not_in_linktrace for DP-2701-903-S04 is not raised; no_setup_code `Line 04` is raised instead (Digital ops: line 4 has a budget, the campaign is live, and the LinkTrace tab has no recorded code for it). Every other issue the same |
| sheet_reads | workbook_version 0.8 |

| Line | Row | Platform | Buying | setup_code | Cost per view (Rp) | Cost per ThruPlay (Rp) | 1-second views planned | 6-second views planned | ThruPlay rate | ThruPlays planned | Buying exception | Campaign and ad group name | in_linktrace | line_check |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 32 | tiktok | CPV | DP-2701-903-S01 | 50 | | 1,600,000 | 400,000 | | | | empty | yes | OK |
| 2 | 33 | instagram | CPV | DP-2701-903-S02 | | 80 | 1,000,000 | | 0.25 | 250,000 | | empty | yes | OK |
| 4 | 35 | instagram | RF | empty | 10 | | 300,000 | | 0.25 | 75,000 | | empty | no | OK |

Line 2 is Instagram Views bought on CPV: N is the cost per ThruPlay, so planned_cost_per_view_rp is empty and J (20,000,000 / 80 / 0.25 = 1,000,000) is unchanged, which keeps every planned view figure of sections 1 to 7. AA62 = 250,000 + 75,000; S12 = 20,000,000 / 250,000.

Variations, each on its own copy of this file:

| Change | Expected |
|---|---|
| LinkTrace tab row 20 (DP-2701-903-S04) J `Done` | DP-2701-903-S04 stored on line 4 with in_linktrace no (it is not in `linktrace-codes.json`); paid line 4 setup_code DP-2701-903-S04, in_linktrace no; issue setup_not_in_linktrace DP-2701-903-S04; no no_setup_code |
| A second tab row for line 1: `Set-up code`, DP-2701-903-S03, `Social plan`, `32`, J `Done` (and DP-2701-903-S03 added to LinkTrace as SETUP under the DP code) | Line 1 has two codes in paid_line_codes; paid_lines.setup_code stays DP-2701-903-S01 (the first on the tab) |
| Campaign B48 `Planning` | No no_setup_code (raised only for a live campaign) |
| Flow A1 says `version 1.0` | Not read: `not read: workbook version ... is not 0.6, 0.7, 0.8 or 0.9` (0.9 is read from step 4h-9) |
| Social plan O23 says `Set-up code (made here)` (a v0.7 label in a v0.8 file) | Not read: `not read: Social plan O23 says Set-up code (made here), expected Paid line (number)` |

### The ThruPlay plan on the screens (step 2j-7, K39)

The test campaign (a v0.7 workbook) given its v0.8 copy's plan: campaigns.thruplay_plan 325,000 and paid lines 2 and 4 planned ThruPlays 250,000 and 75,000 (sum 325,000). The plan to date, or in the range, is the plan times the share of the campaign's days (as the 6-second plan, K38). ThruPlays are Meta's, so the Instagram platform shows the campaign's figures and TikTok shows no ThruPlay plan.

| Selection | ThruPlays | Plan | Plan to date or in the range | Share of that plan |
|---|---|---|---|---|
| No plan (the v0.7 test campaign as loaded) | 54,000 | none | none | none: 'no ThruPlay plan in this workbook (added in version 0.8)' |
| Campaign, to 14 January | 54,000 | 325,000 | 232,143 | 23.3% |
| Campaign, 13 to 14 January | 9,000 | 325,000 | 46,429 | 19.4% |
| Instagram, to 14 January | 54,000 | 325,000 | 232,143 | 23.3% |
| TikTok, to 14 January | 0 | none | none | none |

