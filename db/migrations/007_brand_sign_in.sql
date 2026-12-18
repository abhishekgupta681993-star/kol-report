-- 007: brand sign-in by email code (step 4c-2, guide I4; whiteboard v0.3 section 10, decision D5).
-- One row per code sent. Only a keyed hash of the code is stored, never the code. A code works once, for 10 minutes,
-- and takes at most 5 wrong tries (lib/auth/brand-code.ts). No schema name is written here (spec G1).
create table sign_in_codes (
  id bigint generated always as identity primary key,
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  used_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz
);
create index sign_in_codes_email on sign_in_codes (email, created_at desc);

-- Row level security (G2): the site's own login only. No read policy for kol_report_test_reader: the builders'
-- read-only login has no business with sign-in codes, even hashed.
alter table sign_in_codes enable row level security;
create policy site_can_use on sign_in_codes for all to current_user using (true) with check (true);
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'kol_report_test_reader') then
    execute 'revoke all on sign_in_codes from kol_report_test_reader';
  end if;
end $$;
