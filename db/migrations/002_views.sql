-- KOL Reporting: the views the screens read (step 2j-2; whiteboard v0.3 section 8, docs/METRICS.md part 2).
-- No schema name is written here (spec G1): the views land in the schema the migration runs in.
-- security_invoker: a view reads its tables with the rights of whoever asks, so the row level security of every
-- table applies through the view as well (brand cuts of step 4c rest on this).
-- Every grouped figure is built from additive parts (the c_ columns of v_piece_now), so a screen can add groups
-- together (a platform across campaigns, a brand across campaigns) and work the rates out once, the same way.

-- 1. The campaign now: campaigns + its latest campaign_daily day, the day its paid figures are complete to
--    (spec 13.3, K31) and whether the latest day's week has been checked (K32).
create or replace view v_campaign_now with (security_invoker = true) as
select
  c.mp_code, c.kc_code, c.client, c.brand, c.brand_short, c.title, c.start_date, c.end_date, c.state, c.live_on,
  c.impressions_target, c.organic_views_target, c.paid_views_target, c.paid_6s_target,
  c.organic_share_min, c.pace_band, c.creator_budget_rp, c.paid_budget_rp, c.organic_er_target,
  c.visible_to_brand, c.last_read_at, c.last_read_result, c.is_test_data,
  (c.end_date - c.start_date + 1) as days_total,
  d.date as as_of,
  d.pieces_planned, d.pieces_posted, d.impressions, d.views_organic, d.views_paid, d.views_not_split,
  d.views_paid_6s, d.thruplays, d.ad_impressions, d.eng_organic, d.eng_paid, d.eng_blended,
  d.er_organic, d.er_paid, d.er_blended, d.creator_spend_rp, d.paid_spend_rp,
  d.cpv_organic, d.cpv_paid, d.cpv_blended, d.cost_per_6s, d.cost_per_thruplay, d.organic_share,
  d.time_elapsed, d.goal_elapsed, d.pace, d.status, d.paid_complete,
  pc.paid_complete_to,
  exists (
    select 1 from weekly_checks w
    where w.mp_code = c.mp_code and w.week_start = (d.date - (extract(isodow from d.date)::int - 1))
  ) as as_of_checked
from campaigns c
left join lateral (
  select * from campaign_daily cd where cd.mp_code = c.mp_code order by cd.date desc limit 1
) d on true
left join lateral (
  select max(cd.date) as paid_complete_to from campaign_daily cd where cd.mp_code = c.mp_code and cd.paid_complete
) pc on true;

-- 2. The curve: every day from start to end, the plan to date (impressions target times time elapsed, K27) beside
--    what was achieved (campaign_daily, empty on days with no row yet).
create or replace view v_campaign_curve with (security_invoker = true) as
select
  c.mp_code, g.day::date as date,
  round(c.impressions_target * least(1, (g.day::date - c.start_date + 1)::numeric / (c.end_date - c.start_date + 1)))::bigint
    as plan_to_date,
  d.impressions, d.views_organic, d.views_paid, d.views_not_split, d.paid_complete,
  c.is_test_data
from campaigns c
cross join lateral generate_series(c.start_date, c.end_date, interval '1 day') as g(day)
left join campaign_daily d on d.mp_code = c.mp_code and d.date = g.day::date
where c.start_date is not null and c.end_date is not null;

-- 3. Every piece with its creator and its figures on the campaign's latest day. in_sums: the pieces a campaign
--    counts (matched and not dropped, spec 3.11). The c_ columns are the additive parts of the grouped figures.
create or replace view v_piece_now with (security_invoker = true) as
select
  p.content_code, p.mp_code, p.creator_key, cr.handle, p.platform, cr.followers, cr.tier, cr.size_group,
  p.piece_no, p.format, p.duration_s, p.brand_at_s, p.planned_views, p.posting_due, p.date_posted,
  p.post_link, p.link_source, p.link_state, p.lt_state, p.match_state, p.boosted, p.paid_line,
  p.day7_views, p.day7_eng, p.day14_views, p.day14_eng, p.client_cost_rp, p.dropped, p.dropped_on,
  p.proof_link, p.sheet_row,
  (p.match_state = 'matched' and not p.dropped) as in_sums,
  a.as_of,
  d.views_total, d.views_source, d.views_paid, d.views_organic, d.paid_state, d.eng_total, d.eng_paid,
  d.eng_organic, d.eng_note, d.views_paid_6s, d.thruplays, d.ad_impressions, d.paid_spend_rp, d.creator_cost_rp,
  (select max(r.reading_date) from post_readings r where r.content_code = p.content_code and r.views is not null)
    as last_reading_date,
  -- additive parts, counted only for pieces in the sums
  case when ok.s then 1 else 0 end as c_planned,
  case when ok.s and p.date_posted <= a.as_of then 1 else 0 end as c_posted,
  case when ok.s then p.planned_views end as c_planned_views,
  case when ok.s then d.views_total end as c_views,
  case when ok.s then d.views_organic end as c_org,
  case when ok.s then d.views_paid end as c_paid,
  case when ok.s and d.views_total is not null and d.views_organic is null then d.views_total end as c_ns,
  case when ok.s and d.views_organic is not null and d.eng_organic is not null then d.eng_organic end as c_eo,
  case when ok.s and d.views_organic is not null and d.eng_organic is not null then d.views_organic end as c_eo_v,
  case when ok.s and d.paid_state = 'paid in' and d.eng_paid is not null then d.eng_paid end as c_ep,
  case when ok.s and d.paid_state = 'paid in' and d.eng_paid is not null then d.views_paid end as c_ep_v,
  case when ok.s then d.creator_cost_rp end as c_creator,
  case when ok.s then d.paid_spend_rp end as c_spend,
  case when ok.s and d.views_organic is not null then d.creator_cost_rp end as c_cost_org,
  case when ok.s and d.paid_state = 'paid in' then d.paid_spend_rp end as c_cost_paid,
  case when ok.s then d.views_paid_6s end as c_6s,
  case when ok.s and p.platform = 'tiktok' and d.views_paid_6s is not null then d.paid_spend_rp end as c_6s_spend,
  case when ok.s then d.thruplays end as c_thru,
  case when ok.s and p.platform = 'instagram' and d.thruplays is not null then d.paid_spend_rp end as c_thru_spend,
  case when ok.s then d.ad_impressions end as c_adimp,
  c.is_test_data
from pieces p
join campaigns c on c.mp_code = p.mp_code
cross join lateral (select (p.match_state = 'matched' and not p.dropped) as s) ok
left join creators cr on cr.mp_code = p.mp_code and cr.creator_key = p.creator_key
left join lateral (select max(cd.date) as as_of from campaign_daily cd where cd.mp_code = p.mp_code) a on true
left join piece_daily d on d.content_code = p.content_code and d.date = a.as_of;

-- 4. Grouped views: the same parts summed by creator, by size group, by platform, and by campaign (the last lets a
--    screen add campaigns together and is checked against campaign_daily by test:db).
create or replace view v_creator_now with (security_invoker = true) as
select
  v.mp_code, v.creator_key, min(v.handle) as handle, min(v.platform) as platform, max(v.followers) as followers,
  min(v.tier) as tier, min(v.size_group) as size_group, max(cr.planned_views) as creator_planned_views,
  max(v.as_of) as as_of, bool_or(v.is_test_data) as is_test_data,
  sum(v.c_planned) as pieces_planned, sum(v.c_posted) as pieces_posted, sum(v.c_planned_views) as planned_views,
  sum(v.c_views) as views, sum(v.c_org) as org, sum(v.c_paid) as paid, sum(v.c_ns) as not_split,
  sum(v.c_eo) as eo, sum(v.c_eo_v) as eo_v, sum(v.c_ep) as ep, sum(v.c_ep_v) as ep_v,
  sum(v.c_creator) as creator_rp, sum(v.c_spend) as spend_rp, sum(v.c_cost_org) as cost_org_rp,
  sum(v.c_cost_paid) as cost_paid_rp, sum(v.c_6s) as v6s, sum(v.c_6s_spend) as v6s_spend_rp,
  sum(v.c_thru) as thru, sum(v.c_thru_spend) as thru_spend_rp, sum(v.c_adimp) as ad_impressions
from v_piece_now v
left join creators cr on cr.mp_code = v.mp_code and cr.creator_key = v.creator_key
where v.in_sums
group by v.mp_code, v.creator_key;

create or replace view v_by_size with (security_invoker = true) as
select
  v.mp_code, coalesce(v.size_group, 'Unknown') as size_group, max(v.as_of) as as_of,
  bool_or(v.is_test_data) as is_test_data, count(distinct v.creator_key) as creators,
  sum(v.c_planned) as pieces_planned, sum(v.c_posted) as pieces_posted, sum(v.c_planned_views) as planned_views,
  sum(v.c_views) as views, sum(v.c_org) as org, sum(v.c_paid) as paid, sum(v.c_ns) as not_split,
  sum(v.c_eo) as eo, sum(v.c_eo_v) as eo_v, sum(v.c_ep) as ep, sum(v.c_ep_v) as ep_v,
  sum(v.c_creator) as creator_rp, sum(v.c_spend) as spend_rp, sum(v.c_cost_org) as cost_org_rp,
  sum(v.c_cost_paid) as cost_paid_rp, sum(v.c_6s) as v6s, sum(v.c_6s_spend) as v6s_spend_rp,
  sum(v.c_thru) as thru, sum(v.c_thru_spend) as thru_spend_rp, sum(v.c_adimp) as ad_impressions
from v_piece_now v
where v.in_sums
group by v.mp_code, coalesce(v.size_group, 'Unknown');

-- platform_target: the campaign's impressions target shared out by each platform's planned views (its pieces'
-- planned views plus its paid lines' planned 1-second views, Social plan), so the platforms' targets add up to the
-- campaign's (K35 in docs/METRICS.md, proposed in step 2j-2).
create or replace view v_by_platform with (security_invoker = true) as
-- K35: the share-out counts every paid line of the campaign, also on a platform with no piece in the sums, so the
-- platforms' targets never add up to more than the campaign's (step 2j-4 review).
select g.*,
  round(c.impressions_target * (g.planned_views_basis::numeric
    / nullif(sum(coalesce(g.planned_views, 0)) over (partition by g.mp_code) + cl.campaign_line_views, 0)))::bigint
    as platform_target,
  cl.campaign_line_views
from (
  select
    v.mp_code, v.platform, max(v.as_of) as as_of, bool_or(v.is_test_data) as is_test_data,
    count(distinct v.creator_key) as creators,
    sum(v.c_planned) as pieces_planned, sum(v.c_posted) as pieces_posted, sum(v.c_planned_views) as planned_views,
    (select coalesce(sum(l.planned_views_1s), 0) from paid_lines l where l.mp_code = v.mp_code and l.platform = v.platform)
      as paid_line_planned_views,
    coalesce(sum(v.c_planned_views), 0)
      + (select coalesce(sum(l.planned_views_1s), 0) from paid_lines l where l.mp_code = v.mp_code and l.platform = v.platform)
      as planned_views_basis,
    sum(v.c_views) as views, sum(v.c_org) as org, sum(v.c_paid) as paid, sum(v.c_ns) as not_split,
    sum(v.c_eo) as eo, sum(v.c_eo_v) as eo_v, sum(v.c_ep) as ep, sum(v.c_ep_v) as ep_v,
    sum(v.c_creator) as creator_rp, sum(v.c_spend) as spend_rp, sum(v.c_cost_org) as cost_org_rp,
    sum(v.c_cost_paid) as cost_paid_rp, sum(v.c_6s) as v6s, sum(v.c_6s_spend) as v6s_spend_rp,
    sum(v.c_thru) as thru, sum(v.c_thru_spend) as thru_spend_rp, sum(v.c_adimp) as ad_impressions
  from v_piece_now v
  where v.in_sums
  group by v.mp_code, v.platform
) g
join campaigns c on c.mp_code = g.mp_code
cross join lateral (select coalesce(sum(l.planned_views_1s), 0) as campaign_line_views from paid_lines l
  where l.mp_code = g.mp_code) cl;

create or replace view v_campaign_sums with (security_invoker = true) as
select
  v.mp_code, max(v.as_of) as as_of, bool_or(v.is_test_data) as is_test_data,
  count(distinct v.creator_key) as creators,
  sum(v.c_planned) as pieces_planned, sum(v.c_posted) as pieces_posted, sum(v.c_planned_views) as planned_views,
  sum(v.c_views) as views, sum(v.c_org) as org, sum(v.c_paid) as paid, sum(v.c_ns) as not_split,
  sum(v.c_eo) as eo, sum(v.c_eo_v) as eo_v, sum(v.c_ep) as ep, sum(v.c_ep_v) as ep_v,
  sum(v.c_creator) as creator_rp, sum(v.c_spend) as spend_rp, sum(v.c_cost_org) as cost_org_rp,
  sum(v.c_cost_paid) as cost_paid_rp, sum(v.c_6s) as v6s, sum(v.c_6s_spend) as v6s_spend_rp,
  sum(v.c_thru) as thru, sum(v.c_thru_spend) as thru_spend_rp, sum(v.c_adimp) as ad_impressions
from v_piece_now v
where v.in_sums
group by v.mp_code;

-- 5. The daily figures of the pieces in the sums, for the curves at platform, creator and content level.
create or replace view v_piece_curve with (security_invoker = true) as
select
  d.content_code, d.date, p.mp_code, p.platform, p.creator_key,
  d.views_total, d.views_organic, d.views_paid,
  case when d.views_total is not null and d.views_organic is null then d.views_total end as views_not_split,
  d.views_source, d.paid_state, d.eng_total, d.eng_organic, d.eng_paid, d.checked, c.is_test_data
from piece_daily d
join pieces p on p.content_code = d.content_code
join campaigns c on c.mp_code = p.mp_code
where p.match_state = 'matched' and not p.dropped;

-- 6. The ads matched to each piece, to the platform's latest day, for the trace at content level. Ad ids only.
create or replace view v_piece_ads with (security_invoker = true) as
select
  a.content_code, a.platform, a.ad_id, min(a.setup_code) as setup_code, min(a.date) as first_date,
  max(a.date) as last_date, count(*) as days, sum(a.spend_rp) as spend_rp, sum(a.views_1s) as views_1s,
  sum(a.views_6s) as views_6s, sum(a.thruplays) as thruplays
from paid_ad_daily a
where a.match_state = 'matched' and a.content_code is not null
group by a.content_code, a.platform, a.ad_id;
