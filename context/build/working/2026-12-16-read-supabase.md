# Supabase as read on 16 December 2026 (work Atlas, read-only)

Project "KOL Operations System" (`nkddxasalpavraefepkj`), Singapore, PostgreSQL 17. Read with SELECT only. Companion digests in this folder: `2026-12-16-digest-linktrace.md`, `2026-12-16-digest-db-migrations.md`, `2026-12-16-digest-workbook-v0.6.1.md`.

## 1. Schemas

| Schema | What it is | Tables | Who owns the structure | State |
|---|---|---|---|---|
| `public` | KoLINKS live (the KOL operations app) plus the copied ad data | 81 (33 KOL tables, 23 `bq_myr_*`, 13 `bq_tv_*`, others) | `db-migrations` repository, head `v5_0011` | KOL tables hold imported history; every `bq_myr_*` table is EMPTY here |
| `staging` | KoLINKS test; same structure as `public` (0 column differences), head `v5_0011` | same 81 | same | `bq_myr_*` tables are FILLED here and loaded daily |
| `code_site` | LinkTrace live | 18 tables, 1 view `kolinks_codes` | `netlink-code-site` repository, migration 009 | 4 codes, 10 users, 0 uploads: no real campaign yet |
| `code_site_test` | LinkTrace test; same structure (0 column differences), migration 009 | same | same | 63 codes: 4 MP (all titled as tests), 4 KC, 4 DP, 3 ST, 2 SETUP, 46 CONTENT (37 with a post link, all `example.com` placeholders), 1 linked Google Sheet |

No `pg_cron`, `pg_net` or other scheduling extension is installed: nothing in the database can run a daily job by itself today. Roles found: `code_site_app` (login), `code_site_test_app` (login), `code_site_reader` (no login, for the view).

## 2. LinkTrace: what the reporting system reads

View `code_site.kolinks_codes` (30 columns): code, kind, parent_code, client, brand, brand_short, title, channel, platforms[], buying_type, country, plan_month, start_date, end_date, state, social_system, approved_on, source, creator_key, piece_no, post_link, objective, budget_rp, cost_per_view_rp, issued_at, campaign_name, ad_group_name, creative_name, brand_category, google_sheet_url.

As seen on the test copy:
- CONTENT row: `code` = `KC-2701-004-C001`, `parent_code` = the KC code, `creator_key` = `handle | Platform`, `piece_no`, `platforms` = one platform, `post_link`, `creative_name` = `KOL_KC-2701-004-C001_15s_Brand@2s`, `state` live or cancelled.
- Not in the view: `live_on` (stored on the MP row of `codes`), date posted, planned views, any target, any cost per piece, any figure.
- The daily list of posts to read is: `kind = 'CONTENT' and state = 'live' and post_link is not null`.

## 3. KoLINKS (`public` / `staging`): tables that matter to reporting

| Table | Rows (public) | Relevant columns | Note |
|---|---|---|---|
| `campaign` | 105 | `campaign_code` (KC code; 4 filled), `media_plan_number`, `period_start`, `period_end`, `budget_amount`, `lifecycle_status` | No ST, MP or DP code columns |
| `activation` | 2,509 | campaign_id, account_id, `estimated_views`, `planned_cost_idr`, `final_rate_idr`, `cpv_plan` | One creator account in one campaign |
| `content_piece` | 1 | activation_id, format, `posted_link`, `posted_date`, `boost_code` | No content code column |
| `deliverable_performance_snapshot` | 2,364 | grain, activation_id, content_piece_id, `views_total`, `views_paid`, `views_organic`, likes, comments, saves, shares, `measured_at`, source | All rows are `source = imported`, `grain = activation` (history); no day column, no 6-second views, no reach |
| `performance_figure_source` | 0 | performance_id, metric, method | fetched or typed |
| `campaign_report` | 0 | `snapshot_data` jsonb, status, `checked_by`, `checked_at`, `planner_reading` | Home of the checked weekly report |
| `kol_profile` / `social_account` | 2,165 each | username, platform_code, followers | The creator database |
| `app_user` | 1 | role (one campaign_manager) | RLS on, no policies |

## 4. Paid data (`staging.bq_myr_*`, loaded daily; last loads 15 and 16 December 2026)

| Table | Grain | Columns | Coverage |
|---|---|---|---|
| `bq_myr_rpt_creative_daily` | one ad, one day | date, platform, account_id, account_name, campaign_name, ad_id, ad_name, spend, impressions, clicks, focused_6s, thruplays, video_100, ad_type | TikTok 85,808 rows / 7,330 ads; Meta 13,953 / 1,416; Google Ads 11,674 / 756; 1 January to 14 December 2026 |
| `bq_myr_campaign_daily` | one campaign, one day | date, platform, account_id, campaign_id, campaign_name, spend, impressions, clicks, views, cpv_views, cpv_spend, viewable and measurable impressions | TikTok from 2022, Meta from 2024, Google from 2022 |
| `bq_myr_creative_info` | one ad | platform, ad_id, caption, link, link_type | 2,790 ads |
| `bq_myr_social_posts`, `bq_myr_social_post_daily` | one brand or competitor post (and per day) | platform, handle, brand, kind (mayora or competitor), post_id, url, views, likes, comments, shares, saves, followers | Brand-owned and competitor accounts, not creators' campaign posts; last loaded 9 to 11 December |
| `bq_myr_load_runs` | one load | source, started_at, finished_at, ok, rows | Sources: tiktok, tiktok:reports, meta, meta:reports, google, google:reports, creative, youtube, intel |

Gaps against the rulings of 11 December 2026:
1. At ad level there is NO 1-second view field (TikTok "video views", Instagram "video plays"). `focused_6s` is filled for TikTok only; `thruplays` for Meta only; `video_100` for all. Views exist only at campaign level (`bq_myr_campaign_daily.views`).
2. No ad group id or name anywhere. No paid likes, comments, shares or saves at ad level.
3. Since 1 November 2026, no ad name carries a `KC-yymm-nnn` code. Meta ad names starting `KOL_` exist (1,632 rows) but in the old style (`KOL_Botol_002_..._67s_Brand@0s`); TikTok ad names are mostly the post caption with a suffix such as `_KOL_17_handle_...`. Campaign names are in the old style (`[12/26] 6940_ID_Teh Susu Jasmine_Transum_TT_CPV`, the four-digit media plan number).
4. The paid tables live in `staging` only; `public` copies are empty.
5. Meta rows do not say Instagram or Facebook placement.

## 5. Other observations

- The Trello build board shows no builder activity since 11 December 2026 (checked 16 December).
- Drive holds real campaign workbooks on v0.6.1 as Google Sheets (for example one titled with `MP-2701-001`), while LinkTrace live holds only 4 codes and no upload.
- The LinkTrace "Setup today" checklist sheet is in neither repository; the nearest record is `netlink-code-site/docs/SETUP-RUNBOOK.md` (columns Step, Task, Who, Flow, Starts after, Guide; steps 1a to 6; parallel flows 1 to 4).
