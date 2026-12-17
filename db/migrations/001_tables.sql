-- 001: every table of docs/SPEC-DATA-JOBS.md part 3 (version 0.5), in the schema the connection lands in.
-- No schema name is written here (spec G1, G2): the site's login has search_path set to its own schema
-- (kol_report live, kol_report_test test) by db/setup.sql and db/setup-test.sql.
-- Row level security on every table, with a policy for the site's own login (the role running this file), and a
-- read policy for kol_report_test_reader only where that role exists and may use this schema (the test schema).

-- 3.1 campaigns
create table campaigns (
  mp_code text primary key,
  kc_code text not null,
  dp_code text,
  st_code text,
  client text,
  brand text,
  brand_short text,
  title text,
  start_date date,
  end_date date,
  state text check (state in ('planning', 'live', 'completed')),
  live_on date,
  impressions_target bigint,
  organic_views_target bigint,
  paid_views_target bigint,
  paid_6s_target bigint,
  organic_share_min numeric(6,4),
  pace_band numeric(6,4),
  creator_budget_rp numeric(16,2),
  paid_budget_rp numeric(16,2),
  organic_er_target numeric(6,4),
  sheet_file_id text,
  workbook_version text check (workbook_version in ('0.6', '0.7')),
  visible_to_brand boolean not null default false,
  last_read_at timestamptz,
  last_read_result text,
  first_seen_at timestamptz,
  is_test_data boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz
);

-- 3.2 creators
create table creators (
  mp_code text not null,
  creator_key text not null,
  handle text,
  platform text check (platform in ('tiktok', 'instagram')),
  followers bigint,
  tier text,
  size_group text check (size_group in ('Mega', 'Macro', 'Micro', 'Nano')),
  planned_views bigint,
  planned_engagements bigint,
  client_cost_rp numeric(16,2),
  sheet_row integer,
  created_at timestamptz default now(),
  updated_at timestamptz,
  primary key (mp_code, creator_key)
);

-- 3.3 paid_lines
create table paid_lines (
  setup_code text primary key,
  mp_code text not null,
  platform text check (platform in ('tiktok', 'instagram')),
  objective text,
  start_date date,
  end_date date,
  budget_rp numeric(16,2),
  planned_cost_per_view_rp numeric(12,2),
  planned_views_1s bigint,
  planned_views_6s bigint,
  buying text,
  campaign_name text,
  ad_group_name text,
  in_linktrace boolean not null,
  sheet_row integer,
  created_at timestamptz default now(),
  updated_at timestamptz
);

-- 3.4 pieces
create table pieces (
  content_code text primary key,
  mp_code text not null,
  creator_key text not null,
  piece_no integer,
  platform text,
  format text,
  duration_s integer,
  brand_at_s integer,
  planned_views bigint,
  posting_due date,
  date_posted date,
  post_link text,
  link_source text check (link_source in ('linktrace', 'sheet')),
  link_state text check (link_state in ('ok', 'no link', 'not a post link', 'wrong platform', 'used twice')),
  lt_state text,
  match_state text check (match_state in ('matched', 'not in linktrace', 'creator differs', 'creator not approved', 'missing from sheet')),
  boosted boolean not null default false,
  boost_code text,
  paid_line text,
  creative_name text,
  day7_views bigint,
  day7_eng bigint,
  day14_views bigint,
  day14_eng bigint,
  client_cost_rp numeric(16,2),
  dropped boolean not null default false,
  dropped_on date,
  proof_link text,
  platform_post_id text,
  stop_date date,
  sheet_row integer,
  created_at timestamptz default now(),
  updated_at timestamptz
);
create index pieces_mp_code on pieces (mp_code);

-- 3.5 post_readings (rows are only added; no updated_at)
create table post_readings (
  content_code text not null,
  reading_date date not null,
  source text not null check (source in ('apify')),
  fetched_at timestamptz,
  views bigint,
  likes bigint,
  comments bigint,
  shares bigint,
  saves bigint,
  reposts bigint,
  likes_hidden boolean not null default false,
  followers bigint,
  author_handle text,
  posted_at timestamptz,
  platform_post_id text,
  flag text check (flag in ('other post', 'handle differs', 'posting day differs')),
  error_code text,
  apify_run_id text not null,
  raw jsonb not null,
  created_at timestamptz default now(),
  primary key (content_code, reading_date, source)
);

-- 3.6 fetch_runs
create table fetch_runs (
  apify_run_id text primary key,
  platform text check (platform in ('tiktok', 'instagram')),
  reading_date date,
  attempt integer,
  started_at timestamptz,
  finished_at timestamptz,
  status text check (status in ('running', 'succeeded', 'failed', 'timed out', 'aborted')),
  links_sent integer,
  answered integer,
  failed integer,
  unmatched_items integer,
  dataset_id text,
  cost_usd numeric(10,4),
  created_at timestamptz default now(),
  updated_at timestamptz
);

-- 3.7 paid_ad_daily
create table paid_ad_daily (
  date date not null,
  platform text not null,
  account_id text not null,
  ad_id text not null,
  placement text not null default '',
  ad_name text,
  campaign_name text,
  content_code text,
  setup_code text,
  spend_rp numeric(16,2),
  impressions bigint,
  clicks bigint,
  views_1s bigint,
  views_6s bigint,
  thruplays bigint,
  video_100 bigint,
  likes bigint,
  comments bigint,
  shares bigint,
  saves bigint,
  match_state text check (match_state in ('matched', 'unmatched', 'code unknown', 'facebook placement')),
  duplicate_rows integer not null default 1,
  loaded_at timestamptz,
  copied_at timestamptz not null,
  created_at timestamptz default now(),
  updated_at timestamptz,
  primary key (date, platform, account_id, ad_id, placement)
);
create index paid_ad_daily_content_code on paid_ad_daily (content_code);

-- 3.8 paid_loads
create table paid_loads (
  platform text primary key,
  complete_to date,
  last_load_run_id text,
  last_load_finished_at timestamptz,
  last_copied_at timestamptz,
  has_views_1s boolean not null default false,
  has_placement boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz
);

-- 3.9 unmatched_ads
create table unmatched_ads (
  platform text not null,
  account_id text not null,
  ad_id text not null,
  ad_name text,
  campaign_name text,
  setup_code text,
  reason text check (reason in ('no content code', 'code unknown', 'no set-up code')),
  first_seen date,
  last_seen date,
  spend_rp numeric(16,2),
  resolved_at timestamptz,
  is_test_data boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz,
  primary key (platform, account_id, ad_id)
);

-- 3.10 piece_daily
create table piece_daily (
  content_code text not null,
  date date not null,
  mp_code text not null,
  views_total bigint,
  views_source text check (views_source in ('Fetched', 'Creator screenshot', 'Not yet in')),
  views_paid bigint,
  views_organic bigint,
  paid_state text check (paid_state in ('not boosted', 'paid in', 'paid not yet in', 'boosted with no ad', 'check')),
  eng_total bigint,
  eng_paid bigint,
  eng_organic bigint,
  eng_note text,
  views_paid_6s bigint,
  thruplays bigint,
  ad_impressions bigint,
  paid_spend_rp numeric(16,2),
  creator_cost_rp numeric(16,2),
  checked boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz,
  primary key (content_code, date)
);
create index piece_daily_mp_code on piece_daily (mp_code, date);

-- 3.11 campaign_daily
create table campaign_daily (
  mp_code text not null,
  date date not null,
  pieces_planned integer,
  pieces_posted integer,
  impressions bigint,
  views_organic bigint,
  views_paid bigint,
  views_not_split bigint,
  views_paid_6s bigint,
  thruplays bigint,
  ad_impressions bigint,
  eng_organic bigint,
  eng_paid bigint,
  eng_blended bigint,
  er_organic numeric(8,6),
  er_paid numeric(8,6),
  er_blended numeric(8,6),
  creator_spend_rp numeric(16,2),
  paid_spend_rp numeric(16,2),
  cpv_organic numeric(12,4),
  cpv_paid numeric(12,4),
  cpv_blended numeric(12,4),
  cost_per_6s numeric(12,4),
  cost_per_thruplay numeric(12,4),
  organic_share numeric(8,6),
  time_elapsed numeric(8,4),
  goal_elapsed numeric(8,4),
  pace numeric(8,4),
  status text check (status in ('on pace', 'ahead', 'behind', 'not started')),
  paid_complete boolean not null,
  created_at timestamptz default now(),
  updated_at timestamptz,
  primary key (mp_code, date)
);

-- 3.12 housekeeping
create table sheet_reads (
  id bigint generated always as identity primary key,
  mp_code text,
  started_at timestamptz,
  finished_at timestamptz,
  trigger text check (trigger in ('timer', 'refresh')),
  result text check (result in ('ok', 'not read')),
  reason text,
  workbook_version text,
  rows_added integer,
  rows_changed integer,
  rows_dropped integer,
  rows_refused integer,
  created_at timestamptz default now(),
  updated_at timestamptz
);

create table job_runs (
  id bigint generated always as identity primary key,
  job text not null check (job in ('sheet_reader', 'fetcher', 'paid_copier', 'merge', 'load_test_campaign')),
  trigger text check (trigger in ('timer', 'refresh', 'webhook', 'retry') or trigger like 'after %'),
  started_at timestamptz,
  finished_at timestamptz,
  result text check (result in ('ok', 'partial', 'failed', 'skipped')),
  detail text,
  created_at timestamptz default now(),
  updated_at timestamptz
);

create table issues (
  id bigint generated always as identity primary key,
  kind text not null,
  mp_code text,
  subject text not null,
  detail text,
  raised_by text,
  first_seen date,
  last_seen date,
  urgent boolean not null default false,
  resolved_at timestamptz,
  is_test_data boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz
);
-- one open row per kind, campaign and subject (part 8)
create unique index issues_one_open on issues (kind, coalesce(mp_code, ''), subject) where resolved_at is null;

create table settings (
  key text primary key,
  value jsonb,
  changed_by text,
  changed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz
);

create table users (
  email text primary key,
  name text,
  role text not null default 'staff' check (role in ('admin', 'staff', 'brand')),
  active boolean not null default true,
  last_sign_in_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz
);

create table brand_access (
  email text not null,
  brand text not null,
  created_at timestamptz default now(),
  updated_at timestamptz,
  primary key (email, brand)
);

create table weekly_checks (
  mp_code text not null,
  week_start date not null check (extract(isodow from week_start) = 1),
  checked_by text,
  checked_at timestamptz,
  reading text,
  figures jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz,
  primary key (mp_code, week_start)
);

create table audit_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  email text,
  action text not null,
  detail text,
  created_at timestamptz default now()
);

-- The settings the jobs read, with their defaults (part 2)
insert into settings (key, value) values
  ('split_on', 'false'),
  ('read_photo_posts', 'false'),
  ('instagram_views_field', '"videoPlayCount"'),
  ('paid_lag_days', '1'),
  ('paid_restate_days', '14'),
  ('transparent_clients', '[]')
on conflict (key) do nothing;

-- Row level security on every table made above (G2). Policies name the role running this file (current_user),
-- never a written role or schema name.
do $$
declare
  t record;
  reader boolean := exists (select 1 from pg_roles where rolname = 'kol_report_test_reader')
                    and has_schema_privilege('kol_report_test_reader', current_schema(), 'usage');
begin
  for t in select c.relname from pg_class c
           where c.relnamespace = current_schema()::regnamespace and c.relkind = 'r'
             and c.relname <> 'schema_migrations'
  loop
    execute format('alter table %I enable row level security', t.relname);
    execute format('create policy site_can_use on %I for all to current_user using (true) with check (true)', t.relname);
    if reader then
      execute format('create policy reader_can_read on %I for select to kol_report_test_reader using (true)', t.relname);
    end if;
  end loop;
end $$;
