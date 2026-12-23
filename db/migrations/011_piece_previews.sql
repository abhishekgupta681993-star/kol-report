-- 011: the ad preview links of boosted pieces (docs/SPEC-DATA-JOBS.md version 0.14, step 4h-11; Abhishek, 23 December
-- 2026: the client reviews the ad preview). One row per piece and ad group, copied by the sheet reader from LinkTrace's
-- view kolinks_placements. No schema name is written here (spec G1). Row level security as in 001 and 006 (G2).
create table piece_previews (
  content_code text not null,
  setup_code text not null,          -- the ad group's code in LinkTrace
  ad_group_name text,
  preview_link text not null,        -- https only
  set_up_on date,                    -- the day the ad was marked as set up
  created_at timestamptz default now(),
  primary key (content_code, setup_code)
);

do $$
declare
  reader boolean := exists (select 1 from pg_roles where rolname = 'kol_report_test_reader')
                    and has_schema_privilege('kol_report_test_reader', current_schema(), 'usage');
begin
  alter table piece_previews enable row level security;
  execute 'create policy site_can_use on piece_previews for all to current_user using (true) with check (true)';
  if reader then
    execute 'create policy reader_can_read on piece_previews for select to kol_report_test_reader using (true)';
  end if;
end $$;
