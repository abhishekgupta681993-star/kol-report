# KOL Reporting: specification of the data jobs

Version 0.21, 29 December 2026; 0.21 keeps only the Apify fields the report uses and hides the weekly check until its button exists (step T-19, written by Thalia's Claude); 0.20 corrects words only (step T-21, written by Thalia's Claude): no rule and no figure changes; 0.18 says in P6 which rows set the two marks of 3.8 (step T-18, written by Thalia's Claude, not yet approved: no rule about figures changes; 0.17 is step T-17, on its own branch); 0.16 closes the issues of campaigns never stored and shows them on the screens (step T-16, written by Thalia's Claude: no rule about figures changes); 0.15 reads the boost and a boosted piece's paid line from LinkTrace (step T-15, written by Thalia's Claude, not yet approved: it changes where an input is read, not a rule about figures); 0.14, 23 December 2026, written by Abhishek's Claude (build manager), shows the ad preview link of a boosted piece (step 4h-11, Abhishek, 23 December 2026); 0.13 treats a boost decided before its ad exists as planned (step 4h-10, Abhishek's ruling of 23 December 2026); 0.12 reads workbook version 0.9 (step 4h-9); 0.11 reads workbook version 0.8 as it was released on 18 December 2026 (step 4h-8); 0.10 writes Abhishek's rulings of step 1e-7 on the sheet reader's and the fetcher's open readings (R1 to R8); 0.9 reads workbook version 0.8 as well as 0.6 and 0.7 (step 1e-8, Abhishek's decision of 18 December 2026, Change log row 74); 0.8 chains the morning jobs (G17, step 1e-6). Version 0.7 of 17 December 2026 had its open assumptions O3, O6 and O10 brought up to date the same evening from Change log row 57 (no rule changed). 0.3 (merged on Abhishek's word) added
the test campaign of option A, the metric register and Ian's answers to 1b-1; 0.4 adds the read just after midnight
(decision D10, step 1b-2) and the accuracy checks of part 14 (Abhishek, 17 December 2026); 0.5 says exactly how the
nightly checks are worked and gives their expected results on the invented campaign (step 1e-4); 0.6 spreads each
creator fee from its posting day to the campaign's last day (M6, step 2j-6, Abhishek's decision on K37); 0.7
settles the contradictions the cross-check of step 1e-5 found between this file, the fixtures, the seed, the known
totals and the register.
Changes from 0.1 and 0.2 are listed at the end. Built from the approved whiteboard v0.3 (`docs/design/WHITEBOARD-v0.3.md`, sections 3 to 7, with
decisions D1 to D10 as recommended there), the workbook column maps v0.7 and v0.8
(`context/workbook-template/03-COLUMN-MAP-v0.7.md`, `03-COLUMN-MAP-v0.8.md`), LinkTrace's view `kolinks_codes` (netlink-code-site migration
011) and the merged set-up scripts `db/setup.sql` and `db/setup-test.sql`.

This file wins over the guide and CLAUDE.md. If it is silent or seems wrong, the builder's Claude stops and asks;
the answer is written here by the build manager, never decided inside a build session.

Parts:

1. Ground rules for every job
2. The settings the jobs read
3. The tables, column by column
4. Job 1: the sheet reader (00:05, starts the morning chain)
5. Job 2: the Apify fetcher (when the sheet reader ends; 00:30 at the latest)
6. Job 3: the paid copier (after Ian's load)
7. Job 4: the merge (after each of the three)
8. The issues the jobs raise (Needs attention)
9. How the jobs are tested
10. Open assumptions, waiting for answers
11. Where this differs from the whiteboard, and why
12. Knock-on for other checklist steps
13. The test campaign (test copy only)
14. Accuracy checks against real numbers

## 1. Ground rules for every job

| # | Rule |
|---|---|
| G1 | **Schema.** Every table is made by the site's migrations (step 1f-1) in the schema named by `DATABASE_SCHEMA` (`kol_report` live, `kol_report_test` test). Code never writes a schema name: it sets `search_path` from the setting. LinkTrace's view is read from the schema in `LINKTRACE_SCHEMA` (`code_site` live, `code_site_test` test). The paid views `v_paid_source` and `v_load_log` already sit in the site's own schema (made by `db/setup*.sql`). |
| G2 | **Row level security** on every table, with a policy for the site's own login. The migration also gives `kol_report_test_reader` a read policy on each table, but only where that role exists and may use the current schema (so only in the test schema): `if exists (select 1 from pg_roles where rolname = 'kol_report_test_reader') and has_schema_privilege('kol_report_test_reader', current_schema(), 'usage') then create policy reader_can_read on <table> for select to kol_report_test_reader using (true)`, the form tested in 1a-2. Never a schema name in a migration. |
| G3 | **Days are Jakarta days.** Every date column is a calendar date in Asia/Jakarta (WIB, UTC+7). Every timestamp is stored as `timestamptz` and shown in WIB. A time from Apify (UTC) is turned into Jakarta time before its date is taken. |
| G4 | **A reading counts for the day before.** The fetch runs just after midnight (when the sheet reader that starts at 00:05 WIB ends, G17; decision D10, Abhishek, 17 December 2026), so a reading counts for the Jakarta day that has just ended, the same day the ad accounts cut at. |
| G5 | **Unknown is empty, never 0.** A figure not yet known is `null` and shows as "Not yet in". 0 is stored only where 0 is true (a piece that is not boosted has 0 paid views). |
| G6 | **Money** is Rupiah before tax, stored as `numeric(16,2)`, column names ending `_rp`. US dollars appear only as Apify's run cost (`cost_usd`). |
| G7 | **Nothing personal beyond the work.** Never read or store a creator's final rate (KOL grid U), contacts, vetting (Z), names (C) or any Discovery column. A creator is known by handle and platform only. Of an Apify answer only the fields the report uses are stored (3.5, T-19): no display name, bio, avatar, caption, tagged people or other people's comments. No screenshot is ever stored; the day 7 and day 14 figures are numbers typed in the sheet. |
| G8 | **No secret in code, logs or tables.** Keys come from the settings file. Logs and `raw` columns never hold a key or a database address. |
| G9 | **One run at a time.** Each job takes a Postgres advisory lock named for the job and the schema (`pg_try_advisory_lock(hashtext('<job>:' \|\| current_schema()))`). If the lock is held, the new run writes a `job_runs` row "skipped: already running" and stops. |
| G10 | **Safe to run again.** Every job can run twice in a row with the same inputs and leave the same tables. Writes for one campaign (sheet reader, merge) or one ad (paid copier) happen in one transaction: a failure leaves the last good state. |
| G11 | **One campaign's failure never stops the others.** Each campaign, platform run or ad is handled on its own; its failure is recorded and the job moves on. |
| G12 | **Every run is logged** in `job_runs`, and the job's own log table where it has one (`sheet_reads`, `fetch_runs`, `paid_loads`). This feeds the run strip on the dashboard. |
| G13 | **Codes are matched without regard to capital letters**, after trimming spaces. Creator keys are stored lower case: handle without "@", lower case, `" \| "`, platform lower case (`sample_creator_01 \| tiktok`). |
| G15 | **Test data is never touched by the jobs.** A campaign with `is_test_data = true` (part 13) is skipped by every job: the sheet reader does not read it, the fetcher sends none of its links, the paid copier does not count it among our campaigns, the merge does not rebuild it, and no job raises, updates or closes an issue or unmatched ad marked `is_test_data`. Its rows change only through the load command of part 13 |
| G16 | **Every figure on a screen has a row in `docs/METRICS.md`** (the metric register): what it means, where it comes from, how it is worked out, what it rests on and how far it has been checked. A change to a rule in parts 3 to 7 that changes a figure changes the register in the same commit. If the two disagree, the build stops and the build manager settles it |
| G17 | **The morning chain** (Abhishek, build session 2, 17 December 2026: each job starts when the one before it ends, not on fixed slots). (1) The sheet reader's timer at 00:05 starts the chain. A sheet reader run started by its timer, whatever its result (`ok`, `partial`, `failed`), starts the fetcher once its run is committed (trigger `after sheet_reader`); a run started by Refresh starts the merge instead, never the fetcher. A run skipped because another holds the lock starts nothing: the running one does. (2) The fetcher's timer, at 00:30 and 01:00, is only the latest start: it starts the fetcher only if no fetcher run for that reading date has started (no `fetch_runs` row with that `reading_date` and `attempt = 1`) and the sheet reader is not running (its advisory lock is free: `pg_try_advisory_lock`, released at once). Otherwise it writes `job_runs` "skipped: started after the sheet reader" or "skipped: waiting for the sheet reader". (3) The fetcher starts the merge once both platforms' runs have ended (part 5). (4) The paid copier runs after the staging load (P1) and starts the merge. (5) A merge asked for while one is running is not lost: when a merge run ends, if any merge run was skipped as "already running" after it started, it runs once more (trigger `after merge`), at most once. The order of a morning is therefore sheet reader, fetcher, merge; then, after the 07:30 staging load, paid copier, merge |
| G14 | **Each job is one function** that a timer, the Refresh click or the Apify webhook can call. How the VPS starts them (systemd timers calling a script or an internal route with `CRON_SECRET`) is set in step 1f-2. |

## 2. The settings the jobs read

From the settings file on the VPS (names only here; values are typed there by their holders, guide F2):

| Name | Used by | Holds |
|---|---|---|
| `DATABASE_URL` | all | The login's address (Asfa) |
| `DATABASE_SCHEMA` | all | `kol_report` or `kol_report_test` |
| `LINKTRACE_SCHEMA` | sheet reader | `code_site` or `code_site_test` (new name: see part 12) |
| `GOOGLE_SERVICE_ACCOUNT_FILE` | sheet reader | Path of the service account key (Abhishek, step 2e-1) |
| `APIFY_TOKEN` | fetcher | The company Apify key (Asfa) |
| `AUTH_URL` | fetcher | The site's address; the webhook is `<AUTH_URL>/api/jobs/apify-webhook` |
| `CRON_SECRET` | fetcher, timers | Checks that a webhook or timer call is ours |
| `APP_ENV` | all | `production` or `test`, shown in logs |

From the `settings` table (changed by an admin on the site, every change in `audit_log`):

| Key | Default | Used by | Meaning |
|---|---|---|---|
| `split_on` | `false` | merge | Organic and paid split per piece. Switched on in step 4b-4, once one day with Ian's new fields is loaded |
| `read_photo_posts` | `false` | fetcher | Whether Photo and Carousel pieces are sent to Apify. Set after Friday's test (step 2i-3) |
| `instagram_views_field` | `videoPlayCount` | fetcher | Which Instagram field is the views. Step 2i-3 may change it to `igPlayCount` |
| `paid_lag_days` | `1` | paid copier | How many days before the load's date the paid figures count as complete (open assumption O3) |
| `paid_restate_days` | `14` | paid copier | How many days after a campaign is Completed its ads are still copied, for restated figures (O3) |
| `transparent_clients` | empty list | screens only | Clients whose cost the brand team may see. Not used by the jobs |

## 3. The tables, column by column

Types are PostgreSQL. "Key" is the primary key. Every table also has `created_at timestamptz default now()` and
`updated_at timestamptz` unless it says otherwise. Columns named after a sheet cell are read from that cell on every
sheet read.

### 3.1 campaigns (one row per campaign). Written by the sheet reader

| Column | Type | From |
|---|---|---|
| mp_code (key) | text | Campaign B22. Must be an MP code in use in LinkTrace |
| kc_code | text not null | Campaign B23. Must sit under B22 in LinkTrace |
| dp_code | text | Campaign B24. Must sit under B22 in LinkTrace when given |
| st_code | text | Campaign B25. May be empty |
| client, brand, brand_short | text | LinkTrace view, the MP code's row |
| title | text | Campaign B14 |
| start_date, end_date | date | Campaign B40, B42 |
| state | text, check in (`planning`, `live`, `completed`) | Campaign B48, lower case. The one master of the state |
| live_on | date | LinkTrace tab B8 ("Campaign live on"), a date written as text (`15 December 2026`) |
| impressions_target | bigint | Social plan N8 |
| organic_views_target | bigint | Social plan N9 |
| paid_views_target | bigint | Social plan N10 |
| paid_6s_target | bigint | Social plan N11 (TikTok) |
| organic_share_min | numeric(6,4) | Social plan I9 (0.20 today) |
| pace_band | numeric(6,4) | Social plan I10 (0.10 today) |
| creator_budget_rp, paid_budget_rp | numeric(16,2) | Campaign B43, B44 |
| organic_er_target | numeric(6,4) | Campaign B45 |
| thruplay_rate | numeric(6,4) | Social plan I12 (v0.8; empty for v0.6 and v0.7) |
| paid_thruplay_target | bigint | Social plan N12 (v0.8: paid 1-second views x I12; empty before) |
| thruplay_plan | bigint | Social plan AA62 (v0.8: the planned ThruPlays of the Instagram paid lines; the plan of K39; empty before) |
| planned_cost_per_thruplay_rp | numeric(12,2) | Social plan S12 (v0.8; empty before) |
| sheet_file_id | text | From LinkTrace's `google_sheet_url` (the id between `/d/` and `/edit`) |
| workbook_version | text, check in (`0.6`, `0.7`, `0.8`) | Flow A1 |
| visible_to_brand | boolean not null default false | Set by an admin on the site. The sheet reader never changes it |
| last_read_at | timestamptz | Set by the sheet reader |
| last_read_result | text | `ok`, or `not read: <reason>` |
| first_seen_at | timestamptz | The first morning the campaign was found |
| is_test_data | boolean not null default false | True only for a campaign loaded by part 13. Never set by a job |

### 3.2 creators (one row per approved creator account in a campaign). Written by the sheet reader

| Column | Type | From |
|---|---|---|
| mp_code + creator_key (key) | text, text | The campaign; KOL grid B, normalised (G13) |
| handle | text | KOL grid D, without "@" |
| platform | text, check in (`tiktok`, `instagram`) | KOL grid E, lower case |
| followers | bigint | KOL grid H |
| tier | text | KOL grid I |
| size_group | text, check in (`Mega`, `Macro`, `Micro`, `Nano`) | KOL grid AN |
| planned_views | bigint | KOL grid P |
| planned_engagements | bigint | KOL grid Q |
| client_cost_rp | numeric(16,2) | KOL grid BS in a v0.7 sheet; KOL grid V in a v0.6 sheet |
| sheet_row | integer | The KOL grid row (23 to 222) |

Only rows whose KOL grid Y is `Approved` are stored. A creator who is no longer Approved is deleted unless one of its
pieces has a reading; then it stays, and an issue is raised (part 8, `creator_not_approved`).

### 3.3 paid_lines (one row per paid line). Written by the sheet reader

| Column | Type | From |
|---|---|---|
| mp_code + line_no (key) | text, integer | The campaign; the Social plan row less 31 (row 32 is line 1, up to line 30) |
| setup_code | text, unique when given | v0.6 and v0.7: Social plan O (R11). v0.8: the line's first set-up code on the LinkTrace tab (3.3a); empty while it has none. Every code of the line is in paid_line_codes |
| platform | text, check in (`tiktok`, `instagram`) | Social plan C, lower case |
| objective | text | Social plan E |
| start_date, end_date | date | Social plan F, G. The end date extends a boosted piece's stop date |
| budget_rp | numeric(16,2) | Social plan M |
| planned_cost_per_view_rp | numeric(12,2) | Social plan N (per 6-second view on TikTok, per 1-second view on Instagram); empty on a v0.8 Instagram line bought on CPV, where N is per ThruPlay |
| planned_cost_per_thruplay_rp | numeric(12,2) | v0.8: Social plan N on an Instagram line bought on CPV; empty otherwise |
| planned_views_1s | bigint | Social plan J |
| planned_views_6s | bigint | Social plan L (TikTok) |
| buying | text | Social plan V (`CPV`, `CPM`, `RF`) |
| buying_exception | text | v0.8: Social plan Y (`CPM` on an Instagram Views line); empty before |
| thruplay_rate | numeric(6,4) | v0.8: Social plan Z (Instagram lines); empty before |
| planned_thruplays | bigint | v0.8: Social plan AA (Instagram lines); empty before |
| line_check | text | v0.8: Social plan AB (`OK` or what is wrong); empty before |
| campaign_name, ad_group_name | text | v0.6 and v0.7: Social plan W, X. v0.8: empty (the names belong to each code, 3.3a) |
| in_linktrace | boolean not null | Whether LinkTrace holds at least one of the line's set-up codes |
| sheet_row | integer | The Social plan row |

### 3.3a paid_line_codes (one row per set-up code). Written by the sheet reader

New in version 0.9. From workbook v0.8 digital operations make the set-up codes in LinkTrace, one per ad group, so a
paid line can have several; the paid copier and the checks read the codes from here, whatever the version.

| Column | Type | From |
|---|---|---|
| setup_code (key) | text | v0.6 and v0.7: Social plan O. v0.8: LinkTrace tab B, on a row with A `Set-up code`, C `Social plan`, D the line's Social plan row (written as text), I not `Dropped` and J `Done` (column map v0.8, section 10). A row with J `Not done` is not a code yet and is not stored |
| mp_code, line_no | text, integer | The campaign; the line (from O's row, or the tab's D less 31) |
| in_linktrace | boolean not null | Whether `kolinks_codes` holds the code (`kind = 'SETUP'`) under B24 |
| campaign_name, ad_group_name | text | v0.6 and v0.7: Social plan W, X. v0.8: LinkTrace tab E, F |
| source | text, check in (`social plan`, `linktrace tab`) | Where the code was read |
| sheet_row | integer | The Social plan row (v0.6, v0.7) or the LinkTrace tab row (v0.8) |

### 3.4 pieces (one row per agreed piece). Written by the sheet reader; platform_post_id by the fetcher

| Column | Type | From |
|---|---|---|
| content_code (key) | text | Pieces E. Must equal the code worked out from the row (part 4, check R1) |
| mp_code | text not null | The campaign |
| creator_key | text not null | Pieces B, normalised |
| piece_no | integer | Pieces D |
| platform | text | From the creator key |
| format | text | Pieces F (`Video`, `Photo`, `Carousel`, `Story`, `Live`) |
| duration_s, brand_at_s | integer | Pieces G, H |
| planned_views | bigint | Pieces I. Empty for a story |
| posting_due | date | Pieces W |
| date_posted | date | Pieces X |
| post_link | text | LinkTrace's link once recorded; else Pieces Y. Stored normalised (part 4, R6) |
| link_source | text, check in (`linktrace`, `sheet`) | Which of the two gave the link |
| link_state | text, check in (`ok`, `no link`, `not a post link`, `wrong platform`, `used twice`) | Worked out each read (part 4, R6 and R7) |
| lt_state | text | The content code's state in LinkTrace (`live`, `cancelled`, ...), or `not in linktrace` |
| match_state | text, check in (`matched`, `not in linktrace`, `creator differs`, `creator not approved`, `missing from sheet`) | Worked out each read (part 4, R3, R4 and R9) |
| boosted | boolean not null default false | LinkTrace's decision (`kolinks_codes.boosted`), else Pieces AB (`Yes`): "Changes in version 0.15" says when |
| boost_code | text | LinkTrace's (`kolinks_codes.boost_code`), else Pieces AC, in the same way |
| paid_line | text | Pieces AD as typed: a set-up code in v0.6 and v0.7, the line's number (`Line 01`) in v0.8 |
| paid_line_no | integer | A boosted piece's line from its placement in LinkTrace, when it has one the workbook holds (0.15); else the paid line AD names (R12): the line whose set-up code it is (v0.6, v0.7) or whose number it is (v0.8); empty when it names none |
| placed_line_nos | integer[] not null default '{}' | Every paid line a boosted piece's ads may sit on, from its placements in LinkTrace (0.15); empty with no placement: then `paid_line_no` alone counts |
| placed_elsewhere | boolean not null default false | LinkTrace places the boosted piece on a paid line this workbook does not hold (0.15) |
| creative_name | text | Pieces AE |
| day7_views, day7_eng | bigint | Pieces AF, AG |
| day14_views, day14_eng | bigint | Pieces AH, AI |
| client_cost_rp | numeric(16,2) | Pieces AJ |
| dropped | boolean not null default false | Pieces AK = `Yes`, or the code cancelled in LinkTrace |
| dropped_on | date | The day before the Jakarta date of the first sheet read that saw the piece dropped (the reading date of that morning, G4) |
| proof_link | text | Pieces AP (v0.7 only) |
| platform_post_id | text | From Apify's first good answer (TikTok `id`, Instagram `shortCode`) |
| stop_date | date | Worked out: the last reading date to fetch (part 4, R10) |
| sheet_row | integer | The Pieces row (5 to 404) |

A piece is **in the sums** on a day when `match_state = 'matched'`, `date_posted` is set, and it is not dropped on that
day (`dropped = false`, or the day is before `dropped_on`). A piece is
**fetched** when it is in the sums, `link_state = 'ok'`, its format is read (part 5) and the reading date is not
after `stop_date`.

### 3.5 post_readings (rows are only added). Written by the fetcher

| Column | Type | From |
|---|---|---|
| content_code + reading_date + source (key) | text, date, text | One reading per piece, per Jakarta day, per source (G4) |
| source | text, check in (`apify`) | Apify today; TikTok's own route later |
| fetched_at | timestamptz | When the answer was read from the dataset |
| views | bigint | TikTok `playCount`; Instagram the field in `instagram_views_field` |
| likes | bigint | TikTok `diggCount`; Instagram `likesCount` (empty when it is -1) |
| comments | bigint | TikTok `commentCount`; Instagram `commentsCount` |
| shares, saves, reposts | bigint | TikTok `shareCount`, `collectCount`, `repostCount`; Instagram empty |
| likes_hidden | boolean not null default false | True when Instagram returns -1 for likes |
| followers | bigint | TikTok `authorMeta.fans`; Instagram empty |
| author_handle | text | TikTok `authorMeta.name`; Instagram `ownerUsername` |
| posted_at | timestamptz | TikTok `createTimeISO`; Instagram `timestamp` |
| platform_post_id | text | TikTok `id`; Instagram `shortCode` |
| flag | text | Empty, or `other post`, `handle differs`, `posting day differs` (part 5, A2 to A4) |
| error_code | text | TikTok `errorCode`; Instagram `error`. When set, every figure is empty |
| apify_run_id | text not null | The run |
| raw | jsonb not null | Of the answer item, only the fields the report uses, as received (T-19). TikTok: `submittedVideoUrl`, `errorCode`, `id`, `createTimeISO`, `createTime`, `playCount`, `diggCount`, `commentCount`, `shareCount`, `collectCount`, `repostCount`, `authorMeta.name`, `authorMeta.fans`. Instagram: `inputUrl`, `error`, `shortCode`, `ownerUsername`, `timestamp`, `videoPlayCount`, `igPlayCount`, `likesCount`, `commentsCount`. Any other field, one Apify adds later included, is dropped before the row is stored. The list is in `lib/jobs/reading-fields.ts` |

"Never overwritten" means a row with figures is never changed. One exception: a row holding only an error may be
replaced the same day by an answer with figures (a second run that morning). No `updated_at` on this table.

### 3.6 fetch_runs (one row per Apify run). Written by the fetcher

| Column | Type | Holds |
|---|---|---|
| apify_run_id (key) | text | Apify's run id |
| platform | text | `tiktok` or `instagram` |
| reading_date | date | The day the readings count for |
| attempt | integer | 1, or 2 for the same morning's retry |
| started_at, finished_at | timestamptz | |
| status | text, check in (`running`, `succeeded`, `failed`, `timed out`, `aborted`) | From Apify, or `timed out` after 30 minutes |
| links_sent, answered, failed | integer | Links sent; links an item came back for (an error item counts); links with no figures (no item, or an error) |
| unmatched_items | integer | Answer items that echoed no link we sent |
| dataset_id | text | Apify's dataset id |
| cost_usd | numeric(10,4) | Apify's `usageTotalUsd` for the run |

### 3.7 paid_ad_daily (one row per ad, per day, per placement, in our campaigns). Written by the paid copier

| Column | Type | From |
|---|---|---|
| date + platform + account_id + ad_id + placement (key) | date, text, text, text, text | `v_paid_source`. Placement is stored as `''` (empty text) whenever the source gives null or nothing (every TikTok row; Meta rows until step 2d-5); the Meta values `instagram` and `facebook` are compared without regard to capital letters |
| platform | text | `TikTok` or `Meta`, as loaded |
| ad_name, campaign_name | text | As loaded |
| content_code | text | Read out of the ad's latest name (part 6, P3), applied to all of that ad's days |
| setup_code | text | Read out of the campaign name |
| spend_rp | numeric(16,2) | `spend`: Rupiah, before tax (O1, settled) |
| impressions, clicks | bigint | As loaded |
| views_1s | bigint | Ian's new field: plays started, TikTok `video_play_actions` and Meta video plays (`video_play_actions`). Not TikTok's 2-second views, which the current views column holds (O4). Empty until loaded |
| views_6s | bigint | `focused_6s`: TikTok's 6-second focused views (`engaged_view`), not plain 6-second views (Abhishek, 17 December 2026) |
| thruplays, video_100 | bigint | As loaded (Meta) |
| likes, comments, shares, saves | bigint | Ian's new fields. Empty until loaded. `saves` is Meta only: TikTok's report has no saves metric |
| match_state | text, check in (`matched`, `unmatched`, `code unknown`, `facebook placement`) | Part 6, P4 |
| duplicate_rows | integer not null default 1 | How many source rows had this key (more than 1 is flagged) |
| loaded_at | timestamptz | As loaded |
| copied_at | timestamptz not null | This copy |

### 3.8 paid_loads (one row per platform). Written by the paid copier

| Column | Type | Holds |
|---|---|---|
| platform (key) | text | `TikTok` or `Meta` |
| complete_to | date | The last Jakarta day whose paid figures count as complete (part 6, P6) |
| last_load_run_id | text | From `v_load_log` |
| last_load_finished_at | timestamptz | From `v_load_log` |
| last_copied_at | timestamptz | This job's last copy |
| has_views_1s | boolean not null default false | True once one day of this platform has `views_1s` filled |
| has_placement | boolean not null default false | True once Meta rows carry a placement |

### 3.9 unmatched_ads (one row per ad that needs a name fixed). Written by the paid copier

| Column | Type | Holds |
|---|---|---|
| platform + account_id + ad_id (key) | text, text, text | The ad |
| ad_name, campaign_name | text | Its latest names |
| setup_code | text | Read out of the campaign name, if any |
| reason | text, check in (`no content code`, `code unknown`, `no set-up code`) | Part 6, P4 |
| first_seen, last_seen | date | |
| spend_rp | numeric(16,2) | Its spend to date, so the biggest come first |
| resolved_at | timestamptz | Set when a later copy finds it matched |
| is_test_data | boolean not null default false | True only for rows loaded by part 13 |

### 3.10 piece_daily (stored, rebuilt by the merge)

Every figure is the piece's total **to date** at the end of that Jakarta day.

| Column | Type | Holds |
|---|---|---|
| content_code + date (key) | text, date | From the day the piece posts to the last reading date (part 7, M2) |
| mp_code | text not null | The campaign |
| views_total | bigint | The latest reading with views up to that day; else the screenshot figure (D7, part 7, M3) |
| views_source | text | `Fetched`, `Creator screenshot` or `Not yet in` |
| views_paid | bigint | Sum of `views_1s` of its matched ads up to that day (Instagram placement only on Meta) |
| views_organic | bigint | `views_total - views_paid`, only when the paid figures cover that day |
| paid_state | text, check in (`not boosted`, `paid in`, `paid not yet in`, `boosted with no ad`, `check`) | Part 7, M4 |
| eng_total | bigint | Part 7, M5 |
| eng_paid, eng_organic | bigint | Part 7, M5 |
| eng_note | text | Empty, `likes and comments only` (Instagram), `likes hidden` |
| views_paid_6s, thruplays, ad_impressions | bigint | Sums over its matched ads to date. Shown apart, never added |
| paid_spend_rp | numeric(16,2) | Sum of its matched ads' spend to date |
| creator_cost_rp | numeric(16,2) | The piece's client cost to date, spread evenly from the day it posts to the campaign's last day (M6) |
| checked | boolean not null default false | True once the week holding this day is marked as checked |

### 3.11 campaign_daily (stored, rebuilt by the merge)

Every figure is the campaign's total **to date** at the end of that Jakarta day.

| Column | Type | Holds |
|---|---|---|
| mp_code + date (key) | text, date | From the start date (B40) to the last reading date |
| pieces_planned | integer | Pieces with `match_state = 'matched'` that are not dropped on that day (`dropped = false`, or the day is before `dropped_on`), posted or not |
| pieces_posted | integer | Pieces in the sums with a date posted on or before that day |
| impressions | bigint | Sum of the pieces' `views_total` |
| views_organic, views_paid | bigint | Sums over the pieces whose split is known that day |
| views_not_split | bigint | `impressions - views_organic - views_paid`: boosted pieces with paid not yet in or no ad found |
| views_paid_6s, thruplays, ad_impressions | bigint | Sums. Shown apart, never added |
| eng_organic, eng_paid, eng_blended | bigint | Sums over the pieces (part 7, M5) |
| er_organic, er_paid, er_blended | numeric(8,6) | Part 7, M7 |
| creator_spend_rp, paid_spend_rp | numeric(16,2) | Sums |
| cpv_organic, cpv_paid, cpv_blended | numeric(12,4) | Part 7, M8 |
| cost_per_6s, cost_per_thruplay | numeric(12,4) | Part 7, M8 |
| organic_share | numeric(8,6) | Part 7, M13 |
| time_elapsed, goal_elapsed, pace | numeric(8,4) | Part 7, M9 |
| status | text, check in (`on pace`, `ahead`, `behind`, `not started`); empty when the pace is unknown | Part 7, M9 |
| paid_complete | boolean not null | True when the paid figures of every platform with a boosted piece cover that day |

### 3.12 Housekeeping tables

| Table | Key | Columns | Written by |
|---|---|---|---|
| sheet_reads | id (bigint identity) | mp_code, started_at, finished_at, trigger (`timer`, `refresh`), result (`ok`, `not read`), reason, workbook_version, rows_added, rows_changed, rows_dropped, rows_refused | Sheet reader |
| job_runs | id (bigint identity) | job (`sheet_reader`, `fetcher`, `paid_copier`, `merge`, `load_test_campaign`), trigger (`timer`, `refresh`, `webhook`, `retry`, `after <job>`), started_at, finished_at, result (`ok`, `partial`, `failed`, `skipped`), detail (one line, no secrets) | Every job |
| issues | id (bigint identity); unique on (kind, mp_code, subject) while open | kind (part 8), mp_code, subject (a content code, set-up code, ad id or sheet row), detail, raised_by (job), first_seen, last_seen, urgent (boolean), resolved_at, is_test_data (boolean not null default false) | Every job; part 13 for test rows |
| settings | key (text) | value (jsonb), changed_by, changed_at | Admin on the site |
| users | email (text) | name, role (`admin`, `staff`, `brand`), active, last_sign_in_at | Site (step 2j-1, 4c-2) |
| brand_access | email + brand | (both text) | Admin on the site |
| weekly_checks | mp_code + week_start (date, a Monday) | checked_by, checked_at, reading (the Planner's three lines), figures (jsonb: that week's campaign_daily and piece_daily rows as they stood) | Site |
| audit_log | id (bigint identity) | at, email, action, detail | Site |

The screens never read these tables directly; they read the views of whiteboard section 8, built in steps 2j-2 and
2j-3. `v_needs_attention` reads the open rows of `issues` and `unmatched_ads`.

## 4. Job 1: the sheet reader (00:05, and on a Refresh click)

**Reads:** LinkTrace's view `kolinks_codes`; each campaign's Google Sheet through the Sheets API with the service
account. **Writes:** campaigns, creators, pieces, paid_lines, sheet_reads, issues, job_runs. **Then:** started by its
timer, starts the fetcher; started by Refresh, starts the merge (G17).

### 4.1 Which campaigns

1. From `kolinks_codes`: every row with `kind = 'MP'` and `state = 'live'` that has at least one child row with
   `kind = 'KC'` and `state = 'live'` (a KOL campaign in use).
2. Skip a campaign whose stored `state` is `completed`, unless the run was started by a Refresh click on it.
3. An MP with no `google_sheet_url` is not read: raise `no_sheet_linked`, and keep any stored plan.

### 4.2 Reading one sheet

1. Take the file id from `google_sheet_url`. Call `spreadsheets.get` (titles of the tabs only), then
   `spreadsheets.values.batchGet` with `valueRenderOption=UNFORMATTED_VALUE` and
   `dateTimeRenderOption=SERIAL_NUMBER`, for: `Flow!A1`, `Campaign!A1:B80`, `'Social plan'!A1:AB62`,
   `'KOL grid'!A22:BW222`, `Pieces!A4:AQ404`, `LinkTrace!A1:M1000`. The same ranges for every version: a v0.6 or
   v0.7 sheet's Social plan Y to AB and LinkTrace rows 11 on are not read. Ask only for
   the ranges whose tab is in the tab list: Google refuses the whole request when one range names a missing tab, so a
   sheet with no LinkTrace tab is read without it (step 1e-7). KOL grid columns C, U and Z arrive inside the range:
   they are dropped on arrival, never stored, logged or put in an issue (G7).
2. A date cell arrives as a serial number: day 0 is 30 December 1899. A date that arrives as text is read only in
   the forms `15 December 2026` and `2026-12-15`. Anything else: the row is kept, that cell is stored empty, and
   issue `unreadable_cell` is raised, its subject the tab and cell (`Pieces X12`), its detail the text found
   (ruling R1, Abhishek, 18 December 2026).
3. On a Google error 429 or 5xx, wait 60 seconds and try once more. On 403 or 404: `not read: the sheet is not
   shared with the service account, or was moved` (no retry).
4. A value outside its list is treated the same way (R1): a platform other than TikTok or Instagram (KOL grid E,
   Social plan C), a size group other than Mega, Macro, Micro or Nano, a campaign state (B48) other than Planning,
   Live or Completed. The cell is stored empty, the row is kept, issue `unreadable_cell`. A piece whose platform is
   empty is not fetched until the cell is corrected.

### 4.3 Checks on the whole sheet (any failure: the sheet is not read, yesterday's plan stays)

| # | Check | Reason shown when it fails |
|---|---|---|
| S1 | Flow A1 contains `version 0.6`, `version 0.7`, `version 0.8` or `version 0.9`; the version decides the labels (S3) and how the rows are read (3.3, 3.3a, R11, R12) | `not read: workbook version <text> is not 0.6, 0.7, 0.8 or 0.9` |
| S2 | The eleven named tabs are present (Flow, Campaign, Social plan, Discovery, KOL grid, Pieces, Quality check, Digital ops, Report, Brands, Lists); a tab named `LinkTrace` is allowed; Buzzers is allowed in 0.7 | `not read: tab <name> is missing` |
| S3 | The header rows match the template's labels: Social plan row 23, KOL grid row 22, Pieces row 4, and Campaign column A labels at A6, A14, A22 to A25, A40, A42, A48, A54. The expected labels are in `test/fixtures/template-headers.json` (step 1e-2), taken from the blank v0.7 template; v0.6 sheets match the same labels for the columns read. A v0.8 sheet is checked against `test/fixtures/template-headers-v0.8.json`, from the blank v0.8 template: Social plan row 23 to AB (O23, W23 and X23 changed, Y23 to AB23 new), Pieces AD4 `Paid line (KoLINKS)`, and LinkTrace row 13 (A13 `Kind` to M13 `Note`) | `not read: <tab> <cell> says <found>, expected <label>` |
| S4 | Campaign B22 equals the MP code this sheet was found under | `not read: B22 is <code>, LinkTrace links this sheet to <code>` |
| S5 | B23 is a KC code whose LinkTrace parent is B22; B24, when given, a DP code whose parent is B22; B25, when given, the MP's parent | `not read: <cell> <code> does not sit under <mp>` |
| S6 | B40 and B42 are dates and B42 is not before B40 | `not read: the campaign dates are missing or reversed` |

A sheet that fails sets `last_read_result`, writes a `sheet_reads` row with `result = 'not read'` and raises
`sheet_not_read` with the reason. The campaign shows "Sheet not read today".

### 4.4 Rules for the rows

| # | Rule | If it fails |
|---|---|---|
| R1 | A Pieces row with a creator key (B) has E equal to `<B23>-C` and the row less 4 in three digits (row 11 is `-C007`) | The row is refused: issue `code_does_not_match_row`, naming the row |
| R2 | (Removed in version 0.2: R1 ties every code to its row, so two rows that pass R1 can never share a code) | |
| R3 | The content code is in LinkTrace (`kind = 'CONTENT'`) with the same creator key (compared lower case). This is also the moved-row check (decisions D2 and D3) | Not in LinkTrace: `match_state = 'not in linktrace'`, issue `not_in_linktrace`. Another creator key: `match_state = 'creator differs'`, issue `creator_differs`. Either way the piece is stored, its readings stay, it is not fetched and not in the sums |
| R4 | The creator key is an Approved row of the KOL grid | `match_state = 'creator not approved'`, issue `creator_not_approved`. Stored, not fetched, not in the sums |
| R5 | Pieces AK = `Yes`, or LinkTrace's state `cancelled` | `dropped = true`; `dropped_on` set the first time (part 3.4: the day before the read's Jakarta date). Not fetched; it leaves the sums from that day; earlier readings stay. Issue `dropped` (information, closed after 7 days) |
| R6 | The post link: LinkTrace's `post_link` when set, else Pieces Y with `link_source = 'sheet'` and an issue `link_only_in_sheet` ("Refresh from the sheet in LinkTrace"), except when the content code is not in LinkTrace (R3), where `not_in_linktrace` already asks for the same action. Both set and different: LinkTrace's is used, issue `link_differs` | Links are normalised before any comparison: `https`, host lower case, no query string, no trailing slash. A TikTok post link must be `https://www.tiktok.com/@<handle>/video/<digits>` (or `/photo/<digits>`); an Instagram post link `https://www.instagram.com/reel/<code>`, `/reels/<code>` or `/p/<code>`. A short link (`vt.tiktok.com`, `instagr.am`) or any other shape: `link_state = 'not a post link'`, issue `bad_link` |
| R7 | The link's platform equals the piece's platform, and the link sits on one piece only across every campaign not completed | `wrong platform` or `used twice`: not fetched, issue `bad_link` naming every row that holds it |
| R8 | A piece with no link (neither LinkTrace's nor Pieces Y) | `link_state = 'no link'`, a story or a piece not yet posted included; issue `posted_no_link` only when Date posted (X) is set and the format is not Story |
| R9 | A piece stored before is no longer in the sheet (its row is empty) | If it has readings: kept, `match_state = 'missing from sheet'`, issue `missing_from_sheet`. If not: deleted |
| R10 | Stop date: the latest of the day after the campaign ends (B42 + 1), the day after day 14 from posting (X + 15), and, if boosted, the end date of its paid line (`paid_line_no`), or the latest end date among `placed_line_nos` when it has any | Worked out; empty until X is set |
| R11 | A paid line row (Social plan 32 to 61) with C filled. v0.6 and v0.7: O equals `<B24>-S` and the row less 31 in two digits, and that code is the line's one row in paid_line_codes. v0.8: O equals `Line ` and the row less 31 in two digits (`Line 01`); the line's codes are the LinkTrace tab rows of 3.3a with D = the row, each matching `<B24>-S` and two digits | O wrong: row refused, issue `code_does_not_match_row` (and its tab rows are not stored). A tab code of another shape: not stored, issue `code_does_not_match_row` naming the tab row. A code not in LinkTrace: stored with `in_linktrace = false`, issue `setup_not_in_linktrace` |
| R12 | A boosted piece has a paid line that exists in this campaign: its placement's in LinkTrace (0.15), else the one AD names: in v0.6 and v0.7 the set-up code of a stored line, in v0.8 the number of a stored line (`Line 01`) | Stored as typed with `paid_line_no` empty, issue `boost_paid_line_unknown` |
| R12a | v0.9: Pieces AB says the same as LinkTrace's decision (`Yes`, or anything else for No and not decided) | LinkTrace's decision is stored; issue `boost_tab_behind`, detail what each says |
| R13 | v0.8, a live campaign (B48 `Live`): every stored paid line with a budget (M) above 0 has at least one set-up code in paid_line_codes | Issue `no_setup_code` naming the line (`Line 04`): digital operations make the code in LinkTrace. Before the campaign is live the line just waits (the workbook says "Not yet") |

### 4.5 Writing

In one transaction per campaign: upsert the campaign row; upsert creators, paid lines, paid line codes and pieces by key; delete the
rows that left the sheet (R9 and part 3.2 keep those with readings); write the `sheet_reads` counts (added, changed,
dropped, refused). Added and changed count creators, paid lines and pieces, not the campaign row; dropped counts rows
that left the plan (deleted, or newly `missing from sheet`), and a piece newly marked Dropped counts as changed;
refused counts the rows refused by R1 and R11 (ruling R3). Every run writes its `sheet_reads` row, a second run the
same morning included, so the run strip shows each read (ruling R2). Then close every issue this job raised before for this campaign that did not come up again
(`resolved_at = now()`).

A campaign never stored has no good read to close its issues (step T-16). After each run its `no_sheet_linked` stays open
only while LinkTrace gives no sheet, its `sheet_not_read` only while the linked sheet is refused, and both close once
LinkTrace no longer lists the campaign as live (4.1). A Refresh click on one campaign looks at that one alone.

## 5. Job 2: the Apify fetcher (when the sheet reader ends; 00:30 at the latest)

**Reads:** pieces, campaigns, post_readings. **Writes:** post_readings, fetch_runs, pieces.platform_post_id, issues,
job_runs. **Started by:** the sheet reader's end, or its own timer at 00:30 and 01:00 as the latest start (G17).
**Then:** starts the merge once both platforms' runs have ended.

### 5.1 What is sent

The reading date is yesterday's Jakarta date (G4). A piece is sent when it is fetched (part 3.4), its campaign is
not completed, `date_posted` is on or before the reading date, the reading date is not after `stop_date`, and it has
no reading with figures for that date yet. Formats: `Video` always; `Photo` and `Carousel` only when
`read_photo_posts` is on; `Story` and `Live` never.

One run per platform with all its links (in runs of at most 1,000 links). The exact input, nothing else:

| Actor | Input |
|---|---|
| `clockworks~tiktok-scraper` | `postURLs`: the links; `scrapeRelatedVideos: false`; `shouldDownloadVideos: false`; `shouldDownloadCovers: false`; `shouldDownloadSlideshowImages: false`; `shouldDownloadAvatars: false`; `shouldDownloadMusicCovers: false`; `downloadSubtitlesOptions: "NEVER_DOWNLOAD_SUBTITLES"`; `commentsPerPost: 0`; no proxy country |
| `apify~instagram-reel-scraper` | `username`: the links; `includeSharesCount: false`; `includeTranscript: false`; `includeDownloadedVideo: false` |

The run is started with `POST https://api.apify.com/v2/acts/<actor>/runs`, the key in the `Authorization: Bearer`
header (never in the address), and an ad hoc webhook for `ACTOR.RUN.SUCCEEDED`, `ACTOR.RUN.FAILED`,
`ACTOR.RUN.TIMED_OUT` and `ACTOR.RUN.ABORTED` to `<AUTH_URL>/api/jobs/apify-webhook`, carrying `CRON_SECRET` in a
header. Apify takes an ad hoc webhook only as a base64 parameter of the start address, so `CRON_SECRET`, inside the
webhook's header template, travels in that parameter, to Apify over HTTPS; it is never logged (ruling R5; after
go-live the webhook gets a secret of its own). A `fetch_runs` row is written with `status = 'running'`.

A run that cannot be started (Apify refuses it or does not answer): no `fetch_runs` row, as Apify gave no run id; the
job's result is `partial` with the reason; issue `fetch_not_started`, urgent, its subject the platform and reading
date (`TikTok 2027-01-14`); those links get no reading that day and are sent again the next morning (ruling R7).
Check C3 counts only the links a run was sent, so this issue is what shows the gap.

### 5.2 When a run ends

1. The webhook (or the 30-minute check below) reads the run. The webhook address is open without sign-in, as
   Apify cannot sign in; it refuses any call whose `Authorization` header is not `Bearer <CRON_SECRET>`, compared in
   constant time, and reads the run from Apify itself, never from the call's body (ruling R4).
2. Read every item: `GET https://api.apify.com/v2/datasets/<dataset id>/items?clean=true&format=json`, in pages.
3. Match each item to a piece by the link it echoes (TikTok `submittedVideoUrl`, Instagram `inputUrl`), normalised
   as in R6. An item that echoes no link we sent counts in `unmatched_items` and is not stored.
4. Store one `post_readings` row per matched link (part 3.5), then the counts and `usageTotalUsd` in `fetch_runs`.
5. A link sent with no item back is a failed read: issue `read_failed`.
6. Once no run of the reading date is still going, the fetcher closes every open issue it raised that did not come
   up that morning (ruling R6).

**The 30-minute check.** Every 15 minutes from 00:30 to 02:30 the check looks at each run of the reading date that
has not been handled. A run that has ended (a lost webhook) is handled at once. For a run started 30 minutes ago or
more, the job asks Apify for the run's state. If it has
not ended, it aborts it and starts it once more (`attempt = 2`) with the links that still have no reading. If the
second run has not ended 30 minutes later, it is aborted, marked `timed out`, and its links are raised as
`read_failed`. Nothing else is retried that day; the next morning sends them again.

### 5.3 Checks on each answer

| # | Check | If it fails |
|---|---|---|
| A1 | The answer has no error (`errorCode` or `error`) | A row with `error_code` and no figures; issue `read_failed`. Three reading days in a row with no figures: the issue is marked urgent (a day with no answer and a day with an error both count, so it is urgent once seen on three mornings in a row: ruling R6) |
| A2 | The post id equals the piece's `platform_post_id`; the first good answer sets it | Figures stored with `flag = 'other post'`; issue `link_points_elsewhere`. The merge ignores flagged readings |
| A3 | The author's handle equals the creator key's handle (lower case) | Figures stored with `flag = 'handle differs'`; issue `handle_differs`. The merge uses them |
| A4 | The post's time, turned into Jakarta time, falls on the date posted (X) | `flag = 'posting day differs'`; issue `posting_day_differs`. The sheet's date is used |
| A5 | Instagram likes is -1 | `likes` empty, `likes_hidden = true` |

## 6. Job 3: the paid copier (after Ian's load)

**Reads:** `v_paid_source` and `v_load_log` (the read-only views in the site's schema), pieces, paid_lines,
campaigns. **Writes:** paid_ad_daily, paid_loads, unmatched_ads, issues, job_runs. **Then:** starts the merge.

| # | Rule |
|---|---|
| P1 | **When.** Every 30 minutes from 06:30 to 23:30. It copies when `v_load_log` has a run with `ok = true` and a `finished_at` later than the last one copied (any `source`: open assumption O6), and once at the first check of the day in any case. Otherwise it writes `job_runs` "skipped: no new load" and stops |
| P2 | **Which ads.** Codes are read out of names with two patterns: content code `KC-\d{4}-\d{3}-C\d{3}`, set-up code `DP-\d{4}-\d{3}-S\d{2}` (first match, case-insensitive). An ad is ours when its name carries one of our content codes, or its campaign name carries one of our set-up codes (paid_line_codes of our campaigns, whatever the workbook version) or the DP code of one of our campaigns. Our campaigns: every campaign not completed, plus those completed in the last `paid_restate_days` days |
| P3 | **The latest name.** For each ad (platform, account_id, ad_id), the name on its row with the latest date (then the latest `loaded_at`) decides its content code, for every day of that ad |
| P4 | **Match state.** `matched`: the content code is one of our pieces. `code unknown`: a content code that is not ours. `unmatched`: no content code. `facebook placement`: a Meta row whose placement is Facebook (kept, shown apart, never counted). Unmatched and code unknown ads in our campaigns go to `unmatched_ads`; a matched ad whose campaign name has no set-up code goes there with reason `no set-up code` and still counts |
| P5 | **Copy every day again.** Every day of every one of our ads is copied each time, in one transaction per ad (delete that ad's rows, insert the new), so restated figures are picked up. A key that appears more than once in the source is kept once (the latest `loaded_at`) with `duplicate_rows` counting them, and issue `duplicate_paid_rows` |
| P6 | **Complete to.** Per platform, `complete_to` is the Jakarta date of the newest load's `finished_at` less `paid_lag_days`, but never later than the latest date that has rows for each account that carries one of our ads (open assumptions O3 and O10: a partial load leaves some accounts behind, and an account's newest day can arrive later). Also set `has_views_1s` and `has_placement` (3.8) from **all** of the platform's rows in `v_paid_source`, not only from our ads: any one row, of any account and any day, with the field filled is enough (a 0 in `views_1s` is filled; any placement text counts). Once true a mark stays true and is not asked again; `has_placement` is asked of Meta only; if the question cannot be read, P8 applies to that platform |
| P7 | **Cross-checks.** A matched ad whose piece is not marked Boosted, or whose set-up code is not one of the codes of the piece's paid line (paid_line_codes with the piece's `paid_line_no`; a line may have several in v0.8), or of any line in its `placed_line_nos` when it has any: counted, issue `boost_mismatch`, for the KOL Executive when the piece is not marked Boosted and for the Digital Planner when the paid line is wrong. Where `placed_elsewhere` is true the paid line is not checked |
| P8 | **If it fails.** Nothing is changed for that ad or platform; issue `paid_copy_failed`; the screens keep "Not yet in" for days not complete |

Until Ian's new fields arrive, `views_1s`, `likes`, `comments`, `shares`, `saves` and `placement` are empty: the
copier still copies spend, impressions, 6-second views and ThruPlays. The view `v_paid_source` lists its columns by
name, so it must be made again with the new columns once they exist (part 12). Step 2d-3 does that with
`db/paid-views-v2.sql`: the view keeps its 15 columns and adds, at the end, `views_1s` (staging `plays_started`),
`likes`, `comments`, `shares`, `saves`, `placement`, `ad_group_name` (staging `adgroup_name`) and `campaign_id`, the
names `test/fixtures/paid-source.json` already uses. `placement` may be null or `''` until step 2d-5 (and on every TikTok row); the copier stores either as `''`.

## 7. Job 4: the merge (after the fetcher, the paid copier and a Refresh)

**Reads:** campaigns, creators, pieces, paid_lines, post_readings, paid_ad_daily, paid_loads, weekly_checks,
settings. **Writes:** piece_daily, campaign_daily, issues, job_runs. It rebuilds every campaign not completed, plus
any completed campaign whose inputs changed since its last merge (a new paid row or a sheet change), one
transaction per campaign (delete its rows, insert the new). A merge asked for while one is running runs once more
when it ends (G17 point 5).

| # | Rule |
|---|---|
| M1 | **The last reading date.** The latest `reading_date` with any reading for the campaign; before the first reading, nothing is built for its pieces |
| M2 | **Rows.** A `piece_daily` row for each piece in the sums, each day from `date_posted` to the earlier of the last reading date and `stop_date`. A dropped piece's rows stop the day before `dropped_on`. A `campaign_daily` row for each day from `start_date` to the last reading date (or to `end_date` once completed) |
| M3 | **Total views.** The latest reading with figures and no `other post` flag, on or before that day. Where the piece has no such reading at all: from day 7 (X + 7) the day 7 screenshot views, from day 14 (X + 14) the day 14 views, labelled `Creator screenshot` (decision D7). Otherwise empty, `Not yet in`. A story has no views: always empty |
| M4 | **Paid and organic.** A TikTok piece takes TikTok ad rows and TikTok's `complete_to`; an Instagram piece takes Meta rows and Meta's. Not boosted and no matched ad: `views_paid = 0`, `views_organic = views_total`, `paid_state = 'not boosted'`. Boosted or with a matched ad: if `split_on` is off, or the day is after the platform's `complete_to`, or Instagram on Meta without placement: `paid_state = 'paid not yet in'`, paid and organic empty. If the day is covered and the piece has no matched ad at all (only a piece marked Boosted can be here): `boosted with no ad`, issue `boosted_no_ad`, paid and organic empty. If covered and the piece has a matched ad: `paid in`, with `views_paid` = the sum of `views_1s` to date (Meta rows with Instagram placement only; 0 on days before the ad's first row) and `views_organic = views_total - views_paid`; when the total views are known and that result is below 0: `check`, issue `organic_below_zero`, paid and organic empty. `check` and its issue need a total views figure. When `views_total` is empty, paid and organic views and engagements are empty too, whatever the state. `paid_spend_rp`, `views_paid_6s`, `thruplays` and `ad_impressions` are summed whatever the state |
| M5 | **Engagements.** Total: from the same reading as the total views. TikTok likes + comments + shares + saves (reposts kept apart); Instagram likes + comments, `eng_note = 'likes and comments only'`. When the total views come from a screenshot, the total is that screenshot's engagement figure (Pieces AG or AI), `eng_note = 'Creator screenshot'`. Paid: only when `paid_state` is `paid in` (0 when `not boosted`, empty in every other state), from the matched ads to date, TikTok likes + comments + shares (TikTok reports no saves, so saves by paid viewers fall in organic), Meta likes + comments. Organic: total less paid, only when `paid_state` is `not boosted` or `paid in`; below 0 is left empty. An Instagram piece whose latest reading has likes hidden is left out of every engagement figure (total, paid, organic), `eng_note = 'likes hidden'` (Abhishek, 17 December 2026) |
| M6 | **Creator cost.** The piece's `client_cost_rp` spread evenly over the days from its posting day (X) to the campaign's last day (Campaign tab end date), counting both: on day D, `client_cost_rp` x (D - X + 1) / (end - X + 1), rounded to 2 decimals, never more than `client_cost_rp`; 0 before X; the whole cost on and after the last day, and for a piece posted after it. When the cost changes, the new cost is spread the same way from X (Abhishek, 17 December 2026, K37 reading B) |
| M7 | **Engagement rates.** Over the pieces whose engagements are counted (not likes hidden) and whose `paid_state` is `not boosted` or `paid in`: organic = their `eng_organic` / their `views_organic`; paid = their `eng_paid` / their `views_paid`; blended = (organic + paid engagements) / (organic + paid views) of those pieces. Empty when the denominator is 0 or empty. So `er_organic` is not `eng_organic / views_organic` of the campaign row when a piece has likes hidden |
| M8 | **Costs per view.** Organic: the creator cost of the pieces whose organic views are known / `views_organic`. Paid: the paid spend of the pieces with `paid_state = 'paid in'` / `views_paid`. Blended: (`creator_spend_rp` + `paid_spend_rp`) / `impressions`, all pieces. Cost per 6-second view: TikTok paid spend / `views_paid_6s`; cost per ThruPlay: Meta paid spend (Instagram placement) / `thruplays`. Empty when the denominator is 0 or empty |
| M9 | **Pace.** Before `start_date`: `not started`. On or after it while impressions are empty: pace and status empty. Time elapsed = (day - start_date + 1) / (end_date - start_date + 1), at most 1. Goal elapsed = impressions / impressions_target. Pace = goal elapsed / time elapsed. `on pace` when pace is within `pace_band` of 1 (0.90 to 1.10 today), `ahead` above, `behind` below |
| M10 | **Campaign sums.** Sum the pieces' rows for that day, the SQL way: a sum over no known value is empty, not 0. `views_organic`, `views_paid`, `eng_organic` and `eng_paid` sum only pieces with `paid_state` `not boosted` or `paid in`; the rest of the impressions is `views_not_split`. `paid_complete` is true when every platform with a boosted piece has `complete_to` on or after that day |
| M11 | **Checked.** `checked` is true on every day of a week (Monday to Sunday) that has a `weekly_checks` row. No button writes that row yet, so the screens say nothing about it, to staff or the brand team, until the button exists: one switch, `WEEKLY_CHECK_ON` in `lib/weekly-check.ts` (T-19). `checked` itself is still worked out |
| M13 | **Organic share.** `views_organic` / (`views_organic` + `views_paid`), over the pieces whose split is known that day (Abhishek, 17 December 2026). Empty when `views_organic` is empty. Shown against `organic_share_min` (Social plan I9) |
| M14 | **Accuracy checks.** After rebuilding a campaign, the merge runs checks C1 to C7 of part 14.2 on it and raises or closes `data_check_failed` issues |
| M12 | **If it fails.** The campaign's last good rows stay; issue `merge_failed` with its time |

## 8. The issues the jobs raise (Needs attention)

One open row per kind and subject; raising it again updates `last_seen`; a job closes its own issues when they no
longer come up (for a campaign never stored: 4.5). Who acts is shown on the screen. The issues of a campaign not yet
stored show at all clients, by code (step T-16).

| Kind | Raised by | Who acts | What to do |
|---|---|---|---|
| no_sheet_linked | sheet reader | Workbook owner | Link the Google Sheet in LinkTrace |
| sheet_not_read | sheet reader | Workbook owner | Fix what the reason names |
| code_does_not_match_row | sheet reader | KOL Planner | Restore the row; never insert or sort rows |
| not_in_linktrace, setup_not_in_linktrace | sheet reader | Workbook owner | Refresh from the sheet in LinkTrace |
| creator_differs, missing_from_sheet | sheet reader | KOL Planner | Put the piece back on its own row |
| creator_not_approved | sheet reader | KOL Planner | Check the creator's status (KOL grid Y) |
| dropped | sheet reader | (information) | None |
| unreadable_cell (subject: the tab and cell) | sheet reader (R1) | KOL Executive for the Pieces tab; KOL Planner for every other tab | Type the date as 15 December 2026, or a value from the template's list |
| link_only_in_sheet, link_differs | sheet reader | Workbook owner | Update from the sheet in LinkTrace |
| bad_link, posted_no_link | sheet reader | KOL Executive | Correct the link in Pieces Y |
| boost_paid_line_unknown | sheet reader | Digital Planner | Correct Pieces AD |
| no_setup_code (v0.8) | sheet reader | Digital ops | Make the line's set-up code in LinkTrace |
| read_failed (urgent after three days) | fetcher | KOL Executive | Open the link; check it is public |
| link_points_elsewhere, handle_differs, posting_day_differs | fetcher | KOL Executive | Check the link and the date posted |
| fetch_not_started (urgent) | fetcher (R7) | Build team | Read the job log; the links go again the next morning |
| unmatched ads (from `unmatched_ads`) | paid copier | Digital ops | Rename the ad with its creative name |
| boost_tab_behind (v0.9) | sheet reader (R12a) | KOL Executive | Press "Write the LinkTrace tab now" in LinkTrace |
| boost_mismatch, piece not marked Boosted | paid copier | KOL Executive | Decide the boost in LinkTrace |
| boost_mismatch, another paid line | paid copier | Digital Planner | Check the ad's set-up code against the paid line |
| duplicate_paid_rows, paid_copy_failed | paid copier | Ian | Check the load |
| boosted_no_ad, organic_below_zero | merge | Digital ops | Find or rename the ad |
| merge_failed | merge | Build team | Read the job log |
| data_check_failed (subject: the check and the piece or day) | merge (part 14.2) | Thalia (data); Ian for C4 and C5 (subject starting `C4 ` or `C5 `); C7 is information (things to know) | Find the cause; a fault in a rule goes to the build manager, who corrects the specification and `docs/METRICS.md` |

## 9. How the jobs are tested

1. **On invented data only.** Step 1e-2 writes `test/fixtures/`: a test campaign's sheet values in the exact shape
   `batchGet` returns, LinkTrace rows, Apify answers for both actors (with one error, one hidden likes, one other post,
   one late posting day), paid rows and load log rows, seeded so every rule in parts 4 to 8 fires at least once; and
   `test/KNOWN-TOTALS.md`, the figures every build must give.
2. **Fakes, not the real services.** Each job reaches the outside through one small interface: the sheet source,
   the LinkTrace source, the Apify client and the paid source. Tests use fixture versions of each; only the VPS uses
   the real ones.
3. **A local database.** The builder's Claude may install PostgreSQL in its own session, create a schema, run the
   migrations, create stand-ins for `kolinks_codes`, `v_paid_source` and `v_load_log`, load the fixtures, run the jobs
   in order (sheet reader, fetcher, paid copier, merge) and compare with the known totals (guide G4, G5).
4. **Run twice.** Every job is run a second time on the same inputs; the tables must not change (G10).
5. **The test campaign on the test copy.** The same reference model also writes `test/seed/test-campaign.json`, the
   end state of the invented campaign after the third morning. Part 13 loads it into the test copy, so the screens can
   be checked against `test/KNOWN-TOTALS.md` before the jobs have run on real campaigns (steps 3-6 and 4a-1).

## 10. Open assumptions, waiting for answers

Each is built as written here and changed only through this file.

| # | Assumption | Built as | Settled by |
|---|---|---|---|
| O1 | Settled: spend is Rupiah, before tax (Ian, 1b-1; tax confirmed by Abhishek and Kristian, 17 December 2026) | Stored as `spend_rp` with no conversion | Settled |
| O2 | Settled: every Meta and TikTok account the loader reads cuts its day at midnight Jakarta time (Ian, 1b-1); the read runs just after midnight (D10, Abhishek, 17 December 2026) | Sheet reader 00:05, then the fetcher when it ends (G17) | Settled |
| O3 | The per-ad table is rewritten 14 days back (Ian, 1b-1: matches `paid_restate_days`). From step 2d-4 the staging copy is loaded by Ian's loader (cron-job) at 07:30 WIB, straight from the TikTok and Meta APIs; BigQuery is not part of it (Change log row 57). Each write deletes the dates today-14 to yesterday (Jakarta) for that platform and only the accounts that passed the loader's spend check, then inserts, in one transaction per table | `paid_lag_days = 1`, capped by the newest day each account actually has (P6); every day copied each time | Ian, step 2d-4 |
| O4 | Settled: today's views column is TikTok 2-second views and Meta video plays (Ian, 1b-1). Abhishek, 17 December 2026: the paid views figure is plays started on both, so Ian loads TikTok `video_play_actions` as `views_1s` | `views_1s` as 3.7; the 2-second column is not used | Ian, step 2d-1 |
| O5 | Ian's new fields (plays started, likes, comments, shares, Meta saves, placement, ad group name, campaign id) arrive with these meanings. Narrowed: all fields have arrived, placement last, on 21 December 2026 (2d-1 to 2d-5) | Columns filled; `split_on` is on, in test since 18 December 2026 and live since 21 December 2026 | One real boosted piece checked by hand, step 4b-4 (4) |
| O6 | Settled (Ian's Claude, Change log row 57): the per-ad table is written by the sources `tiktok:reports` and `meta:reports` (`google:reports` is Google Ads, not read here). The 9 rows of one run share a `run_id`; a row is written only when a source ends, ok or failed, so a source killed part-way has no row. The fixtures' `creative_daily` stands for either source | The copier still runs after any `ok` run (P1); copying is safe to repeat, so a run of another source costs one extra copy and changes nothing | Settled |
| O7 | Photo and carousel posts may not return figures | Not sent until `read_photo_posts` is on | Friday's real-link test, step 2i-3 |
| O8 | Settled: an Instagram piece with likes hidden is left out of engagement sums and rates (Abhishek, 17 December 2026) | As M5 and M7 | Settled |
| O9 | Meta rows with no placement cannot be split between Instagram and Facebook. Narrowed: placement arrives since 21 December 2026 (2d-5) | Only Instagram rows count, for spend too (M4); no organic split for Instagram pieces while no Meta row carries a placement | Whether other placements should count: not ruled (audit question A-11, Abhishek) |
| O10 | A load marked ok may still leave some accounts with old rows: 5 of the last 7 report loads were partial (Ian, 1b-1). Cause (Change log row 57): accounts that fail the loader's spend check keep their old rows ("partly loaded"); a source with no rows deletes nothing; the 4 report tables of one source are not one transaction | P6 caps `complete_to` at the newest day of each account carrying our ads | Ian, if the load log can say which accounts failed |

## 11. Where this differs from the whiteboard, and why

| # | Difference | Why |
|---|---|---|
| W1 | An `issues` table holds every problem the jobs find; `v_needs_attention` reads it with `unmatched_ads` | One place for the work lists, each with its kind, its owner and when it was solved |
| W2 | A `job_runs` table logs every run of every job | The run strip needs the merge's runs too, which no other table holds |
| W3 | `campaign_daily` adds `pieces_planned`, `views_not_split` and `paid_complete` | The dashboard shows posted of planned, the not split part of the impressions (demo dashboard v0.1) and when paid figures cover a day |
| W4 | `paid_ad_daily` adds `clicks`, `video_100` and `duplicate_rows` | They are in the source view; duplicates must be visible |
| W5 | `LINKTRACE_SCHEMA` is a new setting | No schema name in code (CLAUDE.md rule 4), and live and test read different LinkTrace schemas |
| W7 | The sheet reader starts at 00:05 and the fetcher follows it, not 05:30 and 06:00 on fixed slots | Decision D10 (Abhishek, 17 December 2026): the ad accounts cut the day at midnight Jakarta time, so a read just after midnight matches the paid day exactly; each job then starts when the one before it ends (G17, build session 2) |
| W8 | The merge ends with the accuracy checks of part 14 (C1 to C7), raising `data_check_failed` | Abhishek, 17 December 2026: check the data against itself every night, not only at the end of the build |
| W6 | Runs start at `https://api.apify.com/v2/acts/<actor>/runs` (the whiteboard says `/actors/`) | `acts` is Apify's address for starting a run; the key goes in a header, not the address |

## 12. Knock-on for other checklist steps

| Step | What this specification means for it |
|---|---|
| 1e-2 | Fixtures and known totals as part 9; also `test/fixtures/template-headers.json` from the blank v0.7 template |
| 1f-1 | The first migration makes every table of part 3 with the row level security of G2, including `is_test_data` on campaigns, unmatched_ads and issues. The skeleton also carries the load command of part 13 (`npm run load-test-campaign`) |
| 1f-2 | `scripts/vps/env.example` adds `LINKTRACE_SCHEMA`; the timers start the sheet reader at 00:05, the fetcher at 00:30 and 01:00 as its latest start (G17), the 30-minute check every 15 minutes from 00:30 to 02:30 and the paid copier every 30 minutes from 06:30 to 23:30 (decision D10, 17 December 2026); `scripts/vps/load-test-campaign.sh` runs the load command as the site's user (test copy only) |
| 3-6 (new, guide F6) | Ian loads the test campaign into the test copy and puts the row counts in Proof and notes |
| 4a-1 | Walks the test campaign against `test/KNOWN-TOTALS.md` and ticks each figure's test value in `docs/METRICS.md` |
| 2d-1 | Ian adds TikTok `video_play_actions` (plays started) as `views_1s`, beside Meta video plays; no TikTok saves (none exist); `focused_6s` stays TikTok's 6-second focused view |
| 1b-2 | Settled: read just after midnight (sheet reader 00:05, fetcher 00:15). Guide H1, H2, F5, M3 and steps 1f-2, 3-4, 5-3, 6a-1 follow. Since version 0.8 the fetcher starts when the sheet reader ends (G17) |
| 2d-4, 2d-5 | New (approved 17 December 2026): Ian schedules the staging load after BigQuery's 07:00 run; 2d-1 adds every new column on Friday with placement empty, and 2d-5 fills placement on Monday. Since replaced: the loader reads TikTok and Meta directly at 07:30 WIB (O3) |
| 2k-1, 2k-2, 3-7, 4a-4, 4b-5, 6b-1, 8-1 | The accuracy checks of part 14 |
| 2j-2, 2j-3 | The views carry `is_test_data` through, the screens mark such a campaign "Demo data", and a test campaign's paid coverage date is the latest day of its own `campaign_daily` with `paid_complete` true (part 13.3) |
| 3-2, 5-1 (guide F2) | Ian types `LINKTRACE_SCHEMA=code_site_test` (test) and `code_site` (live) |
| 2h-6 (Thalia, Monday) | The sheet reader accepts v0.8 (version 0.9): S1, S3 by version, 3.1's four ThruPlay columns, 3.3 keyed by line number, 3.3a, `paid_line_no`, R10 to R13; migration 006 is merged with this version; tested on `sheets/FIXTURE-SHEET-A-morning-1-v0.8.json` against `test/KNOWN-TOTALS.md` section 8, with sections 1 to 7 unchanged |
| 2j-7 (build manager, Monday) | K39: Meta ThruPlays against `campaigns.thruplay_plan` (Social plan AA62), as the TikTok 6-second card; no plan at that level: "no ThruPlay plan to compare with" (words of version 0.20) |
| 4b-1 (Thalia's paid copier) | P2 reads our set-up codes from paid_line_codes; P7 compares the ad's code with every code of the piece's paid line |
| LinkTrace session (step 4e) | LinkTrace accepts v0.8 first (the template owner's note of 17 December 2026); until it does, every campaign stays on v0.7 and this version's v0.8 rules are not used |
| 2d-3 | Added on Abhishek's approval (17 December 2026): Asfa runs `db/paid-views-v2.sql` (from the build manager, once Ian names the columns) so the paid views carry the new fields; 4b-4 starts after it |

## 13. The test campaign (test copy only)

Added in version 0.3 on Abhishek's choice of option A (17 December 2026). The invented campaign of part 9 lives in the
repository; this part puts its end state into the test copy so that the screens can be walked against the known
totals on Monday (step 4a-1), before the jobs have run on real campaigns.

### 13.1 The seed

`test/seed/test-campaign.json`, written by `test/tools/make_fixtures.py` with the fixtures and the known totals,
never edited by hand. It holds, for MP-2701-901 only, the rows of campaigns, creators, paid_lines, paid_line_codes, pieces,
post_readings, paid_ad_daily, unmatched_ads, piece_daily (every day), campaign_daily (every day from the start date)
and issues, each keyed by its column names in part 3, and `row_counts`. It leaves out paid_loads, fetch_runs,
sheet_reads and job_runs, which belong to the whole copy. Every name, code, link and figure is invented (Demo data).

### 13.2 The load command

`npm run load-test-campaign`, a script of the site, started on the VPS by `scripts/vps/load-test-campaign.sh`.

| # | Step |
|---|---|
| L1 | Refuse unless `APP_ENV` is `test`. Refuse if a campaigns row with the seed's MP code exists with `is_test_data = false` |
| L2 | Take the advisory lock `load_test_campaign` (G9) and work in one transaction |
| L3 | Delete the earlier load: the seed campaign's rows in campaigns, creators, paid_lines, paid_line_codes, pieces, piece_daily, campaign_daily and issues; post_readings of the seed's content codes; paid_ad_daily and unmatched_ads rows whose platform, account and ad id are in the seed |
| L4 | Insert the seed, table by table, in the order of 13.1; `campaigns.is_test_data`, `issues.is_test_data` and `unmatched_ads.is_test_data` are true |
| L5 | Count each table's rows for the campaign, compare with `row_counts`, print them, and roll back if any differs |
| L6 | Write a `job_runs` row: job `load_test_campaign`, trigger `refresh`, result and the counts in detail |

Running it twice leaves the same rows (G10).

### 13.3 How the site treats it

1. The jobs never touch it (G15).
2. Every screen that names the campaign shows the mark "Demo data" beside its name.
3. The paid coverage date shown for a test campaign is the latest day of its own `campaign_daily` with
   `paid_complete` true (13 January 2027 in the seed), not `paid_loads`, which belongs to the real campaigns.
4. `visible_to_brand` is false in the seed. For the brand sign-in check of step 4a-1 an admin switches it on in the
   site, and off again afterwards.
5. On the live copy the command refuses (L1), so the test campaign can never reach a client's screen.

## 14. Accuracy checks against real numbers

Added in version 0.4 (Abhishek, 17 December 2026): the data is checked against real numbers at every stage of the
build and every night after it, so a wrong assumption shows up within a day, not after the build. Every check names
the figures of `docs/METRICS.md` it tests; a passed check moves their status to Checked live (with the date), a failed
one to Wrong, and the fix goes through the build manager.

### 14.1 Before go-live (once each)

| # | Check | Compared with | Step | Tolerance |
|---|---|---|---|---|
| A1 | The paid copy of one complete day: 5 ads per platform, the biggest spend, in our clients' accounts. Spend, impressions, 2-second views, 6-second focused views, ThruPlays; after 2d-2 also plays started, likes, comments, shares | The same ads and day read from TikTok's and Meta's own APIs (the build manager's read-only connectors) | 2k-1 (today's columns), 2k-2 (new columns) | Equal, except days inside the 14-day rewrite window, within 1% |
| A1 note | An ad account the platform connector does not yet serve (Meta is rolling its connector out account by account) is marked "not verifiable by connector", never a mismatch, and checked from an Ads Manager export instead | | | |
| A2 | Apify's figures for 5 TikTok and 5 Instagram posts | The app's views; TikTok's own API where the account is connected; the Spark ad's plays started for a boosted post | 2i-2 | Within 2% when read the same hour; any larger gap explained |
| A3 | What the weekend runs made of one running campaign (step 3-7): plan counts and targets, 5 readings, its paid rows, organic worked by hand for 3 pieces | The workbook's Report tab, the Apify answers, the staging copy | 4a-4 | Plan figures equal; readings equal; paid equal to staging; organic equal to the hand figure |
| A4 | The first live campaign's figures, now including paid spend and plays started of its ads | The sheet, the Apify readings and the platforms' own APIs | 6b-1 | As A1 to A3 |

### 14.2 Every night, inside the merge (M14)

| # | Check | Raises `data_check_failed` when |
|---|---|---|
| C1 | The parts add up | On a campaign day, impressions differ from organic + paid + not split |
| C2 | Counts never go backwards | A piece's fetched total views fall more than 5% from the day before |
| C3 | Readings came in | Fewer than 90% of the pieces due a reading that day have one (urgent below 70%) |
| C4 | The paid copy is whole | For a platform, the spend of our ads in `paid_ad_daily` up to `complete_to` differs from the same sum read straight from `v_paid_source` |
| C5 | The paid figures are fresh | A platform's `complete_to` is more than 2 days before today, while a campaign with a boosted piece is live |
| C6 | Paid figures are possible | A piece's paid plays started exceed its ad impressions, or its paid 6-second focused views exceed its paid plays started |
| C7 | Screenshot against fetched (information only, feeds assumption V1) | Where a day 7 or day 14 screenshot and a fetched reading exist for the same day, they differ by more than 20% |

How the checks are worked (version 0.5, step 1e-4). They are one function over the stored rows (plus `fetch_runs`
and `v_paid_source`), so a test can run them on altered rows. Each failing check is one open `data_check_failed`
issue for the campaign, with the subject and detail below; a check that passes on a later night closes its issue, as
for every other kind (part 8). Only C3 can be urgent.

| # | Exactly | Subject; detail |
|---|---|---|
| C1 | Every campaign day with impressions (days with none are skipped); empty parts count as 0 | `C1 <date>`; the impressions and the sum of the parts |
| C2 | Each piece's fetched readings with views, `other post` readings left out, each against the piece's previous such reading (across a failed read); one issue per piece, the newest fall | `C2 <content code>`; the date, the views, the fall and the earlier reading |
| C3 | The newest reading date only. Due: the links sent that night (`fetch_runs.links_sent`, the last attempt per platform). In: that date's `post_readings` with views and no `other post` flag. Fires below 90%, urgent below 70% (70% itself is not urgent) | `C3`, one per campaign, its detail updated each night; the date, in of due, the share |
| C4 | Per platform, the campaign's ads; spend with date up to that platform's `complete_to`; both sides one row per key (the latest load), so a duplicated key counts once on both | `C4 <TikTok or Meta>`; both sums and the gap |
| C5 | Per platform where the campaign is live and has a boosted piece on it; today is the Jakarta date of the run; fires when `complete_to` is more than 2 days before today | `C5 <TikTok or Meta>`; `complete_to`, days late, today |
| C6 | Per piece, the sums of its matched `paid_ad_daily` rows (Facebook placement rows left out); plays against impressions first, then 6-second against plays | `C6 <content code>`; the two figures |
| C7 | Per piece with a day 7 (posting day + 7) or day 14 (+ 14) screenshot and a fetched reading with views for that date; the gap is relative to the fetched figure | `C7 <content code>`; the date, both figures, the gap |

The expected results on the invented campaign are in `test/KNOWN-TOTALS.md` section 6 (C3 fires on all three
mornings: 80%, 70% and 87.5%; the rest pass), and one case per check is in `test/fixtures/check-cases.json` (step
1e-4). Step 4b-5 must give both.

### 14.3 Every week after go-live (step 8-1)

Each Monday, after the weekly check of the running campaigns: 5 ads per platform against TikTok's and Meta's APIs (as
A1); 5 pieces against an Apify spot read and, where there is one, the creator's screenshot (as A2); one campaign's
organic share and cost per view worked by hand. The result goes in `docs/TEST-RECORD.md` and each figure's status in
`docs/METRICS.md`.

## Changes in version 0.21 (29 December 2026, step T-19)

Row T-19 of the pending list (Abhishek, 29 December 2026), with Thalia's answers of the same day
(docs/SPEC-QUESTIONS.md). No migration and no figure changes.

| Part | Change | Why |
|---|---|---|
| M11 | The Unchecked mark, the line "Week of ... not checked", the words in the trace and the Monday job in How it works are hidden behind one switch. The table and `checked` stay | Audit finding A-07: no button marks a week, so every figure would stay Unchecked |
| G7, 3.5 | `raw` keeps only the listed fields | A-10: the full answer holds personal data the report never reads |
| 3.5 | `db/trim-readings.sql` does the same, once, to the rows stored before. Asfa runs it: a dry run first, after the code is live and a backup is made. It is not a migration, so it never runs by itself | A-10. It cannot be undone |

Not in this version: a quiet ad account (P6, A-09) waits for a load log per account and day; the Meta placement rule
(A-11) and the views target (A-06) wait for Abhishek.

## Changes in version 0.20 (29 December 2026, step T-21)

Words only: no rule, no figure, no timer and no job changes. Versions 0.15 to 0.19 belong to steps T-15 to T-20.

| Part | Change | Why |
|---|---|---|
| R6, 8 | The LinkTrace button is called "Refresh from the sheet" | The name the runbook and Change log row 186 use; to be confirmed on LinkTrace's screen |
| P6 | An account's newest day can arrive later; BigQuery no longer named | The loader reads TikTok and Meta directly (O3) |
| 10, O5 | Narrowed: every field has arrived and the split is on; one real boosted piece still to check | Steps 2d-1 to 2d-5, 4b-4 |
| 10, O9 | Narrowed: placement arrives; only Instagram rows count, for spend too | Step 2d-5; M4 as built; A-11 not ruled |
| 12, 1b-2 and 2d-4 | A sentence added on what replaced them; the settled words stay | G17, O3 |
| 12, 2j-7 | The ThruPlay card with no plan says "no ThruPlay plan to compare with" | "Added in version 0.8" was wrong on a v0.9 workbook, and "in this workbook" for one creator or piece (Change log row 192, finding 9) |
| Screens | The reading is taken "just after midnight WIB", from one place, `lib/screen-words.ts` | They said 06:00 and 00:15 (G17) |

## Changes in version 0.18 (29 December 2026, step T-18)

Row T-18 of the pending list (audit finding joins-2), with Thalia's answers of 29 December 2026. No rule about figures
changes, no migration.

| Part | Change | Why |
|---|---|---|
| P6 | Says which rows set `has_views_1s` and `has_placement`: all of the platform's rows | 3.8 already said "one day of this platform" and "once Meta rows carry a placement", but the copier looked at our own ads only. With no Meta ad of ours, a boosted Instagram piece whose ad is named wrongly stayed `paid not yet in` with no alert; now M4, unchanged, gives `boosted with no ad` and `boosted_no_ad` |

## Changes in version 0.16 (29 December 2026, step T-16)

Row T-16 of the pending list (audit findings rep-db-sec-4 and rep-ops-1; Change log row 198, findings 12, 13 and 17),
with Thalia's answers of 29 December 2026. No rule about figures changes; no migration.

| Part | Change | Why |
|---|---|---|
| 4.5, 8 | The sheet reader closes `no_sheet_linked` and `sheet_not_read` of a campaign never stored when they no longer hold | They closed only after a good read, so a sheet linked since, or a campaign cancelled in LinkTrace, would show for ever |
| Screens | Needs attention at all clients also shows the issues of campaigns not yet stored, by code: one line for all with no sheet linked, one line for each sheet not read. Below all clients nothing changes: the report does not know their client | A campaign never read was on no screen |
| Screens | The run strip's sheet reader counts, at all clients, the sheets read today of LinkTrace's live campaigns: those with a `sheet_reads` row or a `no_sheet_linked` issue that day. A completed campaign, skipped on purpose (4.1), is not counted | It counted stored campaigns only |
| Screens | How it works names each workbook not read with its reason, and counts the campaigns with no sheet linked apart from the codes and links not recorded. "Every ad matched to a piece" now says "no unmatched ad listed" | Findings 17, 12 and 13 |
| Screens, G8 | Every staff member sees each job's `detail`. Addresses, logins, emails, keys and server paths in it, and in the reasons of `sheet_not_read`, `paid_copy_failed`, `merge_failed` and `fetch_not_started`, are masked when shown (`lib/clean-line.ts`) | An error text can name a server or a login |

## Changes in version 0.15 (29 December 2026, step T-15)

KOL operations now decide each boost in LinkTrace, and digital operations place each boosted piece in an ad group
there. The report reads both from LinkTrace instead of the workbook's copy. No rule about figures changes: M4 to M14
are as before; what changes is where `boosted`, `boost_code` and the paid line are read. Points marked T15-Q are in
`docs/SPEC-QUESTIONS.md`.

| Part | Change | Why |
|---|---|---|
| 3.4, boosted | v0.9 workbook: LinkTrace's decision; not decided means not boosted. v0.6 to v0.8: LinkTrace's decision once there is one, else Pieces AB (T15-Q1). Where the view has no `boosted` column, or LinkTrace does not hold the piece: Pieces AB | LinkTrace never records a boost typed in an older workbook, so an empty decision there would lose it |
| 3.4, boost_code | v0.9: LinkTrace's. Older: LinkTrace's, else Pieces AC. Where the view has no `boost_code` column: Pieces AC | As boosted |
| R12a, 8 | New issue `boost_tab_behind`, v0.9 only, for the KOL Executive | Pieces AB is a formula on the LinkTrace tab, so a difference means the tab has not been written since the decision |
| 3.4, R12 | A boosted piece's paid line is its placement's (`kolinks_placements.paid_line_code`). With several: the latest answered "the plan changed", else AD's when the piece is placed there, else the latest placed (T15-Q2). New columns `placed_line_nos` and `placed_elsewhere` (migration 012) | Ads run where the piece is placed, not where the plan first put it |
| 3.4 | A planned row in the paid line's own code only repeats Pieces AD as LinkTrace last recorded it, so it is no placement by itself (T15-Q3) | Otherwise an old copy of AD would win over AD |
| R10 | The stop date takes the latest end date among `placed_line_nos` | The piece is read for as long as any of its ads may run |
| P7 | An ad on any of `placed_line_nos` is right; "runs in both" adds AD's line; with `placed_elsewhere` the paid line is not checked | An answered change of plan is not a mistake |
| 8 | `boost_mismatch` reads by its cause, each with its own words and person | The two causes are put right by different people |
| Job 1 | The placements are read once, before the campaigns. Where the view or a column is missing, or the login may not read it, Pieces AD gives the paid line as before and the job's line in `job_runs` says so; no issue is raised | The test login cannot read the view until step T-14 |
| Not done | A piece with a set-up day but no decision is not treated as boosted | Left out by Thalia, 29 December 2026 |

## Changes in version 0.14 (23 December 2026, step 4h-11)

Abhishek, 23 December 2026: the client reviews the ad preview, so the report shows its link. Digital operations paste
the preview link in LinkTrace when they mark a piece "Yes, set up"; LinkTrace keeps it per piece and ad group in its
view `kolinks_placements`.

| Part | Change | Why |
|---|---|---|
| 3 | New table `piece_previews` (migration 011): `content_code`, `setup_code` (the ad group's code), `ad_group_name`, `preview_link`, `set_up_on` (the Jakarta day it was marked as set up), `created_at`; one row per piece and ad group; row level security as every table (G2) | One piece can run in more than one ad group, each with its own preview |
| Job 1 | After the campaigns are read, the sheet reader reads `kolinks_placements` (rows with a preview link) and replaces the stored previews of every piece it holds that is not test data. Where the view or a column is missing, or the login may not read it, nothing is changed and the job goes on; no issue is raised | The view is LinkTrace's and may be absent or closed to the test copy; a missing preview is not a fault in the report |
| Job 1 | A link is kept only when it starts with https, has no spaces or markup characters and is at most 500 characters; a piece LinkTrace names that we do not hold is left out | The link is typed by a person and shown to a client |
| Screens | The post page shows, above "Readings by day", one line per preview: the ad group's name, the day it was set up, and "Open the ad preview" (opens in a new tab). Staff and the brand team both see it | The client reviews the ad before and while it runs |
| Not done | The link is not checked for being alive, and no preview image is stored. TikTok's and Meta's preview links expire (the length is theirs to set); an expired link opens their own "expired" page until digital operations paste a fresh one in LinkTrace | Checking would need each platform's sign-in |

## Changes in version 0.13 (23 December 2026, step 4h-10)

Abhishek's ruling of 23 December 2026. From the set-up code flow of that day, KOL operations decide a boost in
LinkTrace before the ad exists, and digital operations mark each piece "Yes, set up" once its ad is up.

| Part | Change | Why |
|---|---|---|
| 3.4 | pieces gains `set_up_on` (date) and `set_up_tracked` (boolean), migration 010. From LinkTrace's view `kolinks_codes`: `boost_set_up_at` as a Jakarta day. `set_up_tracked` is true when the view has that column and LinkTrace holds the piece | The view on live has no such column until LinkTrace's set-up flow build is deployed there |
| M4 | A piece marked Boosted with no matched ad, where `set_up_tracked` is true: on every day before `set_up_on` (every day while it is empty) it is treated as not boosted: `paid_state = 'not boosted'`, paid 0, organic = total, no `boosted_no_ad`. From `set_up_on` on, M4 as before. Where `set_up_tracked` is false, M4 as before | A boost that is only decided has no ad to find; the alert would be false, and the piece's views are all organic |
| M10 | A piece whose boost is planned and not yet marked as set up does not count as boosted for `paid_complete` | It has no paid figures to wait for |
| Screens | Such a piece shows the chip "Boost planned"; the trace says its views count as organic until it is marked as set up | So nobody reads it as "not boosted" |
| Not caught by this rule | An ad that runs under a name without the content code and is never marked as set up: its paid views count as organic. LinkTrace's morning name check is the guard (needs its ads feed, step 4i-4) | Accepted by Abhishek, 23 December 2026 |

## Changes in version 0.12 (23 December 2026, step 4h-9)

Workbook v0.9 (the template owner's two notes of 23 December 2026: the creator's tax, and the set-up code flow in
seven steps). No cell the reader reads moved, so a v0.9 sheet is read as a released v0.8 sheet, except:

| Part | In a v0.9 sheet | Why |
|---|---|---|
| S1, 3.1 | `version 0.9` is accepted and stored (migration 009) | Abhishek approved v0.9 on 23 December 2026 |
| S3 | Labels in `test/fixtures/template-headers-v0.9.json`: Pieces AB4 and AC4 end in `(LinkTrace)`, KOL grid T22 to V22 as reworded, LinkTrace row 13 to R13 | The boost and the boost code are entered in LinkTrace; Pieces AB and AC bring them back, and are read as before |
| 3.3 | A paid line has no ad group name of its own | Every ad group carries its own code, `<B24>-A` and two digits, on the LinkTrace tab |
| 3.3a, also in a released v0.8 sheet | From the LinkTrace tab (read to R3000): every `Set-up code` row that is not a line's own code: an ad group (`-A`) or a campaign digital operations added (`-S51` upward), on the line column N names, else the line of row D | Without it an ad in an added campaign would count and raise a false `boost_mismatch` (P7) |
| S1 | Any other version: `not read: workbook version <text> is not 0.6, 0.7, 0.8 or 0.9` | The wording names the versions read |

## Changes in version 0.11 (23 December 2026, step 4h-8)

Step 1e-8 was written from the v0.8 draft of 17 December 2026. The template released on 18 December 2026 also says
"version 0.8" but puts the codes back in the workbook, so the reader refused every released v0.8 sheet. The reader now
tells the two apart by the label of Social plan O23 or Pieces AD4. The draft's rules (3.3a, R11 to R13) stay for a draft sheet.

| Part | In a released v0.8 sheet | Why |
|---|---|---|
| S3 | Labels in `test/fixtures/template-headers-v0.8-release.json`. KOL grid T22, U22 and V22 may also carry the wording of 23 December 2026 (`also_accepted`) | The live campaign's workbook had those three headers reworded in place |
| 3.3, R11 | O is the line's code, `<B24>-S` and two digits, as v0.7; W the campaign name; the ad group's name is the code, `_` and X | Template note of 18 December 2026, N3 |
| 3.3a | The line's code comes from Social plan O. The LinkTrace tab (now read to N3000) adds digital operations' codes `<B24>-A` and two digits, on the line column N names, else the line of row D | N5 to N7 |
| R12 | Pieces AD holds a campaign code, typed at planning, boosted or not; only a boosted piece must name a line | N3 |
| R13 | Not raised: a line always has its code. A code LinkTrace does not hold raises `setup_not_in_linktrace`, as v0.7 | R11 |
| P2, P7 | A set-up code may be `-S` or `-A` and two digits | An own campaign of digital operations carries an A code |
| 3.4 | Duration, brand second and creative name may be empty until the final content is approved: the piece is read | Template note of 23 December 2026 |

## Changes in version 0.10 (18 December 2026)

Abhishek's rulings of step 1e-7 on the readings the sheet reader and the Apify fetcher were built on
(`docs/SPEC-QUESTIONS.md` on the data jobs branch; the recommendations in `docs/1e-7-RECOMMENDED-RULINGS.md`):
- R1 (points 1, 8, 9): a date in another form, or a platform, size group or campaign state outside its list: the row
  is kept, the cell stored empty, new issue `unreadable_cell` (4.2 steps 2 and 4, part 8). Migration
  008_ruled_issues.sql names who acts in Needs attention: the Pieces tab the KOL Executive, other tabs the KOL Planner.
- R2 (point 3): every run writes its `sheet_reads` row (4.5); test/KNOWN-TOTALS.md section 5 now names `job_runs` and
  `sheet_reads` as the two tables a second run adds to.
- R3 (point 4): what the `sheet_reads` counts mean (4.5).
- R4 and R5 (F1, F2): the webhook address is open without sign-in and guarded by `CRON_SECRET`, which travels to
  Apify inside the start address (5.1, 5.2); a separate webhook secret after go-live.
- R6 (F3, F4): when the fetcher closes its issues (5.2 step 6); what counts as three days in a row (A1).
- R7 (F5): a run that cannot be started raises the urgent issue `fetch_not_started` (5.1, part 8).
- R8: a branch rule on main in GitHub, so only repository admins push to main (checklist, not this file).
- Also: 4.2 asks only for the ranges whose tab exists and drops KOL grid C, U and Z on arrival (G7); R3 names
  decisions D2 and D3. No figure in test/KNOWN-TOTALS.md changes. F10 and F16 were settled by 0.8 (G17).

## Changes in version 0.9 (18 December 2026)

Step 1e-8, from Abhishek's decision of 18 December 2026 (Change log row 74): the reader accepts workbook version 0.8
as well as 0.6 and 0.7. Source: the template owner's note and column map v0.8 (17 December 2026), copied into
`context/workbook-template/`.

- S1 accepts `version 0.8`; S3 checks a v0.8 sheet against `test/fixtures/template-headers-v0.8.json`. The read
  ranges widen to `'Social plan'!A1:AB62` and `LinkTrace!A1:M1000` for every version.
- 3.1: `workbook_version` accepts 0.8; four new columns for the ThruPlay plan (I12, N12, AA62, S12), the source of
  K39 in `docs/METRICS.md`.
- 3.3: paid lines are keyed by campaign and line number; `setup_code` may be empty; new columns from Social plan Y to
  AB and N as the cost per ThruPlay on an Instagram CPV line. New 3.3a `paid_line_codes`: every set-up code of every
  line, from Social plan O (v0.6, v0.7) or the LinkTrace tab (v0.8).
- 3.4: `paid_line_no`. R10 and R12 use it; R11 reads O as `Line nn` in v0.8; new R13 and issue `no_setup_code`
  (Digital ops). P2 and P7 read the codes from paid_line_codes.
- `db/migrations/006_workbook_08.sql`; the seed carries `paid_line_codes` and `paid_line_no`; the test load deletes
  and counts the new table. New fixture `sheets/FIXTURE-SHEET-A-morning-1-v0.8.json` and `test/KNOWN-TOTALS.md`
  section 8. No figure of sections 1 to 7 of the known totals changes.

## Changes in version 0.8 (18 December 2026)

Step 1e-6, from Abhishek in build session 2 (17 December 2026: each morning job starts when the one before it ends).

- G17 (new): the morning chain. The sheet reader's 00:05 timer starts it; a timer run of the sheet reader starts the
  fetcher (a Refresh run starts the merge); the fetcher starts the merge; the paid copier starts the merge after the
  staging load. The fetcher's timer moves to 00:30 and 01:00 and only starts it if the chain has not.
- Part 5: the 30-minute check runs every 15 minutes from 00:30 to 02:30 and acts on each run 30 minutes after that
  run's own start, not at fixed times.
- Part 7: the merge no longer runs after a timer run of the sheet reader (the fetcher's merge follows), and a merge
  asked for while one is running runs once more when it ends.
- G4, O2, W7 and part 12 follow. No table, rule of figures, fixture or known figure changes: the known totals'
  mornings (sheet reader 00:05, fetcher 00:15, Instagram run aborted at 00:45) are one valid chain, and the merge's
  tables do not depend on how many times it runs (G10).

## Same version, 17 December 2026 evening: open assumptions only

From Ian's Claude's answers (Change log row 57, approved): O3 says the staging copy is loaded by Ian's loader at 07:30 WIB
straight from the TikTok and Meta APIs, and how each write deletes and inserts; O6 is settled (the sources
`tiktok:reports` and `meta:reports`, one `run_id` per run, a row only when a source ends); O10 gives the cause of
partial loads. No rule, fixture or known figure changed; P1 still copies after any `ok` run.

## Changes in version 0.7 (17 December 2026)

Step 1e-5, the cross-check before the builds (four reviewers, each finding checked again). The fixtures, seed and known
totals were made again by `test/tools/make_fixtures.py`; no known figure and no issue changed.

- M4: a piece with a matched ad is `paid in` from its first covered day, with paid views 0 before the ad's first row;
  `boosted with no ad` is only for a piece with no matched ad at all; `check` needs a total views figure. Eleven seed
  rows on days before the first reading change state only.
- M5 and M10: paid engagements only for `paid in` (0 for `not boosted`); `eng_organic` and `eng_paid` sum the same
  pieces as the split views.
- 3.4 and 3.11: in the sums and `pieces_planned` are judged per day, so a dropped piece counts before `dropped_on`.
- R6: no `link_only_in_sheet` for a code not in LinkTrace (R3 covers it). R8: `no link` for every piece without a link;
  the issue only for a posted piece that is not a story.
- 3.7 and part 6: placement null or `''` is stored as `''`; Meta values compared without regard to capitals.
- Part 8: C4 and C5 issues (subjects `C4 TikTok`, `C5 Meta` and so on) go to Ian; C7 is information. The view
  `v_attention` follows in migration 005.
- The known totals' run table and the seed's read and fetch times follow the 00:05, 00:15 and 00:45 schedule of 0.4;
  the known totals and the seed name this version.

## Changes in version 0.6 (17 December 2026)

- M6 and `piece_daily.creator_cost_rp`: each creator fee is spread evenly from the piece's posting day to the campaign's
  last day, instead of counting in full on the posting day, so a date range carries its share of the fees (Abhishek's
  decision on K37, reading B, step 2j-6). The test campaign's known totals are worked out again (test/KNOWN-TOTALS.md
  sections 3 and 7; docs/METRICS.md 0.9).

## Changes in version 0.5 (17 December 2026)

| Part | Change | Why |
|---|---|---|
| 14.2 | How each nightly check is worked (scope, which rows, subject and detail, when urgent); expected results in the known totals and `test/fixtures/check-cases.json` | Step 1e-4: the checks must be testable on the invented campaign before 4b-5 builds them |

## Changes in version 0.4 (17 December 2026)

| Part | Change | Why |
|---|---|---|
| G4, 4, 5, 10 (O2), 11 (W7), 12 | Sheet reader 00:05, fetcher 00:15, 30-minute check 00:45 | Abhishek's decision D10 (step 1b-2): read just after midnight, as the ad accounts cut the day at midnight Jakarta time |
| 10 (O3), 12 | Scheduled staging load (2d-4); placement filled by 2d-5 | Abhishek approved Change log row 13, 17 December 2026 |
| 14, M14, 8, 11 (W8), 12 | Accuracy checks: A1 to A4 before go-live, C1 to C7 every night, a weekly sample check | Abhishek, 17 December 2026: test continuously that the data matches real numbers |

## Changes in version 0.3 (17 December 2026)

| Part | Change | Why |
|---|---|---|
| G15, 3.1, 3.9, 3.12, 13 | `is_test_data` on campaigns, unmatched_ads and issues; the jobs never touch test rows; the load command and `load_test_campaign` in job_runs | Abhishek chose option A: the Monday walk on the test copy needs the invented campaign loaded there |
| 9 | Point 5: the seed comes from the same reference model as the known totals | One source for the test figures |
| G16 | Every screen figure has a row in `docs/METRICS.md` | Abhishek, 17 December 2026: keep each metric's source and calculation so every assumption can be checked and fixed |
| 3.11, M9 | Status and pace are empty on or after the start date while impressions are unknown | Writing the seed showed the rule was silent for those days; unknown is empty (G5) |
| 12 | 1f-1, 1f-2, new 3-6, 4a-1, 2j-2 and 2j-3 | Knock-on of the above |
| 3.7, O4 | `views_1s` is plays started on both platforms (TikTok `video_play_actions`); `views_6s` is TikTok's 6-second focused view | Abhishek, 17 December 2026, after Ian's 1b-1 answer that the current column is 2-second views |
| 3.7, M5 | TikTok paid engagements are likes + comments + shares; saves are Meta only | TikTok's report has no saves metric (Ian, 1b-1 follow-up) |
| 3.11, M13 | New `organic_share` = organic / (organic + paid), over pieces whose split is known | Abhishek, 17 December 2026 |
| P6, O10 | `complete_to` capped at the newest day of each account carrying our ads | Ian, 1b-1: partial loads; staging trails BigQuery |
| 10 | O1, O2, O4 settled or narrowed; O3 and O5 updated; O10 added | Ian's 1b-1 answers, 17 December 2026 |

## Changes in version 0.2 (17 December 2026)

| Part | Change | Why |
|---|---|---|
| 3.4, R4 | New match state `creator not approved` | So a piece whose creator is not Approved has one clear state, like the others |
| 3.4, R5 | `dropped_on` is the day before the read that saw it (its reading date) | Writing the test data showed a piece dropped on a morning stayed in the sums for the day that morning reports |
| R2 | Removed | R1 already makes every code unique; R2 could never fire |
| 3.11 | `pieces_planned` counts matched pieces only | Pieces refused or not matched are not in the plan the dashboard reports |
| 3.6, M3, M4, M5 | fetch_runs counts defined; no total means no split; a story has no views; a screenshot's views bring its engagement figure; organic engagements below 0 are left empty | Gaps found writing the test data |
| M5, M7, O8 | Likes hidden: left out of every engagement figure and rate | Abhishek's ruling, 17 December 2026 |
| M8 | Organic and paid cost per view use only the pieces whose organic or paid views are known | Otherwise spend of a piece whose paid views are not yet in would be divided by views that leave it out |
| M10 | A sum over no known value is empty | G5: unknown is never 0 |
| 12 | 2d-3 added | Abhishek's approval |

