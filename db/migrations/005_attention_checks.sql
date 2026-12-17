-- KOL Reporting: Needs attention, corrected in the cross-check of step 1e-5 (spec 0.7, part 8 and 14.2).
-- A data check issue's subject starts with the check and goes on with the platform or piece ('C4 TikTok', 'C5 Meta',
-- 'C7 KC-...'), so the check is its first word: C4 and C5 go to Ian, the rest to Thalia; C7 is information only.
-- Same columns as 004_attention.sql; no schema name is written here (spec G1); the asker's rights apply.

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
