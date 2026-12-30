# Questions for the build manager: where a build met a silent specification

Each builder's Claude lists here the readings it took where `docs/SPEC-DATA-JOBS.md` is silent or unclear, so that
Abhishek and the build manager can rule on them. A ruling is written into the specification by the build manager
(CLAUDE.md); this file then marks the point "Ruled, <date>: <answer>". Nothing here changes the specification by
itself.

## Step 2h-2, the sheet reader (Thalia's Claude, 17 December 2026)

Branch `claude/peaceful-mendel-esgscl`, commit `99e14e5`, with main (spec 0.7) merged in. Status: **Ruled, 18
December 2026**: Abhishek approved rulings R1 to R8 in step 1e-7 (spec 0.10; `docs/1e-7-RECOMMENDED-RULINGS.md`).
Point 2 and part C were settled by spec 0.7. Each point's ruling, and whether the code changed, is in "Rulings" at
the end of this section. No figure in `test/KNOWN-TOTALS.md` changed.

### A. Needs a ruling (each changes what people see)

**1. A date typed in a form the reader cannot read** (Ruled, 18 December 2026: R1, code changed in step 2h-4)

| | |
|---|---|
| Spec says | 4.2.2: a text date is read only as `15 December 2026` or `2026-12-15`; "anything else is a row issue" |
| The gap | Part 8 has no issue kind for it, and the spec does not say whether the row is refused or kept |
| Built | The row is kept, that cell is stored empty, and a new issue kind `unreadable_date` is raised (subject such as `Pieces X12`, detail the text found) |
| Why | Refusing the whole piece for one date would take its readings out of the sums; saying nothing would hide the fault |
| Other options | (a) Refuse the row, under `code_does_not_match_row`; (b) keep the row and raise nothing |
| Knock-on | `db/migrations/004_attention.sql` does not know the kind, so Needs attention shows it under "Build team". If the kind is approved, that view should name who acts (KOL Planner or KOL Executive) |

**2. When "link only in sheet" is raised** (Ruled, 17 December 2026: spec 0.7 R6 says exactly this. R8 in 0.7 also
matches the build: `no link` for every piece without a link, the issue only for a posted piece that is not a story.)

| | |
|---|---|
| Spec says | R6: no link in LinkTrace and one in Pieces Y gives `link_only_in_sheet` ("Click Update from the sheet in LinkTrace") |
| The gap | Silent on a content code that LinkTrace does not hold at all |
| Built | Raised only when LinkTrace holds the code. A code not in LinkTrace already raises `not_in_linktrace`, which asks for the same action |
| Why | Matches the known totals: C017 (not in LinkTrace, link only in the sheet) has no `link_only_in_sheet` issue |
| Other option | Raise both, which adds an issue the known totals do not list |

**3. Running twice and the run log** (Ruled, 18 December 2026: R2, as built)

| | |
|---|---|
| Spec says | G12: every run is logged in `job_runs` and the job's own log (`sheet_reads`). KNOWN-TOTALS section 5: a second run "changes no row of any table except `job_runs`" |
| The gap | The two disagree: a second run adds a `sheet_reads` row |
| Built | Every run is logged (G12). The run-twice check compares the plan tables and the issues, not the two run logs |
| Other option | Write no `sheet_reads` row when nothing changed; then the run strip would not show that the read happened |
| Suggested wording for section 5 | "changes no row of any table except `job_runs` and `sheet_reads`, which gain one row per run" |

**4. What "rows dropped" counts in `sheet_reads`** (Ruled, 18 December 2026: R3, as built)

| | |
|---|---|
| Spec says | 4.5: write the counts "added, changed, dropped, refused" |
| The gap | "Dropped" can mean pieces marked Dropped (Pieces AK) or rows that left the plan |
| Built | Rows that left the plan: deleted, or newly marked "missing from sheet". Added and changed count creators, paid lines and pieces; the campaign row is not counted |
| On the invented campaign | Morning 1: 27 added, 0 changed, 0 dropped, 2 refused. Morning 2: 0, 0, 0, 2. Morning 3: 0, 1, 1, 2 (the 1 dropped is C019 leaving the sheet; C010 marked Dropped is the 1 changed) |
| Other option | Count pieces newly marked Dropped |

### B. Smaller readings (unlikely in practice; a yes is enough)

| # | Point | Spec says | Built | Why |
|---|---|---|---|---|
| 5 | Other tabs (S2) | The eleven tabs present; LinkTrace and Buzzers "allowed" | Checks only that the eleven are present; any other tab is accepted | The only reason the spec gives is "tab ... is missing" |
| 6 | The `dropped` issue, "closed after 7 days" | Information, closed after 7 days | Open until 7 days after the morning that first saw the piece dropped | Counting from the issue's first day gives the same date |
| 7 | One creator key Approved on two KOL grid rows | Silent | The first row is kept, no issue | LinkTrace's upload already refuses a repeated key |
| 8 | A platform other than TikTok or Instagram (KOL grid E, Social plan C) | The tables accept only `tiktok` and `instagram` | Stored empty, row kept | Otherwise the database refuses the write and the whole campaign is not read |
| 9 | A size group other than Mega, Macro, Micro, Nano; a campaign state (B48) other than Planning, Live, Completed | The tables accept only those | Stored empty | As 8 |
| 10 | A boosted piece with an empty paid line (AD) | R12: names a paid line of the campaign | `boost_paid_line_unknown`, detail "AD is empty" | An empty AD names no paid line |
| 11 | "Used twice" across campaigns (R7) | Across every campaign not completed | Leaves out test campaigns | G15: test data never affects real campaigns |
| 12 | The dates on an issue | `first_seen` and `last_seen` are dates | The Jakarta date of the run (the morning), not the reading date | The seed does the same |
| 13 | A piece that is no longer dropped | `dropped_on` is "set the first time" | Cleared | LinkTrace refuses a dropped piece coming back, so this should be rare |
| 14 | The job's result on the run strip | Silent | `partial` when any campaign was not read, had no sheet linked or failed; `ok` otherwise; `failed` when LinkTrace itself cannot be read | So the strip shows amber when someone must act |
| 15 | A read that breaks for an unexpected reason (the network drops) | G11: recorded, the job moves on | That campaign's writes are undone; a `sheet_reads` "not read" row and a `sheet_not_read` issue say "the sheet reader failed (reason)" | The Workbook owner and the build team both see it |

### C. Out of date, not a gap (Settled, 17 December 2026: spec 0.7 updated the table to 00:05 and 00:15)

`test/KNOWN-TOTALS.md`, "How to run the three mornings", still gives the sheet reader at 05:30 and the fetcher at
06:00. Decision D10 moved them to 00:05 and 00:15. The tests ran at 00:05; the Jakarta date, and so every figure,
is the same. The build manager may want to update the table when `make_fixtures.py` next runs.

### How each will be settled

| Points | Who | How |
|---|---|---|
| 1, 3, 4 | Abhishek; the build manager writes the ruling into the specification | One ruling each. For 1, also who acts in `004_attention.sql` |
| 2 | Settled by spec 0.7 | Nothing to do |
| 5 to 15 | Build manager | A yes, or a different reading |
| C | Settled by spec 0.7 | Nothing to do |

If a ruling differs from what was built, the change is made on the data jobs branch (step 2h-3 continues on it) and
`npm run test:db` is run again.

### Rulings (Ruled, 18 December 2026; step 1e-7, spec 0.10)

| Point | Ruling | For the code (step 2h-4) |
|---|---|---|
| 1 | R1: a cell that cannot be read keeps its row, stored empty, issue `unreadable_cell` (in place of `unreadable_date`) | **Code change** |
| 2 | Spec 0.7 R6 | As built |
| 3 | R2: every run writes its `sheet_reads` row; KNOWN-TOTALS section 5 names `job_runs` and `sheet_reads` | As built; a check that a second run adds one `sheet_reads` row per campaign was added |
| 4 | R3: `rows_dropped` counts rows that left the plan; a piece newly marked Dropped counts as changed | As built |
| 5, 6, 7 | Section C: a yes | As built |
| 8, 9 | R1: a platform, size group or campaign state outside its list: the same as point 1 | **Code change** (`unreadable_cell` raised; before, the cell was stored empty with no issue) |
| 10 to 15 | Section C: a yes | As built |
| C | Spec 0.7 | As built |

## Step 2h-3, the Apify fetcher (Thalia's Claude, 17 December 2026)

Branch `claude/peaceful-mendel-esgscl`, built on spec 0.7. Status: **Ruled, 18 December 2026**: Abhishek approved
rulings R1 to R8 in step 1e-7 (spec 0.10); F10 and F16 were settled by spec 0.8 (G17, step 1e-6). Each point's ruling,
and whether the code changed, is in "Rulings" at the end of this section. No figure in `test/KNOWN-TOTALS.md` changed.

### A. Need a ruling (security, or what people see)

| # | Point | Spec says | Built | Other options |
|---|---|---|---|---|
| F1 | The webhook address and sign-in | 5.2.1: a call without the right secret is refused | `/api/jobs/apify-webhook` is opened in `proxy.ts` (no sign-in, as Apify cannot sign in); the route refuses any call whose `Authorization` header is not `Bearer <CRON_SECRET>` (compared in constant time), and reads the run from Apify itself, never from the call's body | Keep the sign-in and rely on the 30-minute check only (no webhook); or a separate secret for the webhook |
| F2 | Where CRON_SECRET travels | 5.1: the webhook carries CRON_SECRET in a header; the Apify key never in an address | Apify takes ad hoc webhooks only as a base64 parameter of the start address, so the secret (inside the webhook's header template) is in that parameter, sent to Apify over HTTPS. The Apify key stays in the `Authorization` header. Nothing is logged | A webhook made once in the Apify console (the secret never in an address, but set by hand per copy) |
| F3 | When the fetcher's issues close | Part 8: a job closes its own issues when they no longer come up | Once no run of the reading date is still going, every open fetcher issue not raised that morning is closed (so C004's `read_failed` closes on morning 2, C019's `link_points_elsewhere` on morning 3) | Close after each run (the Instagram run's issues would close when the TikTok run ends, then open again) |
| F4 | "Three reading days in a row with no figures" (A1) | Urgent then | A `read_failed` issue stays open only while the piece has no figures, so it is urgent once seen on three mornings in a row (`last_seen` 2 days after `first_seen`). A day with no answer and a day with an error both count | Count only days with an error answer (C004's day with no answer would not count) |
| F5 | A run that cannot be started | Silent (G11: recorded, the job goes on) | The job's result is `partial` with the reason; no `fetch_runs` row (Apify gave no run id); those links get no reading that day and are sent the next morning | A `fetch_runs` row with status failed and a made-up id, so check C3 counts the links as due |

### B. Smaller readings (a yes is enough)

| # | Point | Built | Why | Other option |
|---|---|---|---|---|
| F6 | Which links a run was sent | Read back from the run's own stored input on Apify (its INPUT record); no new column | `fetch_runs` has no column for the links, and the pieces can change while a run goes | A `links` column on `fetch_runs` (spec and migration change) |
| F7 | The fetcher started twice the same morning (G10) | A platform that already has a run for that reading date gets no second run | Otherwise a second start while the first run is going sends every link again; 5.2 says nothing else is retried that day | Send again the links that still have no figures |
| F8 | The first attempt aborted by the 30-minute check | Answers already in are stored; no `read_failed` for its links (they go into attempt 2); `fetch_runs.failed` counts its links with no figures (4 for `run-ig-2a`, with answered 0) | Its links are not yet failed: attempt 2 reads them | `failed` empty for an aborted first attempt |
| F9 | The second attempt timed out at 01:15 | Answers already in are stored; `read_failed` for its links that have no figures | A link that was read is not a failed read | `read_failed` for every link of the run, as the words "its links are raised" could mean |
| F10 | The 30-minute check and a run's age | At each check (00:45 and 01:15), every run of the reading date still going is handled, whatever its age | There is no check after 01:15, so a run left for the next check would stay "running" | Only runs started at least 30 minutes before |
| F11 | A2 fails (another post) | A3 and A4 are not checked: another post's author and day mean nothing. When A3 and A4 both fail, the flag is `handle differs` and both issues are raised | `flag` holds one value | Check all three; another order |
| F12 | Two answers echo the same link | The first is kept, or the first with figures when an earlier one was an error | One reading per piece per day | Keep the last |
| F13 | A piece with no format (Pieces F empty) | Not sent | 5.1 lists the formats that are sent | Treat empty as Video |
| F14 | A post time with no zone mark | `posted_at` left empty and A4 not checked; TikTok `createTime` (Unix seconds) used when `createTimeISO` is missing | A time with no zone would be read in the server's zone (G3) | Read it as UTC |
| F15 | The dates on the fetcher's issues | The morning of the reading (reading date + 1), not the clock when a late webhook arrives | A run handled after midnight of the next day would otherwise count as another morning | The Jakarta date of processing |
| F16 | When nothing is sent | The merge starts straight after the 00:15 start (no run to wait for) | "Once both platforms' runs have ended" holds at once | Do not start the merge |
| F17 | Webhook while the 30-minute check holds the lock (G9) | `job_runs` says skipped, and the route answers 503 so Apify calls again later; a call for a run that is not ours is answered 200 and changes nothing | A skipped webhook would otherwise leave the run to the next check | Answer 200 and rely on the check |
| F18 | The first good answer sets `platform_post_id` (A2) | Any answer with no error and not flagged `other post` sets it, a `handle differs` or `posting day differs` answer included | Those answers are the right post, only with another author name or day; matches the seed (C003, C004) | Only an answer that passes A3 and A4 |
| F19 | An answer with no post id | A2 is not checked and `platform_post_id` is not set; the figures are stored | Nothing to compare | Treat it as an error answer |
| F20 | `instagram_views_field` names a field the answer does not have | The reading is stored with empty views (still a row without an error) | The setting is changed only by an admin, after step 2i-3 | Refuse the setting, or store the row as an error so it is fetched again |
| F21 | Format and campaign state as typed | Formats are compared without regard to capital letters (`video`, `Video`); a campaign whose state is empty (B48 unreadable) is fetched, as it is not completed | 5.1 only says "not completed" | Fetch only campaigns whose state is `live` |
| F22 | A link answered for a piece that has since left the plan | The answer counts in `answered` and `failed` as usual; no reading is stored, as there is no piece to hold it | A reading needs a content code | Store it under the content code the run was started for (that code is not kept) |
| F23 | `fetch_runs.started_at` and `finished_at` | Apify's own `startedAt` and `finishedAt` of the run; the job's clock only when Apify gives none | The run strip shows when Apify ran, not when the answer was read | The job's clock always |

### Rulings (Ruled, 18 December 2026; step 1e-7, spec 0.10, and spec 0.8 for F10 and F16)

| Point | Ruling | For the code (step 2h-4) |
|---|---|---|
| F1 | R4: the webhook is open without sign-in, guarded by `Bearer CRON_SECRET` | As built |
| F2 | R5: CRON_SECRET inside the Apify start address for go-live; a webhook secret of its own after go-live (loose end) | As built; no change now |
| F3, F4 | R6: issues close once no run of the reading date is going; a day with no answer and a day with an error both count | As built |
| F5 | R7: a run that cannot be started raises the urgent issue `fetch_not_started` | **Code change** |
| F10 | Spec 0.8 (G17): the check runs every 15 minutes from 00:30 to 02:30 and acts on a run still going only once it is 30 minutes old; a run that has ended is handled at once | **Code change** (it acted on every run still going at 00:45 and 01:15) |
| F16 | Spec 0.8 (G17 point 3) | As built |
| F6 to F9, F11 to F15, F17 to F23 | Section C: a yes | As built |
| R8 | A branch rule on main in GitHub | No code: Abhishek's step 0-3 |

## Step 2h-4, rulings and morning chain built (Thalia's Claude, 18 December 2026)

Branch `claude/peaceful-mendel-esgscl`, with main (spec 0.10, G17, migrations 007 and 008) merged in. Status:
**Approved, 18 December 2026**: Abhishek, "yes to row 99" (Change log row 99): readings 16 to 19 and addition A1 as
written below, marked in step 2h-6. None changes a figure in `test/KNOWN-TOTALS.md`.

| # | Point | Spec says | Built | Other option |
|---|---|---|---|---|
| 16 | Capital letters in a listed cell (R1) (Approved, 18 December 2026) | A value outside the list raises `unreadable_cell` | A value in the list with other capitals is read as that value (`macro` as Macro, `TIKTOK` as tiktok); only a value outside the list raises the issue | Raise `unreadable_cell` for any other spelling |
| 17 | LinkTrace B8 ("Campaign live on") unreadable (R1) (Approved, 18 December 2026) | A date in another form raises `unreadable_cell` | Raised as `LinkTrace B8`; Needs attention sends it to the KOL Planner (every tab but Pieces, migration 008), though LinkTrace writes that tab | Store it empty with no issue, as LinkTrace's own text |
| 18 | A second attempt that cannot be started (R7) (Approved, 18 December 2026) | "A run that cannot be started" raises `fetch_not_started` | The same issue when the 30-minute check cannot start attempt 2; the first attempt stays aborted and its links go the next morning | Raise `read_failed` for its links instead |
| 19 | G17 point 5: "skipped as already running after it started" (Approved, 18 December 2026) | A merge asked for while one runs runs once more | Counted from `job_runs`: a merge row skipped as already running with a start at or after this merge run's start; the rerun has trigger `after merge` and does not look again | Keep a flag in the `settings` table |
| A1 | **Clearing private cells on arrival: an addition of Thalia's Claude, not asked for by a ruling** (Approved, 18 December 2026) | Spec 0.10 part 4.2 step 1: KOL grid C, U and Z (name, final rate, vetting) are dropped on arrival, never stored, logged or put in an issue (G7). No rule names Pieces C | The reader never stored them; step 2h-4 also clears KOL grid C, U, Z and **Pieces C** (the creator's name, looked up from the KOL grid) the moment the sheet arrives (`dropPrivateColumns`); the header rows are kept for check S3 | Confirm only, with no clearing; or leave Pieces C as read (it was never stored either) |

## Step 2h-6, workbook v0.8 in the sheet reader (Thalia's Claude, 18 December 2026)

Branch `claude/dazzling-maxwell-uz3kn8`, built on `step-1e-8-workbook-08` (spec 0.10 on 0.9, migration 006) with
main (2h-5, 3f78d80 and later) merged in. Status: **Approved, 18 December 2026**: Abhishek, "yes to Thalia's 14"
(Change log rows 113 and 119): Q1 to Q5 and the addition (a paid line gives up its set-up code before another line
takes it) are ruled as built; no code change. Before the ruling each point below was an **assumption** of Thalia's
Claude, written here at the moment it was chosen. None changes a figure in `test/KNOWN-TOTALS.md`: sections 1 to 8, and the five
variations of section 8, all match, so none was put to Abhishek before building.

| # | Point | Spec says | Assumption built | Other option | What would settle it |
|---|---|---|---|---|---|
| Q1 | KOL grid BS (creator cost) and Pieces AP (proof link) in a v0.8 sheet (Approved, 18 December 2026) | 3.2: "KOL grid BS in a v0.7 sheet; KOL grid V in a v0.6 sheet". 3.4: proof_link "Pieces AP (v0.7 only)". Silent on v0.8 | **Assumption:** Read as in v0.7: BS and AP. The v0.8 column map keeps both (KOL grid V: "From v0.7 the cost to read is BS"; Pieces AP "Proof link"). Before this step the code tested for exactly "0.7", so a v0.8 sheet would have read V and dropped AP | Read V and drop AP for v0.8, as the code did by accident | The build manager's ruling in spec 3.2 and 3.4 ("from v0.7 on"); the v0.8 column map already points this way. Fairly sure |
| Q2 | Do `paid_line_codes` rows count in `sheet_reads` (added, changed, dropped)? (Approved, 18 December 2026) | 4.5: "Added and changed count creators, paid lines and pieces"; dropped counts "rows that left the plan" | **Assumption:** Not counted, in any of the three, so the counts mean what they meant before 0.9 (morning 1 still 27, 0, 0, 2) | Count them as rows of the plan | A ruling on 4.5 naming the tables the counts cover. Unsure: either reading is defensible |
| Q3 | A LinkTrace tab code whose D names a Social plan row with no paid line (C empty, or outside 32 to 61) (Approved, 18 December 2026) | R11 names only a refused line (its tab rows are not stored, no issue) and a code of another shape | **Assumption:** Not stored; issue `code_does_not_match_row`, subject `LinkTrace row <n>`, detail "D is <row>: no paid line on that Social plan row" (KOL Planner in Needs attention) | Store nothing and raise nothing; or store the code with no line (line_no cannot be empty) | A ruling on R11; or the LinkTrace team confirming whether its upload can ever write such a row. Unsure |
| Q4 | The same set-up code on two LinkTrace tab rows (Approved, 18 December 2026) | Silent (`setup_code` is the key of 3.3a) | **Assumption:** The first row is kept, the second passed over with no issue | Raise `code_does_not_match_row` for the second row | A ruling on 3.3a; or LinkTrace confirming a code is written on one row only. Fairly sure it cannot happen in practice |
| Q5 | A v0.8 sheet with no LinkTrace tab (Approved, 18 December 2026) | S3 checks "LinkTrace row 13"; S2 allows the tab | **Assumption:** Row 13 is checked only when the tab is there; with no tab the sheet is read with no set-up codes (R13 then raises `no_setup_code` for a live campaign's budgeted lines). The blank v0.8 template carries the tab's header, so a tab that is there but not yet written still passes | Refuse a v0.8 sheet without the tab (`not read: tab LinkTrace is missing`) | Whether LinkTrace always writes the tab before a campaign's codes are in use (4.1 reads only campaigns in use); the template owner or the LinkTrace session can say. Fairly sure |

What the step changed in the code, rule by rule (code change or as built):

| Rule | |
|---|---|
| 4.2 step 1 (ranges `'Social plan'!A1:AB62`, `LinkTrace!A1:M1000`) | Code change |
| S1 (0.8 accepted; "is not 0.6, 0.7 or 0.8") | Code change; the two tests that held the old message now hold the spec's |
| S2 | As built (the v0.8 file names the same eleven tabs) |
| S3 (v0.8 labels, LinkTrace row 13) | Code change |
| S4 to S6 | As built |
| 3.1 (thruplay_rate, paid_thruplay_target, thruplay_plan, planned_cost_per_thruplay_rp) | Code change |
| 3.3 (key campaign and line number; Y to AB; N per ThruPlay on an Instagram CPV line; W, X empty in v0.8) | Code change |
| 3.3a (`paid_line_codes`; in_linktrace only for a SETUP code under B24, for every version) | Code change. In v0.6 and v0.7 the parent check is new; every set-up code of the test campaign sits under its DP code, so nothing changed there |
| 3.4 (`paid_line_no`) | Code change |
| R1, R3 to R9 | As built |
| R10 (end date of the line `paid_line_no` names) | Code change (same result for v0.7) |
| R11 (v0.8 `Line nn`; tab codes `<B24>-Snn`) | Code change |
| R12 (v0.8: the number of a stored line) | Code change |
| R13 (`no_setup_code`) | Code change |
| 4.5 (lines by key; codes written; a line gives up a code before another line takes it) | Code change. The last part is an addition of this step: `setup_code` is unique across lines, so a code that moves line would otherwise fail the write |
| Part 5 (fetcher), G17, rulings R1 to R8 | As built |

## Step 4b-1, the paid copier (Thalia's Claude, 18 December 2026)

Branch `claude/wonderful-bohr-2vapol`, started from the 2h-6 branch `claude/dazzling-maxwell-uz3kn8` (b33944c, which
holds main d2721b6), because P2 and P7 read `paid_line_codes` (spec 0.9, migration 006), which is not on main until 2h-6
merges; main is taken in once it has. Built from spec part 6 and guide H3: `lib/jobs/paid-copier.ts`. Status:
**Approved, 18 December 2026**: Abhishek, on the build manager's recommendation (Change log rows 113 and 119): P-Q1 to
P-Q9 are ruled as built; P-N1, the code stays as built (ad_name as loaded) and the seed is tidied after go-live; the
spec text is updated after go-live. No code change. Before the ruling each point below was an **assumption** of
Thalia's Claude, written here when it was chosen. None changes a figure in
`test/KNOWN-TOTALS.md`: paid_ad_daily (29 rows), unmatched_ads (3), paid_loads (2), issues 22 and 23, and open issues
1 to 23 all match after the three mornings, and sections 1 to 8 still match, so none was put to Abhishek before building.

| # | Point | Spec says | Assumption built | Other option | What would settle it |
|---|---|---|---|---|---|
| P-Q1 | Which of an ad's rows decides whether it is ours, and its set-up code (P2, P4, P7) (Approved, 18 December 2026) | P3: the name on the latest row decides the content code. P2 and P4 say "its campaign name", without saying which row's | **Assumption:** The same latest row (latest date, then latest `loaded_at`) decides the content code, the set-up code and the DP code used for ownership, unmatched_ads and P7. Each stored row still keeps the set-up code of its own campaign name (3.7) | Ours when any row's campaign name carries one of our codes | A ruling on P2 naming the row. Fairly sure: ads seldom move campaign |
| P-Q2 | An ad that stops being ours (renamed out of our codes, or its campaign completed more than `paid_restate_days` ago) (Approved, 18 December 2026) | P5: "every day of every one of our ads is copied each time" | **Assumption:** Its rows copied before are kept as they are, and its unmatched_ads row and issues are not touched; only ads that are ours this copy are deleted and copied again | Delete the rows of an ad that was copied before and is no longer ours | A ruling on P5; Digital ops can say how often an ad is renamed away from a piece's code. Unsure |
| P-Q3 | "Completed in the last `paid_restate_days` days" (P2) (Approved, 18 December 2026) | No completion date is stored (3.1 has `state` and `end_date`) | **Assumption:** Read from the campaign's end date: a completed campaign stays ours while `end_date` is on or after today less `paid_restate_days` | A `completed_on` column written by the sheet reader when the state turns Completed | A ruling on P2, or a column in 3.1. Fairly sure: a campaign completes on or soon after its end date |
| P-Q4 | complete_to on a platform where no account carries one of our ads (P6) (Approved, 18 December 2026) | "never later than the latest date that has rows for each account that carries one of our ads" | **Assumption:** No cap: the newest load's Jakarta day less `paid_lag_days`, so a piece marked Boosted with no ad becomes `boosted with no ad` once the day is covered (M4), not `paid not yet in` for ever | Leave complete_to empty on that platform | A ruling on P6. Fairly sure |
| P-Q5 | P7 when the matched ad has no set-up code, or the boosted piece has no paid line number (Approved, 18 December 2026) | P7: "whose set-up code is not one of the codes of the piece's paid line" | **Assumption:** No `boost_mismatch`: an ad with no set-up code is already in unmatched_ads ("no set-up code"), and a piece whose line is unknown already has `boost_paid_line_unknown`. The detail names the ad and the code: "ad <id>, piece not marked Boosted" (as the seed) or "ad <id>, set-up code <code> is not a code of paid line <n>" | Raise `boost_mismatch` in both cases too | A ruling on P7. Fairly sure |
| P-Q6 | "Once at the first check of the day in any case" (P1) (Approved, 18 December 2026) | P1 | **Assumption:** A run copies when `paid_loads` shows no copy yet that Jakarta day, so a first check that fails is made again at the next one; the detail says "copied again: first copy of the day" | Copy only on the 06:30 run | A ruling on P1. Sure |
| P-Q7 | No successful load in `v_load_log` at all (P1, P6) (Approved, 18 December 2026) | Silent | **Assumption:** Skipped, "skipped: no successful load in the load log yet": complete_to cannot be dated without a load | Copy the rows anyway, with complete_to empty | A ruling on P1. Sure: Ian's load runs every morning |
| P-Q8 | The subject of `paid_copy_failed` (P8, part 8) (Approved, 18 December 2026) | Part 8: the subject is "a content code, set-up code, ad id or sheet row" | **Assumption:** The ad id when one ad cannot be written (its campaign as mp_code); `TikTok` or `Meta` when a platform's complete_to cannot be worked out; `paid views` when the views cannot be read (no campaign). Needs attention sends all three to Ian (migration 006) | One subject per platform for a failed read | A ruling on part 8's subjects. Fairly sure |
| P-Q9 | An ad of ours whose rows are all Facebook placement (P4) (Approved, 18 December 2026) | "Unmatched and code unknown ads in our campaigns go to unmatched_ads" | **Assumption:** Not put in unmatched_ads: its rows are `facebook placement`, never counted, so its name needs no fixing for the report (as the seed's model). An ad with Instagram rows as well is judged on its name as usual | Put it in unmatched_ads by its name like any other ad | A ruling on P4. Fairly sure |

A note, not an assumption (the spec is clear; the seed differs):

| # | Point | Spec says | Built | The seed | What would settle it |
|---|---|---|---|---|---|
| P-N1 | `paid_ad_daily.ad_name` of a renamed ad (Approved, 18 December 2026) | 3.7: "ad_name, campaign_name: As loaded" | As loaded, each row its own name. tt-ad-1001's rows of 8 and 9 January keep "C001 draft boost" | `test/seed/test-campaign.json` holds the latest name on every row of the ad | The build manager makes the seed as 3.7 says (`make_fixtures.py`), or changes 3.7 to "the latest name". No screen reads `paid_ad_daily.ad_name` (`v_piece_ads` does not), so no figure depends on it |

What the step built, rule by rule (code change or as built):

| Rule | |
|---|---|
| P1 (copy after a new successful load, any source; once a day in any case; otherwise "skipped: no new load") | Code change (new). Assumptions P-Q6, P-Q7 |
| P2 (the two patterns, first match, any capital letters; ours by content code, set-up code from `paid_line_codes` of our campaigns whatever the workbook version, or DP code; our campaigns) | Code change (new). Assumptions P-Q1, P-Q3. The view is first sieved in the database by the three code lists, as it holds every Mayora ad |
| P3 (the latest name decides the content code for every day of the ad) | Code change (new) |
| P4 (match states; unmatched_ads with its three reasons; a matched ad with no set-up code still counts) | Code change (new). Assumption P-Q9 |
| P5 (every day of every ad again, one transaction per ad; a duplicated key kept once, latest `loaded_at`, `duplicate_rows`, issue `duplicate_paid_rows`) | Code change (new). Each ad is a savepoint inside the job's transaction. The issue's subject is "<ad id>, <day in full>", as issue 23 of the known totals |
| P6 (complete_to, has_views_1s, has_placement) | Code change (new). Assumption P-Q4. The cap reads all rows of each account that carries one of our ads; has_views_1s and has_placement stay true once true ("True once", 3.8) |
| P7 (boost_mismatch against every code of the piece's paid line, spec 0.9) | Code change (new). Assumption P-Q5 |
| P8 (nothing changed for that ad or platform; `paid_copy_failed`) | Code change (new). Assumption P-Q8. Each read of the views runs on its own savepoint's handle, so a failed read leaves the job's transaction usable and the issue is written |
| 3.7 (placement `''` for null or nothing; Meta values compared without capital letters: stored in lower case; ad_name and campaign_name as loaded) | Code change (new). Note P-N1 |
| 3.8, 3.9 (paid_loads; unmatched_ads, resolved when a later copy finds the ad matched; rows marked `is_test_data` never touched) | Code change (new) |
| Part 8 (the copier closes its own issues of our campaigns that did not come up again; none after a failure) | Code change (new) |
| G15 (a test campaign is not ours) | Code change (new) |
| G9, G12, G17 point 4 (lock, job_runs, then the merge) | As built (`lib/jobs/run.ts`); the job is now registered in `lib/jobs/index.ts` (code change) |
| G10 (run twice) | As built by P5: a second run with the same views is skipped; a second copy of the same views leaves the same rows but their copy times |
| `test/db/run.sh` section 5 (the paid copier no longer logs "not built yet"; without the paid views it fails, raises `paid_copy_failed` and starts no merge) | Code change |

## Step 4b-2, the merge (Thalia's Claude, 18 December 2026)

Same branch as 4b-1, `claude/wonderful-bohr-2vapol` (it holds the 2h-6 branch). Built from spec part 7 and guide
H4: `lib/jobs/merge.ts`. The nightly checks C1 to C7 (M14, part 14.2) are step 4b-5 and are not built here, so issue
26 is not raised yet. Status: **Ruled, 18 December 2026**: Abhishek, "yes to M-Q1 to M-Q7" (Change log rows 120
and 122): all seven are ruled as built; no code change. Before the ruling each point below was an **assumption** of
Thalia's Claude, written here when it was chosen. None
changes a figure in `test/KNOWN-TOTALS.md`: piece_daily (75 rows) and campaign_daily (10 days) equal the seed's in
every column, sections 2, 3, 4 and 7 match, open issues are exactly 1 to 25 after the three mornings, and sections
1 to 8 still match, so none was put to Abhishek before building.

| # | Point | Spec says | Assumption built | Other option | What would settle it |
|---|---|---|---|---|---|
| M-Q1 | Which completed campaigns are rebuilt (part 7) (Ruled, 18 December 2026) | "plus any completed campaign whose inputs changed since its last merge" | **Assumption:** A completed campaign is rebuilt while its end date is within `paid_restate_days` (the window in which the paid copier still copies its ads, 4b-1 P-Q3); the sheet reader no longer reads it (4.1), so nothing else can change it | Keep a mark of each campaign's inputs (newest copy or reading) and rebuild only when it moved | A ruling on part 7. Fairly sure: it rebuilds a few campaigns more than needed, never fewer |
| M-Q2 | The subject and detail of `organic_below_zero` (M4, part 8) (Ruled, 18 December 2026) | "issue organic_below_zero"; issue 25 reads "KC-2701-902-C005 (12 January 2027)" | **Assumption:** Subject the content code; detail the first day the piece is in `check`, in full ("12 January 2027"). One issue per piece, however many days | One issue per piece and day | A ruling on part 8. Sure for one day (the known totals); fairly sure for several |
| M-Q3 | A reading with some engagement fields empty (M5) (Ruled, 18 December 2026) | "TikTok likes + comments + shares + saves; Instagram likes + comments" | **Assumption:** An empty field counts as nothing; all empty: the total is empty. Likes hidden still leaves the piece out of every engagement figure | The whole total empty when any field is empty | A ruling on M5; the real-link test (2i-2) shows which fields Apify leaves empty. Fairly sure |
| M-Q4 | An ad row with an empty paid field (M4, M5) (Ruled, 18 December 2026) | "the sum of views_1s to date" | **Assumption:** An empty field adds 0, as the reference model does (`make_fixtures.py`). Before Ian's fields this would give 0 paid views, but the split stays off until step 4b-4, so no screen shows it | Leave the paid figure empty while any row lacks the field | A ruling on M4. Sure while 4b-4 waits for the new fields |
| M-Q5 | Which matched ads make a piece "with a matched ad" (M4, M10) (Ruled, 18 December 2026) | "A TikTok piece takes TikTok ad rows ...; an Instagram piece takes Meta rows" (for the sums) | **Assumption:** Only matched ads on the piece's own platform (Meta: Instagram placement) make it boosted for M4's states and for M10's `paid_complete`. The reference model counts a matched ad on any platform; the fixtures have none on another platform, so nothing differs | Any matched ad, on any platform | A ruling on M4. Fairly sure: a code on the other platform's ad is a naming fault, which P7 and Needs attention already show |
| M-Q6 | The subject and detail of `merge_failed` (M12, part 8) (Ruled, 18 December 2026) | "issue merge_failed with its time" | **Assumption:** Subject the campaign's MP code; detail the day, the time in WIB and the error (no address or secret, G8). Needs attention sends it to the Build team (migration 006) | Subject the time | A ruling on part 8. Sure |
| M-Q7 | Which of its issues the merge closes (part 8) (Ruled, 18 December 2026) | "a job closes its own issues when they no longer come up" | **Assumption:** For each campaign rebuilt, the merge closes its open `boosted_no_ad`, `organic_below_zero` and `merge_failed` that did not come up again. `data_check_failed`, also raised by the merge, is left to the checks of step 4b-5, which raise and close it | Close every open issue the merge raised, `data_check_failed` included | Step 4b-5 settles it when the checks are built. Sure for now |

What the step built, rule by rule (code change or as built):

| Rule | |
|---|---|
| Part 7 head (which campaigns; one transaction per campaign; a merge asked for while one runs runs again) | Code change (new), one savepoint per campaign. Assumption M-Q1. The rerun is as built (`lib/jobs/run.ts`, G17 point 5) |
| M1 (the last reading date; nothing before the first reading) | Code change (new) |
| M2 (piece rows from the posting day to the earlier of the last reading date and the stop date; a dropped piece stops the day before; campaign rows from the start date, to the end date once completed) | Code change (new) |
| M3 (total views; screenshot views from day 7 and day 14; a story never has views) | Code change (new) |
| M4 (the five paid states; split off, day not covered, Meta without placement; `boosted_no_ad`, `check` and `organic_below_zero`; no total, no parts) | Code change (new). Assumptions M-Q2, M-Q4, M-Q5 |
| M5 (engagements total, paid, organic; notes; likes hidden) | Code change (new). Assumption M-Q3 |
| M6 (creator cost spread from the posting day to the campaign's last day) | Code change (new) |
| M7, M8, M9, M10, M13 (rates, costs per view, pace, sums the SQL way, organic share, `paid_complete`) | Code change (new). Pace is "on pace" within the band, both ends included (0.90 and 1.10) |
| M11 (`checked` from weekly_checks, Monday to Sunday) | Code change (new) |
| M12 (a failed campaign keeps its last good rows; `merge_failed`) | Code change (new). Assumption M-Q6 |
| M14 (checks C1 to C7) | Not built: step 4b-5 |
| Part 8 (the merge closes its own issues) | Code change (new). Assumption M-Q7 |
| G15 (a test campaign is never rebuilt) | Code change (new) |
| G9, G12, G17 (lock, job_runs, started after the fetcher, the paid copier and a Refresh) | As built (`lib/jobs/run.ts`); the merge is now registered in `lib/jobs/index.ts` (code change) |
| G10 (run twice) | As built by the delete and insert per campaign: a second merge leaves the same rows |
| `test/db/run.sh` section 5 (the merge no longer logs "not built yet"); section 8 (the merge after the fetcher and after each copy, against the seed and KNOWN-TOTALS sections 2 to 4 and 7, with `test/fixtures/settings.json`: split on) | Code change |

## Step 4b-5, the nightly accuracy checks (Thalia's Claude, 18 December 2026)

Same branch as 4b-1 and 4b-2, `claude/wonderful-bohr-2vapol`, started before 4b-3 merged, as its checklist row allows.
Built from spec part 14.2, rule M14 and guide H5: `lib/jobs/checks.ts`, the checks as one pure function
(`nightlyChecks`) over a state read from the stored rows, run at the end of the merge for each campaign rebuilt.
Status: **Ruled, 18 December 2026**: Abhishek, "yes, approve C-Q1 to C-Q7 and merge today" (Change log rows 128
and 130): all seven are ruled as built; no code change; merged into main the same day (86ef1cf). Before the ruling
each point below was an **assumption** of Thalia's Claude, written here when it was chosen. None changes a figure in
`test/KNOWN-TOTALS.md`: section 6 (C3 on each morning: 80.0%, 70.0%, 87.5%; the rest pass), all seven cases of
`test/fixtures/check-cases.json`, issue 26 and open issues 1 to 26 all match, and sections 1 to 8 still match, so none
was put to Abhishek before building.

| # | Point | Spec says | Assumption built | Other option | What would settle it |
|---|---|---|---|---|---|
| C-Q1 | C3's "due" for one campaign (Ruled, 18 December 2026) | "Due: the links sent that night (`fetch_runs.links_sent`, the last attempt per platform)"; C3 is one issue per campaign. `fetch_runs` holds every campaign's links together, with no campaign | **Assumption:** Due is the campaign's own links due that night by the fetcher's rule (spec 5.1: matched, link ok, posted by the reading date, not dropped, within the stop date, a format sent), counted after the sheet reader; the reading date is the newest in `fetch_runs`. With one campaign it equals `links_sent` (10, 10 and 8 on the three mornings) | `links_sent` as written, which with two campaigns compares one campaign's readings with every campaign's links | A ruling on 14.2; or `fetch_runs` gaining a count per campaign. Fairly sure it is the intent |
| C-Q2 | C4 when `v_paid_source` cannot be read (Ruled, 18 December 2026) | Silent | **Assumption:** C4 is not worked out that night: no C4 issue is raised or closed, and the merge goes on (the paid copier raises `paid_copy_failed` for Ian). The view is read on its own savepoint's handle, so a failed read cannot stop the merge | Raise a C4 issue saying the view could not be read | A ruling on 14.2. Fairly sure |
| C-Q3 | C5 before the first paid copy (no `complete_to` yet) (Ruled, 18 December 2026) | "fires when `complete_to` is more than 2 days before today" | **Assumption:** Does not fire: there is no date to be late. On the first live morning the copier sets it from 06:30 | Fire, saying no paid figures are loaded | A ruling on 14.2. Fairly sure |
| C-Q4 | C3's urgency from one night to the next (Ruled, 18 December 2026) | "Only C3 can be urgent"; "its detail updated each night" | **Assumption:** The urgency follows the newest night too: a night at 70% or above makes an open C3 not urgent again (the shared issue code otherwise keeps an issue urgent once it was) | Urgent stays until the issue closes | A ruling on 14.2. Sure |
| C-Q5 | Which ads are "the campaign's ads" in C4 (Ruled, 18 December 2026) | "Per platform, the campaign's ads" | **Assumption:** The ads of `paid_ad_daily` whose content code is one of the campaign's pieces, whose set-up code is one of its `paid_line_codes`, or whose campaign name carries its DP code (the paid copier's P2), every placement and match state; so Meta's sum includes the Facebook rows (Rp 12,000,000 in the known totals) | Matched ads only | A ruling on 14.2. Sure for the known totals; fairly sure in general |
| C-Q6 | C7 when a piece's day 7 and day 14 both differ (Ruled, 18 December 2026) | "one issue per piece" is said for C2, not C7; the subject is `C7 <content code>` | **Assumption:** One issue per piece, the day 7 difference kept | Two issues, one per day, with the day in the subject | A ruling on 14.2. Fairly sure |
| C-Q7 | An empty plays, impressions or 6-second field in C6 (Ruled, 18 December 2026) | Silent | **Assumption:** Counts as 0, as the reference model does (`make_fixtures.py`). Today both platforms load plays started (2d-2), so a piece with 6-second views and no plays would fire, which is what C6 is for | Leave a piece with any empty field out of C6 | A ruling on 14.2; Ian's loader keeps the fields filled. Fairly sure |

What the step built, rule by rule (code change or as built):

| Rule | |
|---|---|
| M14 (the checks at the end of the merge, for each campaign rebuilt, inside its savepoint) | Code change (new): `runChecks` is called from `lib/jobs/merge.ts` |
| 14.2 C1 (every day with impressions; empty parts as 0) | Code change (new) |
| 14.2 C2 (fetched readings with views, other post left out, against the previous one across a failed read; the newest fall; one issue per piece) | Code change (new) |
| 14.2 C3 (the newest reading date; below 90%, urgent below 70%; one issue per campaign, its detail updated) | Code change (new). Assumptions C-Q1, C-Q4 |
| 14.2 C4 (per platform, spend to `complete_to`, one row per key on both sides) | Code change (new). Assumptions C-Q2, C-Q5 |
| 14.2 C5 (live campaign with a boosted piece on the platform; more than 2 days late) | Code change (new). Assumption C-Q3. "A boosted piece" is the merge's (M-Q5: boosted, or a matched ad on its own platform) |
| 14.2 C6 (plays against impressions first, then 6-second against plays; Facebook rows left out) | Code change (new). Assumption C-Q7 |
| 14.2 C7 (day 7 and day 14 screenshots against a fetched reading of the same day; gap relative to the fetched figure; information) | Code change (new). Assumption C-Q6 |
| Part 8 (a check that passes on a later night closes its issue) | Code change (new); C4 is left as it was when not worked out (C-Q2) |
| Who acts (Thalia; Ian for C4 and C5; C7 information) | As built (migration 005, checked by test:db section 3) |
| M-Q7 (the merge leaves `data_check_failed` to the checks) | As built |
| G15 (a test campaign is never checked) | As built: the checks run only for the campaigns the merge rebuilds |
| `test/db/paid-copier.ts` (section 8: C3 by morning, issue 26, open issues 1 to 26, the seven cases through the jobs) and `test/unit/checks.test.ts` (10) | Code change |

## Step 4b-4, the settings command (Thalia's Claude, 18 December 2026)

Branch `claude/wonderful-bohr-2vapol`, from main 21028da. Abhishek's option 1 with A1 to A5 (Change log rows 132,
134, 136): spec part 2 says an admin changes the settings on the site, every change in `audit_log`, but no settings
screen exists, so `npm run setting -- <key> <value>` (`lib/settings-command.ts`, `scripts/set-setting.ts`) does it from
the VPS through `scripts/vps/set-setting.sh` (guide F7). Status: **Ruled, 18 December 2026**: Abhishek, "yes, approve S-Q1 to S-Q5" (Change log rows 138 and 140): every assumption stands as built, no code change.
Where the spec is silent the code had to do something, so each point below is an **assumption** of Thalia's Claude,
not a rule: it holds only until the build manager rules, and a different ruling means a code change. Each was written
here when it was chosen. None changes a figure in `test/KNOWN-TOTALS.md` (no default changes; test:db sets
`split_on` and sets it back), so none was put to Abhishek before building.

| # | Point | Spec says | Assumption built | Other option | What would settle it |
|---|---|---|---|---|---|
| S-Q1 | The values `instagram_views_field` accepts (Ruled, 18 December 2026) | Part 2: default `videoPlayCount`; "Step 2i-3 may change it to `igPlayCount`" | **Assumption:** Only those two, in any capital letters, stored as written in the spec | Any text | A ruling on part 2; 2i-3 settles which is used. Sure |
| S-Q2 | The range of `paid_lag_days` and `paid_restate_days` (Ruled, 18 December 2026) | Part 2: defaults 1 and 14; no range | **Assumption:** Whole numbers, 0 to 14 for the lag (the loader rewrites 14 days, O3) and 0 to 90 for the restate window | No upper limit | A ruling on part 2. Fairly sure |
| S-Q3 | `transparent_clients` through the command (Ruled, 18 December 2026) | Part 2 lists it with the six; it is changed on the Brand team page (4c-2), which keeps the same audit line | **Assumption:** Accepted, as the whole list of names (cleaned and sorted, as the page stores it), only of clients that have a campaign, as the page allows; the Brand team page stays the usual way | Leave it out of the command | A ruling on part 2. Fairly sure |
| S-Q4 | The same value again (Ruled, 18 December 2026) | Silent | **Assumption:** Changes nothing and writes no audit line; the command says "already ..." | Write an audit line every time | A ruling on part 2. Sure |
| S-Q5 | Which copy the command changes, and who ran it (Ruled, 18 December 2026) | A1 (approved): email 'vps: <user who ran it>' | **Assumption:** The wrapper takes the copy (`test` or `live`) and its own settings file, and refuses if that file's `APP_ENV` is not the copy's (`test`; `production` for live). Run with `sudo -u kolreport`, the person is sudo's `SUDO_USER` (`vps: ian`), not the site's own user | A copy chosen by the checkout only | A ruling on guide F7. Sure |

What the step built, rule by rule (code change or as built):

| Rule | |
|---|---|
| Part 2 (the six settings; an admin changes them, every change in `audit_log`) | Code change (new): the command, from the VPS, as there is no settings screen (option 1). Defaults as built (migration 001) |
| A1 (audit line: 'vps: <user>', 'setting <key>', old and new value) | Code change (new). Assumption S-Q5 for the user |
| A2 to A5 (when and where Ian runs it; TikTok only until 2d-5; the one-piece check; Who and Day) | As approved: the sheet and guide F7 carry them; no code |
| M4 (`split_on` read by the merge on each run) | As built: a change takes effect at the next merge, with no restart |
| `test/db/run.sh` section 5 (the wrapper on the test schema: set, same value again, three refusals, unknown client, wrong copy, set back) and `test/unit/settings-command.test.ts` (7) | Code change |

## Step T-16, campaigns never read (Thalia's Claude, 29 December 2026)

Branch `claude/sweet-wright-4p1c52`, from main 3682cd1. T16-Q1 to Q6 were ruled by Thalia before building ("suggestion
ok" to each, 29 December 2026). T16-A1 to A3 were assumptions of Thalia's Claude, chosen while building; Thalia accepted
all three on 29 December 2026 ("accept" to each). None changes a figure in `test/KNOWN-TOTALS.md`.

| # | Point | The row or the spec says | Built | Other option | What would settle it |
|---|---|---|---|---|---|
| T16-Q1 | When the issues of a campaign never stored close (Ruled) | Part 8: when they no longer come up; 4.5: after a good read | After every run (4.5, spec 0.16). A stored campaign cancelled in LinkTrace is left to T-20 | Leave them open | Settled |
| T16-Q2 | Thirteen campaigns with no sheet linked (Ruled) | "Show the issues" | One line with every code; a sheet not read keeps its own line | One line each | Settled |
| T16-Q3 | What names a campaign not stored (Ruled) | Silent | Its code only, for now | Store its title | Settled |
| T16-Q4 | Finding 13, "every ad matched to a piece" (Ruled) | Proposed only | Reworded: "no unmatched ad listed", with a line on ads that carry none of our codes | Leave it | Settled |
| T16-Q5 | T-15's note on LinkTrace's placements in the job's detail (Ruled) | T-15: "paid lines from Pieces AD (LinkTrace's placements could not be read)" | Not on this branch, which has no such note. To be reworded when T-15 and T-16 meet: "LinkTrace's ad placements could not be read, so planned paid lines come from the workbook" | Leave it | The second of the two merges |
| T16-Q6 | The detail of each source that loaded (Ruled) | The row names each job's line only | Admins only, as before | All staff | Settled |
| T16-A1 | The strip below all clients (Ruled, Thalia, 29 December 2026) | Silent | The live campaigns chosen, as before | LinkTrace's whole count at every level | Settled |
| T16-A2 | Completed campaigns in the strip's count (Ruled, Thalia, 29 December 2026) | "LinkTrace's live campaigns" | Not counted, as the reader skips them on purpose (4.1) | Count them, so the strip could never be green | Settled |
| T16-A3 | Masking when shown, not when stored (Ruled, Thalia, 29 December 2026) | G8: logs never hold a key or a database address | The jobs still mask a full database address when they store; everything else is masked on the screen, so older lines are covered | Mask both | Settled |

## Step T-18, what the ad load carries (Thalia's Claude, 29 December 2026)

Branch `claude/eloquent-hypatia-9zw0d0`, from main 3682cd1. The first ten points were put to Thalia with an example before
building, A5 and A6 after it; all twelve are **ruled as suggested, 29 December 2026**. In the examples, C007 is an invented Instagram piece, boosted
and marked as set up on 4 January 2027, whose Meta ad carries none of our codes; paid figures arrive one day later.

| # | Point | Spec says | Built, with an example | Other option | What would settle it |
|---|---|---|---|---|---|
| T18-Q1 | What is enough to set a mark (Ruled, Thalia) | 3.8: "one day of this platform", "once Meta rows carry a placement" | Any one row of the platform, of any account and any day. Another brand's Meta row of 27 December 2026 with placement "instagram" sets it; C007 raises `boosted_no_ad` on 5 January | Only rows of the last 14 days: with no newer row the mark is not set after about 10 January (a new rule) | Settled |
| T18-Q2 | A mark once true (Ruled, Thalia) | 3.8: "True once" | Stays true. The load of 7 January has no placement: C007's alert stays open. How it works does not warn that the field stopped | Work it out at every copy: C007 goes back to `paid not yet in` and its alert closes | Settled |
| T18-Q3 | Days already past (Ruled, Thalia) | Part 7: the merge rebuilds every day | They change too, from the set-up day to the last covered day. Live from the evening of 8 January: on 9 January C007's days from 4 January change; its total views do not | Only new days change (needs a stored start date) | Settled |
| T18-Q4 | How often it is asked (Ruled, Thalia) | Silent | Until the mark is true, stopping at the first row found: asked on 5 January, not on 6 January | At every copy | Settled |
| T18-Q5 | The brand team's words (Ruled, Thalia) | Silent | The brand team sees "Paid not matched" and "no ad found" on such a piece in place of "Paid not yet in" and "not yet in", as TikTok pieces already show | Keep the old words on the brand's screen only | Settled |
| T18-Q6 | A correctly named ad with no Instagram row (Ruled, Thalia; **left to T-19**) | M4: "no matched ad at all"; M5 counts Instagram placement only | Not changed. An ad that ran only on Threads from 4 to 6 January gives `boosted_no_ad` although its name is right. It could already happen once the mark was true | Hold T-18 until T-19 is ruled | T-19, the Meta placements rule |
| T18-A1 | A zero in `views_1s` (Ruled, Thalia) | "filled" | Filled: a row of 4 January with 0 plays started sets the mark. An empty cell does not | Only above zero | Settled |
| T18-A2 | Which placements count for the mark (Ruled, Thalia) | "a placement" | Any text: rows that all say "facebook" set it. Spaces only are nothing | Only "instagram" | Settled |
| T18-A3 | `has_placement` of TikTok (Ruled, Thalia) | "Meta rows" | Never asked, stays no (KNOWN-TOTALS section 1) | Ask TikTok too: always no | Settled |
| T18-A4 | The question cannot be read (Ruled, Thalia) | P8 | As any failure on a platform: on 6 January the Meta question fails, Ian gets `paid_copy_failed`, Meta stays complete to 4 January, TikTok goes on; the next copy repairs it | Go on without the mark, and tell nobody | Settled |
| T18-A5 | A view without the column (Ruled, Thalia, after building) | Silent | The answer is "no", not a failed read: the 15 column view before step 2d-3 has no placement column, the copy still works and Ian gets no alert | A failed read: `paid_copy_failed` at each copy until the view is renewed | Settled |
| T18-A6 | Going back to the version before (Ruled, Thalia, after building) | 3.8: "True once" | A mark already set is not cleared: live on 5 January and taken back on 6 January, C007 keeps its alert | Also clear the marks by hand with one line of SQL | Settled |

| Rule | |
|---|---|
| 3.8, P6 (the two marks) | Code change: `lib/jobs/paid-copier.ts` (`carries`) |
| M4, part 8 (`boosted_no_ad`), How it works | As built: no change in `lib/jobs/merge.ts` and `lib/attention.ts` |
| `test/db/run.sh` section 8, six checks named T-18 | New |

## Step T-21, wrong words (Thalia's Claude, 29 December 2026)

Branch `claude/relaxed-hypatia-mwzrqx`, from main 3682cd1. Words only. Q1 to Q8 and A1 to A7 of the plan were accepted
by Thalia before building (29 December 2026). The points below came up while building; Thalia accepted all three on 29
December 2026 ("accept all three"). The button's name is still to be read on LinkTrace's screen. None changes a figure in `test/KNOWN-TOTALS.md`; one line of words in its section 8 follows the screen.

| # | Point | Built | Other option | What would settle it |
|---|---|---|---|---|
| T21-B1 | The name of LinkTrace's button (Ruled, Thalia, 29 December 2026) | "Refresh from the sheet", as the runbook and Change log row 186; an older note says "Update from the sheet" | Words that name no button | Anyone who opens a campaign in LinkTrace and reads the button |
| T21-B2 | A comment in `lib/jobs/sheet-plan.ts` with the old button name, not in the plan (Ruled, Thalia, 29 December 2026) | Changed too | Leave it | Settled |
| T21-B3 | "Link differs from LinkTrace" (Ruled, Thalia, 29 December 2026) | Keeps its old words, because step T-20 rewords it | Change it here too | Settled |

**Merging with steps T-15 to T-18 and T-20** (tried in a local copy on 29 December 2026, T-21 last). Besides keeping both
sides in the documents, two points by hand with T-20: in `lib/attention.ts` take T-20's lines for `unreadable_cell` and
`link_differs` and this step's line for `link_only_in_sheet`; in part 8 of the specification write "Refresh from the
sheet in LinkTrace" in the row `link_only_in_sheet`, which T-20 splits off.

## Step T-19, report fix 5: weekly check and Apify fields (Thalia's Claude, 29 December 2026)

Branch `claude/exciting-lovelace-cbtt00`, from main 3682cd1. Parts 1 and 2 of the row; Abhishek ruled what to do, and
Thalia answered Q1 to Q8 before building, on 29 December 2026 ("as suggested" to each). None changes a figure in
`test/KNOWN-TOTALS.md`.

| # | Point | The row or the spec says | Built | Other option | What would settle it |
|---|---|---|---|---|---|
| T19-Q1 | The Monday job in How it works (Ruled, Thalia) | T-19: hide it everywhere | Hidden too | Keep the row | Settled |
| T19-Q2 | How to undo the hiding (Ruled, Thalia) | T-19: easy to undo | One word in the code, `lib/weekly-check.ts` | A database setting | Settled |
| T19-Q3 | Two Instagram play counts (Ruled, Thalia) | T-19: only the fields the report uses | Both kept, as the setting can choose either | Only the one in use | Settled |
| T19-Q4 | The field list (Ruled, Thalia) | T-19: list it first | As spec 3.5 | | Settled |
| T19-Q5 | The invented test data (Ruled, Thalia) | Silent | The seed's `raw` is trimmed too; the invented Apify answers stay full | Compare without `raw` | Settled |
| T19-Q6 | Which stored rows (Ruled, Thalia) | T-19: rows already stored | Every reading of a real campaign, live and test; the invented campaign left alone (G15) | Also the invented one | Settled |
| T19-Q7 | The backup (Ruled, Thalia) | T-19: a backup first | Asfa dumps `post_readings` only, and deletes the file after 7 days | Keep it longer | Settled |
| T19-Q8 | A quiet ad account, part 3 (Ruled, Thalia) | T-19: stop if there is no log per account | Not built. Columns asked of Ian: `run_id, source, platform, account_id, date, status (loaded, held back, failed), rows_written, finished_at`; a missing row counts as not loaded | | Ian's log (T-12) |
| T19-A1 | The corner of the first tile (Ruled, Thalia, after building) | T-19: hide the mark | Shows its usual label, "Target", "No target" or "vs planned", as the code already did for a checked week | An empty corner | Settled |
| T19-A2 | A list or an object under a kept name (Ruled, Thalia, after building) | Silent | Dropped: only single values are kept | Keep it as it came | Settled |
| T19-A3 | The script while the fetcher runs, and a reading with no piece (Ruled, Thalia, after building) | Silent | It stops while the fetcher runs; a reading with no piece is counted and left alone, as its platform is not known | Trim by the shape of the answer | Settled |
| T19-A4 | The screen check's count of Needs attention lines (Ruled, Thalia, after building) | T-19: a known total that must change is asked first | `test/screens/check-screens.py` expects 28, not 29, as the "not checked" line is hidden. `test/KNOWN-TOTALS.md` never held this count | Keep 29 and let the check fail | Settled |

**Merging with steps T-15 to T-18, T-20 and T-21** (tried on 29 December 2026 in local copies, T-19 with one branch at a
time; unit tests, typecheck and test:db pass with each; all together not tried). In every one keep both sides of the
three documents. With T-15, T-18 and T-20 nothing else is by hand. For the others:

| With | By hand |
|---|---|
| T-16 | `lib/dashboard.ts`: take T-16's block of the run strip and Needs attention, and add `weeklyCheck` as the last value given to `loadAttention` |
| T-17 | `app/how/page.tsx`: keep both imports |
| T-21 | Keep both imports in `app/how/page.tsx` and `lib/dashboard.ts`, and in the first lines of `lib/jobs/fetcher.ts` T-21's words on the check's times with T-19's on the stored fields. In How it works, T-21's row for KOL operations becomes `["KOL operations", "LinkTrace", "Decides each boost in LinkTrace"]`, followed by `...weeklyCheckJob()` |

**Not covered.** Supabase's daily backups keep the old rows until they roll off, and Apify's own copy of each answer
was not looked at. Whiteboard v0.3 still says the full answer is kept: the build manager's to change.

## Step T-15, the boost from LinkTrace (Thalia's Claude, 29 December 2026)

Branch `claude/loving-planck-vuq88z`, from main 3682cd1. LinkTrace's code was read only (netlink-code-site 44500ec,
migration 020) to confirm the columns. Status: **Ruled, 29 December 2026**: Thalia, "yes accept all three"
(T15-Q2, Q3 and Q5, which were assumptions); T15-Q1 and Q4 were ruled before building. None changes a figure in `test/KNOWN-TOTALS.md`.
Refreshed from main 0e1575f on 30 December 2026 (T-16, T-18, T-19 and T-21 live): rule P6 as in main, P7 as on this
branch, and the placement note in the words of T16-Q5. No other text of either side changed.

| # | Point | Row T-15 says | Built | Other option | What would settle it |
|---|---|---|---|---|---|
| T15-Q1 | No decision yet in LinkTrace, and an older workbook's AB says Yes (Ruled, Thalia, 29 December 2026) | Read boosted from the view, not the workbook | AB stands until someone decides; v0.9 never falls back | Not boosted | Settled |
| T15-Q2 | Which one line is shown when a piece has several placements (Ruled, Thalia, 29 December 2026) | Silent | the latest answered "the plan changed", else AD's when the piece is placed there, else the latest placed. Every line is accepted for its ads, and the latest end date gives the stop date (ruled, Thalia, 29 December 2026) | The latest placed always | Settled |
| T15-Q3 | LinkTrace's planned rows in the paid line's own code (Ruled, Thalia, 29 December 2026) | Silent | they repeat Pieces AD as last recorded, so AD in the sheet stands; beside a real placement their line is accepted too | Treat them as placements | Settled |
| T15-Q4 | A placement answered "the plan changed" or "runs in both" on another line of this plan (Ruled, Thalia, 29 December 2026) | Take the paid line from the placement | The placement's line; "both" accepts AD's too. AD is kept, with no mismatch, only when the workbook does not hold the line | Keep AD | Settled |
| T15-Q5 | A tab behind for the boost code (Ruled, Thalia, 29 December 2026) | Compare AB | only the decision is compared, not the code (Pieces AC) | Compare both | Settled |
