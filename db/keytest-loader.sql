-- KOL Reporting: the data team loader's own database login, keytest_loader (checklist step 2d-7, guide J6).
-- Written 17 December 2026 by the build manager, on Abhishek's approval in Change log row 57 (as relayed by Ian):
-- the loader (cron-job, run by the systemd timer of step 2d-4) stops using the central postgres login and uses a
-- login that can touch only the staging tables it rewrites. Asfa's read-only checks of J6 found row level security
-- on in all 16 tables, so the login also needs policies: this script makes them.
--
-- Who runs it: Asfa, signed in to Supabase with the central IT login (postgres), in the project
-- "KOL Operations System": SQL Editor, New query, paste this whole file, Run. It is safe to run again.
-- Then, in a NEW query and never in this file: alter role keytest_loader with password '<from the password manager>';
-- Run, and delete that query from the saved list (as step 2a-2).
--
-- What it does, in one transaction (if any line fails, nothing changes):
--   1. makes the login keytest_loader, with no password yet (skipped if it already exists);
--   2. as staging_dev, the owner of the schema's 16 tables: lets the login use the schema and grants exactly
--      what Change log row 57 lists:
--        select, insert, delete  on the 13 tables the loader rewrites (it deletes a date window, then inserts);
--        insert                  on bq_myr_load_runs (one row per source per run);
--        select, insert, update  on mayora_ad_accounts;
--        select                  on mayora_audience_targets;
--   3. as staging_dev, adds one policy per granted action on each table, for keytest_loader only, letting it see
--      and write every row (the loader works on whole tables). Policies are permissive and name only this login,
--      so no other user's access changes; the grants of step 2 still decide what it may do (no update on the 13
--      tables, no select on the load log, and so on);
--   4. checks itself (read only): one table, explained above it.
--
-- What it does not do: it creates, changes or drops no table, turns row level security off nowhere, and touches
-- nothing in public, auth, code_site, kol_report or kol_report_test. The login gets no right outside staging. It
-- holds no password. Supabase may list the login's policies in Authentication, Policies: that is expected.
-- A new staging table later needs the same grant and policy in its own migration (Change log row 57).

begin;
set local client_min_messages = warning;   -- hides "policy ... does not exist, skipping" on the first run

-- 1. The login, without a password
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'keytest_loader') then
    create role keytest_loader login;
  end if;
end $$;

-- 2 and 3. Grants and policies, made by the tables' owner
set role staging_dev;

grant usage on schema staging to keytest_loader;

do $$
declare
  t text;
  rewritten text[] := array[
    'bq_myr_platform_daily', 'bq_myr_campaign_daily', 'bq_myr_period_reach', 'bq_myr_rpt_audience_daily',
    'bq_myr_rpt_region_daily', 'bq_myr_rpt_device_daily', 'bq_myr_rpt_creative_daily', 'bq_myr_creative_info',
    'bq_myr_audience_size', 'bq_myr_youtube_channels', 'bq_myr_youtube_channel_daily',
    'bq_myr_youtube_video_daily', 'bq_myr_youtube_videos'];
begin
  -- the 13 tables: select, insert, delete
  foreach t in array rewritten loop
    execute format('grant select, insert, delete on staging.%I to keytest_loader', t);
    execute format('drop policy if exists keytest_loader_select on staging.%I', t);
    execute format('create policy keytest_loader_select on staging.%I for select to keytest_loader using (true)', t);
    execute format('drop policy if exists keytest_loader_insert on staging.%I', t);
    execute format('create policy keytest_loader_insert on staging.%I for insert to keytest_loader with check (true)', t);
    execute format('drop policy if exists keytest_loader_delete on staging.%I', t);
    execute format('create policy keytest_loader_delete on staging.%I for delete to keytest_loader using (true)', t);
  end loop;

  -- the load log: insert only
  grant insert on staging.bq_myr_load_runs to keytest_loader;
  drop policy if exists keytest_loader_insert on staging.bq_myr_load_runs;
  create policy keytest_loader_insert on staging.bq_myr_load_runs for insert to keytest_loader with check (true);

  -- the ad account list: select, insert, update
  grant select, insert, update on staging.mayora_ad_accounts to keytest_loader;
  drop policy if exists keytest_loader_select on staging.mayora_ad_accounts;
  create policy keytest_loader_select on staging.mayora_ad_accounts for select to keytest_loader using (true);
  drop policy if exists keytest_loader_insert on staging.mayora_ad_accounts;
  create policy keytest_loader_insert on staging.mayora_ad_accounts for insert to keytest_loader with check (true);
  drop policy if exists keytest_loader_update on staging.mayora_ad_accounts;
  create policy keytest_loader_update on staging.mayora_ad_accounts for update to keytest_loader using (true) with check (true);

  -- the audience targets: select only
  grant select on staging.mayora_audience_targets to keytest_loader;
  drop policy if exists keytest_loader_select on staging.mayora_audience_targets;
  create policy keytest_loader_select on staging.mayora_audience_targets for select to keytest_loader using (true);
end $$;

reset role;

commit;

-- 4. Self-check, read only. One row per table, then three rows on what the login must not reach. Expect:
--   - the 13 rewritten tables: rights "select, insert, delete", policies 3, extra rights "none";
--   - bq_myr_load_runs: rights "insert", policies 1, extra rights "none";
--   - mayora_ad_accounts: rights "select, insert, update", policies 3, extra rights "none";
--   - mayora_audience_targets: rights "select", policies 1, extra rights "none";
--   - every table: row level security "on" (unchanged);
--   - the last three rows: "no".
-- An error, or any other answer, means a step above did not take: stop and tell the build manager; do not change
-- anything by hand. Then the Done when of guide J6, signed in as keytest_loader with psql.
with expected(n, tbl, want) as (values
    (1, 'bq_myr_platform_daily', 'select, insert, delete'), (2, 'bq_myr_campaign_daily', 'select, insert, delete'),
    (3, 'bq_myr_period_reach', 'select, insert, delete'), (4, 'bq_myr_rpt_audience_daily', 'select, insert, delete'),
    (5, 'bq_myr_rpt_region_daily', 'select, insert, delete'), (6, 'bq_myr_rpt_device_daily', 'select, insert, delete'),
    (7, 'bq_myr_rpt_creative_daily', 'select, insert, delete'), (8, 'bq_myr_creative_info', 'select, insert, delete'),
    (9, 'bq_myr_audience_size', 'select, insert, delete'), (10, 'bq_myr_youtube_channels', 'select, insert, delete'),
    (11, 'bq_myr_youtube_channel_daily', 'select, insert, delete'),
    (12, 'bq_myr_youtube_video_daily', 'select, insert, delete'), (13, 'bq_myr_youtube_videos', 'select, insert, delete'),
    (14, 'bq_myr_load_runs', 'insert'), (15, 'mayora_ad_accounts', 'select, insert, update'),
    (16, 'mayora_audience_targets', 'select')),
rights as (
  select e.n, e.tbl, e.want,
         array_to_string(array_remove(array[
           case when has_table_privilege('keytest_loader', 'staging.' || e.tbl, 'select') then 'select' end,
           case when has_table_privilege('keytest_loader', 'staging.' || e.tbl, 'insert') then 'insert' end,
           case when has_table_privilege('keytest_loader', 'staging.' || e.tbl, 'update') then 'update' end,
           case when has_table_privilege('keytest_loader', 'staging.' || e.tbl, 'delete') then 'delete' end], null), ', ') as got,
         array_to_string(array_remove(array[
           case when has_table_privilege('keytest_loader', 'staging.' || e.tbl, 'truncate') then 'truncate' end,
           case when has_table_privilege('keytest_loader', 'staging.' || e.tbl, 'references') then 'references' end,
           case when has_table_privilege('keytest_loader', 'staging.' || e.tbl, 'trigger') then 'trigger' end], null), ', ') as extra
  from expected e)
select n, tbl as what,
       case when got = want then got else 'WRONG: ' || coalesce(nullif(got, ''), 'none') || ' (want ' || want || ')' end as rights,
       (select count(*) from pg_policies p where p.schemaname = 'staging' and p.tablename = r.tbl
          and 'keytest_loader' = any (p.roles))::text as policies,
       coalesce(nullif(extra, ''), 'none') as extra_rights,
       (select case when c.relrowsecurity then 'on' else 'OFF' end from pg_class c
          where c.oid = ('staging.' || r.tbl)::regclass) as row_level_security
from rights r
union all select 17, 'can read LinkTrace codes (must be no)',
       case when exists (select 1 from pg_namespace where nspname = 'code_site')
             and has_schema_privilege('keytest_loader', 'code_site', 'usage') then 'YES: stop' else 'no' end, '-', '-', '-'
union all select 18, 'can read the reporting areas (must be no)',
       case when exists (select 1 from pg_namespace n where n.nspname in ('kol_report', 'kol_report_test')
                           and has_schema_privilege('keytest_loader', n.oid, 'usage')) then 'YES: stop' else 'no' end, '-', '-', '-'
union all select 19, 'can bypass row level security or is an admin (must be no)',
       (select case when rolbypassrls or rolsuper or rolcreaterole or rolcreatedb then 'YES: stop' else 'no' end
          from pg_roles where rolname = 'keytest_loader'), '-', '-', '-'
order by n;
