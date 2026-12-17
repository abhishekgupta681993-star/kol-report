# KOL Reporting: known totals of the invented test campaign

Step 1e-2, 17 December 2026, written by Abhishek's Claude (build manager) with `test/tools/make_fixtures.py`, which also wrote `test/fixtures/`. Every name, code, link and figure is invented (Demo data). Specification: `docs/SPEC-DATA-JOBS.md` version 0.3.

Every build of the jobs runs the three mornings below on the fixtures and must give exactly these figures. A figure that does not match is a fault in the build, or a question for the build manager; it is never fixed by editing this file or the fixtures (guide G5).

## How to run the three mornings

Settings: `test/fixtures/settings.json` (split on). LinkTrace: `linktrace-codes.json`. "Now" is set by the test, in Jakarta time.

| Morning | Sheet reader | Fetcher (reading date) | Paid copier | Then |
|---|---|---|---|---|
| 1 | 13 January 2027 05:30: `sheets/FIXTURE-SHEET-A-morning-1.json`, `sheets/FIXTURE-SHEET-C.json` | 06:00 (12 January): `apify/morning-1-*.json` | 08:30, after `load-20270113` (rows with loaded_at up to 13 January 08:10) | merge after each job |
| 2 | 14 January 2027 05:30: `sheets/FIXTURE-SHEET-A-morning-2.json`, sheet C again | 06:00 (13 January); Instagram run 1 still RUNNING at 06:30, aborted, run 2 answers | 08:00, after `load-20270114b` (`load-20270114a` failed, ignored) | merge after each job |
| 3 | 15 January 2027 05:30: `sheets/FIXTURE-SHEET-A-morning-3.json` (C010 dropped, row 23 emptied), sheet C again | 06:00 (14 January) | 12:00, after `load-20270115` (TikTok rows only) | merge after each job |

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

Closed by the third morning: read_failed C004 (morning 1, read on morning 2), read_failed C002 (morning 2, read on morning 3), link_points_elsewhere C019 (morning 2; not fetched on morning 3). Not raised by these fixtures: sheet_not_read for S2 to S6 and Google 403 (the sheet cases), paid_copy_failed and merge_failed (only when a fault is injected).

## 2. piece_daily on 14 January 2027

| Piece | views_total | source | paid_state | views_paid | views_organic | eng_total | eng_paid | eng_organic | paid_spend_rp | creator_cost_rp |
|---|---|---|---|---|---|---|---|---|---|---|
| KC-2701-902-C001 | 480,000 | Fetched | paid in | 272,000 | 208,000 | 26,600 | 2,917 | 23,683 | 13,600,000 | 8,000,000 |
| KC-2701-902-C002 | 190,000 | Fetched | paid in | 30,000 | 160,000 | 10,000 | 324 | 9,676 | 1,500,000 | 8,000,000 |
| KC-2701-902-C003 | 88,000 | Fetched | not boosted | 0 | 88,000 | 5,570 | 0 | 5,570 | 0 | 3,000,000 |
| KC-2701-902-C004 | 70,000 | Fetched | not boosted | 0 | 70,000 | 3,890 | 0 | 3,890 | 0 | 3,000,000 |
| KC-2701-902-C005 | 445,000 | Fetched | paid not yet in | empty | empty | 15,700 | empty | empty | 9,600,000 | 5,000,000 |
| KC-2701-902-C006 | 150,000 | Fetched | not boosted | 0 | 150,000 | empty | empty | empty | 0 | 5,000,000 |
| KC-2701-902-C007 | 60,000 | Fetched | paid not yet in | empty | empty | 2,550 | empty | empty | 0 | 1,500,000 |
| KC-2701-902-C008 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 1,500,000 |
| KC-2701-902-C009 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 8,000,000 |
| KC-2701-902-C012 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 2,000,000 |
| KC-2701-902-C013 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 1,000,000 |
| KC-2701-902-C014 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 1,000,000 |
| KC-2701-902-C020 | empty | Not yet in | not boosted | empty | empty | empty | empty | empty | 0 | 3,000,000 |
| KC-2701-902-C021 | 33,000 | Creator screenshot | not boosted | 0 | 33,000 | 1,500 | 0 | 1,500 | 0 | 3,000,000 |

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

5 to 11 January: no reading yet, so impressions and every view, engagement, rate, cost per view, pace and status figure are empty (spec M9). pieces_posted, creator_spend_rp, paid_spend_rp, views_paid_6s, thruplays and ad_impressions count from each piece's posting day (spec M4, M6); on 11 January they are 11 pieces, Rp 41,500,000, Rp 14,500,000 and 40,500 6-second views. Every day is in `test/seed/test-campaign.json`. From 12 January:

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
| creator_spend_rp | 53,000,000 | 53,000,000 | 53,000,000 |
| paid_spend_rp | 19,100,000 | 23,200,000 | 24,700,000 |
| cpv_organic | 43.01 | 47.88 | 42.31 |
| cpv_paid | 50.00 | 36.02 | 50.00 |
| cpv_blended | 64.38 | 53.40 | 51.25 |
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

Every piece that is boosted or has a matched ad is `paid not yet in`; nothing else changes.

| Column | 12 January | 13 January | 14 January |
|---|---|---|---|
| views_organic | 220,000 | 353,000 | 341,000 |
| views_paid | 0 | 0 | 0 |
| views_not_split | 900,000 | 1,074,000 | 1,175,000 |
| eng_organic | 6,170 | 12,335 | 10,960 |
| er_organic | 0.0617 | 0.0566 | 0.0574 |
| cpv_organic | 36.36 | 39.66 | 41.06 |

## 5. Run twice

Running any job a second time straight after the first, with the same inputs and the same "now", changes no row of any table except `job_runs` (spec G10).
