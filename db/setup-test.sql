-- KOL Reporting: one-time set-up of the TEST area inside the KoLINKS Supabase project (checklist step 2a-1).
-- Written in step 1a-2, 17 December 2026, as db/setup.sql but for the test copy of the site
-- (kolreport-test.uplink.id), following LinkTrace's docs/supabase-setup-test.sql.
--
-- Who runs it: Asfa, after db/setup.sql, in the same way: SQL Editor, New query, paste this whole file, Run.
-- Run it once only. Step 2a-2 then sets this login's password too, in the SQL Editor, never in this file.
--
-- What it does:
--   1. makes a second login, kol_report_test_app, with no password yet;
--   2. makes a second schema, kol_report_test, owned by that login, beside the live kol_report;
--   3. lets the test login read LinkTrace's TEST view only, code_site_test.kolinks_codes, granted directly by
--      that view's owner. It does not get code_site_reader, so it cannot read LinkTrace's live codes;
--   4. makes the same two read-only windows on the data team's paid tables as the live area (v_paid_source,
--      TikTok and Meta rows; v_load_log, without the error text), owned by staging_dev. The test copy matches
--      them against invented campaigns, so it finds few or no matches: that is expected;
--   5. makes a read-only role, kol_report_test_reader (no login), that can read every table and view the site
--      later creates in kol_report_test, and nothing else. Step 1g-7 gives a builder a login in this role;
--   6. checks itself: four counts read through the test login, and one check that it cannot see the live area.
--
-- The test login cannot see or change kol_report, and the live login cannot see or change kol_report_test.
-- It creates no reporting table (the site's first migration does), changes no KoLINKS, LinkTrace or staging
-- table, and holds no password. Never add kol_report_test to Settings, Data API, Exposed schemas.
-- If the data team ever drops and re-creates the staging tables, run sections 4 and 6 once more.
-- Step 2d-3 (17 December 2026): db/paid-views-v2.sql adds the data team's new columns to v_paid_source in both
-- areas; after running sections 4 and 6 again, run that file too.

-- 1 and 2. The login and its schema
create role kol_report_test_app login;
grant kol_report_test_app to current_user;         -- lets this login make the schema on the test login's behalf
create schema kol_report_test authorization kol_report_test_app;
alter role kol_report_test_app set search_path = kol_report_test;
alter role kol_report_test_app set statement_timeout = '60s';

-- 3. Read LinkTrace's test codes only, granted by the view's owner
set role code_site_test_app;
grant usage on schema code_site_test to kol_report_test_app;
grant select on code_site_test.kolinks_codes to kol_report_test_app;
reset role;

-- 4. The two read-only windows on the paid tables, made as their owner
grant usage, create on schema kol_report_test to staging_dev;   -- only so staging_dev can place its views here
set role staging_dev;

create view kol_report_test.v_paid_source as
  select date, platform, account_id, account_name, campaign_name, ad_id, ad_name,
         spend, impressions, clicks, focused_6s, thruplays, video_100, ad_type, loaded_at
  from staging.bq_myr_rpt_creative_daily
  where platform in ('TikTok', 'Meta');
comment on view kol_report_test.v_paid_source is
  'Read-only window on the data team''s ad figures (staging.bq_myr_rpt_creative_daily), TikTok and Meta rows. Owned by staging_dev. KOL Reporting test copy.';

create view kol_report_test.v_load_log as
  select run_id, source, started_at, finished_at, ok, rows
  from staging.bq_myr_load_runs;
comment on view kol_report_test.v_load_log is
  'Read-only window on the data team''s load log (staging.bq_myr_load_runs), without the error text. Owned by staging_dev. KOL Reporting test copy.';

grant select on kol_report_test.v_paid_source, kol_report_test.v_load_log to kol_report_test_app;
reset role;
revoke usage, create on schema kol_report_test from staging_dev;

-- 5. A read-only role for builders (step 1g-7): select on what exists now and on every table and view the test
-- login makes later, nothing else. It never gets write access and never sees kol_report.
create role kol_report_test_reader nologin;
grant usage on schema kol_report_test to kol_report_test_reader;
grant select on kol_report_test.v_paid_source, kol_report_test.v_load_log to kol_report_test_reader;
alter default privileges for role kol_report_test_app in schema kol_report_test
  grant select on tables to kol_report_test_reader;

-- 6. Self-check, read only. Expect: a number for the test codes (63 on 16 December 2026), numbers above zero for
-- the paid views, and "no" for the last line. An error here means a step above did not take: stop and tell the
-- build manager; do not change anything by hand.
set role kol_report_test_app;
select 'codes in LinkTrace test' as what, count(*)::text as answer from code_site_test.kolinks_codes
union all select 'paid rows, TikTok', count(*)::text from kol_report_test.v_paid_source where platform = 'TikTok'
union all select 'paid rows, Meta', count(*)::text from kol_report_test.v_paid_source where platform = 'Meta'
union all select 'loads logged', count(*)::text from kol_report_test.v_load_log
union all select 'can see live areas (must be no)',
  case when has_schema_privilege('kol_report_test_app', 'kol_report', 'usage')
         or has_schema_privilege('kol_report_test_app', 'code_site', 'usage') then 'YES: stop and tell the build manager'
       else 'no' end;
reset role;
