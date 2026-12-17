# Questions for the build manager: where a build met a silent specification

Each builder's Claude lists here the readings it took where `docs/SPEC-DATA-JOBS.md` is silent or unclear, so that
Abhishek and the build manager can rule on them. A ruling is written into the specification by the build manager
(CLAUDE.md); this file then marks the point "Ruled, <date>: <answer>". Nothing here changes the specification by
itself.

## Step 2h-2, the sheet reader (Thalia's Claude, 17 December 2026)

Branch `claude/peaceful-mendel-esgscl`, commit `99e14e5`, with main (spec 0.7) merged in. Status: **waiting for
Abhishek** (to check on 18 December 2026), except point 2 and part C, which spec 0.7 settled the way they were built.
Every other point is an assumption built as written below. None changes a figure in `test/KNOWN-TOTALS.md`: the
invented campaign never meets points 1 and 4 to 15, and point 3 is the reading that matches it.

### A. Needs a ruling (each changes what people see)

**1. A date typed in a form the reader cannot read**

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

**3. Running twice and the run log**

| | |
|---|---|
| Spec says | G12: every run is logged in `job_runs` and the job's own log (`sheet_reads`). KNOWN-TOTALS section 5: a second run "changes no row of any table except `job_runs`" |
| The gap | The two disagree: a second run adds a `sheet_reads` row |
| Built | Every run is logged (G12). The run-twice check compares the plan tables and the issues, not the two run logs |
| Other option | Write no `sheet_reads` row when nothing changed; then the run strip would not show that the read happened |
| Suggested wording for section 5 | "changes no row of any table except `job_runs` and `sheet_reads`, which gain one row per run" |

**4. What "rows dropped" counts in `sheet_reads`**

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
