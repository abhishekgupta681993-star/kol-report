# KOL operations system build: board changes for version 0.4 (the build order and the social system)

Written 11 December 2026 by the build manager (work session), from `CHANGES-FOR-V0.4.md` (third issue, rulings 1 to 33), the files in `from-the-workshop-2026-12-10/` (workbook v0.5 blank and worked example, checked cell by cell with a script; column map v0.5; guide v0.5; report view v0.1; QC of 10 December; the five whiteboard pictures), the four version 0.3 specifications, `received/2026-12-10-supabase-public-schema-README.md`, the data team's replies on the drawing (`02-architecture-review.md`), `06-card-flow.md`, `03-task-list.md`, `04-sprints.md`, the drawing, and the code site's upload spec of 11 December (`11-code-site/07-build-spec-social-system.md`).

**Status: APPROVED 11 December 2026 and made on the board the same day** (the admin's answers: `05-change-list.md` rows 40 to 44; what was done: section 8 below). The drawing is not yet redrawn. Nobody is mentioned, invited or messaged. Days come only from the builders.

## 0. The promise, in the words the builders' guide and part 8 will carry

> **Nothing is dropped.** Every module (foundations, campaign management, content management, reporting, finance), every card and every done-test of version 0.3 stays in the build. **Only the order has changed:** reporting comes first and goes live on Friday 18 December 2026; campaign management follows it; content management follows that. Until those two modules exist, the campaign workbook upload and the entry screen give reporting what they would have given.

In this proposal no card is closed in modules 1 and 2. Three decision cards close only because v0.4 answers them (section 4.1).

## 1. Review: where the note is wrong, incomplete or harder than it looks

### 1.1 Wrong or self-contradicting (must be put right before building)
| # | What | Where | What is true, and the fix |
|---|---|---|---|
| W1 | **"Paid 1-second views" means two different figures.** Section 5's paid table says "impressions (= paid 1-second views)"; the arithmetic rule below it says organic = total less paid, "subtract the ad's video plays, not its impressions, and show impressions apart" | Note s.5 | Pick one. Recommended: paid 1-second views = the ad's video plays (the figure subtracted from the post's total), so organic + paid = total; the ad's impressions shown apart under their own name and never added. This is Q7 (section 2.6) |
| W2 | **A content code is made from the row number** (Pieces E = KC & "-C" & row less 4). Sorting, inserting or deleting a row in the shared Google Sheet renumbers every code below it, and the codes still "agree" with their rows, so done-test (b) as written would pass a file whose codes now point at other pieces | Workbook v0.5, Pieces E; note test (b) | KoLINKS must compare with the last upload, as the code site already does (its test C31): a code that now has another creator key, or whose row is empty, is refused, naming both rows. Added as done-test R27 |
| W3 | **Re-upload "replaces the plan, no history" (ruling 23)** contradicts version 0.3: part 4 s.6.1 (a second grid upload only adds creators, never removes one) and S16 / R22 (every change to planned views and engagements kept with its date and who) | Note ruling 23 against part 4 s.6.1 and part 6 s.12.1 | For reporting: replace, but keep an upload log (who, when, the file's link, rows added, changed, dropped). A plan row that disappears while it has a post link or figures is refused, not deleted. The Workshop states in v0.4 which rule governs once module 1 is built |
| W4 | **A live dashboard for the brand team** shows unchecked figures; version 0.3 says a client sees only checked reports, never an unchecked one (part 3 F13, F14; part 6 s.9, R13) | Rulings 9, 29 against part 6 s.9 | Needs a ruling (Q11, section 2.5): the recommendation keeps the checked weekly report as the record and labels the live view "live figures, not yet checked" |
| W5 | **Platforms.** Ruling 8 reads TikTok and Instagram only; version 0.3 reads X and Threads too (card 100, R19) | Ruling 8 against part 6 s.1 | Not dropped: X and Threads are deferred, kept in the build after reporting. Card 100 reworded to say so |
| W6 | **The reading's cells.** The QC names B262 to B264; the file and the column map have the heading in A262 and the reading in **B263 to B265** | QC, "still open" | The column map is right (checked in the file). The QC line is corrected by the Workshop |
| W7 | **Whiteboard page 29** still says Mayora's dashboard is "live from 1 January 2027"; page 27 sizes reach as "TikTok and Instagram together" (the workbook takes the larger of the two, Social plan N5 = MAX) and says "day 1 for an event" (the event flag was dropped) | Whiteboard Section 8 | The whiteboard is the master: the Workshop corrects these three lines |
| W8 | **The schema note counts 36 tables and lists 41** | `received/...schema-README.md` | Cosmetic, but it is a summary only: the current export is needed before any table is added (section 1.4) |

### 1.2 Incomplete (the note leaves the builder to guess)
| # | What is missing | Proposed |
|---|---|---|
| I1 | **The join key's letter case.** KOL grid B writes the platform as typed ("sample_mega_01 \| TikTok"); Discovery Y lower-cases it ("\| tiktok"); `social_account` stores the handle lower case without "@". The sheet's MATCH ignores case, the database does not | The upload lower-cases both halves of every key before matching; a test row in mixed case must match |
| I2 | **Which "plan" the dashboard reads.** The Report reads impressions against the target (Social plan N8) but organic and paid against the sums of the planned lines (J24:J31, J32:J61). In the worked example they differ (organic 2,257,000 against target 2,256,000; blended 11,282,000 against 11,280,000), and the workbook allows up to 10% between them (check F65) | The dashboard copies the Report row by row: row 26 on N8, rows 27 to 30 on the planned lines. Done-test R34 compares every row |
| I3 | **Where the shared sheet's blue columns come from.** With "download report" first, the shared sheet's blue columns stay empty, so its Digital ops tab, "pieces boosted per paid line" and the rating never fill | Digital operations works from the entry screen's names until the write-back. The team never types in blue cells |
| I4 | **Who masters the post link.** The code site records a post link from the file and refuses a later file whose link differs (code site spec, check 12); KoLINKS's entry screen is the master (note s.4.2) | KoLINKS is the master; the code site records a link only when the write-back puts it in the file. To confirm on both sides |
| I5 | **The Apify stop rule against "completed".** Version 0.3 stops reading when the campaign is set to completed; the note stops at a date. A boost may run past the stop date, and then organic = total less paid breaks | Q13 (section 2.3) |
| I6 | **The same day read twice.** On day 7 and day 14 there is an Apify reading and a typed screenshot | The screenshot wins for that day and carries its label; the Apify row is kept. Done-test R39 |
| I7 | **Instagram shares and saves.** Apify gives none (part 6 s.5); under rule R4 Instagram engagements read "incomplete" every day between screenshots, so the daily engagement curve is empty for Instagram | For the Workshop: either "incomplete" as now, or likes and comments shown daily with the label "likes and comments only" until the screenshot |
| I8 | **Day 3.** Version 0.3 counts the posting day as day 1; the note says "three days after posting" | Day 3 = posting date + 2, as in part 6 s.4.1; read in the morning run of posting date + 3 (a 06:00 reading belongs to the day before) |
| I9 | **File safety on upload.** The code site refuses macro files, oversized files and files that unzip past a limit (its C38); the note asks nothing of KoLINKS | The same checks on KoLINKS's upload |
| I10 | **"MP not live"** (test b) needs the code site's register. Ruling 18 (one database or two) is open | Release 1 checks against a test register seeded with the four invented codes; the live check follows ruling 18 |
| I11 | **Size groups and tiers.** The workbook's four size groups fold Mega+, Mega++, Mega+++ into Mega and Below Nano into Nano; its tier list spells "Mega +" with a space; the foundations spell "Mega+" | KoLINKS works out the tier from followers itself (part 3 s.4.2) and never reads the workbook's tier cell; the four size groups are a report grouping only |

### 1.3 Harder than it looks (each could miss 18 December)
| # | What | Why it is hard | What it needs |
|---|---|---|---|
| H1 | **Sign-in, roles and a hosted address are not built.** The data team's replies: every request runs as one seeded user; 6 old roles; row-level security on with no policies; no hosted test address; no scheduler | The note's "foundations only as far as reporting needs" hides cards 33, 34, 35, 93 and, for the brand team, 22 and 36. A brand team cannot sign in to a system with no sign-in and no brand wall | These cards join release 1 (section 3) |
| H2 | **Where it is hosted** (card 13) **and creator data outside Indonesia** (card 18) are still the admin's open decisions; the data team's documents name Supabase for tests only and Cloud SQL for live | Ruling 21 makes Supabase the live store in practice | The admin rules both before 18 December: recommended, Supabase as the live host for release 1, in a region the admin approves |
| H3 | **BigQuery by Monday 14 December** | Access to the BigQuery project, which ad accounts it holds, which fields, the accounts' time zone, and whether past creative names carry a content code. The first live campaign's ads exist only once its posts are boosted (around day 3 of the first posts, late December), so 14 December can only be tested on older ads named another way | Owed card O-a (section 4.3). Done-test R31 runs on test ads named in the pattern |
| H4 | **The stored campaign table, updated within the hour** | It must rebuild one row per piece per day whenever any feed lands, idempotently, without double counting a re-pulled day | A clear rule per feed: replace that day's rows for that source |
| H5 | **Apify daily** | Version 0.3 sized 2 to 4 reads per post in two weeks; daily reading to the stop date is roughly four to eight times as many reads (estimate from the read counts, not a quote). Instagram through Apify returned nothing in the first test (card 10) | The monthly cost is asked again on the daily basis (card 10). If Instagram cannot be read, Instagram organic comes only from the day 7 and day 14 screenshots |
| H6 | **"A 1-second view" is the report's definition, not the platforms'.** The public view count is used as the 1-second view on TikTok and Instagram; which Meta field counts as an Instagram paid 1-second view is not named | Two builders may pick two fields | The data team names the field per platform on card O-a; the admin confirms. Labelled as an assumption in the report until then |
| H7 | **Unmatched ads** need an owner and a place | An ad whose name does not parse would otherwise vanish from paid totals | A list for digital operations (done-test R32) |
| H8 | **Write-back into a shared Google Sheet** | The workbook lives as a Google Sheet; returning an .xlsx means the team re-imports it and loses the shared sheet. A real write-back writes the blue cells into each campaign's sheet through the Google Sheets connection, which needs access to every campaign folder | Q5 (section 2.2) |
| H9 | **Days.** No builder has given a day for anything (card 7). Six working days remain to 18 December, today included | Release 1 holds about fifteen cards | The builders give days on the release 1 cards by Monday 14 December, morning; the cut order is in section 3 |

### 1.4 The schema export: an ask through the admin
The note says to ask the data team for the current Supabase export. This session has no channel to the data team and does not message anyone. **Ask, through the admin:** the current public schema export of KoLINKS's Supabase (tables, columns, keys, row-level policies), and whether the code site writes into the same Supabase. Until it arrives, section 5 of the note is read against the 10 December summary only. Proposed as owed card O-b, and as a loose end.

### 1.5 The column map against the file (checked by script, both workbooks)
| Checked | Result |
|---|---|
| Eleven tab names; Flow A1 contains "version 0.5" | Match ("... version 0.5 (approved, 11 December 2026): the flow") |
| Header rows: Social plan 23, Discovery 4, KOL grid 22, Pieces 4, Quality check 4, Digital ops 4, Report 25 | Match; Discovery has 24 export columns A to X and the key in Y |
| Light blue (KoLINKS's cells) | Pieces X, Y, AB, AC, AD, AF to AI, rows 5 to 404; Report B10 to B14, D27, D28, D30, D31, D32, D37, D38, D39, D43, C, E, F, I of rows 47 to 57, E, F, G, J of rows 61 to 260, B263 to B265. Nothing else on any tab but the legend cells. Matches the column map |
| Formulas: content code, creative name, set-up code, campaign and ad group names | As the map: E = KC-Cnnn from the row; AE = KOL_<code>_<G>s_Brand@<H>s; O = DP-Snn from the row; W and X built from the lists |
| Keys | Discovery Y lower-cases the platform; KOL grid B keeps it as typed (I1) |
| Worked example | 42 creator accounts (39 Approved, 2 Backup, 1 Rejected; 40 TikTok, 2 Instagram); 46 pieces, C024 dropped; 37 posted; 2 paid lines (TikTok per 6-second view, Instagram per 1-second view); N8 11,280,000, N9 2,256,000, N10 9,024,000; every Social plan check reads OK; cached values present. Done-test (a) holds |

## 2. The decisions: recommendation on each

### 2.1 The version live on 18 December (note s.13, step 3)
**Recommended: Release 1, "the first live campaign reports itself", live on the admin's approval on Friday 18 December 2026.**

| In release 1 (18 December) | After (release 2, 21 December to the first posts' day 3) | Later (January), then the modules |
|---|---|---|
| Hosted test and live address; staff sign-in; roles as reporting needs; digital operations role | Day 3 boost candidates (needed by the first posts' day 3) | Write-back into the shared sheet |
| Workbook upload with its checks, the moved-code check, the upload log | Unmatched ads list owned by digital operations | Creator database summary (needs a campaign marked Completed) |
| Entry screen: date posted, post link; boost, paid line, boost code; the names for digital operations; day 7 and 14 screenshot figures | Pulls from the TikTok and Meta ad accounts (BigQuery suffices first) | Weekly report check and the rest of the version 0.3 reporting cards |
| Apify link table and the daily run, stored by day | Client view polish to the report view v0.1 | X and Threads (deferred, not dropped) |
| BigQuery paid data into the paid table, then daily | | Foundations' remaining cards, Home and the look-up tables |
| Stored campaign table, updated on arrival | | Campaign management, then content management |
| Dashboard on the impressions basis (pace, organic, paid, blended) | | Finance (January 2027, not specified) |
| "Download report" in the Report tab's layout | | |
| Brand team sign-in and the brand wall, **if done-test R36 passes by Wednesday 16 December**; otherwise the team sends the checked weekly download and sign-in moves to release 2 | | |

Why: the first live campaign goes live about two weeks after 10 December, so on 18 December there is a plan and no posts yet. What must be live is everything that has to be ready when the first post lands, and a view the team and the brand can open on the plan.

**Cut order if the builders' days do not fit**, last cut first: (1) brand team sign-in, to release 2, with the download sent by the team; (2) the ad account pulls (BigQuery is enough); (3) nothing else: without the upload, the entry screen, Apify, the stored table and the dashboard there is no live report.

### 2.2 The write-back (Q5)
**Recommended: "download report" for 18 December; the write-back after, in January.** The write-back is built as a write into each campaign's shared Google Sheet (its blue cells only), not as a returned .xlsx (H8). Until then the team never types into blue cells.

### 2.3 The Apify stop date (Q13)
**Recommended:** read daily from the posting date until the later of (a) the morning after the campaign's end date and (b) the morning after day 14 (posting date + 14 at 06:00), extended to the morning after a boost's end where a boost runs longer, so organic = total less paid always has a total. Reading stops for good when the campaign is set to Completed. The stop date is worked out when the post link is entered and moves if the end date or a boost changes.

### 2.4 Day 3 boost candidates (Q6)
**Recommended:** a candidate is posted, not dropped, not yet boosted, brand in the first 10 seconds (Pieces K = Yes) and "can be boosted" (Pieces L = Yes; the note leaves L out). Candidates are ranked by day-3 views divided by the piece's planned views, strongest first, and flagged "above plan" when that share passes a setting. Starting value: 3/14, as the note proposes, **labelled as an assumption**: it treats views as arriving evenly over 14 days, and short videos usually earn most of their views early (a judgement, not a measured figure), so 3/14 may flag nearly every piece. The setting is reviewed on the first campaign's day-3 readings.

### 2.5 What Mayora's brand team sees (Q11)
**Recommended**, with transparency as a client setting ("transparent, no margin"; on for Mayora, off by default) so the version 0.3 rule stays for every other client:

| Sees | Does not see |
|---|---|
| The live dashboard of its own brands, with a banner "Live figures, not yet checked. The checked weekly report is the record" | Any other brand or client |
| Costs: the client cost, budget consumed, paid spend, every cost per view | Creator contacts, internal notes, vetting lines, the operations record and the issue log as written |
| Top and weakest content, ranked on organic views against plan (it is their money and it drives the boost) | The team's ease-of-working ratings and blacklist reasons in the creator database |
| The challenges, **only as the Planner writes them** in the reading | Any figure from another client's campaign, including rates |
| The checked weekly reports and the campaign report | |

### 2.6 Q7, Q9, Q12
| Q | Recommendation |
|---|---|
| Q7 "Boost views" | Yes: shown as paid 1-second views, defined as the ad's video plays (W1), so they add up with organic to the post's total; the ad's impressions shown apart |
| Q9 The reading | Yes: written in KoLINKS by the KOL Planner, carried into the download and shown to the client as written (S3, already confirmed) |
| Q12 Four more Report columns | Not in the workbook for 18 December: the Report tab's layout stays as v0.5 so the download and done-test R35 have a fixed target. The dashboard's client view shows them now; the workbook adds them in v0.6 with the write-back |

### 2.7 Decisions release 1 also needs (already on the board)
| Card | Recommendation |
|---|---|
| 13. D Where the working database is hosted | Supabase for release 1 (test and live), as the kickoff assumed; revisit before module 1 |
| 18. D Creator data hosted outside Indonesia | The admin rules the Supabase region before 18 December |
| 22. D How a client reviewer signs in (with 11, the data team's proposal) | A one-time link emailed to a listed address; no password kept (part 3 s.3 already allows it) |
| Ruling 18: one database or two | One, as the Workshop recommends; the code register as a table KoLINKS reads. Proposed as decision card D-a |

## 3. The new order and the sprints to 18 December

### 3.1 The stages (replaces `06-card-flow.md` section 4 when the admin says yes; issued as part 8 version 1.2 only on his word)
| Stage | Cards | Was |
|---|---|---|
| 1. Read and answer, no code | 2, 3, 4, 5; 6 to 12; new O-a, O-b; 105 | Stage 1 |
| 2. Test address, sign-in and roles, as reporting needs | 33 → 34 → 35 → 93; 37 (clean handles); 38 (the four plan codes); 36 with 22 for the brand team | Stages 2 and 3 |
| 3. **Reporting release 1** (18 December) | New N1 to N10, N13 (section 4.3), in that order | New |
| 4. Reporting release 2 and the rest of reporting | N11, N12, N14 to N17; 85 to 92, 96 to 104 as reworded | Stage 6 |
| 5. The rest of the foundations | 39, 40, 41, 42, 43, 44, 45; N18 Home; N19 look-up tables | Stages 2 and 3 |
| 6. Campaign management | 46 to 66, 94, unchanged (48 reworded) | Stage 4 |
| 7. Content management | 67 to 84, 95, unchanged (76, 95 reworded) | Stage 5 |
| 8. Finance and billing | January 2027, not specified | Unchanged |

### 3.2 Sprints (PROPOSED; the dates are real only when the builders give days)
| Sprint | Dates | Goal | Cards |
|---|---|---|---|
| R1a | Friday 11 to Monday 14 December 2026 | The ground: hosting and sign-in decided; the schema export and BigQuery access in hand; the upload reads the worked example; BigQuery paid rows in the paid table (ruling 20) | Decisions 13, 18, 22, D-a; owed O-a, O-b, card 7 (days for release 1); 33, 34, 35, 93; N1, N2, N6 |
| R1b | Tuesday 15 to Friday 18 December 2026 | Release 1 live on the admin's approval | N3, N4, N5, N7, N8, N9, N10, N13; 36 (brand wall) if R36 passes by Wednesday 16 |
| R2 | Monday 21 December 2026 to the first posts' day 3 | Ready for the first boosts | N11, N12, N14 |

The weekend of 12 and 13 December is not counted. Holidays in late December are not counted in this table: the builders say which days they work.

## 4. The board changes (after the yes)

How each change is made, as in version 0.3: a closed card gets its ruling as a dated comment and moves to Done; a reworded card gets its new title, description and checklist and the comment "Specification changed: CHANGES-FOR-V0.4, <section>; version 0.4 of the specifications follows"; a new card goes to Backlog with its label, "Days: not given" and a "Done-tests" checklist. **Interim source:** until the Workshop issues version 0.4 of the specifications, the new cards build from `CHANGES-FOR-V0.4.md`, the column map v0.5 and this file; the specification wins once it exists. Board wording carries no client, brand or person's name and no figure: "the first live campaign", "the paid data owner", "the data team".

### 4.1 Decision cards closed because version 0.4 answers them (3; none in modules 1 or 2)
| Card | Ruling written on the card |
|---|---|
| 20. D Grid headings from the discovery tool export | Answered 11 December 2026: the discovery tool's 24-column export is the grid upload, unchanged; the workbook's Discovery tab carries it (ruling 32) |
| 29. D Rule for recommending posts to boost | Answered at the admin's word on Q6 (section 2.4); built on new card N11 |
| 106. D Which January 2027 campaign carries the first run | Answered 11 December 2026: the first run is a December campaign, live by 18 December 2026 (ruling 19) |

### 4.2 Cards reworded (18; titles change only where shown)
| Card | New title | What changes |
|---|---|---|
| 1. S How this board works | | The promise of section 0; the new stages; link to part 8 v1.2 |
| 5. R Read part 6 against what is built | | Also read `CHANGES-FOR-V0.4.md` and the column map v0.5 |
| 7. O One set of days per module | | Days for the release 1 cards first, by Monday 14 December |
| 10. O Apify: Instagram, X and Threads test, and its cost | O Apify: Instagram test and the cost of daily reads | Daily reads to the stop date; Instagram first; X and Threads deferred |
| 13. D Where the working database is hosted | | Open line: needed for release 1 (section 2.7) |
| 38. F Codes entered from the code site | F The four plan codes from the code site | ST, MP, KC, DP entered or uploaded; content and set-up codes come from the workbook (ruling 30); F8 kept |
| 48. M Grid upload with preview | | The format is the discovery tool's 24-column export; reuses the workbook upload's reader (N1). Built after reporting |
| 76. C Tell creator to post, record posted | | Until module 2 exists the entry screen (N3) records the post; module 2 uses the same fields |
| 85. R Read days and the daily fetch | R Daily fetch, read days kept for the screenshots | Apify daily to the stop date (N5); day 7 and day 14 stay as the screenshot days |
| 88. R Boosted mark and paid figures | | Boost from the entry screen; paid figures pulled (N6, N7); typing by digital operations stays as the fallback |
| 92. R What a client sees; no screen formulas | | Transparent clients see the live dashboard with costs (section 2.5); the version 0.3 rule stays for the others |
| 95. C Content codes from the code site | C Content codes from the workbook | The workbook makes them; the code site records them; this system stores them from the upload |
| 96. R Stand-in fetch when a screenshot is late | R Insights late at day 7 and day 14 | The daily read makes the stand-in fetch unnecessary; the "Insights late" lists stay |
| 98. R Three costs per view and per engagement | | Per 1-second view; TikTok cost per 6-second view shown apart (ruling 28) |
| 100. R Platforms read: X and Threads in, YouTube out | R Platforms: TikTok and Instagram first; X and Threads later | Deferred, not dropped (W5) |
| 101. R Weekly report, checked the same Monday | | Read from the stored campaign table; stays as the record |
| 103. R Planned beside achieved | | Against the impressions target and the planned lines (I2) |
| 104. R Boost set-up list for digital operations | | Becomes the names shown on the entry screen (N4) |

The done-tests of these cards are not reworded now: they are reworded once version 0.4 of the specifications exists (R1, R3, R7, R13, R15, R16, R17, R19, R21, R23, C18, C36, F8, F13, F14, M3 to M6), each with a "Specification changed" comment. None has been ticked, so no tick is removed.

### 4.3 New cards (22 to add: 19 build cards, 2 owed, 1 decision; the note's list plus what the review found)
| # | Card (board title) | Build from | Depends on | Label | Done-tests |
|---|---|---|---|---|---|
| N1 | R Workbook upload: template check and read | Note s.4; column map s.2 to 7 | 33, 35 | Reporting | R24, R25 |
| N2 | R Re-upload replaces the plan, keeps what was entered | Note s.4.2, ruling 23; W2, W3 | N1 | Reporting | R26, R27 |
| N3 | R Entry screen: date posted, post link, screenshot figures | Note s.4.4, ruling 31; part 6 s.5 | N1 | Reporting | R28, R39 |
| N4 | R Entry screen: boost, paid line, boost code and the names | Note s.4.4 | N3; 93 | Reporting | R29 |
| N5 | R Apify link table and the daily run, stored by day | Note s.5, rulings 22, 25; Q13 | N3 | Reporting | R30 |
| N6 | R Paid table: BigQuery data merged, then daily | Note s.5, ruling 20 | O-a; 33 | Reporting | R31 |
| N7 | R Stored campaign table, updated on arrival | Note s.5, ruling 21; the arithmetic rules | N5, N6 | Reporting | R33 |
| N8 | R Dashboard on the impressions basis, with pace | Note s.6; guide 5.7; Report tab rows 16 to 57 | N7 | Reporting | R34 |
| N9 | R Download report in the Report tab's layout | Note ruling 24; Report tab | N8 | Reporting | R35 |
| N10 | R Brand team sign-in and the brand wall | Note s.6; section 2.5 | 36, 22; N8 | Reporting | R36 |
| N11 | R Day 3 boost candidates | Note s.6, ruling 16; section 2.4 | N5, N4 | Reporting | R37 |
| N12 | R Unmatched ads list for digital operations | Note test (g); H7 | N6, 93 | Reporting | R32 |
| N13 | S Test register with the four invented codes | Note s.11 | 33 | Setup | reply recorded |
| N14 | R Paid pulls from the TikTok and Meta ad accounts | Ruling 7 | N6 | Reporting | R31 (second run) |
| N15 | R Client view as in the report view proposal | Report view v0.1; Q11, Q12 | N10 | Reporting | R36 (second part) |
| N16 | R Creator database: summary per creator | Note s.7, ruling 10 | N7 | Reporting | R38 |
| N17 | R Write-back into the campaign's shared sheet | Note s.4.5; Q5 | N9 | Reporting | R40 |
| N18 | F Home: "Needs you today" | Part 3 s.10 (asked 9 December, change log row 27) | 34 | Foundations | named by the Workshop in v0.4 |
| N19 | F Look-up tables of part 3 s.4.1 | Part 3 s.4.1 (same) | 35 | Foundations | named by the Workshop in v0.4 |
| O-a | O Paid data: BigQuery access, fields and time zone | H3, H6 | nothing | Data Team | reply recorded |
| O-b | O Current schema export of the working database | Section 1.4 | nothing | Data Team | reply recorded |
| D-a | D One database or two: this system and the code site | Ruling 18 | O-b | Decision for Admin | ruling recorded |

(N18 and N19 answer the question left open on 9 December; they are placed after reporting.) With these, the board goes from 106 cards to 128, of which 6 are closed (14, 15, 25 as before; 20, 29, 106 now).

### 4.4 Done-tests R24 to R40 (proposed numbers; the Workshop confirms them in version 0.4)
Run on the hosted test address with the v0.5 worked example and its two test copies (blue cells cleared; two Pieces rows swapped), against the test register (N13). Letters are the note's section 11.

| # | From | Test | Passes when |
|---|---|---|---|
| R24 | (a) | Upload the worked example with its blue cells cleared | One campaign; 42 creator accounts (39 Approved, 1 Rejected, 2 Backup); 46 pieces, one dropped; 2 paid lines; impressions, organic and paid targets equal Social plan N8, N9, N10; a mixed-case key matches its creator |
| R25 | (b) | Upload: a file without the codes; one whose media plan code is not live in the register; one whose content code differs from the one worked out; a macro file renamed .xlsx | Each refused, the reason named by cell or row; nothing written |
| R26 | (c) | Enter a post link, a boost and a day-7 figure; re-upload the same file with two pieces' planned views changed | The plan is replaced; the post link, boost and screenshot figure are still there; the upload log shows who, when and the rows changed |
| R27 | new (W2) | Re-upload with two Pieces rows of different creators swapped, one of them holding a post link; then with a recorded piece's row cleared | Refused, naming both rows; refused, naming the code that disappeared |
| R28 | (d) | Enter a post link on the entry screen | The next morning the link table holds the content code, link, platform, start date and stop date (section 2.3) |
| R29 | (e) | Enter a boost for a piece whose brand shows after 10 seconds, and for one marked "cannot be boosted" | Both refused with the reason; a valid boost shows the paid line's campaign and ad group names and the piece's creative name |
| R30 | (f) | Run the daily Apify run on two days | One organic row per live piece per day; the first day's row is unchanged |
| R31 | (g) | Pull paid rows for test ads named in the pattern | Paid rows written per ad per day; each carries the content code and set-up code read from its names |
| R32 | (g) | Pull an ad whose name does not parse | It is on the unmatched ads list seen by digital operations, and in no total |
| R33 | (h) | Land new organic and paid data | The campaign table is updated within the hour; organic = total less paid for every piece and day; a re-pulled day is not counted twice |
| R34 | (i) | Load the worked example's figures and set "figures as of" to 20 November 2026 | Every figure in Report rows 26 to 57 equals the dashboard's, pace and status included |
| R35 | (j) | Download the report | The file has the Report tab's layout and the same numbers as the dashboard |
| R36 | (k) | Sign in as a brand team member listed for one brand; ask the database directly for another brand, a creator contact, an internal note, another client's rate | Only its own brand's dashboard and checked reports; the rest refused or empty; for a client set as not transparent, no cost shows |
| R37 | new (Q6) | Give pieces different day-3 views; one with the brand after 10 seconds; one dropped | Candidates exclude both; ranked by day-3 views against plan, strongest first; flagged by the setting |
| R38 | new (s.7) | Mark the campaign Completed | Each creator's summary is worked out again; nobody typed it |
| R39 | new (I6) | Type a day-7 screenshot figure on a day Apify also read | The day shows the screenshot figure with its label; the Apify row is kept |
| R40 | new (Q5) | Run the write-back on a test copy of the shared sheet | Only blue cells change; every other cell is as it was |

## 5. The drawing (note s.10): what version 0.4 draws (after the yes)

The local `02-architecture.html` and the shared whiteboard, changed in place as for version 0.3, with the data team's replies kept and every changed box marked "changed in v0.4: please reply again".

| Change | Boxes |
|---|---|
| New | 33 Campaign workbook (shared Google Sheet per campaign, uploaded as .xlsx); 34 Upload and its checks (replaces the plan, keeps entries, upload log); 35 Entry screen (posted date, link, boost, paid line, boost code, day 7 and 14 figures); 36 Apify link table; 37 BigQuery paid data (then the ad accounts); 38 Paid table per ad per day; 39 Organic readings per piece per day; 40 Stored campaign table; 41 Dashboard (team view, client view, pace on impressions); 42 Creator database summary; 43 Download report (dashed arrow: the write-back, later) |
| Changed | 9 Discovery tool (its 24-column export is the KOL grid and the module 1 upload; P2 answered); 10 and 11 kept, marked "built after reporting"; 12 Client screens (live dashboard for transparent clients); 13 Reporting (the dashboard is the report; weekly report kept); 15 Apify (daily to the stop date; TikTok and Instagram first); 6 and 2 (brand team sign-in); 27 Working database (Supabase for release 1; region open); 31 Code site (issues ST, MP, KC, DP; records every code on upload; one database or two open); 32 Ad accounts (pulled; typing the fallback) |
| A band | "Release 1, 18 December 2026" around boxes 33 to 41 and 43 |
| Title and description | Version 0.4, the order changed, nothing dropped |

## 6. Specification lines that must change (for the Workshop; parts 1 to 4 are not rewritten here)
| Part, section | Line now | Must say |
|---|---|---|
| Builders' guide; part 2 "needed first"; README decided item 10 | Modules in December, reporting last | Section 0's promise; reporting first, live 18 December 2026 |
| Part 3 s.2 and s.9 | Supabase for tests; Cloud SQL live; host open | As the admin rules card 13 and 18 |
| Part 3 s.3 and line 46; F13, F14 | A client never receives a rate or budget; only checked reports | Except a transparent client's own campaigns (setting); the live dashboard with its banner |
| Part 3 s.4 (tables) | No paid plan code, strategy code, targets, paid lines, paid table, link table, stored campaign table, upload log | Each added (note s.5); `post_readings` and `post_marks` mapped onto the existing tables |
| Part 3 s.4.1 platforms | TikTok, Instagram, X, Threads read | TikTok and Instagram first; X and Threads later |
| Part 3 s.4.2 | Tiers only | The four size groups as a report grouping |
| Part 3 s.6 | Every code from the code site | The four plan codes from the code site; content and set-up codes from the workbook, recorded by the code site |
| Part 3 s.7 and part 6 s.12 | CPV on blended and paid views | Per 1-second view; TikTok cost per 6-second view; pace; impressions target; budget consumed on the posting day |
| Part 3 s.5, part 6 s.13 | Read days; no transparency setting | Daily reads and the stop date; the day 3 threshold; "transparent, no margin" per client |
| Part 4 s.5 | KC and MP | Also ST and DP |
| Part 4 s.6.1 and S16 | A second upload only adds; planned figure history | Reconciled with ruling 23 (W3) |
| Part 5 s.5, 7.2, 8; C18, C36 | Content code from the code site; one posted record | From the workbook; the entry screen records the post until module 2 |
| Part 6 s.1 | "No other word" | Adds: impression = a 1-second view; paid 1-second view = the ad's video plays (W1, Q7) |
| Part 6 s.4 | Fetch on days 3 and 10; stand-in fetch; weekly after day 14 | Daily to the stop date (Q13); the screenshot days stay |
| Part 6 s.5, 6 | Digital operations types paid figures; boost list; "build nothing" for boosting | Pulled, typing the fallback; the entry screen; day 3 candidates (Q6) |
| Part 6 s.8, 9 | The report; who sees it | The dashboard is the report; download; write-back later; client view (Q11, Q12) |
| Part 6 tests | R1 to R23 | R1, R3, R7, R13, R15 to R17, R19, R21, R23 reworded; R24 to R40 added |
| QC, whiteboard | B262 to B264; "1 January 2027"; reach "together"; "day 1 for an event" | B263 to B265; 18 December 2026; the larger of the two; removed |

## 7. What follows once the admin says yes
1. The board as in section 4; `03-task-list.md`, `board-card-ids.json`, `09-card-descriptions.md` brought in line.
2. The drawing as in section 5; a new PDF in the KoLINKS Drive folder, the v0.3 one to KoLINKS/Archive.
3. `06-card-flow.md` version 1.2 (sections 0 and 3 of this file), issued as part 8 only on his word.
4. The Workshop writes version 0.4 of the specifications from section 6 and the admin's answers; then the done-tests in section 4.2 are reworded.

## 8. What the admin answered, and what was done (11 December 2026)

| Point | Answer | Effect |
|---|---|---|
| W1, Q7 | Paid 1-second view = the ad's video views on TikTok, the ad's video plays on Instagram; Meta is usually bought on ThruPlay (15-second complete view) | Paid table holds ThruPlays; cost per ThruPlay shown apart; the workbook's Instagram ThruPlay basis is a question for the admin and the Workshop |
| W2, W3 | Approved | Cards 107 (R26, R27) |
| W4 | The dashboard stays live with all data; a symbol marks unchecked figures | "Unchecked" mark: cards 113, 92, 101 |
| W5 | TikTok and Instagram only; X and Threads later | Cards 10, 100 |
| W6, W7 | Asked to explain (in chat) | No change |
| Release 1, Q5, Q13, Q6, Q11, Q9 | Approved; no time on scheduling: start building | Release 1 cards in This sprint; sprint tables of section 3.2 not used |
| Q12 | Asked what it is (in chat) | Recommendation stands until he says otherwise |
| The rest | Approved | Board changes below |

**Board, 11 December 2026:** 22 cards added (107 to 128; 14 in This sprint, 8 in Backlog), each labelled, "Days: not given", 16 with a "Done-tests" checklist (19 items, R24 to R42: R41 for the ad account pulls and R42 for the client view were added so that every test is on one card only); 15 cards reworded with the version 0.4 block and a "Specification changed" comment, card 48 by comment only; cards 20, 29 and 106 answered and moved to Completed; comments on 13, 18 and 22 with the data team's proposals; 13, 18, 22, 34, 35, 93, 37, 38, 36 moved to This sprint. 128 cards; 148 done-tests. Nothing ticked, no member, due date or builder's checklist changed.

**The builders' work found on the board** (read before changing it): hosting proposal of a VPS plus one Supabase project in Singapore, with costs (card 8); Apify test of 10 December, Instagram now reads (card 10); client reviewer sign-in proposal: a six-digit code by email, reviewed by the other builder (card 11); four design documents, ERD v6 still on the version 0.3 tables (card 6); days still owed (card 7).
