-- 012: the boost from LinkTrace (docs/SPEC-DATA-JOBS.md version 0.15, step T-15). No schema name is written here (G1).
-- placed_line_nos: every paid line LinkTrace accepts for a boosted piece's ads (its placements); empty when the piece
-- has no placement, and then paid_line_no alone counts. placed_elsewhere: LinkTrace places it in an ad group whose
-- paid line the workbook does not hold, so its ads' paid line cannot be checked.
alter table pieces
  add column placed_line_nos integer[] not null default '{}',
  add column placed_elsewhere boolean not null default false;

-- Who acts: KOL operations now decide the boost in LinkTrace, so boost_tab_behind and an ad on a piece not marked
-- Boosted go to the KOL Executive; an ad under another paid line stays with the Digital Planner.
-- Every other line is as in 008_ruled_issues.sql; same columns; the asker's rights apply.
create or replace view v_needs_attention with (security_invoker = true) as
select
  'issue:' || i.id as id, i.kind, i.mp_code, i.subject, i.detail, i.raised_by, i.first_seen, i.last_seen, i.urgent,
  case
    when i.kind in ('no_sheet_linked', 'sheet_not_read', 'not_in_linktrace', 'setup_not_in_linktrace',
                    'link_only_in_sheet', 'link_differs') then 'Workbook owner'
    when i.kind = 'unreadable_cell' then case when split_part(i.subject, ' ', 1) = 'Pieces' then 'KOL Executive' else 'KOL Planner' end
    when i.kind in ('code_does_not_match_row', 'creator_differs', 'missing_from_sheet', 'creator_not_approved') then 'KOL Planner'
    when i.kind in ('bad_link', 'posted_no_link', 'read_failed', 'link_points_elsewhere', 'handle_differs',
                    'posting_day_differs', 'boost_tab_behind') then 'KOL Executive'
    when i.kind = 'boost_mismatch' and i.detail like '%piece not marked Boosted' then 'KOL Executive'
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
