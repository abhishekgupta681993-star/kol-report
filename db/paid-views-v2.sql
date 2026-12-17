-- KOL Reporting: make the two paid views again with the data team's new columns (checklist step 2d-3).
-- Written in step 2d-3, 17 December 2026, by the build manager, from Ian's column names in the Proof of step 2d-1
-- (db-migrations v5_0014) and the one-day check of step 2d-2.
--
-- Who runs it: Asfa, signed in to Supabase with the central IT login (postgres), in the project
-- "KOL Operations System": SQL Editor, New query, paste this whole file, Run. Once. It is safe to run again: a
-- second run changes nothing.
--
-- Why it is needed: db/setup.sql and db/setup-test.sql made v_paid_source with its columns listed by name, so the
-- columns Ian added to staging.bq_myr_rpt_creative_daily on 17 December 2026 do not reach the site until the view is
-- made again, in both areas (kol_report live, kol_report_test test).
--
-- What it does, in one transaction (if any line fails, nothing changes):
--   1. lets staging_dev, the owner of the paid table and of both views, place its views in the two schemas, for the
--      length of this script only (as db/setup.sql did);
--   2. as staging_dev, replaces kol_report.v_paid_source and kol_report_test.v_paid_source with the same 15 columns
--      as before, in the same order, plus the 8 new ones at the end. Two are renamed to the names the paid copier
--      and its test fixture (test/fixtures/paid-source.json) already use, so no code changes:
--        staging column   ->  view column
--        plays_started    ->  views_1s        (plays started: TikTok and Meta video_play_actions; spec 3.7, O4)
--        adgroup_name     ->  ad_group_name   (TikTok ad group name, Meta ad set name)
--        campaign_id, likes, comments, shares, saves, placement: same names
--      saves is Meta only (TikTok reports none). placement is '' (empty text) until step 2d-5 fills it;
--   3. takes back staging_dev's right to place objects in the two schemas;
--   4. checks itself (read only): one table, explained above it.
--
-- What it does not do: it changes no table, KoLINKS, LinkTrace or staging, and nothing in public or auth. It keeps
-- the views' owner and every grant on them (create or replace keeps both: kol_report_app, kol_report_test_app and
-- kol_report_test_reader still read them). v_load_log is not changed: the load log has no new columns.
-- It holds no password. Never add kol_report or kol_report_test to Settings, Data API, Exposed schemas.
--
-- If the data team ever drops and re-creates the staging table, run db/setup.sql sections 4 and 5 and
-- db/setup-test.sql sections 4 and 6 (they make the first version), then this file again.

begin;

-- 1. Let the owner place its views here, for this script only
grant usage, create on schema kol_report      to staging_dev;
grant usage, create on schema kol_report_test to staging_dev;

-- 2. The two views again, as their owner: old columns unchanged and in order, new columns at the end
set role staging_dev;

create or replace view kol_report.v_paid_source as
  select date, platform, account_id, account_name, campaign_name, ad_id, ad_name,
         spend, impressions, clicks, focused_6s, thruplays, video_100, ad_type, loaded_at,
         plays_started as views_1s, likes, comments, shares, saves, placement,
         adgroup_name as ad_group_name, campaign_id
  from staging.bq_myr_rpt_creative_daily
  where platform in ('TikTok', 'Meta');
comment on view kol_report.v_paid_source is
  'Read-only window on the data team''s ad figures (staging.bq_myr_rpt_creative_daily), TikTok and Meta rows, with the per-ad fields of step 2d-1 (plays_started as views_1s, adgroup_name as ad_group_name). Owned by staging_dev. KOL Reporting, decision D6, step 2d-3.';

create or replace view kol_report_test.v_paid_source as
  select date, platform, account_id, account_name, campaign_name, ad_id, ad_name,
         spend, impressions, clicks, focused_6s, thruplays, video_100, ad_type, loaded_at,
         plays_started as views_1s, likes, comments, shares, saves, placement,
         adgroup_name as ad_group_name, campaign_id
  from staging.bq_myr_rpt_creative_daily
  where platform in ('TikTok', 'Meta');
comment on view kol_report_test.v_paid_source is
  'Read-only window on the data team''s ad figures (staging.bq_myr_rpt_creative_daily), TikTok and Meta rows, with the per-ad fields of step 2d-1 (plays_started as views_1s, adgroup_name as ad_group_name). Owned by staging_dev. KOL Reporting test copy, step 2d-3.';

reset role;

-- 3. Take the right back
revoke usage, create on schema kol_report      from staging_dev;
revoke usage, create on schema kol_report_test from staging_dev;

commit;

-- 4. Self-check, read only. One row per check, a live and a test answer. Expect:
--   - columns in the view: 23 in both;
--   - who owns the view: staging_dev in both;
--   - site login can read it: yes in both (kol_report_app live, kol_report_test_app test);
--   - TikTok rows and Meta rows: numbers above zero, the same in both areas (both read the same table);
--   - rows with 1-second views (TikTok and Meta): numbers above zero (16 December 2026 alone gave TikTok 444 and
--     Meta 211 in step 2d-2). These two numbers go in Proof and notes;
--   - newest day with 1-second views: a recent date;
--   - TikTok rows with saves: 0 (TikTok reports none);
--   - rows with placement: 0 until step 2d-5 fills it;
--   - test login can see the live area: no.
-- An error, or an answer other than these, means a step above did not take: stop and tell the build manager; do
-- not change anything by hand. Older days have the new columns empty: the loader fills them only for the days it
-- loaded from 17 December 2026 on (no backfill).
with l as (select * from kol_report.v_paid_source),
     t as (select * from kol_report_test.v_paid_source)
select 1 as n, 'columns in the view' as what,
       (select count(*) from information_schema.columns
         where table_schema = 'kol_report' and table_name = 'v_paid_source')::text as live,
       (select count(*) from information_schema.columns
         where table_schema = 'kol_report_test' and table_name = 'v_paid_source')::text as test
union all select 2, 'who owns the view',
       (select viewowner::text from pg_views where schemaname = 'kol_report' and viewname = 'v_paid_source'),
       (select viewowner::text from pg_views where schemaname = 'kol_report_test' and viewname = 'v_paid_source')
union all select 3, 'site login can read it',
       case when has_table_privilege('kol_report_app', 'kol_report.v_paid_source', 'select') then 'yes' else 'NO' end,
       case when has_table_privilege('kol_report_test_app', 'kol_report_test.v_paid_source', 'select') then 'yes' else 'NO' end
union all select 4, 'TikTok rows',
       (select count(*) from l where platform = 'TikTok')::text, (select count(*) from t where platform = 'TikTok')::text
union all select 5, 'Meta rows',
       (select count(*) from l where platform = 'Meta')::text, (select count(*) from t where platform = 'Meta')::text
union all select 6, 'TikTok rows with 1-second views',
       (select count(views_1s) from l where platform = 'TikTok')::text, (select count(views_1s) from t where platform = 'TikTok')::text
union all select 7, 'Meta rows with 1-second views',
       (select count(views_1s) from l where platform = 'Meta')::text, (select count(views_1s) from t where platform = 'Meta')::text
union all select 8, 'newest day with 1-second views',
       (select max(date) from l where views_1s is not null)::text, (select max(date) from t where views_1s is not null)::text
union all select 9, 'rows with ad group name',
       (select count(ad_group_name) from l)::text, (select count(ad_group_name) from t)::text
union all select 10, 'rows with likes',
       (select count(likes) from l)::text, (select count(likes) from t)::text
union all select 11, 'TikTok rows with saves (must be 0)',
       (select count(saves) from l where platform = 'TikTok')::text, (select count(saves) from t where platform = 'TikTok')::text
union all select 12, 'rows with placement (0 until step 2d-5)',
       (select count(*) from l where placement <> '')::text, (select count(*) from t where placement <> '')::text
union all select 13, 'test login can see the live area (must be no)', '-',
       case when has_schema_privilege('kol_report_test_app', 'kol_report', 'usage')
              or has_table_privilege('kol_report_test_app', 'kol_report.v_paid_source', 'select')
            then 'YES: stop and tell the build manager' else 'no' end
order by n;
