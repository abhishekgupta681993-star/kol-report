-- 006: workbook version 0.8 (docs/SPEC-DATA-JOBS.md version 0.9, step 1e-8).
-- In v0.8 Social plan O holds the paid line's number ("Line 01"), not a set-up code: digital operations make the
-- set-up codes in LinkTrace, one per ad group, so a paid line can have several. The codes are read from the
-- workbook's LinkTrace tab (rows 14 on). Instagram paid is planned per ThruPlay (Social plan I12, N12, S12, Y to AA).
-- No schema name is written here (spec G1). Row level security on the new table as in 001 (G2).

-- 3.1 campaigns: accept version 0.8; the ThruPlay plan (empty for a v0.6 or v0.7 sheet)
alter table campaigns drop constraint campaigns_workbook_version_check;
alter table campaigns add constraint campaigns_workbook_version_check check (workbook_version in ('0.6', '0.7', '0.8'));
alter table campaigns
  add column thruplay_rate numeric(6,4),                 -- Social plan I12
  add column paid_thruplay_target bigint,                -- Social plan N12
  add column thruplay_plan bigint,                       -- Social plan AA62
  add column planned_cost_per_thruplay_rp numeric(12,2); -- Social plan S12

-- 3.3 paid_lines: keyed by campaign and line number; the set-up code is no longer the key
alter table paid_lines add column line_no integer;
update paid_lines set line_no = sheet_row - 31 where line_no is null;
alter table paid_lines alter column line_no set not null;
alter table paid_lines add constraint paid_lines_line_no_check check (line_no between 1 and 30);
alter table paid_lines drop constraint paid_lines_pkey;
alter table paid_lines alter column setup_code drop not null;
alter table paid_lines add primary key (mp_code, line_no);
create unique index paid_lines_setup_code on paid_lines (setup_code) where setup_code is not null;
alter table paid_lines
  add column buying_exception text,                      -- Social plan Y (v0.8: CPM on Instagram Views)
  add column thruplay_rate numeric(6,4),                 -- Social plan Z
  add column planned_thruplays bigint,                   -- Social plan AA
  add column planned_cost_per_thruplay_rp numeric(12,2), -- Social plan N on an Instagram CPV line (v0.8)
  add column line_check text;                            -- Social plan AB

-- 3.3a paid_line_codes (new): every set-up code of every paid line
create table paid_line_codes (
  setup_code text primary key,
  mp_code text not null,
  line_no integer not null,
  in_linktrace boolean not null,
  campaign_name text,
  ad_group_name text,
  source text not null check (source in ('social plan', 'linktrace tab')),
  sheet_row integer,
  created_at timestamptz default now(),
  updated_at timestamptz
);
create index paid_line_codes_line on paid_line_codes (mp_code, line_no);

-- 3.4 pieces: the paid line a boosted piece names, as a line number
alter table pieces add column paid_line_no integer;

-- Row level security on the new table (G2), as 001 does for every table
do $$
declare
  reader boolean := exists (select 1 from pg_roles where rolname = 'kol_report_test_reader')
                    and has_schema_privilege('kol_report_test_reader', current_schema(), 'usage');
begin
  alter table paid_line_codes enable row level security;
  execute 'create policy site_can_use on paid_line_codes for all to current_user using (true) with check (true)';
  if reader then
    execute 'create policy reader_can_read on paid_line_codes for select to kol_report_test_reader using (true)';
  end if;
end $$;

-- Part 8: the new issue no_setup_code goes to Digital ops. It also names who acts on unreadable_cell and
-- fetch_not_started (rulings R1 and R7, step 1e-7), as 008_ruled_issues.sql does, so the view is the same whichever
-- of 006 and 008 a database applies last. Same columns as 005_attention_checks.sql.
create or replace view v_needs_attention with (security_invoker = true) as
select
  'issue:' || i.id as id, i.kind, i.mp_code, i.subject, i.detail, i.raised_by, i.first_seen, i.last_seen, i.urgent,
  case
    when i.kind in ('no_sheet_linked', 'sheet_not_read', 'not_in_linktrace', 'setup_not_in_linktrace',
                    'link_only_in_sheet', 'link_differs') then 'Workbook owner'
    when i.kind = 'unreadable_cell' then case when split_part(i.subject, ' ', 1) = 'Pieces' then 'KOL Executive' else 'KOL Planner' end
    when i.kind in ('code_does_not_match_row', 'creator_differs', 'missing_from_sheet', 'creator_not_approved') then 'KOL Planner'
    when i.kind in ('bad_link', 'posted_no_link', 'read_failed', 'link_points_elsewhere', 'handle_differs',
                    'posting_day_differs') then 'KOL Executive'
    when i.kind in ('boost_paid_line_unknown', 'boost_mismatch') then 'Digital Planner'
    when i.kind in ('boosted_no_ad', 'organic_below_zero', 'no_setup_code') then 'Digital ops'
    when i.kind in ('duplicate_paid_rows', 'paid_copy_failed') then 'Ian'
    when i.kind in ('merge_failed', 'fetch_not_started') then 'Build team'
    when i.kind = 'data_check_failed' then case when split_part(i.subject, ' ', 1) in ('C4', 'C5') then 'Ian' else 'Thalia' end
    when i.kind = 'dropped' then 'Information'
    else 'Build team'
  end as who,
  case when i.kind = 'dropped' or (i.kind = 'data_check_failed' and split_part(i.subject, ' ', 1) = 'C7')
       then 'know' else 'fix' end as kind_group,
  i.is_test_data
from issues i
where i.resolved_at is null
union all
select
  'ad:' || u.platform || ':' || u.ad_id, 'unmatched_ad', null, u.ad_id,
  u.reason || coalesce(' · ' || u.setup_code, ''), 'paid_copier', u.first_seen, u.last_seen, false,
  'Digital ops', 'fix', u.is_test_data
from unmatched_ads u
where u.resolved_at is null;
