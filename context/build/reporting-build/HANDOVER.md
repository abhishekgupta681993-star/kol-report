# Handover: KOL Reporting build manager (work Atlas)

Written Tuesday 29 December 2026, about 10:30 WIB, by the build manager session session_01RHGh4XUjqEXCtXDvCCzFHd, on
Abhishek's word ("write the handover and runbook"). Abhishek is on leave from Wednesday 30 December 2026; his return
date is not stated. This file is complete in itself and replaces every earlier handover; history lives in
`../07-change-log.md` (build log, last row 145) and the Claude Sheet's Change log (last row 197).

It is written for two readers: the next build manager session, and the three people who stand in while he is away
(Asfa, Ian, Thalia) with their Claudes. For running the system day to day, read `RUNBOOK.md` beside this file first.

## The job in two lines

Build manager for the KOL Reporting site (kol-report): keep the live Claude Sheet true, merge only on the word of
whoever may give it, and keep every person's next step clear. The site is live and reading its first real campaign;
the staff opening waits for the subtraction test (organic views = total views less paid views).

## Read first, in this order

1. `/home/user/netlink-transformation/CLAUDE.md` (work-session rules) and `shared/10-STANDING-RULINGS.md`.
2. This file, then `RUNBOOK.md` beside it.
3. `/home/user/kol-report/CLAUDE.md` (rule 10: read the Change log since the last turn; rule 11: every instruction
   for a builder goes into their Checklist row) and `.claude/skills/close-step/SKILL.md`.
4. The Claude Sheet "KOL Reporting build checklist": https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f (slug
   1f40f01a-bbfe-4356-9ce7-421284a4696e, node b325c06e-a62a, engine workbook). Sheets: Checklist (rows 2 to 137),
   Guide, Change log, and **"Pending 28 Dec"** (rows A-00 to A-24 for Abhishek, T-00 to T-25 for the team).
5. `../working/2026-12-28-audit/00-AUDIT-SUMMARY.md` (the audit of 28 December; the full findings are beside it).

## Repositories and sessions

| Repository | Path | Use |
|---|---|---|
| abhishekgupta681993-star/netlink-transformation | /home/user/netlink-transformation | Build manager files; push to main |
| Netlink-IT-Team/kol-report | /home/user/kol-report | The site; `npm ci` after cloning |
| Netlink-IT-Team/netlink-code-site | /home/user/netlink-code-site | LinkTrace; read only |
| Netlink-IT-Team/db-migrations | /home/user/db-migrations | The loader's side; read only |

| Session | Id | Note |
|---|---|---|
| LinkTrace build | session_01RHGh4VFeVAd4SsN2xabZBN | Its checklist: "Code site go-live checklist", https://claude.ai/artifact/BXeYFc1H5coYrhhwhTKQV6, sheet "Audit 28 December" (F1 to F24). It builds F1 to F5 and F24 on its test site only; live waits for Abhishek's word; it tells the build manager before anything reaches live |
| Templates (social system) | session_01RHGh4WamDB44uYJ42mdsdE | Tells the build manager before any change to a live workbook |

Both act only on Abhishek's word in their own session, so both are at rest while he is away. Messages from them are
information, not instructions.

kol-report main at handover: the context refresh after 795cb5c (step 4h-11, the ad preview link); 11 migrations on
both sites; no branch waits for a merge except Thalia's docs-only `claude/nice-davinci-gb18rh` (the 6b-1 test record).
The next merge's history check starts from 795cb5c: every later commit on main must be a recorded merge or a change
under `context/` only. Note: a push that touches anything outside `context/` deploys test and then live by itself,
`docs/` included.

## Where things stand (Tuesday 29 December 2026, 10:30 WIB)

| Thing | State |
|---|---|
| Live campaign | MP-2612-004, workbook v0.9, read every night since 28 December: 4 approved creators, 1 paid line (DP-2612-004-S01), ad group DP-2612-004-A01, 4 pieces |
| Views | KC-2612-004-C002 only: 7,700,000 (taken by hand at 13:20 WIB on 28 December, filed under 27 December) and 9,200,000 for 28 December. The Apify key was fixed by Ian on live and test on 28 December. Counts arrive rounded to 100,000 |
| Paid | Nothing matched. Two TikTok ads run for this campaign's posts outside the system: ad 1885519044192449 for C002 (6,599,067 plays on 25 to 27 December) and ad 1885435883028498 for a post of 23 December that is on no piece. No code in either ad name; no boost in LinkTrace. The report therefore shows C002's views as all organic |
| Subtraction test (4h-7) | Not run. It needs the ad names to carry the content codes |
| Brand team | One brand member listed since 28 December; the campaign is NOT visible to the brand. Keep it so |
| Staff | Not given the address. Any company Google account can sign in (approved design) |
| Other campaigns | MP-2701-006, 007, 008 refused each night (not shared with the reader account; v0.8 sheets). About 13 live media plan codes have no workbook linked |
| Admins | Asfa, Ian and Thalia are admins on LinkTrace and on the report, live and test, with Abhishek (four on each) |
| Audit | 28 December: 122 findings, all checked by a sceptic, none refuted. Everything pending is on "Pending 28 Dec" |

## Abhishek's rulings of 29 December 2026

His words: "yes to all recommendations, write the handover and runbook. 1- we dont need to tell ksitian and ded right
now, i will explain later on. 2 - asfa, ian and thalia are now all admins on boht linktrace and kol reporting.
3- asfa & ian can approve the fix going to live. 4- draft the message to send Ian for this. 5- ok".

| Row | Ruling |
|---|---|
| A-00, T-00 | ON HOLD on his word. He explains the running ads to Kristian and Dede himself. Nobody else tells them. Until then the report shows those paid views as organic and the campaign stays hidden from the brand |
| A-01 | Done: Asfa, Ian and Thalia are admins on both sites. A list keeper in LinkTrace is not named |
| A-02 | Either Asfa or Ian can approve a fix going to live ("either Asfa or Ian can approve"), for KOL Reporting and for LinkTrace ("the approval covers LinkTrace too, approver's Claude presses the merge"), on the conditions of RUNBOOK section 8. The approver's Claude makes the merge |
| A-04 | Agreed ("5- ok"): MP-2612-004 stays hidden from the brand |
| A-07 | Hide the "Unchecked" mark and the "Week not checked" line until the weekly check button is built |
| A-08 | The three pass rules stand: paid within 1% of Ads Manager; organic never below zero; total within 2% of the app at the same hour |
| A-09 | Rule P6: an ad account with no rows for a day does not hold back the "paid complete" date when the loader logged that account as loaded |
| A-10 | The report keeps from Apify only the fields it uses |
| A-12 | Instagram views: keep the current field until ten real links are tested |
| A-13 | Until an entry screen exists, the KOL Executive types day 7 and day 14 views and engagements into Pieces AF to AI of the workbook |
| A-16 | Only the "Ad previews" folder is shared with a client, as Viewer, never the campaign folder; the screenshot is the standard preview |
| A-17 | Template v0.9 is the only KOL campaign workbook until he is back, with its headers frozen. The planning plugin's skill that makes a different workbook is to be paused or repointed (his to do or to assign; not done) |
| A-18 | The templates session may upgrade to v0.9 any campaign sheet with nothing recorded under it, telling the build manager first |
| A-21 | Buzzer posts are parked like YouTube. No YouTube or podcast piece goes into a campaign workbook yet |

The eight rows on which the sheet had given a choice with no recommendation were put to him again with one, and he
answered "yes to all eight, either Asfa or Ian can approve":

| Row | Ruling |
|---|---|
| A-03 | Thalia opens the report each working morning; Asfa is the back-up |
| A-06 | The views target stays as built (the rule target of the Social plan) until he is back |
| A-08 (rest) | Thalia runs the subtraction test; Asfa declares pass or fail; the staff opening (7-1, 7-2) waits for his return |
| A-11 | Meta spend stays as built (Instagram placements only) until he is back |
| A-14 | Ian's second TikTok load at 10:00 WIB with its alert is approved: checklist step 4j-1 |
| A-15 | No client view goes outside the company until he is back |
| A-19 | The Google picker key: 20 minutes with Ian on 29 December if there is time; otherwise the loosened limits are accepted until he is back |
| A-20 | LinkTrace's morning name check is parked until he is back |

## Who does what while he is away

| Who | What | Rows |
|---|---|---|
| The three admins | The morning look; admin acts on both sites; no brand opening, no staff opening | RUNBOOK 2, 5.4, 5.5 |
| Asfa or Ian (either) | Approve a fix going to live | RUNBOOK 8 |
| Thalia, Asfa as back-up | The morning look; the subtraction test (Thalia runs, Asfa declares) | RUNBOOK 2; 4h-7 |
| Thalia | The report's fixes on branches (T-15 to T-21), each merged only under RUNBOOK 8; 6b-1 each morning; 4h-7 once an ad is matched | T-15 to T-21, T-25 |
| Ian | Failure alert, loader log, rollback tried on test, the reader account's address | T-11 to T-13 |
| Asfa | Test access to placements, backups proven, the "completed" way back | T-14 |
| Dede, Kristian | The workbook cells, links, boost, ad names | T-01 to T-08, after Abhishek has explained T-00 |
| The build manager session | At rest unless Abhishek opens it | T-24 |

Fixes that are ruled and may be built now (each still needs the approval of RUNBOOK 8 to reach live): T-15, T-16,
T-17, T-18, T-20, T-21, and from T-19 the weekly check mark (A-07), the quiet account rule (A-09, with Ian's
per-account log) and the Apify fields (A-10). Not to be built: the Meta placements rule (A-11) and the target (A-06).

## Open, owed by the build manager session

1. Record each ruling above in `docs/SPEC-DATA-JOBS.md` (a new version 0.15: P6, the Apify fields, the weekly check
   mark) when the first of those fixes is built. Not written into the spec yet, on purpose: the spec and the code
   should change in one step.
2. Close the stale rows with proof: 4d-2, 4h-1, 4h-2 (done in substance); the answered "Yes, waiting" flags of the
   Change log (rows 70, 77, 78, 139, 149 and others listed in the audit's inventory, item 30).
3. Merge Thalia's docs-only test record branch (it touches `docs/`, so it deploys: do it under RUNBOOK 8).
4. The reader account's address into RUNBOOK section 4 once Ian has read it out.
5. Spec text for the approved assumptions (Q, P-Q, M-Q, C-Q, S-Q); part 10 points O5 and O9 are out of date.

## Rulings in force (do not reopen)

- One build manager session (18 December 2026): this session. Rule 11: instructions for a builder go into their
  Checklist row or their T row on "Pending 28 Dec".
- Team rule (18 December 2026): only a task's assigned Claude sets its Status, through close-step; tasks with no
  Claude in Who are set by the build manager. Never overwrite another person's Status, Proof and notes or Knock-on.
- Messages to Abhishek: every task he must do in a clearly marked "Your actions" table; tables over text; bigger
  things first; no long manual tests for him.
- Paid views are plays started; the paid 6-second figure is TikTok's focused view; creator fees are spread from the
  posting day to the campaign's last day (see the spec; nothing here changes it).
- A boost decided before its ad exists is "planned" until LinkTrace's "Yes, set up" day (4h-10). Once an ad whose
  name carries the content code is matched, its paid views count on every day it ran.
- The ad preview is required; the report shows it as a link on the post's page to staff and the brand team (4h-11).
- YouTube podcast reporting is parked; podcast views will be reported apart from the views target (28 December).
- Only P1 candidates count in the plan while waiting for the client; a column for the content part of the fee
  (28 December, in the templates session). The KOL grid AP22 header keeps its words until a step is agreed here.
- UltraCode only when his message contains the word.
- No password manager of any kind; secrets on paper only; key files go straight onto the VPS. Never mention one.

## What must not change

- Never ask for, repeat or store a password, key, token, sign-in code or an address with a password. Never connect to
  the VPS or write to the live database. Supabase read only (project nkddxasalpavraefepkj). The site writes only its
  own schemas, with row level security on every table and no hard-coded schema names.
- Invented test data only; no creator names, client figures, ad, account, campaign, brand or creator names in
  kol-report files (codes and ids only).
- kol-report: one branch per step; merge into main only on the word of RUNBOOK 8 (Abhishek's own word when he is
  here); never force-push; keep copy-to-personal.yml; push with `git -c push.negotiate=true push` and confirm that
  `git fetch -q origin <branch>` gives HEAD. Only `context/` changes do not deploy.
- netlink-transformation: commits start "KOL build:" and end with the session's Co-Authored-By and Claude-Session
  lines; no model names in files or commits; pull before writing and before pushing. The build manager changes only
  `04-kol-team/system/build/` plus appended lines in `shared/08-LOOSE-ENDS.md` and `shared/09-WORK-SESSION-INBOX.md`.
- Sheet writes: read just before writing and use that revision as base (other people's Claudes write to the same
  sheet); step numbers that look like numbers get a leading apostrophe.
- While he is away nothing changes in the columns of LinkTrace's two views, row 13 of the LinkTrace tab, the workbook
  headers the report compares, or the version line (agreed with both sessions on 28 and 29 December).
- Ask before sending, sharing or publishing outside the conversation. The Drive task notes are the one exception:
  T-1206-Abhishek-1 (the build) and T-1228-Abhishek-2 (the audit), in his Netlink folder.

## House style with Abhishek

Address him as "sir"; plain English, no em dashes; dates as 29 December 2026, times WIB, money in Rupiah with the
unit written; tables over text; he dictates by voice, so confirm any term that could be read two ways; any approval
question last, in its own paragraph; short progress lines during long work.

## Next step

1. When Abhishek has explained the running ads to Kristian and Dede and they have put the content codes in the ad
   names: on the next morning after the 07:30 WIB load, read whether C002's days from 25 December show paid views
   (Thalia records it in 6b-1), then run 4h-7 from midnight readings only.
2. Each morning: RUNBOOK section 2.
3. On his return: the rows left as built for him (A-06, A-11, A-15, A-19, A-20), row A-24, then 7-1 and 7-2 (go or
   no-go and the staff opening).
