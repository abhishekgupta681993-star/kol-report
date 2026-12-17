#!/usr/bin/env bash
# npm run test:db: checks the skeleton on a throwaway local PostgreSQL inside the session (guide G4).
# It copies the role and schema layout of db/setup-test.sql (stand-ins for LinkTrace and the paid views), runs the
# migrations as the test login, loads the test campaign twice and checks the counts, the test mark, row level
# security and the refusals. Invented data only. Never point it at the VPS or Supabase.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
DATA="$ROOT/test/.pgtest"
PORT="${PGTEST_PORT:-54329}"
rm -rf "$DATA"; mkdir -p "$DATA"
RUNAS=""; if [ "$(id -u)" = "0" ]; then RUNAS="runuser -u postgres --"; chown -R postgres "$DATA"; fi
$RUNAS "$PGBIN/initdb" -D "$DATA/db" -A trust -U postgres >/dev/null
$RUNAS "$PGBIN/pg_ctl" -D "$DATA/db" -o "-p $PORT -k $DATA" -l "$DATA/log" start >/dev/null
# Stops the database and deletes its files at the end (never left in the working tree to be committed), unless
# PGTEST_KEEP=1 keeps it running for a browser check.
[ "${PGTEST_KEEP:-}" = 1 ] || trap '$RUNAS "$PGBIN/pg_ctl" -D "$DATA/db" stop -m fast >/dev/null; rm -rf "$DATA"' EXIT
PSQL="psql -h $DATA -p $PORT -U postgres -v ON_ERROR_STOP=1 -q"
$PSQL -c "create database kol" >/dev/null
$PSQL -d kol <<'SQL'
create role kol_report_test_app login;
create schema kol_report_test authorization kol_report_test_app;
alter role kol_report_test_app set search_path = kol_report_test;
create role kol_report_test_reader nologin;
grant usage on schema kol_report_test to kol_report_test_reader;
alter default privileges for role kol_report_test_app in schema kol_report_test grant select on tables to kol_report_test_reader;
create role kol_report_app login;
create schema kol_report authorization kol_report_app;
alter role kol_report_app set search_path = kol_report;
SQL
export DATABASE_URL="postgres://kol_report_test_app@127.0.0.1:$PORT/kol"
export DATABASE_SCHEMA=kol_report_test APP_ENV=test
cd "$ROOT"
echo "1. Migrations"; npx tsx scripts/migrate.ts; npx tsx scripts/migrate.ts
echo "2. Load the test campaign, twice"
SNAP="select md5(string_agg(t::text, '|' order by t::text)) from (select to_jsonb(x) - 'created_at' - 'updated_at' - 'id' as t from (
  select * from kol_report_test.piece_daily) x union all select to_jsonb(y) - 'created_at' - 'updated_at' - 'id' from kol_report_test.issues y
  union all select to_jsonb(z) - 'created_at' from kol_report_test.post_readings z union all select to_jsonb(c) - 'created_at' - 'updated_at' from kol_report_test.campaign_daily c) s"
npx tsx scripts/load-test-campaign.ts >/dev/null
H1="$($PSQL -d kol -tA -c "$SNAP")"
npx tsx scripts/load-test-campaign.ts
H2="$($PSQL -d kol -tA -c "$SNAP")"
echo "3. Checks"
Q="$PSQL -d kol -tA"
fail=0
check() { if [ "$2" = "$3" ]; then echo "  ok   $1: $2"; else echo "  FAIL $1: got $2, want $3"; fail=1; fi; }
check "tables without row level security" "$($Q -c "select count(*) from pg_class where relnamespace='kol_report_test'::regnamespace and relkind='r' and not relrowsecurity")" 0
check "tables in the test schema (19 of spec part 3, plus schema_migrations)" "$($Q -c "select count(*) from pg_class where relnamespace='kol_report_test'::regnamespace and relkind='r'")" 20
check "reader policies" "$($Q -c "select count(*) from pg_policies where schemaname='kol_report_test' and policyname='reader_can_read'")" 19
check "settings rows" "$($Q -c "select count(*) from kol_report_test.settings")" 6
check "campaign marked test data" "$($Q -c "select is_test_data from kol_report_test.campaigns")" t
check "issues not marked" "$($Q -c "select count(*) from kol_report_test.issues where not is_test_data")" 0
check "load runs logged" "$($Q -c "select count(*) from kol_report_test.job_runs where job='load_test_campaign' and result='ok'")" 2
check "campaign_daily 14 January impressions" "$($Q -c "select impressions from kol_report_test.campaign_daily where date='2027-01-14'")" 1516000
check "campaign_daily 14 January organic share (709,000 / 1,011,000)" "$($Q -c "select organic_share from kol_report_test.campaign_daily where date='2027-01-14'")" 0.701286
check "second load leaves the same rows (G10)" "$H2" "$H1"
check "open issues" "$($Q -c "select count(*) from kol_report_test.issues where resolved_at is null")" 24
check "reader can read, cannot write" "$($Q -c "set role kol_report_test_reader; select count(*) from kol_report_test.pieces" 2>&1)" 20
w="$($Q -c "set role kol_report_test_reader; delete from kol_report_test.pieces" 2>&1 || true)"
check "reader delete refused" "$(echo "$w" | grep -c 'permission denied')" 1
r="$(APP_ENV=production npx tsx scripts/load-test-campaign.ts 2>&1 || true)"
check "load refused on a live copy" "$(echo "$r" | grep -c '^Refused')" 1
r="$(DATABASE_SCHEMA=kol_report_test APP_ENV=production npx tsx scripts/migrate.ts 2>&1 || true)"
check "live migration refuses the test schema" "$(echo "$r" | grep -c 'may not use the test schema')" 1
r="$(DATABASE_SCHEMA=kol_report npx tsx scripts/migrate.ts 2>&1 || true)"
check "test copy refuses the live schema" "$(echo "$r" | grep -c 'only a schema ending')" 1
$Q -c "update kol_report_test.campaigns set is_test_data=false" >/dev/null
r="$(npx tsx scripts/load-test-campaign.ts 2>&1 || true)"
check "load refused over a real campaign" "$(echo "$r" | grep -c 'a real campaign')" 1
r="$(DATABASE_URL="postgres://kol_report_app@127.0.0.1:$PORT/kol" DATABASE_SCHEMA=kol_report APP_ENV=production npx tsx scripts/migrate.ts 2>&1 || true)"
check "live schema migrates" "$r" "Applied: 001_tables.sql"
check "no reader policy in the live schema" "$($Q -c "select count(*) from pg_policies where schemaname='kol_report' and policyname='reader_can_read'")" 0
check "live tables with row level security" "$($Q -c "select count(*) from pg_class where relnamespace='kol_report'::regnamespace and relkind='r' and relrowsecurity")" 20
echo "4. Server scripts (scripts/vps), against a stand-in /srv and /etc"
STAND="$DATA/stand"; mkdir -p "$STAND/srv" "$STAND/etc"; ln -s "$ROOT" "$STAND/srv/test"
printf 'APP_ENV=test\nDATABASE_URL=%s\nDATABASE_SCHEMA=kol_report_test\nDATABASE_PREPARE=false\n' "$DATABASE_URL" > "$STAND/etc/test.env"
export KOLREPORT_ROOT="$STAND/srv" KOLREPORT_ETC="$STAND/etc" NODE_BIN="$(command -v node)"
for j in sheet-reader fetcher fetch-check paid-copier merge; do
  out="$(env -u DATABASE_URL -u DATABASE_SCHEMA -u APP_ENV "$ROOT/scripts/vps/run-job.sh" test "$j" 2>&1)"
  check "run-job.sh test $j" "$(echo "$out" | grep -c 'skipped, .*not built yet')" 1
done
check "job runs logged as skipped" "$($Q -c "select count(*) from kol_report_test.job_runs where trigger='timer' and result='skipped'")" 5
check "fetch-check logged as the fetcher" "$($Q -c "select count(*) from kol_report_test.job_runs where job='fetcher' and detail like '30-minute check:%'")" 1
r="$("$ROOT/scripts/vps/run-job.sh" test nonsense 2>&1 || true)"
check "unknown job refused" "$(echo "$r" | grep -c 'Unknown job')" 1
$Q -c "update kol_report_test.campaigns set is_test_data=true" >/dev/null
out="$(env -u DATABASE_URL -u DATABASE_SCHEMA -u APP_ENV "$ROOT/scripts/vps/load-test-campaign.sh" 2>&1)"
check "load-test-campaign.sh loads" "$(echo "$out" | grep -c 'loaded (Demo data)')" 1
r="$("$ROOT/scripts/vps/load-test-campaign.sh" live 2>&1 || true)"
check "load-test-campaign.sh refuses live" "$(echo "$r" | grep -c '^Refused')" 1
sed -i 's/^APP_ENV=test/APP_ENV=production/' "$STAND/etc/test.env"
r="$("$ROOT/scripts/vps/load-test-campaign.sh" 2>&1 || true)"
check "load-test-campaign.sh refuses a non-test settings file" "$(echo "$r" | grep -c '^Refused')" 1
[ $fail = 0 ] && echo "All checks passed." || { echo "Some checks failed."; exit 1; }
