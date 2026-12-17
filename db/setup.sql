-- KOL Reporting: one-time set-up of the LIVE area inside the KoLINKS Supabase project (checklist step 2a-1).
-- Written in step 1a-1, 17 December 2026, from whiteboard v0.3 sections 4, 8 and 9 (decision D1), following
-- LinkTrace's own set-up (netlink-code-site docs/supabase-setup.sql).
--
-- Who runs it: Asfa, signed in to Supabase with the central IT login (postgres), in the project
-- "KOL Operations System": SQL Editor, New query, paste this whole file, Run. Run it once only. Then step 2a-2
-- sets the password, in the SQL Editor, never in this file.
--
-- What it does:
--   1. makes the site's own database login, kol_report_app, with no password yet;
--   2. makes the site's own schema (a separate folder of tables), kol_report, owned by that login, so the
--      reporting tables never mix with KoLINKS's tables in "public" or with LinkTrace's in "code_site";
--   3. lets the login read LinkTrace's view code_site.kolinks_codes, through LinkTrace's existing reading role;
--   4. makes two read-only windows (views) on the data team's paid tables in "staging": v_paid_source on the ad
--      figures (bq_myr_rpt_creative_daily, TikTok and Meta rows only) and v_load_log on the load log
--      (bq_myr_load_runs, without its error text). The views belong to staging_dev, the owner of those tables, so
--      the site reads through them and cannot read, change or widen anything else in staging;
--   5. checks itself: the last section reads one count through each window as the new login.
--
-- What it does not do: it creates no reporting table. The site makes its own tables, each with row level security
-- on, from db/migrations when it first starts (checklist step 3-3), as LinkTrace does. It changes no KoLINKS,
-- LinkTrace or staging table, gives the login nothing in public or auth, and holds no password.
-- Never add kol_report to Settings, Data API, Exposed schemas.
--
-- Later (decision D6): when the data team loads the paid tables into public, the data team's owner re-creates the
-- two views on public (create or replace view, same columns). Nothing else changes. If the data team ever drops
-- and re-creates the staging tables, the two views must be made again: run sections 4 and 5 once more.
-- Step 2d-3 (17 December 2026): db/paid-views-v2.sql adds the data team's new columns to v_paid_source; after
-- running sections 4 and 5 again, run that file too.

-- 1 and 2. The login and its schema
create role kol_report_app login;
grant kol_report_app to current_user;              -- lets this login make the schema on the site's behalf
create schema kol_report authorization kol_report_app;
alter role kol_report_app set search_path = kol_report;
alter role kol_report_app set statement_timeout = '60s';

-- 3. Read LinkTrace's codes: code_site_reader may only read code_site.kolinks_codes (and the test copy's view)
grant code_site_reader to kol_report_app;

-- 4. The two read-only windows on the paid tables, made as their owner
grant usage, create on schema kol_report to staging_dev;   -- only so staging_dev can place its views here
set role staging_dev;

create view kol_report.v_paid_source as
  select date, platform, account_id, account_name, campaign_name, ad_id, ad_name,
         spend, impressions, clicks, focused_6s, thruplays, video_100, ad_type, loaded_at
  from staging.bq_myr_rpt_creative_daily
  where platform in ('TikTok', 'Meta');
comment on view kol_report.v_paid_source is
  'Read-only window on the data team''s ad figures (staging.bq_myr_rpt_creative_daily), TikTok and Meta rows. Owned by staging_dev. KOL Reporting, decision D6.';

create view kol_report.v_load_log as
  select run_id, source, started_at, finished_at, ok, rows
  from staging.bq_myr_load_runs;
comment on view kol_report.v_load_log is
  'Read-only window on the data team''s load log (staging.bq_myr_load_runs), without the error text. Owned by staging_dev. KOL Reporting.';

grant select on kol_report.v_paid_source, kol_report.v_load_log to kol_report_app;
reset role;
revoke usage, create on schema kol_report from staging_dev;

-- 5. Self-check, read only: four counts through the new login. Expect three numbers above zero for the paid
-- views and a number (it may be small) for the codes. An error here means a step above did not take: stop and
-- tell the build manager; do not change anything by hand.
set role kol_report_app;
select 'codes in LinkTrace' as what, count(*) as how_many from code_site.kolinks_codes
union all select 'paid rows, TikTok', count(*) from kol_report.v_paid_source where platform = 'TikTok'
union all select 'paid rows, Meta', count(*) from kol_report.v_paid_source where platform = 'Meta'
union all select 'loads logged', count(*) from kol_report.v_load_log;
reset role;
