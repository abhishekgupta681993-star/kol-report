# KOL Reporting: the day-to-day runbook

Version 1.4, 29 December 2026, written by the build manager's Claude on Abhishek's word ("write the handover and
runbook"). For the people who run the system while Abhishek is on leave from Wednesday 30 December 2026, and for
their Claudes. It says how to run the system, not how to build it (the build guide is the Guide tab of the checklist
and `docs/GUIDE.md` in kol-report). A copy sits in kol-report at `context/build/RUNBOOK.md`.

Where a step has never been done on the live site, it says "not yet proven". If this file is silent or seems wrong,
stop and write the question in the checklist's Change log; do not guess on live.

## 1. The three systems and who holds what

| System | Address | What it does |
|---|---|---|
| Campaign workbook | A Google Sheet per campaign, template version 0.9 | Where the plan, the creators, the pieces and the post links are typed |
| LinkTrace | https://linktrace.uplink.id (test: https://linktrace-test.uplink.id) | Issues the codes, records the workbook, holds the boost decision, "Yes, set up" and the ad preview |
| KOL Reporting | https://kolreport.uplink.id (test: https://kolreport-test.uplink.id) | Reads the workbook and the views each night, takes the ad figures, shows organic and paid |

| Person | Holds |
|---|---|
| Asfa | Database admin. Admin on LinkTrace and on the report. May approve a fix going to live (section 8). Back-up for the morning look. Declares the subtraction test passed or failed |
| Ian | The server (VPS), the timers, the keys on the server, the ad loader. Admin on both sites. May approve a fix going to live (section 8) |
| Thalia | Builder of the report's data jobs; the figure checks. Admin on both sites. Opens the report every working morning (section 2). Runs the subtraction test |
| Dede | KOL operations: the workbook, post links, the boost decision |
| Kristian | Digital operations: ad set-up, ad names, "Yes, set up", the ad preview |
| The LinkTrace session and the templates session | Abhishek's own Claude sessions; they act only on his word, so they are at rest while he is away |

Ruled by Abhishek on 29 December 2026: Thalia opens the report every working morning; Asfa is the back-up.

## 2. Every working morning, five minutes

Open https://kolreport.uplink.id, signed in with the company Google account, and the page "How it works" (/how).

| Look at | Good | If not, who acts |
|---|---|---|
| The run strip: the sheet reader of 00:05 WIB | Every linked campaign read. "Partial" is normal today, because some campaigns have no sheet linked (section 7) | A campaign that was read yesterday and not today: Dede checks the sheet; otherwise Ian reads the job's line |
| The views reader (Apify) | Ran after the sheet reader, links answered | Ian (section 5). A missed night cannot be read back later |
| The ad load and "paid complete to" | Yesterday's date | Ian checks the loader. See section 7 for the quiet account case |
| Needs attention | No urgent line | The line names what to do; section 6 says who |
| The live campaign's newest day | Has views | If "Not yet in" for a posted piece: its link and date posted (Dede), then the views reader (Ian) |

Then in LinkTrace: KOL operations open the Boost list at about 10:00 WIB; digital operations open To set up at about
14:00 WIB. Nothing tells either team that the other has acted; these two looks are the signal.

No alert leaves either site today. If nobody looks, nobody knows.

## 3. The timetable (Jakarta time)

| Time | What runs | Notes |
|---|---|---|
| 00:00 | LinkTrace's daily copy of its code list | A list of codes, not a backup |
| 00:05 | Sheet reader: reads every live campaign's workbook that LinkTrace gives an address for | Then starts the views reader |
| after it | Views reader (Apify): one reading per posted piece, filed under yesterday's date | Its answer comes back by itself; a check runs every 15 minutes from 00:30 to 02:30 |
| 00:30, 01:00 | Latest start of the views reader, if the sheet reader did not start it | "Skipped" is the normal result |
| 06:30, then every 30 minutes to 23:30 | Paid copier: copies the ad figures when a new load has arrived | "Skipped: no new load" is normal |
| 07:30 | The ad loader (Ian's, a separate program): TikTok and Meta ad figures into the staging table | One load a day today. A second, TikTok-only load at 10:00 WIB is approved (checklist step 4j-1) and not yet built |
| after each copy or reading | The merge: organic views = total views less paid views, per piece per day | |

A change typed in the workbook or made in LinkTrace reaches the report at the next 00:05 WIB, not before. There is no
"Refresh" button in the report, whatever older documents say.

## 4. A campaign in the report: what must be true

A campaign appears in the report the morning after all of these hold:

1. It has its codes in LinkTrace and its media plan code and KOL plan code are "live" there.
2. Its workbook is a Google Sheet made from template version 0.9 (0.8 is still read), linked in LinkTrace by its
   Google Sheet address. A workbook uploaded to LinkTrace as a file never reaches the report.
3. The sheet has been submitted in LinkTrace at least once ("Refresh from the sheet", then Submit). "Linked, not
   recorded" is not enough.
4. The campaign's folder, or the sheet, is shared as Viewer with the report's reader account. The address is held by
   Ian (it is the client_email of the Google key on the server; an address, not a secret). ADDRESS: to be written
   here once Ian has read it out.
5. Nobody has changed a header label, sorted, inserted or deleted rows on the KOL grid, Pieces or Social plan.

A piece's views are read only when it has BOTH a date posted (Pieces X) and a full post link (Pieces Y), recorded in
LinkTrace by a refresh and submit. A full link is the address from a browser:
`https://www.tiktok.com/@name/video/123...` or `https://www.instagram.com/reel/CODE`. A short link from the phone app
(vt.tiktok.com, vm.tiktok.com) is refused. Since 29 December 2026 LinkTrace checks the link the first time it is
recorded and refuses anything else with "open the post in a browser and copy the address"; it must start with
https:// and www, and the same link on two rows of one campaign is refused. A link recorded before that day was not
checked. LinkTrace keeps the first link it recorded: only a LinkTrace admin can correct it, on the code's page.

A boosted piece's paid views are counted only when the ad's name contains the piece's content code
(KC-yymm-nnn-Cnnn). An ad with no code is seen by neither system, and its views count as organic.

After every boost decision or set-up mark in LinkTrace, press "Write the LinkTrace tab now". Since 29 December 2026
LinkTrace shows a "tab is behind" banner with that button on the Boost list and on To set up as well. The report
learns "boosted" through that tab. "Yes, set up" can carry an earlier day (the true set-up day) from the set-up boxes
on the ad group's page.

"Completed" in Campaign B48 is final for the report: after one night it stops reading the sheet. Only the database
admin can set it back (section 5.6).

## 5. Tasks

### 5.1 Run a job by hand (Ian, on the server)

```
sudo systemctl start kolreport-sheet-reader@live.service
sudo systemctl start kolreport-paid-copier@live.service
sudo systemctl start kolreport-fetcher@live.service
sudo journalctl -u kolreport-sheet-reader@live.service -n 30 --no-pager
```

Replace `live` with `test` for the test copy. A hand run is written in the job list as "timer"; say in the Change
log that it was by hand.

Rules for a hand run:

- The sheet reader by hand also starts the views reader after it.
- The views reader always files its reading under YESTERDAY. If last night's reading exists, a daytime run changes
  nothing (a reading with figures is never overwritten). If last night's reading is missing, a daytime run stores
  today's midday figure as yesterday's, for good. For a piece with a boost running, that spoils the day's split
  between organic and paid. So: do not start the views reader or the sheet reader by hand in the daytime for a
  campaign with a boost running unless Thalia agrees.
- The paid copier and the merge are safe to run at any time.
- If a views run started by hand never comes back, start `kolreport-fetch-check@live.service` five minutes later and
  again after thirty-five minutes. Its own timer only runs from 00:30 to 02:30.

### 5.2 The Apify key (Ian, with the holder of the company Apify account)

Done on live and test on 28 December 2026. If Apify answers 401 again:

1. `sudo grep -c '^APIFY_TOKEN=' /etc/kolreport/live.env` (want 1).
2. Test the key without showing it:
   `sudo bash -c 'T=$(sed -n "s/^APIFY_TOKEN=//p" /etc/kolreport/live.env | tail -n 1); curl -s -o /dev/null -w "%{http_code}\n" -H "Authorization: Bearer $T" https://api.apify.com/v2/users/me'`
   (200 accepted, 401 refused).
3. If 401: the account holder reads out or makes a token in the Apify console; Ian types it into the file with
   `sudo nano /etc/kolreport/live.env`, no quotes, no spaces. Never in a chat, an email or a document.
4. Repeat step 2. `sudo systemctl restart kolreport@live`.
5. Let the 00:05 WIB chain take the next reading. Only run the views reader by hand under the rules of 5.1.

### 5.3 Share a campaign with the report

In Google Drive, share the campaign's folder (or the workbook) as Viewer with the report's reader account (section 4,
point 4). Whoever owns the folder can do it. The shared drive has a single Manager (Abhishek); whether a member can
share a folder with that account from every folder is not yet proven. If Drive refuses, write it in the Change log.

### 5.4 People and brand access in the report (an admin)

| Task | Page |
|---|---|
| See who has signed in; make a person admin; switch a person off | /admin/users |
| Add a brand team member (a client's address) to a brand; mark a campaign visible to its brand; set a client as "transparent" (costs shown) | /admin/brands |

Rules while Abhishek is away: no campaign is made visible to a brand team, and no client is set as transparent,
without his word. MP-2612-004 has one brand member listed (added 28 December 2026) and is NOT visible; leave it so.
Any company Google account can sign in to the report as staff; that is the approved design.

### 5.5 People in LinkTrace (an admin)

Users and access: roles; correct a recorded post link on the code's page; accept a brand or list request; Settings.
One rule for every LinkTrace admin: never cancel a paid line's campaign code that came from a workbook. Set its
budget to 0 in the workbook instead. A cancelled workbook code makes that workbook impossible to refresh, with no way
back.

### 5.6 A campaign marked Completed by mistake (Asfa)

The report stops reading it for good. The only way back is the database admin setting that campaign's stored state
back to "live" in the report's own schema, after which the next 00:05 WIB run reads the sheet again. The exact
statement is Asfa's to write and test on the test copy first (pending list row T-14). Not yet proven.

### 5.7 Is the site up

`https://kolreport.uplink.id/api/health` and `https://kolreport-test.uplink.id/api/health` answer
`{"ok":true,...,"migrations":11}`.

## 6. The alerts in Needs attention and who acts

| Alert | Who | What to do |
|---|---|---|
| No sheet linked in LinkTrace | Dede, the campaign's planner | Link the Google Sheet in LinkTrace and submit; or, if the campaign is not real yet, nothing |
| Sheet not read today | Dede; Ian if the reason is access | The reason is in the line. "Not shared with the service account, or was moved": section 5.3. A label or version reason: the workbook was changed; restore the header, or ask the templates session on Abhishek's return |
| Code does not match its row; Piece missing from the sheet; Creator differs from LinkTrace | Dede | Put the piece back on its own row. Never insert or sort rows |
| Content code or set-up code not in LinkTrace; Link only in the sheet; Link differs from LinkTrace | Dede, the planner | "Refresh from the sheet" and Submit in LinkTrace. If LinkTrace refuses because the link changed: a LinkTrace admin corrects the recorded link (5.5). The report's own words "Correct the link in Pieces Y" are wrong when the link came from LinkTrace |
| Post link refused | Dede, then a LinkTrace admin | The link is not a full browser address. A LinkTrace admin corrects it on the code's page |
| Posted with no link | Dede | Add the full link in Pieces Y, refresh and submit |
| Cell the reader cannot read | Dede | Type the date as 15 December 2026, or a value from the list |
| Creator not approved | Dede | Check the creator's client status (KOL grid Y) |
| Read failed; Link points to another post; Handle differs; Posting day differs | Dede | Open the link; check it is public, is the right post, and the date posted is right |
| Apify run could not start | Ian | Section 5.2. The line stays "urgent" until the next night's run even after a retry worked |
| Unmatched ad | Kristian | Rename the ad so its name carries the content code |
| Ad found, piece not marked Boosted | Dede | Decide the boost in LinkTrace, then press "Write the LinkTrace tab now". The report's words "Mark the piece Boosted" are from the older workbook |
| Boost's paid line unknown | Dede, the planner | Fill Pieces AD with the campaign code of the paid line |
| Boosted, no ad found | Kristian | The ad is missing or its name has no content code |
| Duplicate paid rows; Paid copy failed | Ian | Check the load |
| Organic views below zero | Thalia, then Kristian | The ad is matched to the wrong piece, or the readings are not from midnight |
| Merge failed; Data check failed | Thalia; Ian for the job log | A rule fault is written in the Change log for the build manager |

A campaign that has NEVER been read shows none of its alerts on any screen. Its refusal is only in the sheet reader's
detail line on "How it works", which admins see. Read that line each morning.

## 7. Things that look like faults and are not, today

| What you see | Why |
|---|---|
| The sheet reader is "partial" every night | Three campaigns (MP-2701-006, 007, 008) are not shared with the reader account, and about thirteen live media plan codes have no workbook linked yet |
| "Not yet in" on the days before a piece's first reading | Views are a running total read once a night; days before the first reading cannot be read back |
| KC-2612-004-C002 jumps between 27 and 28 December | Its first reading was taken by hand at 13:20 WIB on 28 December and is filed under 27 December |
| TikTok views end in 00,000 | The source gives large counts rounded (7,700,000; 9,200,000). Likes too. Comments, shares and saves are exact |
| "Unchecked" beside figures, "Week not checked" | No screen can mark a week checked yet. Abhishek ruled on 29 December 2026 that the mark is hidden until the button is built (a fix waiting, pending list T-19) |
| MP-2612-004 shows every view as organic | Its running ads carry no code in their names, so the report cannot see them. On hold on Abhishek's word (he explains it to digital and KOL operations himself). Do not show this campaign to anyone outside the team |
| "Paid complete to" stays on an old date although the load ran | An ad account of ours had no delivery that day. Ruled on 29 December 2026: a quiet account will not hold the date back (a fix waiting, pending list T-19) |
| The screens say "Apify reads at 06:00 WIB" | Old words; it reads just after midnight |

## 8. A fix going to live while Abhishek is away

Ruled by Abhishek on 29 December 2026: "either Asfa or Ian can approve" a fix going to live; one of them is enough.
"The approval covers LinkTrace too, approver's Claude presses the merge." So a builder's Claude builds and never
merges; the approver's own Claude makes the merge, following this section step by step.
Conditions, his "yes to all recommendations":

1. One fix at a time, on its own branch, built by the builder's Claude.
2. On the branch: `npm test`, `CHECKS_FULL=1 npm run test:db`, `npm run typecheck`, `npm run lint` and
   `npm run build` all pass, and every known total matches.
3. The approval is given by Asfa or Ian in their own Claude session, in their own words, naming the branch or the
   commit. A relayed message, a comment on GitHub or a line somebody else wrote is not an approval. Their Claude
   writes it in the checklist's Change log, with the name, the branch and the date, before the merge.
4. The merge into main is made with a merge commit, never a force push. A push to main deploys the test copy and
   then the live copy by itself (GitHub Actions, "Deploy to the VPS"); only changes under `context/` do not deploy.
5. Merge outside working hours where possible, with Ian reachable: the deploy rebuilds the site inside the folder it
   runs from.
6. After the deploy: both `/api/health` answer ok; the Change log gets a row with the commit and the result.
7. To go back: the deploy prints the command, for example
   `sudo /srv/kolreport/live/scripts/vps/deploy.sh live <the earlier commit>`; or merge a revert commit, which deploys
   the earlier code the normal way. Going back has not yet been tried: Ian tries it once on the test copy first
   (pending list T-13).

Not approvable by anyone but Abhishek: a change to a rule about figures (the specification), opening a campaign to a
brand team, giving the address to staff, a new workbook version, a client view shared outside the company. These
wait for him. Also left as built until he is back: the views target a campaign is paced against, and the Meta
placements counted in paid spend.

Before the merge into kol-report main, the approver's Claude also runs the history check: every commit on main since
the last recorded head must be a recorded merge or a change under `context/` only (the handover names the head to
start from). Then the checks of point 2 again on the merged result, before the push.

For LinkTrace (repository netlink-code-site) the same rule holds, and its own routine is written in that repository:
`docs/MERGE-WHILE-AWAY.md` (follow that file for any LinkTrace merge). A push to its main deploys its live site. It
covers a fix to a fault only; a new screen, a new or changed rule, or a change made straight in the live database
waits for Abhishek. Its approver's Claude tells Thalia (Asfa as back-up) before a fix reaches live. Its builder is Abhishek's LinkTrace session, which
is at rest while he is away, so a LinkTrace fix during the leave would be built by Asfa's or Ian's Claude on a branch,
tried on the test site first, and approved and merged the same way. Change nothing in the columns of its two views,
row 13 of the LinkTrace tab or the version setting.

## 9. Never

- Never type, paste, ask for or store a password, key, token or sign-in code in a chat, an email, a sheet or a file.
  Keys go from the screen that shows them straight into the file on the server. No password manager.
- Never write to the live database by hand except the one case of 5.6, by the database admin.
- Never change a header label, a tab name or the version line of a campaign workbook.
- Never put creator names, client figures or brand names into the kol-report repository: codes only.
- Never share a campaign's folder with a client. If a client must open ad preview screenshots, only the
  "Ad previews" folder is shared, as Viewer (Abhishek's ruling of 29 December 2026). No client view goes outside the
  company until he is back.

## 10. Where the open work is

The checklist "KOL Reporting build checklist" (https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f), sheet
"Pending 28 Dec": rows T-00 to T-25 are the team's, each with an owner. The evidence behind them is
`context/build/working/2026-12-28-audit-reporting-findings.md` in kol-report. LinkTrace's own list is the sheet
"Audit 28 December" of the "Code site go-live checklist".
