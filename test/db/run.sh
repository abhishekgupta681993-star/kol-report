#!/usr/bin/env bash
# npm run test:db (CHECKS_FULL=1 prints every checked value in full): checks the skeleton on a throwaway local PostgreSQL inside the session (guide G4).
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
check "tables in the test schema (20 of spec part 3, sign_in_codes, piece_previews, schema_migrations)" "$($Q -c "select count(*) from pg_class where relnamespace='kol_report_test'::regnamespace and relkind='r'")" 23
check "reader policies (none on sign_in_codes)" "$($Q -c "select count(*) from pg_policies where schemaname='kol_report_test' and policyname='reader_can_read'")" 21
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
check "live schema migrates" "$r" "Applied: 001_tables.sql, 002_views.sql, 003_range.sql, 004_attention.sql, 005_attention_checks.sql, 006_workbook_08.sql, 007_brand_sign_in.sql, 008_ruled_issues.sql, 009_workbook_09.sql, 010_boost_set_up.sql, 011_piece_previews.sql, 012_boost_from_linktrace.sql"
check "no reader policy in the live schema" "$($Q -c "select count(*) from pg_policies where schemaname='kol_report' and policyname='reader_can_read'")" 0
check "live tables with row level security" "$($Q -c "select count(*) from pg_class where relnamespace='kol_report'::regnamespace and relkind='r' and relrowsecurity")" 23
V="$PSQL -d kol -tA -F, -c"
echo "   Workbook version 0.8 (db/migrations/006_workbook_08.sql, spec 0.9, step 1e-8)"
check "paid lines keyed by campaign and line number" "$($V "select string_agg(line_no || ':' || coalesce(setup_code, '-'), ' ' order by line_no) from kol_report_test.paid_lines")" "1:DP-2701-903-S01 2:DP-2701-903-S02 4:DP-2701-903-S04"
check "paid_line_codes from Social plan O for a v0.7 sheet" "$($V "select string_agg(line_no || ':' || setup_code || ':' || in_linktrace || ':' || source, ' ' order by line_no) from kol_report_test.paid_line_codes")" "1:DP-2701-903-S01:true:social plan 2:DP-2701-903-S02:true:social plan 4:DP-2701-903-S04:false:social plan"
check "boosted pieces carry their line number (Line 09 names no line)" "$($V "select string_agg(right(content_code, 4) || ':' || coalesce(paid_line_no::text, '-'), ' ' order by content_code) from kol_report_test.pieces where boosted")" "C001:1 C005:2 C007:2 C015:-"
check "versions 0.8 and 0.9 accepted, 1.0 refused" "$($Q -c "begin; update kol_report_test.campaigns set workbook_version = '0.8'; update kol_report_test.campaigns set workbook_version = '0.9'; rollback;" 2>&1 | grep -c ERROR),$($Q -c "begin; update kol_report_test.campaigns set workbook_version = '1.0'; rollback;" 2>&1 | grep -c 'violates check constraint')" "0,1"
check "a v0.8 line may wait for its set-up code; a code sits on one line only" "$($Q -c "begin; insert into kol_report_test.paid_lines (mp_code, line_no, in_linktrace) values ('MP-2701-901', 3, false), ('MP-2701-901', 5, false); select count(*) from kol_report_test.paid_lines where setup_code is null; rollback;" | grep -E '^[0-9]+$'),$($Q -c "begin; insert into kol_report_test.paid_lines (mp_code, line_no, setup_code, in_linktrace) values ('MP-2701-901', 3, 'DP-2701-903-S01', true); rollback;" 2>&1 | grep -c 'duplicate key')" "2,1"
check "no_setup_code goes to Digital ops" "$($Q -c "begin; insert into kol_report_test.issues (kind, mp_code, subject, is_test_data) values ('no_setup_code','MP-2701-901','Line 02',true); select who || '/' || kind_group from kol_report_test.v_needs_attention where kind = 'no_setup_code'; rollback;" | grep -E '/')" "Digital ops/fix"
echo "4. The screens' views (db/migrations/002_views.sql) against test/KNOWN-TOTALS.md, 14 January 2027"
check "views in the test schema" "$($Q -c "select count(*) from pg_class where relnamespace='kol_report_test'::regnamespace and relkind='v' and relname in ('v_campaign_now','v_campaign_curve','v_piece_now','v_creator_now','v_by_size','v_by_platform','v_campaign_sums','v_piece_curve','v_piece_ads')")" 9
check "views read with the asker's rights (14 views, none without)" "$($Q -c "select count(*) filter (where reloptions::text like '%security_invoker=true%') || ',' || count(*) filter (where reloptions is null or reloptions::text not like '%security_invoker=true%') from pg_class where relnamespace='kol_report_test'::regnamespace and relkind='v' and relname like 'v\_%'")" "14,0"
check "v_campaign_now: day, impressions, organic, paid, not split, share, pace, status" "$($V "select as_of, impressions, views_organic, views_paid, views_not_split, organic_share, pace, status from kol_report_test.v_campaign_now")" "2027-01-14,1516000,709000,302000,505000,0.701286,1.0612,on pace"
check "v_campaign_now: paid complete to, week checked, pieces" "$($V "select paid_complete_to, as_of_checked, pieces_planned, pieces_posted from kol_report_test.v_campaign_now")" "2027-01-13,f,15,14"
check "v_campaign_sums equals campaign_daily of 14 January" "$($V "select count(*) from kol_report_test.v_campaign_sums s join kol_report_test.campaign_daily d on d.mp_code=s.mp_code and d.date=s.as_of where s.views=d.impressions and s.org=d.views_organic and s.paid=d.views_paid and s.not_split=d.views_not_split and s.pieces_planned=d.pieces_planned and s.pieces_posted=d.pieces_posted and s.eo=d.eng_organic and s.ep=d.eng_paid and s.creator_rp=d.creator_spend_rp and s.spend_rp=d.paid_spend_rp and s.v6s=d.views_paid_6s and s.thru=d.thruplays and s.ad_impressions=d.ad_impressions and round(s.eo/s.eo_v,4)=round(d.er_organic,4) and round((s.eo+s.ep)/(s.eo_v+s.ep_v),4)=round(d.er_blended,4) and round(s.cost_org_rp/s.org,2)=round(d.cpv_organic,2) and round(s.cost_paid_rp/s.paid,2)=round(d.cpv_paid,2) and round((s.creator_rp+s.spend_rp)/s.views,2)=round(d.cpv_blended,2) and round(s.v6s_spend_rp/s.v6s,2)=round(d.cost_per_6s,2) and round(s.thru_spend_rp/s.thru,2)=round(d.cost_per_thruplay,2)")" 1
check "v_by_platform" "$($V "select string_agg(concat_ws(':', platform, pieces_planned, pieces_posted, views, org, paid, coalesce(not_split,0), planned_views_basis, platform_target), ' ' order by platform) from kol_report_test.v_by_platform")" "instagram:8:8:688000:183000:0:505000:2500000:892857 tiktok:7:6:828000:526000:302000:0:3100000:1107143"
check "platform targets add up to the campaign's" "$($Q -c "select sum(platform_target) from kol_report_test.v_by_platform")" 2000000
check "v_creator_now" "$($V "select string_agg(concat_ws(':', handle, size_group, pieces_planned, views), ' ' order by handle) from kol_report_test.v_creator_now")" "ig_charlie:Macro:4:628000 ig_delta:Nano:4:60000 tt_alpha:Mega:4:670000 tt_bravo:Micro:3:158000"
check "v_by_size groups" "$($Q -c "select count(*) from kol_report_test.v_by_size")" 4
check "v_campaign_curve: days, plan on 14 January" "$($V "select count(*), max(plan_to_date) filter (where date='2027-01-14'), max(plan_to_date) from kol_report_test.v_campaign_curve")" "14,1428571,2000000"
check "v_piece_curve rows (dropped and unmatched pieces left out)" "$($Q -c "select count(*) from kol_report_test.v_piece_curve where date='2027-01-14'")" 14
check "reader reads the views through row level security" "$($Q -c "set role kol_report_test_reader; select count(*) from kol_report_test.v_piece_now")" 20
check "f_piece_range with no range equals v_piece_now" "$($Q -c "select count(*) from (select sum(c_views) v, sum(c_org) o, sum(c_paid) p, sum(c_ns) n, sum(c_eo) eo, sum(c_eo_v) eov, sum(c_ep) ep, sum(c_ep_v) epv, sum(c_creator) c, sum(c_spend) s, sum(c_cost_org) co, sum(c_cost_paid) cp, sum(c_6s) s6, sum(c_6s_spend) s6s, sum(c_thru) t, sum(c_thru_spend) ts, sum(c_adimp) a, sum(c_planned) pl, sum(c_posted) po from kol_report_test.f_piece_range(null, null) union select sum(c_views), sum(c_org), sum(c_paid), sum(c_ns), sum(c_eo), sum(c_eo_v), sum(c_ep), sum(c_ep_v), sum(c_creator), sum(c_spend), sum(c_cost_org), sum(c_cost_paid), sum(c_6s), sum(c_6s_spend), sum(c_thru), sum(c_thru_spend), sum(c_adimp), sum(c_planned), sum(c_posted) from kol_report_test.v_piece_now where in_sums) u")" 1
check "range 13 to 14 January (KNOWN-TOTALS section 7)" "$($V "select sum(c_planned), sum(c_posted_in_range), sum(c_views), sum(c_org), sum(c_paid), sum(c_ns), sum(c_eo), sum(c_eo_v), sum(c_ep), sum(c_creator)::bigint, sum(c_spend)::bigint from kol_report_test.f_piece_range('2027-01-13', '2027-01-14')")" "15,0,436000,191000,80000,165000,12866,161000,864,11585889,5600000"
check "platform targets: paid lines on a platform with no counted piece keep their share (K35, step 2j-4 review)" "$($V "begin; update kol_report_test.pieces set platform='tiktok' where mp_code='MP-2701-901'; select platform||':'||platform_target from kol_report_test.v_by_platform; rollback;" | grep -v -E '^(BEGIN|UPDATE|ROLLBACK)')" "tiktok:1535714"
check "creator fees spread from posting day: to date 14 January (spec M6, step 2j-6)" "$($V "select creator_rp from kol_report_test.v_campaign_sums")" "29828221.79"
check "creator fees spread: range 13 to 14 January, spend behind organic cost per view" "$($V "select sum(c_cost_org) from kol_report_test.f_piece_range('2027-01-13', '2027-01-14')")" "5849417.25"
check "creator fees spread: range 13 to 14 January by platform" "$($V "select string_agg(platform||':'||round(c)::text, ' ' order by platform) from (select platform, sum(c_creator) c from kol_report_test.f_piece_range('2027-01-13', '2027-01-14') group by platform) g")" "instagram:4245629 tiktok:7340260"
check "range 13 to 14 January by platform" "$($V "select string_agg(concat_ws(':', platform, views, org, paid, coalesce(ns, 0)), ' ' order by platform) from (select platform, sum(c_views) views, sum(c_org) org, sum(c_paid) paid, sum(c_ns) ns from kol_report_test.f_piece_range('2027-01-13', '2027-01-14') group by platform) g")" "instagram:228000:63000:0:165000 tiktok:208000:128000:80000:0"
check "range 13 to 14 January: counted from 0 (rule R3)" "$($V "select string_agg(content_code, ' ' order by content_code) from kol_report_test.f_piece_range('2027-01-13', '2027-01-14') where base_missing")" "KC-2701-902-C004 KC-2701-902-C021"
check "a range ending after the latest day stops at it (rule R1)" "$($V "select max(e_date), sum(c_views) from kol_report_test.f_piece_range('2027-01-13', '2027-02-28')")" "2027-01-14,436000"
echo "   Needs attention and the run (db/migrations/004_attention.sql, step 2j-3)"
check "v_needs_attention holds the 24 open issues and 3 unmatched ads" "$($Q -c "select count(*) from kol_report_test.v_needs_attention")" 27
check "who acts: read failed, unmatched ad, data check" "$($Q -c "select string_agg(who, ',' order by kind) from (select distinct kind, who from kol_report_test.v_needs_attention where kind in ('read_failed','unmatched_ad','data_check_failed')) x")" "Thalia,KOL Executive,Digital ops"
check "data checks C4 and C5 go to Ian, C7 is information (005, step 1e-5)" "$($Q -c "begin; insert into kol_report_test.issues (kind, mp_code, subject, is_test_data) values ('data_check_failed','MP-2701-901','C4 TikTok',true),('data_check_failed','MP-2701-901','C5 Meta',true),('data_check_failed','MP-2701-901','C7 KC-2701-902-C021',true); select string_agg(subject || '=' || who || '/' || kind_group, ',' order by subject) from kol_report_test.v_needs_attention where subject in ('C4 TikTok','C5 Meta','C7 KC-2701-902-C021'); rollback;" | grep -E '^C4')" "C4 TikTok=Ian/fix,C5 Meta=Ian/fix,C7 KC-2701-902-C021=Thalia/know"
check "unreadable cell: Pieces to the KOL Executive, other tabs to the KOL Planner; Apify not started to the Build team (008, step 1e-7)" "$($Q -c "begin; insert into kol_report_test.issues (kind, mp_code, subject, is_test_data) values ('unreadable_cell','MP-2701-901','Pieces X12',true),('unreadable_cell','MP-2701-901','Campaign B40',true),('fetch_not_started','MP-2701-901','TikTok 2027-01-14',true); select string_agg(subject || '=' || who || '/' || kind_group, ',' order by subject) from kol_report_test.v_needs_attention where kind in ('unreadable_cell','fetch_not_started'); rollback;" | grep -E '^Campaign')" "Campaign B40=KOL Planner/fix,Pieces X12=KOL Executive/fix,TikTok 2027-01-14=Build team/fix"
check "dropped is for information only" "$($Q -c "select kind_group from kol_report_test.v_needs_attention where kind = 'dropped'")" know
check "a resolved issue leaves Needs attention" "$($Q -c "begin; update kol_report_test.issues set resolved_at = now() where kind = 'dropped'; select count(*) from kol_report_test.v_needs_attention; rollback;" | grep -E '^[0-9]+$')" 26
check "latest job run per job" "$($Q -c "begin; insert into kol_report_test.job_runs (job, trigger, started_at, finished_at, result) values ('fetcher','timer','2027-01-14 00:15+07','2027-01-14 00:19+07','failed'), ('fetcher','retry','2027-01-14 00:50+07','2027-01-14 00:54+07','ok'); select result from kol_report_test.v_job_latest where job = 'fetcher'; rollback;" | grep -E '^(ok|failed)$')" ok

echo "   The ThruPlay plan on the screens (test/db/thruplay-check.ts, KNOWN-TOTALS section 8, step 2j-7)"
T="$(npx tsx test/db/thruplay-check.ts 2>&1 | grep '|')"
t() { echo "$T" | grep "^$1|" | cut -d'|' -f2-; }
check "no plan on the v0.7 test campaign: ThruPlays, plan, plan to date, share" "$(t 'no plan on the v0.7 test campaign')" "54000,-,-,-"
check "campaign to 14 January: 54,000 of 325,000, plan to date 232,143, 23.3%" "$(t 'campaign, to 14 January')" "54000,325000,232143,23.3"
check "campaign 13 to 14 January: 9,000, range plan 46,429, 19.4%" "$(t 'campaign, 13 to 14 January')" "9000,325000,46429,19.4"
check "Instagram from its paid lines' planned ThruPlays" "$(t 'Instagram, to 14 January')" "54000,325000,232143,23.3"
check "TikTok has no ThruPlay plan" "$(t 'TikTok, to 14 January')" "0,-,-,-"
check "no ThruPlay plan below platform level" "$(t 'creator level' | cut -d, -f2-)" "-,-,-"
check "the plan values are put back" "$(t 'put back')" 0
echo "   The weekly check is hidden until its button exists (test/db/weekly-check.ts, lib/weekly-check.ts, step T-19)"
W="$(npx tsx test/db/weekly-check.ts 2>&1 | grep '|')"
w() { echo "$W" | grep "^$1|" | cut -d'|' -f2-; }
[ -z "$(w error)" ] || echo "  FAIL weekly check stopped: $(w error)"
check "staff, all campaigns: no mark, no line" "$(w 'as the site runs: staff, all campaigns')" "false, 0 days, 0 lines, no trace"
check "staff, one piece: no mark, no day marked, the trace step fine" "$(w 'as the site runs: staff, one piece')" "false, 0 days, 0 lines, ok"
check "brand team, all campaigns: no mark" "$(w 'as the site runs: brand, all campaigns')" "false, 0 days, 0 lines, no trace"
check "brand team, one piece: no mark, no day marked" "$(w 'as the site runs: brand, one piece')" "false, 0 days, 0 lines, no trace"
check "no text about it anywhere" "$(w 'as the site runs: words')" "false,false,false,false"
check "switch on: staff see the mark and the line again" "$(w 'switch on: staff, all campaigns')" "true, 0 days, 1 lines, no trace"
check "switch on: one piece, every day marked and the trace says it" "$(w 'switch on: staff, one piece')" "true, all days, 0 lines, w says Unchecked"
check "switch on: the brand team see the mark, on every day of a piece too" "$(w 'switch on: brand, all campaigns') / $(w 'switch on: brand, one piece')" "true, 0 days, 0 lines, no trace / true, all days, 0 lines, no trace"
echo "   Brand sign-in and the brand wall (db/migrations/007_brand_sign_in.sql, test/db/brand-check.ts, step 4c-2)"
check "reader cannot read sign-in codes" "$($Q -c "set role kol_report_test_reader; select count(*) from kol_report_test.sign_in_codes" 2>&1 | grep -c 'permission denied')" 1
B="$(AUTH_TEST_MODE=1 AUTH_SECRET=test-secret-not-real ALLOWED_DOMAINS=demo-company.test npx tsx test/db/brand-check.ts 2>/dev/null | grep '|')"
b() { echo "$B" | grep "^$1|" | cut -d'|' -f2-; }
[ -z "$(b error)" ] || echo "  FAIL brand check stopped: $(b error)"
check "a company address cannot be a brand member" "$(b 'company address refused')" yes
check "a brand that has no campaign cannot be ticked" "$(b 'unknown brand refused')" yes
check "listed with one brand" "$(b listed)" "Demo Biscuit"
check "an unlisted address gets no code" "$(b 'unlisted address')" not_sent
check "a listed address gets a code" "$(b 'listed address')" sent
check "one code stored, as a hash only" "$(b 'codes stored, hash only')" "1:0"
check "wrong, wrong, right, then the code is used up" "$(b 'wrong, wrong, right, used')" "wrong,wrong,ok,used"
check "five wrong tries lock the code" "$(b 'five wrong tries lock the code')" too_many
check "a third code within 15 minutes is sent" "$(b 'third code in 15 minutes')" sent
check "a fourth code within 15 minutes is refused" "$(b 'fourth code in 15 minutes')" too_many
check "a hidden campaign shows nothing to its brand" "$(b 'campaigns before visible')" 0
check "made visible, it shows" "$(b 'campaigns once visible')" 1
check "no work lists, run strip or trace for the brand" "$(b 'no work lists, run strip or trace')" "0,0,true"
check "costs hidden and none left in the page data" "$(b 'costs hidden, none left in the data')" "false,0"
check "views still shown (KNOWN-TOTALS, 14 January)" "$(b 'views still shown')" 1516000
check "content level: no trace or screenshot check, no costs" "$(b 'content level: no trace, costs gone')" "true,0,0"
check "another brand of the same client sees nothing" "$(b 'another brand sees nothing')" 0
check "a transparent client's costs are shown" "$(b 'transparent client: costs shown')" "true,true"
check "switched off: no screens, no code" "$(b 'switched off')" "true,none"
check "every admin change is logged (list, visible, transparent, switch off)" "$(b 'admin changes logged')" 4
check "the check leaves nothing behind" "$($Q -c "select (select count(*) from kol_report_test.users where role='brand') + (select count(*) from kol_report_test.sign_in_codes) + (select count(*) from kol_report_test.campaigns where visible_to_brand)")" 0

echo "5. Server scripts (scripts/vps), against a stand-in /srv and /etc"
STAND="$DATA/stand"; mkdir -p "$STAND/srv" "$STAND/etc"; ln -s "$ROOT" "$STAND/srv/test"
printf 'APP_ENV=test\nDATABASE_URL=%s\nDATABASE_SCHEMA=kol_report_test\nDATABASE_PREPARE=false\n' "$DATABASE_URL" > "$STAND/etc/test.env"
export KOLREPORT_ROOT="$STAND/srv" KOLREPORT_ETC="$STAND/etc" NODE_BIN="$(command -v node)"
# The merge (step 4b-2) is built: here it rebuilds the one campaign of this database and logs one line.
out="$(env -u DATABASE_URL -u DATABASE_SCHEMA -u APP_ENV "$ROOT/scripts/vps/run-job.sh" test merge 2>&1)"
check "run-job.sh test merge: ok and logged" "$(echo "$out" | grep -c 'merge: ok, 1 campaigns rebuilt')$($Q -c "select count(*) from kol_report_test.job_runs where job='merge' and trigger='timer' and result='ok'")" 11
# The paid copier (step 4b-1) is built; this database has no paid views (db/setup-test.sql makes them on Supabase).
out="$(env -u DATABASE_URL -u DATABASE_SCHEMA -u APP_ENV "$ROOT/scripts/vps/run-job.sh" test paid-copier 2>&1 || true)"
check "run-job.sh test paid-copier without the paid views: failed and logged, paid_copy_failed for Ian, no merge" "$(echo "$out" | grep -c 'paid copier: failed, failed: the paid views could not be read: relation "v_load_log" does not exist')$($Q -c "select count(*) from kol_report_test.job_runs where job='paid_copier' and result='failed'")$($Q -c "select count(*) from kol_report_test.issues where kind='paid_copy_failed' and subject='paid views' and resolved_at is null")$($Q -c "select count(*) from kol_report_test.job_runs where trigger='after paid_copier'")" 1110
for j in fetcher fetch-check; do
  out="$(env -u DATABASE_URL -u DATABASE_SCHEMA -u APP_ENV "$ROOT/scripts/vps/run-job.sh" test "$j" 2>&1 || true)"
  check "run-job.sh test $j without the Apify key: failed and logged" "$(echo "$out" | grep -c 'failed, .*APIFY_TOKEN is not set')" 1
done
check "no merge started after a failed fetcher run" "$($Q -c "select count(*) from kol_report_test.job_runs where trigger='after fetcher'")" 0
out="$(env -u DATABASE_URL -u DATABASE_SCHEMA -u APP_ENV "$ROOT/scripts/vps/run-job.sh" test sheet-reader 2>&1 || true)"
check "run-job.sh test sheet-reader without its Google key: failed and logged, then the fetcher (G17: whatever its result), no merge" "$(echo "$out" | grep -c 'sheet reader: failed, failed: GOOGLE_SERVICE_ACCOUNT_FILE is not set')$($Q -c "select count(*) from kol_report_test.job_runs where job='sheet_reader' and result='failed'")$($Q -c "select count(*) from kol_report_test.job_runs where job='fetcher' and trigger='after sheet_reader' and detail like 'failed: APIFY_TOKEN is not set%'")$($Q -c "select count(*) from kol_report_test.job_runs where job='merge' and trigger like 'after %'")" 1110
check "fetch-check logged as the fetcher" "$($Q -c "select count(*) from kol_report_test.job_runs where job='fetcher' and detail like '30-minute check:%'")" 1
r="$("$ROOT/scripts/vps/run-job.sh" test nonsense 2>&1 || true)"
check "unknown job refused" "$(echo "$r" | grep -c 'Unknown job')" 1
# The settings command (step 4b-4, guide F7): one setting of one copy, one audit_log line, the person who ran it.
S="$ROOT/scripts/vps/set-setting.sh"
r="$(SUDO_USER=ian-test "$S" test split_on true 2>&1)"
check "set-setting.sh test split_on true: prints old and new, sets it, one audit line with who ran it" "$(echo "$r" | grep -c '^split_on: false to true (schema kol_report_test)')|$($Q -c "select value from kol_report_test.settings where key='split_on'")|$($Q -c "select email || ' / ' || action || ' / ' || detail from kol_report_test.audit_log where action like 'setting %'")" "1|true|vps: ian-test / setting split_on / false to true"
r="$(SUDO_USER=ian-test "$S" test split_on true 2>&1)"
check "the same value again changes nothing and writes no audit line" "$(echo "$r" | grep -c 'already true')|$($Q -c "select count(*) from kol_report_test.audit_log where action like 'setting %'")" "1|1"
r="$("$S" test split_ON true 2>&1 || true)"; r2="$("$S" test split_on yes 2>&1 || true)"; r3="$("$S" test paid_lag_days 15 2>&1 || true)"
check "unknown setting, a value of the wrong kind and one out of range are refused" "$(echo "$r" | grep -c 'is not a setting')$(echo "$r2" | grep -c 'takes true or false')$(echo "$r3" | grep -c 'from 0 to 14')" 111
r="$("$S" test transparent_clients '["No Such Client"]' 2>&1 || true)"
check "transparent_clients: only clients that have a campaign" "$(echo "$r" | grep -c 'no campaign has the client')" 1
r="$("$S" live split_on true 2>&1 || true)"; r2="$("$S" both split_on true 2>&1 || true)"
check "a copy with no settings file, or no such copy, is refused" "$(echo "$r" | grep -c 'No live settings file')$(echo "$r2" | grep -c 'Say which copy')" 11
SUDO_USER=ian-test "$S" test split_on false >/dev/null
check "set back: split_on false, two audit lines, nothing else changed" "$($Q -c "select value from kol_report_test.settings where key='split_on'")|$($Q -c "select count(*) from kol_report_test.audit_log where action like 'setting %'")|$($Q -c "select count(*) from kol_report_test.settings")" "false|2|6"
$Q -c "update kol_report_test.campaigns set is_test_data=true" >/dev/null
out="$(env -u DATABASE_URL -u DATABASE_SCHEMA -u APP_ENV "$ROOT/scripts/vps/load-test-campaign.sh" 2>&1)"
check "load-test-campaign.sh loads" "$(echo "$out" | grep -c 'loaded (Demo data)')" 1
r="$("$ROOT/scripts/vps/load-test-campaign.sh" live 2>&1 || true)"
check "load-test-campaign.sh refuses live" "$(echo "$r" | grep -c '^Refused')" 1
sed -i 's/^APP_ENV=test/APP_ENV=production/' "$STAND/etc/test.env"
r="$("$ROOT/scripts/vps/load-test-campaign.sh" 2>&1 || true)"
check "load-test-campaign.sh refuses a non-test settings file" "$(echo "$r" | grep -c '^Refused')" 1
# A database of its own for the data jobs: the test schema, migrated, and a stand-in for LinkTrace's test view with
# the columns of test/fixtures/linktrace-codes.json (guide G4).
jobs_db() {
  $PSQL -c "create database $1" >/dev/null
  $PSQL -d "$1" <<'SQL'
create schema kol_report_test authorization kol_report_test_app;
create schema code_site_test;
create table code_site_test.kolinks_codes (code text, kind text, parent_code text, client text, brand text,
  brand_short text, title text, state text, creator_key text, piece_no integer, post_link text, google_sheet_url text,
  start_date date, end_date date, campaign_name text, ad_group_name text, creative_name text);
grant usage on schema code_site_test to kol_report_test_app;
grant select on code_site_test.kolinks_codes to kol_report_test_app;
SQL
  DATABASE_URL="postgres://kol_report_test_app@127.0.0.1:$PORT/$1" npx tsx scripts/migrate.ts >/dev/null
}
echo "6. The sheet reader (step 2h-2): the three mornings, the sheet cases and run twice, in a database of its own"
jobs_db kol_jobs
DATABASE_URL="postgres://kol_report_test_app@127.0.0.1:$PORT/kol_jobs" ADMIN_URL="postgres://postgres@127.0.0.1:$PORT/kol_jobs" npx tsx test/db/sheet-reader.ts || fail=1
echo "7. The sheet reader and the Apify fetcher (steps 2h-2, 2h-3): the three mornings in order, in a database of their own"
jobs_db kol_fetch
DATABASE_URL="postgres://kol_report_test_app@127.0.0.1:$PORT/kol_fetch" ADMIN_URL="postgres://postgres@127.0.0.1:$PORT/kol_fetch" npx tsx test/db/fetcher.ts || fail=1
echo "8. The paid copier, the merge and its checks (steps 4b-1, 4b-2, 4b-5): the three mornings against every known total, run twice and the failure cases, in a database of its own"
jobs_db kol_paid
DATABASE_URL="postgres://kol_report_test_app@127.0.0.1:$PORT/kol_paid" ADMIN_URL="postgres://postgres@127.0.0.1:$PORT/kol_paid" npx tsx test/db/paid-copier.ts || fail=1
[ $fail = 0 ] && echo "All checks passed." || { echo "Some checks failed."; exit 1; }
