-- KOL Reporting: every figure over a date range (step 2j-5, Abhishek's review of 17 December 2026).
-- f_piece_range(from, to) gives, for every piece in the sums, the same additive parts as v_piece_now, counted between
-- two days (docs/METRICS.md part 2.6, R1 to R6). With no "from" and no "to" it gives exactly v_piece_now's parts (to
-- date), so the screens use one path for both; test:db checks the two agree.
-- No schema name is written here (spec G1). The function runs with the rights of whoever calls it (security
-- invoker, the default), so row level security applies as it does through the views.
--   R1 The range ends on "to" or on the campaign's latest day, whichever is earlier.
--   R2 A piece's figures in the range are its running totals on the end day less its running totals on the day
--      before "from". A piece posted on or after "from" starts from 0.
--   R3 A piece posted before "from" with views at the end but no reading on the day before "from" is counted from
--      0 and marked base_missing, so the screen can say its figures include days before the range.
--   R4 Organic, paid and engagement figures count only when they are known on both days; otherwise the piece's views
--      in the range are not split.
--   R5 Creator spend is a running total too: each fee is spread evenly from its posting day to the campaign's last day
--      (spec M6, step 2j-6), so the range takes the end day's total less the day before "from"; a piece posted in the
--      range starts from 0.
--   R6 Paid spend, 6-second views, ThruPlays and ad impressions are differences of running totals, as R2.
create or replace function f_piece_range(d_from date, d_to date)
returns table (
  content_code text, mp_code text, creator_key text, handle text, platform text, size_group text, tier text,
  followers bigint, planned_views bigint, date_posted date, posting_due date, format text, is_test_data boolean,
  e_date date, in_range boolean, base_missing boolean,
  c_planned integer, c_posted integer, c_posted_in_range integer, c_planned_views bigint,
  c_views bigint, c_org bigint, c_paid bigint, c_ns bigint, c_eo bigint, c_eo_v bigint, c_ep bigint, c_ep_v bigint,
  c_creator numeric, c_spend numeric, c_cost_org numeric, c_cost_paid numeric,
  c_6s bigint, c_6s_spend numeric, c_thru bigint, c_thru_spend numeric, c_adimp bigint
)
language sql stable
set search_path from current
as $$
  with p as (
    select v.*, least(coalesce(d_to, v.as_of), v.as_of) as e_day
    from v_piece_now v
    where v.in_sums
  ),
  x as (
    select
      p.*,
      (p.date_posted is not null and p.as_of is not null and p.date_posted <= p.e_day
        and (d_from is null or p.e_day >= d_from)) as live,
      (d_from is null or p.date_posted >= d_from) as zero_base,
      e.views_total as e_views, e.views_organic as e_org, e.views_paid as e_paid, e.paid_state as e_state,
      e.eng_organic as e_eo, e.eng_paid as e_ep, e.creator_cost_rp as e_creator, e.paid_spend_rp as e_spend,
      e.views_paid_6s as e_6s, e.thruplays as e_thru, e.ad_impressions as e_adimp,
      b.views_total as b_views, b.views_organic as b_org, b.views_paid as b_paid,
      b.eng_organic as b_eo, b.eng_paid as b_ep, b.paid_spend_rp as b_spend, b.creator_cost_rp as b_creator,
      b.views_paid_6s as b_6s, b.thruplays as b_thru, b.ad_impressions as b_adimp
    from p
    left join piece_daily e on e.content_code = p.content_code and e.date = p.e_day
    left join piece_daily b on b.content_code = p.content_code and d_from is not null and b.date = d_from - 1
  ),
  y as (
    select x.*,
      (x.live and not x.zero_base and x.b_views is null and x.e_views is not null) as missing,
      (x.zero_base or x.b_views is null) as from_zero
    from x
  ),
  z as (
    select y.*,
      case when not y.live then null
           when y.from_zero then y.e_views else y.e_views - y.b_views end as d_views,
      case when not y.live or y.e_org is null then null
           when y.from_zero then y.e_org
           when y.b_org is null then null else y.e_org - y.b_org end as d_org,
      case when not y.live or y.e_paid is null then null
           when y.from_zero then y.e_paid
           when y.b_paid is null then null else y.e_paid - y.b_paid end as d_paid,
      case when not y.live or y.e_eo is null then null
           when y.from_zero then y.e_eo
           when y.b_eo is null then null else y.e_eo - y.b_eo end as d_eo,
      case when not y.live or y.e_ep is null then null
           when y.from_zero then y.e_ep
           when y.b_ep is null then null else y.e_ep - y.b_ep end as d_ep,
      case when not y.live then null
           when y.from_zero then y.e_spend else y.e_spend - coalesce(y.b_spend, 0) end as d_spend,
      case when not y.live or y.e_6s is null then null
           when y.from_zero then y.e_6s else y.e_6s - coalesce(y.b_6s, 0) end as d_6s,
      case when not y.live or y.e_thru is null then null
           when y.from_zero then y.e_thru else y.e_thru - coalesce(y.b_thru, 0) end as d_thru,
      case when not y.live or y.e_adimp is null then null
           when y.from_zero then y.e_adimp else y.e_adimp - coalesce(y.b_adimp, 0) end as d_adimp,
      case when not y.live then null
           when y.zero_base then y.e_creator
           else y.e_creator - coalesce(y.b_creator, 0) end as d_creator
    from y
  )
  select
    z.content_code, z.mp_code, z.creator_key, z.handle, z.platform, z.size_group, z.tier, z.followers,
    z.planned_views, z.date_posted, z.posting_due, z.format, z.is_test_data,
    z.e_day, z.live, coalesce(z.missing, false),
    1,
    case when z.date_posted is not null and z.as_of is not null and z.date_posted <= z.e_day then 1 else 0 end,
    case when z.live and z.zero_base then 1 else 0 end,
    z.planned_views,
    z.d_views, z.d_org, z.d_paid,
    case when z.d_views is not null and z.d_org is null then z.d_views end,
    case when z.d_org is not null and z.d_eo is not null then z.d_eo end,
    case when z.d_org is not null and z.d_eo is not null then z.d_org end,
    case when z.e_state = 'paid in' and z.d_paid is not null and z.d_ep is not null then z.d_ep end,
    case when z.e_state = 'paid in' and z.d_paid is not null and z.d_ep is not null then z.d_paid end,
    z.d_creator, z.d_spend,
    case when z.d_org is not null then z.d_creator end,
    case when z.e_state = 'paid in' and z.d_paid is not null then z.d_spend end,
    z.d_6s,
    case when z.platform = 'tiktok' and z.d_6s is not null then z.d_spend end,
    z.d_thru,
    case when z.platform = 'instagram' and z.d_thru is not null then z.d_spend end,
    z.d_adimp
  from z
$$;
