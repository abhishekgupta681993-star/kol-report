# KOL Reporting: test record

Every accuracy check against real numbers (specification part 14) and every test copy check (steps 4a-1 to 4a-4)
is recorded here: what was compared, the result, the cause of any difference and who acts. Ids and codes only: no
account, ad, campaign, brand or creator names, and no screenshots.

## 2k-1, 17 December 2026: the paid copy against the platforms (check A1, today's columns)

**What.** The Supabase staging copy, read through `kol_report.v_paid_source` (read only), for Monday 15 December 2026,
the newest complete day (staging loaded by hand on 16 December, 14:05 to 14:07 WIB). The 5 ads per platform with the
biggest spend that day, against the same ads and day from TikTok's and Meta's own APIs (read-only connectors), pulled
on 17 December about 15:24 WIB. Every account checked is on Asia/Jakarta and IDR. Tolerance: equal, or within 1% (the
day is inside the 14-day rewrite window). Each mismatch was pulled again by a second, independent agent with four
other call shapes (by day, with no time dimension, a four-day range, and the hourly rows added up).

**TikTok** (fields: spend, impressions, clicks, `engaged_view`, `video_views_p100`)

| Ad id | Account id | Spend | Impressions | Clicks | 6-second focused | Completed | Result |
|---|---|---|---|---|---|---|---|
| 1884553480667378 | 7573939449126633473 | equal | API 3.69% higher | 3.15% higher | 3.59% higher | 5.20% higher | **Mismatch** |
| 1883345406633106 | 7573940079144665104 | equal | +68 (0.002%) | equal | equal | equal | Match |
| 1883168230654018 | 7595869420082282497 | equal | +0.02% | +0.04% | +0.03% | +0.11% | Match |
| 1883345406243842 | 7573940079144665104 | equal | +0.002% | +0.03% | equal | equal | Match |
| 1884552066257985 | 7573939449126633473 | equal | 3.39% higher | 4.37% higher | 3.76% higher | 6.01% higher | **Mismatch** |

**Meta** (fields: amount spent, impressions, clicks (all), ThruPlays, video plays at 100%)

| Ad id | Account id | Spend | Impressions | Clicks | ThruPlays | Completed | Result |
|---|---|---|---|---|---|---|---|
| 120254328206870236 | 126981290507907 | +0.009% | +0.001% | +0.02% | equal | equal | Match |
| 120250161872490302 | 703118552428507 | +0.001% | +0.001% | +0.03% | +0.001% | +0.001% | Match |
| 120253528888820759 | 973072965426810 | | | | | | **Not checked**: the account is not enabled for the Meta connector (being rolled out by Meta) |
| 120253280201210024 | 525026306924350 | +0.002% | +0.002% | equal | +0.002% | equal | Match |
| 120250161598510302 | 703118552428507 | +0.001% | +0.001% | equal | +0.004% | +0.005% | Match |

**Findings**

1. Spend is right: equal on all 9 ads checked (TikTok to the Rupiah; Meta within 0.01%, a normal restatement).
2. The columns hold the fields the specification assumes: TikTok `focused_6s` is `engaged_view`, the 6-second focused
   view (the plain 6-second views are 9% to 11% higher and do not fit; assumption V6 confirmed), `video_100` is
   `video_views_p100`, clicks are clicks; Meta clicks are clicks (all), `thruplays` is ThruPlays, `video_100` is
   video plays at 100%.
3. **One TikTok account (7573939449126633473) is 3% to 6% low in staging** on every delivery figure of both its ads,
   while its spend is exact. Same answer from every call shape; the gaps match no missing hour; completed views are
   the furthest off. Most likely the load read this account's figures before TikTok finished counting them, or TikTok
   restated them after 14:05 WIB on 16 December. Not yet settled.
4. Meta's API gives the Instagram and Facebook split of an ad's impressions (one ad: 62% Instagram, 38% Facebook), so
   the placement field of step 2d-5 can be had, and it matters: without it an Instagram piece's paid views would be
   overstated.

**What happens next**

| Item | Who | When |
|---|---|---|
| Pull the two ads of account 7573939449126633473 again for 15 December and compare with staging after the first scheduled load (2d-4), which rewrites 14 days back | Abhishek's Claude, in 2k-2 | Fri 18 December 2026, 18:00 |
| Say when the 16 December load read this account and whether it was a partial load (spec O10) | Ian | Fri 18 December 2026 |
| Check account 973072965426810 from an Ads Manager export for 15 December, or again once Meta enables it for the connector; until then mark it "not verifiable by connector" | Abhishek's Claude | In 2k-2 |

**Figures this check covers** (`docs/METRICS.md`): K21 paid spend, K09 paid 6-second focused views, K10 ThruPlays,
K11 ad impressions. Their source is checked; the site's own figures are checked again once the copier and merge run
on real data (A3, A4).

## 2k-2, 17 December 2026: the new paid fields against the platforms (check A1, Ian's new columns)

**What.** The staging table under `kol_report.v_paid_source`, read directly and read only, because the view does not
carry the new columns until `db/paid-views-v2.sql` is applied (step 2d-3). Staging was reloaded in full on
17 December 2026 at 17:14 to 17:17 WIB, covering 12 to 16 December with the new columns. Day checked: Tuesday
16 December 2026, the newest complete day, the 5 ads per platform with the biggest spend. Also 15 December again for
the two TikTok ads that were low in 2k-1, and for the Meta ad not checked then. Against TikTok's and Meta's own APIs
(read-only connectors), pulled on 17 December about 18:54 WIB. Every account is on Asia/Jakarta and IDR. Tolerance:
equal, or within 1%.

**TikTok** (new fields: plays started = `video_play_actions`, likes, comments, shares; also spend, impressions, clicks,
`engaged_view`, `video_views_p100`)

| Ad id | Account id | Day | Every field | Result |
|---|---|---|---|---|
| 1884553480667378 | 7573939449126633473 | 16 December | equal | Match |
| 1883168230654018 | 7595869420082282497 | 16 December | equal | Match |
| 1883345406633106 | 7573940079144665104 | 16 December | equal | Match |
| 1883345406243842 | 7573940079144665104 | 16 December | equal | Match |
| 1883345406631970 | 7573940079144665104 | 16 December | equal | Match |
| 1884553480667378 | 7573939449126633473 | 15 December | equal (was 3% to 6% low in 2k-1) | Match |
| 1884552066257985 | 7573939449126633473 | 15 December | equal (was 3% to 6% low in 2k-1) | Match |

TikTok reports no saves for ads; staging leaves them empty (assumption V9).

**Meta** (new fields: plays started = video plays, likes = post reactions, comments, saves; also spend, impressions,
clicks, ThruPlays, video plays at 100%)

| Ad id | Account id | Day | Largest difference | Likes, comments, saves | Result |
|---|---|---|---|---|---|
| 120250161872490302 | 703118552428507 | 16 December | video plays +0.0004% | equal | Match |
| 120253528888820759 | 973072965426810 | 16 and 15 December | | | **Not checked**: the account is still not enabled for the Meta connector |
| 120253356801970402 | 463119293280358 | 16 December | spend +0.028%, ThruPlays +0.027% | equal | Match |
| 120253280201210024 | 525026306924350 | 16 December | video plays +0.0002% | equal | Match |
| 120250161598510302 | 703118552428507 | 16 December | spend +0.0003% | equal | Match |

**Findings**

1. The new fields hold what the specification assumes: plays started is TikTok `video_play_actions` and Meta video plays
   (the paid 1-second view, assumption V2); likes, comments and shares match TikTok to the unit; Meta likes and
   comments and saves match to the unit.
2. **Meta "likes" are post reactions**: every reaction kind (Like, Love, Haha and the rest), not Like alone, as Ian's
   loader reads them. The register says so (K14).
3. **Meta shares cannot be checked per ad**: the Meta connector gives shares only for campaigns, ad sets and accounts.
   Staging carries them; they are not verified here.
4. **The low TikTok account of 2k-1 is settled**: after the full reload both ads match TikTok exactly on every field.
   The 16 December load read that account before TikTok had finished counting the day; the 14-day rewrite of the
   scheduled load (2d-4) will correct such days by itself.
5. The Meta ad of account 973072965426810 had no comments in staging on 16 December (empty, not 0) and 3 on
   15 December; it cannot be checked until the account is enabled or an export is given.
6. `placement` is empty on every row, as expected until step 2d-5.

**What happens next**

| Item | Who | When |
|---|---|---|
| An Ads Manager export of ad 120253528888820759 (account 973072965426810) for 15 and 16 December: amount spent, impressions, clicks, ThruPlays, video plays, reactions, comments, saves, shares; until then marked "not verifiable by connector" | Kristian (digital ops lead) or Abhishek | When convenient; not blocking |
| Ian's question from 2k-1 (was the 16 December load partial?) is answered by finding 4; nothing more needed | | Closed |
| Check the site's own paid figures once the copier and merge run on real data (A3, A4) | Thalia, with Thalia's Claude | 4a-4 and 6b-1 |

**Figures this check covers** (`docs/METRICS.md`): K05 paid views (1-second), K14 paid engagements, and again K09, K10,
K11, K21.

## 1e-5, 17 December 2026: cross-check of the specification, fixtures, seed, known totals and register

UltraCode workflow on Abhishek's message ("ultracode: cross-check the spec, fixtures, known totals and register"):
four reviewers read the documents in pairs (spec and fixtures with the seed; spec and known totals; spec and register;
known totals, register and fixtures), each recomputing figures from the fixtures; an independent checker for each
reviewer tried to refute every finding. 28 findings, 26 confirmed and 2 unsure; 20 once the same finding from two or
three reviewers is counted once. Fixed by the build manager on branch step-1e-5-crosscheck:

| Area | Fix |
|---|---|
| Specification 0.7 | M4 paid states (a matched ad counts from the first covered day; `check` needs a total); M5 and M10 paid engagements only when paid in; in the sums and pieces_planned per day (dropped_on); R6 no link_only_in_sheet for a code not in LinkTrace; R8 `no link` for every piece without one; placement null stored as ''; part 8 routing of C4, C5 and C7 |
| Register 0.12 | K03, K05, K06, K09, K10, K11, K14, K15, K21, K30, K31, K35, K36, R3 and part 2.7 aligned with the spec and the seed |
| Generator, then fixtures, seed, known totals | Paid states (11 seed rows before the first reading change state only), the C7 case's insert carries its required columns, run times 00:05, 00:15 and 00:45, section 4 lists every figure the split changes, section 3's note on 5 to 11 January, version labels. No known figure and no issue changed |
| Code | Migration 005: Needs attention sends C4 and C5 data checks to Ian (subjects like `C4 TikTok`) and treats C7 as information; test:db checks it. The unit test of the screens' maths uses the figures of spec 0.6. The screen reader script passes lint |

Left for Abhishek (finding C4): the screens and the register call paid and total views "1-second", although both are
plays started (TikTok has no 1-second view). K03 now says plays started; whether the screens keep the workbook's word
"1-second" was his decision: on 17 December 2026 he chose views, with "plays started" in each explanation (branch
step-1e-5-labels; check.mjs on the content page and How it works at 1440, 768 and 390 pixels: no accessibility issue,
no console error, no sideways scroll). Checks after the fixes: test:db 58 passed (one new), npm test 31, lint and typecheck clean.
The screens (test:screens) were not run again: no screen code changed and no known figure moved.

## 4a-1 to 4a-5 and 4c-3, 18 to 21 December 2026: the test copy check (to be filled)

Prepared on 18 December 2026 so each result drops into place. The build manager fills this section on Monday after
4a-2 (step 4a-3); Abhishek reads it on Tuesday 22 December before 7-1. How each check runs: docs/TEST-COPY-CHECKS.md.

| Step | When | Who | How it is checked | Pass | Result |
|---|---|---|---|---|---|
| 4a-1 walk | Fri 18 Dec, 18:30 | Abhishek | `walk-test-copy.js` downloads `screens-test-copy.json`; the build manager runs `python3 test/screens/check-screens.py` on it | 1,084 figures, 0 differ | **Pass**, 18 December 2026, about 12:00 WIB, run early (planned 18:30) on the test copy at d2721b6: 112 of 112 pages read by Abhishek's signed-in browser; `check-screens.py`: "1084 figures checked, 0 differ". The walk reads the tiles, the organic, paid and blended split, Needs attention, the header and the top lists; it does not read the 6-second and ThruPlay card (K09, K10, K11, K25, K26, K38, K39) or time elapsed (K27). Register ticks (Test match) for the figures it read, K01 to K08, K12 to K24, K28 to K33, K35 to K37, K40, K41, are written into docs/METRICS.md after Monday's merges, so the two branches that change that file merge without a conflict |
| 4a-1 staff sign-in | Fri 18 Dec | Thalia | Thalia signs in once with their company Google account (4a-1, 1g-10) | signs in as staff | to fill |
| 4c-3 visible | Fri 18 Dec, 20:00 | Abhishek | `wall-check.js`, round visible | all pass | to fill |
| 4c-3 transparent | Fri 18 Dec | Abhishek | `wall-check.js`, round transparent | all pass | to fill |
| 4c-3 hidden | Fri 18 Dec | Abhishek | `wall-check.js`, round hidden | all pass | to fill |
| 4c-3 sign-in limits | Fri 18 Dec | Abhishek | Steps 8 to 12 of docs/TEST-COPY-CHECKS.md | each as expected | to fill |
| 4c-3 undone | Fri 18 Dec | Abhishek | Step 13 | member off, campaign hidden, costs hidden | to fill |
| 4a-2 three mornings | Mon 21 Dec, 09:30 | Ian, with Ian's Claude | `journalctl -u 'kolreport*' --since "3 days ago" -o short-iso`, secrets blanked, then `node test/tools/read-run-log.js runs.txt` | every morning "as expected" (first and last days are part days) | to fill |
| 4a-4 real figures | Mon 21 Dec, 10:00 | Asfa, with Asfa's Claude | Guide O3, for the campaign of 3-7 (only if one was linked) | every difference explained | to fill |
| 4a-5 Apify timing | After go-live (moved, Change log rows 137 and 140) | Asfa, with Asfa's Claude | (a) a week of live morning runs from 23 December: duration and link count, time per link; (b) one timed run once the live pool reaches a few hundred links | a projected run under 30 minutes | moved: LinkTrace holds 4 live links and 63 test links, too few for a 1,000-link run; about 20 at go-live |

What each morning of the weekend should show (scripts/vps/systemd, spec G17), until the jobs not yet merged are
built: the sheet reader once from 00:05; the fetcher after it, at the latest at 00:30 and 01:00; the 30-minute check
9 times from 00:30 to 02:30; the paid copier 35 times from 06:30 to 23:30, each logging "not built yet (step 4b-1)"
until 4b-1 merges; no merge until 4b-2. A job that has not merged by the 17:00 build logs "skipped: not built yet",
which is expected, not a failure. Any "failed" line goes to Ian the same morning.
