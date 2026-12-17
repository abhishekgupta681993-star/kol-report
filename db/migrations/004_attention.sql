-- KOL Reporting: what the run strip, Needs attention and How it works read (step 2j-3; spec part 8 and 3.12;
-- Abhishek's review of 17 December 2026: the run strip for everyone, Needs attention for whoever runs the site,
-- How it works as a live view with a check mark on each source loaded and a callout on each that is not).
-- No schema name is written here (spec G1). Every view reads its tables with the asker's rights
-- (security_invoker), so row level security applies through them.

-- 1. Needs attention: the open issues (spec part 8) and the unmatched ads, each with who acts and what to do.
--    kind_group: 'fix' (someone must act) or 'know' (information only).
create or replace view v_needs_attention with (security_invoker = true) as
select
  'issue:' || i.id as id, i.kind, i.mp_code, i.subject, i.detail, i.raised_by, i.first_seen, i.last_seen, i.urgent,
  case
    when i.kind in ('no_sheet_linked', 'sheet_not_read', 'not_in_linktrace', 'setup_not_in_linktrace',
                    'link_only_in_sheet', 'link_differs') then 'Workbook owner'
    when i.kind in ('code_does_not_match_row', 'creator_differs', 'missing_from_sheet', 'creator_not_approved') then 'KOL Planner'
    when i.kind in ('bad_link', 'posted_no_link', 'read_failed', 'link_points_elsewhere', 'handle_differs',
                    'posting_day_differs') then 'KOL Executive'
    when i.kind in ('boost_paid_line_unknown', 'boost_mismatch') then 'Digital Planner'
    when i.kind in ('boosted_no_ad', 'organic_below_zero') then 'Digital ops'
    when i.kind in ('duplicate_paid_rows', 'paid_copy_failed') then 'Ian'
    when i.kind = 'merge_failed' then 'Build team'
    when i.kind = 'data_check_failed' then case when i.subject in ('C4', 'C5') then 'Ian' else 'Thalia' end
    when i.kind = 'dropped' then 'Information'
    else 'Build team'
  end as who,
  case when i.kind = 'dropped' then 'know' else 'fix' end as kind_group,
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

-- 2. The latest run of each job (spec 3.12 job_runs).
create or replace view v_job_latest with (security_invoker = true) as
select distinct on (j.job) j.job, j.trigger, j.started_at, j.finished_at, j.result, j.detail
from job_runs j
order by j.job, j.started_at desc nulls last, j.id desc;

-- 3. The latest Apify run of each platform, with its reading day (spec 3.6).
create or replace view v_fetch_latest with (security_invoker = true) as
select distinct on (f.platform) f.platform, f.reading_date, f.attempt, f.started_at, f.finished_at, f.status,
  f.links_sent, f.answered, f.failed
from fetch_runs f
order by f.platform, f.started_at desc nulls last;

-- 4. The latest sheet read of each campaign (spec 3.12 sheet_reads).
create or replace view v_sheet_read_latest with (security_invoker = true) as
select distinct on (s.mp_code) s.mp_code, s.started_at, s.finished_at, s.trigger, s.result, s.reason, s.workbook_version,
  s.rows_added, s.rows_changed, s.rows_dropped, s.rows_refused
from sheet_reads s
order by s.mp_code, s.started_at desc nulls last, s.id desc;

-- 5. The paid loads, one row per platform (spec 3.8).
create or replace view v_paid_loads with (security_invoker = true) as
select p.platform, p.complete_to, p.last_load_finished_at, p.last_copied_at, p.has_views_1s, p.has_placement
from paid_loads p;
