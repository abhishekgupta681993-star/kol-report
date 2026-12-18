# Step 1e-7: recommended rulings on the data jobs' open readings

Written by Abhishek's Claude (build manager), 18 December 2026, 08:00 WIB, for the 10:30 session (Abhishek, Thalia).

**Ruled, 18 December 2026: Abhishek approved R1 to R8 as recommended. Written into docs/SPEC-DATA-JOBS.md version 0.10, test/KNOWN-TOTALS.md section 5 and db/migrations/008_ruled_issues.sql on this branch.**
Source: `docs/SPEC-QUESTIONS.md` on Thalia's branch `claude/peaceful-mendel-esgscl` (b883598), points 1 to 15 (sheet
reader) and F1 to F23 (Apify fetcher), checked against spec 0.8 on main and 0.9 on `step-1e-8-workbook-08`. Nothing
here changes the specification until Abhishek rules; the build manager then writes each ruling into the spec on this
branch (guide G3), and Thalia's Claude changes the code where a ruling differs from what was built.

## A. Decisions for Abhishek

| # | Points | Question | Recommended | Work if approved |
|---|---|---|---|---|
| R1 | 1, 8, 9 | A cell the reader cannot read (a date in another form; a platform other than TikTok or Instagram; a size group or campaign state outside the list) | Keep the row, store that cell empty, and raise one issue kind `unreadable_cell` (subject the cell, such as `Pieces X12`; detail the text found). Who acts: KOL Executive for the Pieces tab, KOL Planner for Campaign, KOL grid and Social plan. Built today: an issue only for dates (`unreadable_date`); platform and size group are stored empty with no issue, so a piece with a mistyped platform would never be fetched and nobody would know | Thalia: rename the kind and raise it for 8 and 9. Build manager: spec part 8, and a migration naming who acts in Needs attention |
| R2 | 3 | A second run adds a `sheet_reads` row, which the known totals' "run twice" rule forbids | Keep logging every run (the run strip needs it). Section 5 reads: "changes no row of any table except `job_runs` and `sheet_reads`, which gain one row per run" | Build manager: KNOWN-TOTALS section 5 |
| R3 | 4 | What `rows_dropped` counts | Rows that left the plan (deleted, or newly missing from the sheet), as built; a piece newly marked Dropped counts as changed | Build manager: spec 4.5, one line |
| R4 | F1 | The Apify webhook address opens without sign-in | Yes, as built: Apify cannot sign in; the route refuses any call without `Bearer CRON_SECRET` (compared in constant time) and reads the run from Apify itself, never from the call | None |
| R5 | F2 | CRON_SECRET travels inside the Apify start address (Apify takes ad hoc webhooks only that way), over HTTPS | Yes for go-live. After go-live, give the webhook its own secret, so the one that starts jobs never leaves the server (loose end) | None now |
| R6 | F3, F4 | When the fetcher's issues close; what counts as three bad days in a row | Yes, as built: close once no run of that reading date is still going; a day with no answer and a day with an error both count | None |
| R7 | F5 | An Apify run that cannot be started at all | As built (result `partial`, the links go again the next morning) plus one urgent issue `fetch_not_started` for the Build team. Today check C3 would not notice, as it counts only the links that a run was sent | Thalia: raise the issue. Build manager: spec part 5 and part 8 |
| R8 | (Thalia's own) | Thalia's account can push to main | Turn on a branch rule on main in GitHub (Settings, Rules): no direct push or force-push except repository admins, so a merge happens only on Abhishek's word as CLAUDE.md says | Abhishek, in GitHub settings (2 minutes) |

## B. Settled since Thalia wrote them: no ruling, a check only

| Points | What settles it |
|---|---|
| 2, C | Spec 0.7 (already marked in her file) |
| F10, F16 | Spec 0.8 (G17, step 1e-6, merged this morning): the 30-minute check runs every 15 minutes from 00:30 to 02:30 and acts on each run 30 minutes after that run's own start, not at fixed 00:45 and 01:15. Thalia's Claude takes main in before 2h-4 and checks F10 follows it |
| Her Claude's note 3 (a sheet with no LinkTrace tab) | Built correctly: the reader asks only for ranges whose tab exists (`sheet-sources.ts`). Spec 4.2 will say so, as 0.9 reads `LinkTrace!A1:M1000` for every version |

## C. A yes is enough (as built)

5, 6, 7, 10, 11, 12, 13, 14, 15; F6, F7, F8, F9, F11, F12, F13, F14, F15, F17, F18, F19, F20, F21, F22, F23.

Also, from Thalia's Claude's saved notes:
- **Private columns (G7).** The KOL grid range `A22:BW222` also returns columns C (names), U (final rate) and Z
  (vetting). Ruling: dropped on arrival, never stored, logged or put in an issue. Thalia's Claude confirms the code
  does this; the spec says it in 4.2.
- **R3's reference.** R3 calls the moved-row check "decision D3"; the whiteboard has it under D2 (D3 is a piece
  entering only once in LinkTrace). R3 will name both.

## D. Thalia's own questions (saved 17 December), with suggested answers

| Question | Suggested answer |
|---|---|
| Why the paid copier checks until 23:30 | Ian's load has landed between 07:00 and 11:50, and a rerun can come later; each check that finds no new load costs one small query. Narrow it once a few weeks of load times are known |
| Which "merge" | Two meanings: job 4, "the merge", which combines the figures (4b-2, Thalia's); and the git merge into main (Abhishek's word only). R8 makes the second one enforced |
| Skoop gives organic views? | A public counter (Skoop or Apify) gives the post's total views, boosted views included. Organic is total less paid, so it is still worked out. Skoop is not part of this build |
| More than 1,000 links a morning? | Yes: 5.1 splits them into runs of at most 1,000 links. Step 4a-5 times one such run |

## After the session

The build manager writes the rulings into `docs/SPEC-DATA-JOBS.md` (0.10, built on 0.9 once 1e-8 merges, or on main
with 0.8 and carried into 0.9) and `test/KNOWN-TOTALS.md` on this branch, for Abhishek's merge; Thalia marks each point
"Ruled, 18 December 2026" in `docs/SPEC-QUESTIONS.md` and changes the code for R1 and R7 before 2h-4.
