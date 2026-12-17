# Digest: the `db-migrations` repository (Supabase schema), for the KOL reporting design

16 December 2026. A reading sub-agent's digest for the build manager. Source: `/home/user/db-migrations`, branch `main`, read only; nothing was run. Latest revision: `v5_0011`, so the next would be `v5_0012` (confirm with `alembic heads`). "Not stated" = the files do not say. "Inference" = my reading. References are `file:line`.

## A. What the repository is

| Point | What the files say |
|---|---|
| Purpose | Single source of truth for PostgreSQL schema changes, made with Alembic (a migration tool), "shared by 3 applications on Supabase" (`CLAUDE.md:3`) |
| The 3 applications | **Not stated as a list.** Only `klinx` is named, as an example consumer app "and sibling services" (`README.md:34`). "Slink" is the system the first schema was built for (`v5_0001_schema.py:1`). KoLINKS and the code site appear nowhere |
| Schemas | `staging` = test, migrated automatically on merge to `main`. `public` = live, migrated only by a manual workflow. `auth` = Supabase's own, never touched |
| One database | Test and live are two schemas of **one** Supabase database ("owner ruling, 11 December 2026", `scripts/promote_to_prod.py:7`). Promotion moves structure only, never rows |
| Apps | Consumer apps run no migrations of their own and connect by a PostgreSQL connection string. The pull request here is merged before the app change that needs it (`README.md:34-44`) |

| Step | What happens | Who |
|---|---|---|
| 1. Branch | `feat/v5-XXXX-<slug>`, never `main`; through the `migrate` skill | Developer or agent |
| 2. Local test | Docker PostgreSQL 15, schema `staging`, optionally with a copy of real staging data: upgrade, downgrade one step, upgrade, tests | Developer |
| 3. Pull request | CI: exactly one Alembic head; no merged file under `migrations/versions/` changed or deleted; upgrade, downgrade, upgrade; `pytest` (`.github/workflows/ci.yml:46-78`) | Automatic. Reviewer and merger: not stated ("never auto-merge") |
| 4. Merge to `main` | `alembic upgrade head` on Supabase `staging` (`ci.yml:80-107`) | Automatic |
| 5. Promote | Workflow "Promote to Production", started by hand from `main`, GitHub `production` environment with manual approval. It refuses unless `staging` is at head, upgrades `public`, then compares columns, constraints, triggers, functions and RLS flags of the two schemas (`promote-prod.yml:9-33`, `promote_to_prod.py:41-56`) | A person; the approver is not named |

**Forbidden** (`CLAUDE.md:7-56`): targeting `public` locally; touching `auth`; editing or deleting a merged migration file; pushing to `main`; merging before CI passes; random revision ids; writing `public.` or `staging.` in SQL; renaming, dropping or tightening in one step; weakening the guardrails; making a migration without the `migrate` skill. The promote, rollback and copy scripts need the user's explicit approval.

## B. The KOL operations tables (v5_0001 to v5_0006)

Keys are `uuid` unless shown. Most tables carry `created_at`, `created_by`, `updated_at`, `updated_by` (the `_by` columns point to `app_user.user_id`). v5_0002, v5_0005 and v5_0006 add seed rows only; v5_0003 adds two tables and report columns; v5_0004 adds columns.

| Group | Table | Purpose | Primary key | Important columns | Foreign keys to |
|---|---|---|---|---|---|
| People and access | `app_user` | Staff member | `user_id` | `email`, `full_name`, `initials`, `team`, `role` (kol_specialist, campaign_planner, campaign_manager, finance, data_steward, admin), `is_active` | itself |
| | `campaign_member` | Who works on a campaign | (`campaign_id`, `user_id`) | | campaign, app_user |
| Clients, brands, lists | `client` | Client company | `client_id` | `name` (unique), `client_group`, `name_aliases` | |
| | `brand` | Brand of a client | `brand_id` | `name`, `client_id`, `contracting_client_id`, `industry_id` | client, industry |
| | `client_contact` | Brand-side contact | `client_contact_id` | `brand_id`, `contact_name`, `email` | brand |
| | `industry`, `category`, `platform`, `tier`, `location`, `holiday`, `other_entry`, `vetting_line`, `compliance_line` | Look-up lists. `platform.code` is text (instagram, tiktok, youtube, x, threads, facebook). `tier` = follower bands | own id; `platform.code`; `holiday_date` | `code`, `label` | location to itself |
| Creators and accounts | `kol_profile` | One creator | `kol_id` | `display_name`, `status` (active, merged, blacklisted), `merged_into_kol_id` | location, itself |
| | `social_account` | One account on one platform | `account_id` | `kol_id`, `platform_code`, `username` (lower case, no @, unique per platform), `platform_user_id`, `profile_url`, `followers`, running totals (`paid_views_total`, `organic_views_total`, engagement totals, post counts), `source_system` (list includes apify, meta_api, tiktok_api) | kol_profile, platform, category |
| | `creator_contact` | Contact, one per account | `creator_contact_id` | `whatsapp`, `email`, manager | social_account |
| | `account_metric_snapshot` | See C | `snapshot_id` | | social_account |
| Campaigns | `campaign` | See C | `campaign_id` | | brand, client, industry, app_user |
| | `campaign_platform`, `campaign_po`, `campaign_brief`, `campaign_issue` | Platforms; purchase order numbers; brief per tier slot; incidents | composite or own id | `po_number`; `slot`; `rating` | campaign, platform, activation |
| Activations and deliverables | `activation`, `activation_deliverable` | See C | own id | | see list below |
| | `activation_vetting`, `activation_step`, `step_log` | Vetting result per line; the ten steps; append-only event log | composite; composite; `step_log_id` | `result`; `status`; `kind`, `text` | activation, vetting_line |
| | `activation_legacy_participation` | Bridge to old spreadsheet rows | `source_participation_id` (text) | `planned_views`, source file, tab, row | activation |
| | `commercial_line` | Money lines of an activation, versioned | `commercial_line_id` | `component` (free text), `amount`, `version_no`, `is_current` | activation, activation_deliverable |
| Content pieces | `content_piece` | See C | `content_piece_id` | | activation, activation_deliverable |
| | `content_version`, `content_revision`, `content_piece_compliance` | Files per stage and round; review comments and approvals; compliance ticks | own id; own id; composite | `stage`, `round`, `file_link`, `kind` | content_piece, compliance_line |
| Performance and reports | `deliverable_performance_snapshot`, `performance_figure_source`, `kpi_rule_set`, `campaign_report`, `report_export` | See C | | | |
| Settings | `setting` | See C | `setting_id` | | client |

**Relationships**

- `brand.client_id` -> `client.client_id`; `brand.contracting_client_id` -> `client.client_id`; `client_contact.brand_id` -> `brand.brand_id`
- `campaign.brand_id` -> `brand.brand_id`; `campaign.contracting_client_id` -> `client.client_id`; `campaign.owner_user_id` -> `app_user.user_id`
- `campaign_member.campaign_id` -> `campaign.campaign_id`; `campaign_member.user_id` -> `app_user.user_id`
- `social_account.kol_id` -> `kol_profile.kol_id`; `social_account.platform_code` -> `platform.code`
- `creator_contact.account_id` -> `social_account.account_id`; `account_metric_snapshot.account_id` -> `social_account.account_id`
- `activation.campaign_id` -> `campaign.campaign_id`; `activation.account_id` -> `social_account.account_id`; `activation.tier_at_activation_id` -> `tier.tier_id`; `activation.replaces_activation_id` -> `activation.activation_id`
- `activation_deliverable.activation_id` -> `activation.activation_id`; `commercial_line.activation_id` -> `activation.activation_id`
- `content_piece.activation_id` -> `activation.activation_id`; `content_piece.activation_deliverable_id` -> `activation_deliverable.activation_deliverable_id`
- `deliverable_performance_snapshot.activation_id` -> `activation.activation_id`; `deliverable_performance_snapshot.content_piece_id` -> `content_piece.content_piece_id`
- `performance_figure_source.performance_id` -> `deliverable_performance_snapshot.performance_id`
- `campaign_report.campaign_id` -> `campaign.campaign_id`; `campaign_report.kpi_rule_set_id` -> `kpi_rule_set.kpi_rule_set_id`; `campaign_report.supersedes_report_id` -> `campaign_report.report_id`; `report_export.report_id` -> `campaign_report.report_id`
- `setting.client_id` -> `client.client_id`
- The chain a reading follows: reading -> content piece -> activation -> campaign -> brand -> client, and activation -> social account -> creator and platform.

**Triggers** (`v5_0001_schema.py:896-936`, `v5_0003`). No delete and no truncate on `campaign`, `kol_profile`, `social_account`, `creator_contact`, `activation`, `campaign_issue`, `content_piece`, `campaign_report`. No delete, no truncate **and no update** (append-only) on `step_log`, `content_version`, `content_revision`, `account_metric_snapshot`, `deliverable_performance_snapshot`, `report_export`, `performance_figure_source`.

## C. The tables a reading per post per day would land in or sit beside

**`campaign`** (`v5_0001_schema.py:346-393`). One row per KOL campaign.

| Column | What it holds |
|---|---|
| `campaign_code` | The KC code. Text, unique, nullable. Must match `KC-`, four digits (year, month), `-`, three or more digits, for example KC-2701-001 (lines 349-350). Cannot change once set (lines 87-90). The database can issue it: `next_campaign_code('YYYY-MM')` takes the next number from one sequence shared by all months (lines 112-130) |
| `media_plan_number` | The only column for a media plan code. Free text, nullable, no format rule, not unique (line 374) |
| Other codes | **No column** for a strategy code, a paid social (digital) plan code or social targets |
| The rest | `campaign_name`, `title`; `campaign_month`, `period_start`, `period_end`, `planned_start_date` (fixed once set), `planned_live_date`; `budget_amount`, `objective`, `kpi`, `kpi_target` (free text); grid upload fields (`grid_file_link`, `grid_uploaded_at`, `grid_rows_read`, `grid_new_creators`); `lifecycle_status` (draft, active, completed, closed) |

**`activation`** (lines 536-583). One creator account in one campaign, unique on (`campaign_id`, `account_id`); a creator with a TikTok and an Instagram account in one campaign is two activations. Holds followers and tier at the time, `average_views`, `estimated_views`, `cpv_plan`, `planned_cost_idr`, `quoted_rate_idr`, `final_rate_idr`, `posting_due_date`, `contract_stage`, `way_out` (none, no_reply, declined, dropped, replaced). No column for client cost, planned engagements or ease of working.

**`activation_deliverable`** (lines 591-602). The order line, not the post: one row per format per activation, with `format` (reel, story, feed_post, tiktok_video, youtube_video, youtube_short, x_post, other), `quantity`, `raw_label`.

**`content_piece`** (lines 683-724). One piece of content through its approval life; unique on (`activation_id`, `format`, `sequence_no`). `stage`: storyline, draft, final, approved_tell_creator, asked_to_post, posted. Has `due_date`.

| Column | Meaning |
|---|---|
| `posted_link` | The live post's link (text). Unique across all pieces when filled (lines 727-729). Required, with `posted_date`, when `stage` is posted (line 723). No trigger normalises it |
| `posted_date` | A date without time; `posted_date_precision` beside it (free text, default "exact") |
| `boost_code` | Text, nullable, no rule, no foreign key, no comment: meaning **not stated**. Inference: the code under which the piece is boosted, the one an ad name would carry |
| `social_content_id` | A `uuid`, nullable, **no foreign key**, no comment, and no table here has a matching key: **not stated**. Inference: a pointer to a content record of another application |
| Not there | Content code, creative name, a "dropped" flag, a platform column (platform comes through `activation.account_id` -> `social_account.platform_code`) |

**`deliverable_performance_snapshot`** (lines 796-823). A row is one reading of performance figures, taken at one moment, for one content piece or one whole activation. Append-only.

| Column | Meaning |
|---|---|
| `performance_id`, `legacy_id` | Key; import trace (unique) |
| `grain` | Required. Allowed values: `content_piece`, `activation`. A check requires `content_piece_id` for the first and forbids it for the second |
| `source_grain` | Free text; not explained |
| `activation_id`, `content_piece_id`, `source_participation_id` | Required; nullable; legacy bridge |
| Metrics | `views_total`, `views_paid`, `views_organic`; `likes` (numeric, decimals allowed), `comments`, `saves`, `shares`; `reported_total_engagements`, `er_campaign_pct`, `cpv_in_source` |
| Date fields | `measured_at` (timestamp with time zone, nullable), `measured_at_precision` (free text, default "unknown"), `measured_at_raw` (text), `created_at` |
| `source`, `source_ref` | `source` is required free text, default "imported". **No allowed list is enforced** (the tests use "manual") |
| `recorded_by` | Staff member, nullable |
| Not there | A day column, a unique rule per piece per day per source, a rounded or exact marker, 6-second views, impressions, spend |

**`performance_figure_source`** (`v5_0003:100-108`). For one metric of one reading: fetched or typed. Key (`performance_id`, `metric`). `metric`: views_total, likes, comments, shares, saves only. `method`: fetched, typed (typed needs `recorded_by`). Append-only. A figure with no row here takes its reading's `source`, `recorded_by` and `created_at`. It holds neither rounded or exact nor a source name.

**`account_metric_snapshot`** (lines 512-530). One reading of an account, not of a post: `followers`, `avg_views`, `er_by_followers_pct`, `er_by_views_pct`, `captured_at` (with precision and raw text), `basis`, `source_system`, source file, tab, row. Append-only.

**`campaign_report`** (lines 842-853, v5_0003, v5_0004). One saved version of a campaign's report. `snapshot_data`: a required JSON document with the report as saved; its structure is not stated. `status`: draft, checked, imported. `checked_by` and `checked_at` are filled if and only if status is checked. A checked or imported row is frozen; the one change allowed is recording the client's approval once (`client_approved_at`, `client_approved_by`). Also `report_type`, `period_start`, `period_end`, `kpi_rule_set_id`, `version`, `supersedes_report_id`, `planner_reading`.

**`report_export`** (`v5_0003:58-65`). A record that a report was exported: `target` (xlsx, google_slides, google_sheets, pdf), `file_ref`, `exported_by`, `exported_at`. A trigger refuses a report that is not checked. Append-only.

**`kpi_rule_set`** (lines 828-840). The arithmetic as a versioned row: `version`, `engagement_components` (JSON list), `cpv_cost_component`, `cpv_views_basis`, `cpv_class_bands` (grades A to F), `status` (proposed, approved, retired), `effective_from`. Seeded: kpi-2026.1 (client price; retired) and kpi-2026.2 (likes, comments, shares, saves; final rate; total views; still proposed).

**`setting`** (lines 281-293). `name`, `value` (text), `unit`, optional `client_id` for a per-client override; unique on (`name`, `client_id`). Seeded names include `insights_days` = 14. A natural home for the day cut-off hour and the "plus 14 days" rule.

## D. The `bq_myr_*` tables (v5_0007 to v5_0011)

24 tables copied in structure from the BigQuery dataset `mayora_campaigns`, "the campaign dashboard's data" (`v5_0007:1`). **None has a primary key, a unique rule or a foreign key**; "key" below means the NOT NULL columns. None links to a KOL table. `spend` is `double precision`. All have `loaded_at`.

| Table | A row is | Key columns | Other columns | Kind |
|---|---|---|---|---|
| `bq_myr_rpt_creative_daily` | **One ad on one day** | `date`, `platform`, `account_id`, `ad_id` | `account_name`, **`campaign_name`**, **`ad_name`**, `spend`, `impressions`, `clicks`, `focused_6s` (6-second views), `thruplays`, `video_100`, `ad_type` | PAID, ad level, daily |
| `bq_myr_campaign_daily` | One ad campaign on one day | `date`, `platform`, `account_id`, `campaign_id` | **`campaign_name`**, `spend`, `impressions`, `clicks`, `views`, `cpv_views`, `cpv_spend`, viewable and measurable impressions, `channel_type`, two search columns | PAID, campaign level, daily |
| `bq_myr_platform_daily` | One ad account on one day | `date`, `platform`, `account_id` | `account_name`, `brand`, `spend`, `impressions`, `clicks`, `views`, `cpv_views`, `cpv_spend` | PAID, account level, daily |
| `bq_myr_rpt_audience_daily`, `_device_daily`, `_region_daily` | One account, day and breakdown value (age and gender; device; region) | `date`, `platform`, `account_id` | `spend`, `impressions`, `clicks`, `views`, `video_plays` | PAID, account level, daily |
| `bq_myr_source_digital` | One "source", platform and day | `source_id`, `platform`, `date` | `account_name`, `brand`, `spend`, `impressions`, `clicks`, `views`, `cpv_views` | PAID; "source" not explained |
| `bq_myr_period_reach` | Reach of an account or campaign over a preset period, read on a snapshot day | `snapshot_date`, `platform`, `level`, `preset`, `account_id` | `campaign_id`, `campaign_name`, `start_date`, `end_date`, `reach`, `reach4`, `freq_base` | PAID, not daily |
| `bq_myr_creative_info` | One ad's creative | `platform`, `ad_id` | `caption`, `link`, `link_type`, `updated_at` | PAID, descriptive |
| `bq_myr_audience_size` | A saved audience's size on a snapshot day | `snapshot_date`, `platform`, `audience_id` | name, brand, size bounds | Paid set-up |
| `bq_myr_social_post_daily` | **One social post on one snapshot day** | `snapshot_date`, `platform`, `handle`, `post_id` | `brand`, `kind`, `format`, `published_at`, `views`, `likes`, `comments`, `shares`, `saves`, `followers` | ORGANIC, per post per day |
| `bq_myr_social_posts` | One social post, latest state | `platform`, `handle`, `post_id` | `url`, `caption`, `published_at`, `format`, the same counts, `first_seen`, `last_seen`, `duration_sec` | ORGANIC, per post |
| `bq_myr_youtube_channels`, `_channel_daily`, `_videos`, `_video_daily` | YouTube channel; channel per day; video; video per day | `channel_id`, `video_id`, `snapshot_date` | subscribers, views, likes, comments, title, duration, `content_type` | ORGANIC, YouTube |
| `bq_myr_ad_library_ads`, `_counts`; `bq_myr_research_ads`, `_benchmarks`, `_news`, `_other`, `_trends` | Ads seen in an ad library per brand and snapshot day; collected research items | `snapshot_date`, `brand`; none | `link_title`, `active_ads`; `source_url`, `competitor`, `payload` (JSON) | Research |
| `bq_myr_load_runs` | One run of a load | none | `run_id`, `source`, `started_at`, `finished_at`, `ok`, `rows`, `error` | Log |

**Where the names are.** Ad name: `bq_myr_rpt_creative_daily.ad_name`, the only ad name column in the database. Campaign name: `campaign_name` in `bq_myr_rpt_creative_daily`, `bq_myr_campaign_daily` and `bq_myr_period_reach`. **Ad group name or id: no column in any table.** The ad-level table also has no campaign id, no likes, comments, shares or saves, and no video plays; among the paid tables `views` and `video_plays` exist only at campaign or account level. Not stated: the exact definitions of `views`, `cpv_views`, `focused_6s`, `thruplays`, `video_100`; whose posts the two social post tables hold and what `kind` means; which time zone cuts a `date`.

**Loading, as far as shown.** v5_0007 made structure only: "No data (Supabase free tier), no keys or indexes (BigQuery declares none)" (`v5_0007:4`), copied from a file of another repository (`backend/migration_from_bigquery/0001_mayora_campaigns_schema.sql`). v5_0011 adds 13 plain indexes "for the daily delete-then-insert cron job" (`v5_0011:1`): (`platform`, `date`) on the six daily paid tables, (`platform`, `snapshot_date`) on period reach and audience size, (`platform`, `ad_id`) on creative info, and one each on the four YouTube tables (`v5_0011:23-37`). Not unique on purpose: "uniqueness has not been checked against the BigQuery data" (`v5_0011:3`). So rows are deleted and written again daily and duplicates are possible. `bq_myr_load_runs` is the run log. **Not shown:** the loader, where it runs, its schedule, which schema it writes to, how far back it reloads, and whether the tables without a delete index (the two social post tables, `source_digital`, ad library, research) are loaded at all.

## E. The `bq_tv_*` tables (out of scope)

13 TV tables from v5_0009 (`sql/v5_0009_tv_tables.sql`): ratings, reach, share, post-buy spots, programme groups, universes.
Copied from BigQuery with quoted mixed-case column names; no keys, no indexes, no link to a KOL table.
RLS enabled without policies by v5_0010.

## F. Row level security (RLS)

| Question | Answer from the files |
|---|---|
| Where enabled | Every table: the 38 of v5_0001 plus `alembic_version` (`v5_0001_schema.py:938-958`), `report_export` and `performance_figure_source` (`v5_0003:125-126`), the 24 `bq_myr_*` (v5_0008), the 13 `bq_tv_*` (v5_0010) |
| Policies | **None.** No `CREATE POLICY` anywhere; the comments say "RLS (no policies) as defense-in-depth". A test asserts v5_0010 creates no policy and no FORCE |
| Roles named | **None.** No `anon`, `authenticated`, `service_role`; no `GRANT` |
| Effect | In PostgreSQL a table with RLS on and no policy shows no rows to any role except its owner and roles that bypass RLS. So only a privileged connection reads these tables today. Which role each application uses: not stated |
| People | `app_user.role` has six staff roles, no brand-team or client role, and no column tying `app_user` to a Supabase sign-in |
| A new table must have | `ENABLE ROW LEVEL SECURITY` if client or user facing; a backend or loader-only table may be exempt only on the user's explicit word (`CLAUDE.md:48`; `AGENTS.md:32` says every new table). Missing RLS without that exemption is a BLOCK at review. A test asserts the flag. Any new function pins `search_path` to the current schema |

## G. How a new table or view must be added

| Phase | What happens | Stop |
|---|---|---|
| 1. Designer | Reads the head and recent revisions, then asks one batch of 4 to 6 questions: goal and which of the 3 apps; data source, volume, growth; main queries; keys, uniqueness, foreign keys; RLS; breaking changes | Hard gate 1: waits for answers |
| 2. Planner | Writes the blueprint `.claude/plans/v5_XXXX.md` (columns, keys, indexes, RLS, upgrade and downgrade steps, cross-app notes, planned tests). No code | None |
| 3. Reviewer | A separate read-only sub-agent audits the blueprint: data types (it flags `double precision` for money), indexes, every hard rule. Verdict PASS, PASS WITH RECOMMENDATIONS or BLOCK | Hard gate 2: the user chooses |
| 4. Execute | Branch; `uv run alembic revision --rev-id v5_XXXX -m "<slug>"`; upgrade and a working downgrade; tests; then upgrade, downgrade -1, upgrade, pytest, heads on local Docker | Reports; never pushes unasked, never merges |

- **Revision name:** sequential `v5_XXXX`, chained to the single head; file `migrations/versions/v5_XXXX_<slug>.py`; large SQL in `migrations/versions/sql/`.
- **Tests:** `tests/test_v5_XXXX.py` asserting every new table, column, type, constraint, index, RLS flag and function setting (a hook scaffolds the file).
- **Expand and contract:** add only (new tables, new nullable columns, backfill). Renames, drops, NOT NULL on existing data and tighter checks or unique rules come in a later pull request, after all three apps are updated.
- **Portability:** no `public.` or `staging.`; the same SQL runs once on `staging` and once on `public`, each time with `search_path` set to that one schema (`migrations/env.py:43, 56`); one statement per `op.execute()`; no `BEGIN` or `COMMIT`.

**Change note v0.4 section 5: what has a home, what is new**

| Data | Home today | Still needed |
|---|---|---|
| Plan, campaign | `campaign.campaign_code`, `campaign.media_plan_number` | New nullable columns: paid social plan code, strategy code, social targets |
| Plan, creator | `activation`, `commercial_line` | New columns: client cost (unless a `commercial_line.component` serves), planned engagements, ease of working |
| Plan, piece | `content_piece.posted_link`, `posted_date`, `boost_code`, `due_date` | New columns: content code, creative name, dropped. Whether `due_date` is "posting due": to confirm |
| Paid lines | None | **New table** |
| Link table for Apify | None. Inputs exist: `content_piece.posted_link`, `posted_date`, platform through the activation, `campaign.period_end` | **New table**, or a view over those columns. The repository holds no view yet |
| Organic readings | `deliverable_performance_snapshot` (grain `content_piece`), already append-only, which fits ruling 22; `performance_figure_source` for fetched or typed | A reading-day column, a unique rule per piece, day and source, a rounded or exact marker, an agreed list of `source` values; or a new table beside it |
| Paid per ad per day | Nearest: `bq_myr_rpt_creative_daily` | It lacks campaign id, ad group, engagements and video plays and has no unique rule. Section 5's table is **new** |
| Merged campaign table | None | **New** stored table; it must be updatable, so without the append-only triggers |
| Report versions, download | `campaign_report`, `report_export`, `kpi_rule_set` | Nothing structural if checked versions are saved as `snapshot_data` |
| Creator database | `kol_profile` (status already has blacklisted), `social_account`, `creator_contact`, `account_metric_snapshot`, `activation` | **New**: summary view, rate card, standing fields, median views |
| Upload log | `campaign.grid_*` columns (the last upload only) | **New** log table |

## H. Conflicts and open questions

| # | Point | Where | Why it matters |
|---|---|---|---|
| 1 | **A schema `code_site` does not fit the model.** One chain is applied to one schema per run, chosen by `DB_SCHEMA`; `search_path` is that schema alone; names are unqualified | `migrations/env.py:23-31, 43, 56, 61`; `CLAUDE.md:47` | A migration naming `code_site` would run twice in one database (staging run, then public run): the second meets existing objects, and test and live would share one copy. Running the chain with `DB_SCHEMA=code_site` would create every KOL table there instead |
| 2 | CI, local sync and the promotion check see `staging` and `public` only | `ci.yml:65-72`; `scripts/sync_local_staging.py:24, 138`; `promote_to_prod.py:27, 41-56` | A third schema would be neither tested nor compared. A foreign key into it needs a schema name written in SQL |
| 3 | Two possible issuers of the KC code: the database function and the code site | `v5_0001_schema.py:112-130, 349-350` | A code-site code must match `KC-YYMM-NNN` or the insert fails. Who issues: to be ruled. The code site's format is not in this repository |
| 4 | `media_plan_number` has no format and is not unique; no columns for the strategy and digital plan codes | `v5_0001_schema.py:374` | Two of the "four plan codes" have nowhere to be stored |
| 5 | RLS on everywhere, no policy, no role, no brand-team role | `v5_0001_schema.py:141-142, 938` | The brand wall needs the first policies this repository has held and a way to tie a sign-in to a brand. The promotion check compares RLS flags, not policies |
| 6 | Nothing stops two readings for the same piece, day and source; no day column | `v5_0001_schema.py:796-823, 921-936` | A unique rule on a table that already holds rows is a tightening (two steps). The Jakarta day with the 06:00 cut must be stored or computed |
| 7 | `source` is free text; `performance_figure_source` covers five metrics, fetched or typed only | `v5_0001_schema.py:817`; `v5_0003:100-108` | The source label and the rounded or exact mark have no enforced home |
| 8 | Ad-level paid data has no ad group, engagements or video plays | `v5_0007:212-228` | "Organic = total less the ad's video plays" and "engagements, paid" cannot be computed from it. Ask the data owner whether BigQuery holds these fields |
| 9 | `bq_myr_*` rows are deleted and reloaded daily, without a key; the loader is elsewhere | `v5_0011:1-5` | The merged table must expect paid figures to change afterwards and cannot rely on row identity |
| 10 | `bq_myr_*` may once have existed in `staging` only; "No data (Supabase free tier)" | `scripts/copy_public_to_staging.py:10`; `v5_0007:4` | Whether `public` holds paid data today, and the storage limit for per-day tables: not stated |
| 11 | No stored derived table, view, scheduled job or data-writing function exists here | whole repository | Where the refresh of the merged table runs (an application, or a new function with pinned `search_path`) is a Designer question |
| 12 | `posted_link` is unique but not normalised; `boost_code`, `social_content_id` unexplained | `v5_0001_schema.py:708-712, 727-729` | Ask the schema's author before reusing them |
| 13 | `bq_myr_creative_info.link` may be the boosted post's link (inference) | `v5_0007:74-81` | If so, a second way to match an ad to `posted_link`, beside the code in `ad_name`. Check on real rows |
| 14 | Is the reporting system one of the "3 applications" or a fourth | `CLAUDE.md:3` | The Designer's first question. Also `AGENTS.md:32` and `CLAUDE.md:48` differ on RLS exemptions |
