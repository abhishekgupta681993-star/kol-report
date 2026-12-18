-- KOL Reporting: Needs attention after Abhishek's rulings of step 1e-7 (18 December 2026, spec 0.10, part 8).
-- unreadable_cell (R1): a cell the sheet reader cannot read; its subject starts with the tab ('Pieces X12',
-- 'Campaign B40', 'KOL grid E31', 'Social plan C35'): the Pieces tab goes to the KOL Executive, every other tab to
-- the KOL Planner. fetch_not_started (R7): an Apify run that could not be started goes to the Build team.
-- With workbook v0.8 (step 1e-8) it also keeps no_setup_code for Digital ops, as 006_workbook_08.sql does, so the
-- view is the same whichever of 006 and 008 a database applies last.
-- Same columns as 005_attention_checks.sql; no schema name is written here (spec G1); the asker's rights apply.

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
