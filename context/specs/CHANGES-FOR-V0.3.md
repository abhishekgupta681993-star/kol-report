# KOL operations system: changes in version 0.3 of the reporting specification

Internal record, 8 December 2026. Successor to `CHANGES-FOR-V0.2.md` for the reporting part only. It says where each change in `04-reporting-additions-spec-v0.3.md` came from, which lines of the other files the change makes untrue, and what is still to be done. Not for the data team as it stands: it names sources they do not hold.

## 1. Where the change came from
The admin's rulings of 8 December 2026 on the organic view, made while designing Section 2 of the Mayora workshop: the reporting system inside KoLINKS is that organic view, and this system's specification is to follow it. Sources, read only:
- `09-mayora-operating-system/workshop/2026-12-08-organic-view-note-for-the-kolinks-reporting-specification.md` (the note written for this change).
- `09-mayora-operating-system/workshop/2026-12-07-section-2-organic-planning-and-reporting-working-plan.md`, v0.6, rulings 6 to 20, with his words as received.
- Loose ends 604 (this task), 601 (carried into it), 586 (what the data team's own documentation shows) and 556 (the campaign code).

Nothing has been sent to the data team or the builders. The version they hold is still the 0.2 package of 6 December 2026.

## 2. Reporting: v0.2 against v0.3, row by row of the note's table
| # | v0.2 said | The ruling | In v0.3 |
|---|---|---|---|
| 1 | Section 4: one fetch every Monday at 06:00 for every Posted piece | A fetch on days 3 and 10 after each post's own live date; on days 7 and 14 too where no screenshot arrives | Section 4.1 (the four read days, counted from the posted date) and 4.2 (a daily run at 06:00 for the pieces due that day; the stand-in fetch; no Monday run). Tests R1, R3, R15 |
| 2 | Section 4: the service is not chosen (open point S1) | Apify, the same readers as the share of voice work, run by the data team | Section 4.2; the `builder` row of section 9; S1 marked answered in part (cost and the Instagram test still owed) |
| 3 | Section 5: a rounded figure is replaced from TikTok's creator marketplace where the creator is on it, else from the creator's screenshot | The creator's screenshot is the exact source for every creator; TikTok One is optional | Section 5; a new "proof kind" column in section 3 that keeps a TikTok One export as its own source. Tests R5, R6 |
| 4 | Section 5: one insights due date per piece, 14 days | Two creator readings: day 7 and day 14 | Sections 4.1 and 5: two due dates, each with its screenshot; "Insights late" for each. Tests R5, R10, R15 |
| 5 | Section 5: organic and paid views typed apart | Organic = total minus the paid views from the ad account | Section 12: organic views worked out, never typed; section 5: paid views typed from the ad account. Tests R7, R16 |
| 6 | Section 3: `post_readings` holds views, 6-second views, organic views, paid views | Boost spend is needed for the paid and the blended cost | Section 3: boost spend in IDR added, with date, source and proof; organic views removed as a typed column. Tests R7, R17 |
| 7 | Section 8 and S2: the report opens with two costs per view | Three: organic, paid, blended (total cost over total views) | Sections 8 and 12; S2 marked answered. Tests R12, R17 |
| 8 | No per-creator 6-second estimate | 6-second views per creator estimated from day-7 figures, refined with actual data | Section 12: the creator's 6-second share and the estimate, always marked. Test R18 |
| 9 | No statement on YouTube | YouTube creator posts are out of scope | Section 1 and section 4: YouTube out. First drafted as TikTok and Instagram only; on his later word the same day ("Cover them"), X and Threads are covered too. Test R19 |

What the note said already fits is kept as it was: one reading per post per date, never overwritten; the `fetched`, `typed`, `rounded` marks with who typed, when and a proof; the Boosted mark and the three totals; the count of rounded figures; the performance flag read at day 14.

Also added, from loose end 586 point 1: the row "nothing is fetched from any platform today" in section 2.

## 3. Done-tests
Reporting goes from 14 to 22 done-tests, and the system from 117 to 125. Numbers R1 to R14 are kept so that the cards on the build board still point at the right test.

| Test | State in v0.3 |
|---|---|
| R1, R3, R5, R6, R7, R8, R10, R12 | Changed |
| R2, R4, R9, R11, R13 | Unchanged |
| R14 | Unchanged but for one phrase: it now also covers the formulas of section 12 |
| R15 (no screenshot: four fetches), R16 (organic worked out), R17 (three costs), R18 (6-second estimate), R19 (YouTube not covered; X and Threads covered), R20 (the weekly report, added on his ruling "Keep weekly report"), R21 (reads after day 14, stopping when the campaign ends), R22 (planned beside achieved) | New |

## 4. Lines in the other files that the change makes untrue
None of these files was edited: a specification is changed only by issuing its next version. Section 13 of the reporting specification v0.3 stands over the lines marked "stood over" until then.

| File | Line | What is now true | State |
|---|---|---|---|
| `01-foundations-spec-v0.2.md` | Section 2, row 5: "Two named measures; which one a report leads with is the admin's ruling" | Three costs per view; ruled | Stood over. To change in foundations v0.3 |
| `01-foundations-spec-v0.2.md` | Section 4.6: "Insights due after a post: 14 calendar days" | Two creator readings due, day 7 and day 14; and two new settings for the fetch days | Stood over. To change |
| `01-foundations-spec-v0.2.md` | Section 4.6: "Report due after the last post's insights: 5 working days" | The same number, counted from the last post's day 14 | Stood over. Wording to change |
| `01-foundations-spec-v0.2.md` | Section 4.6: "Performance flag ... read 14 days after posting" | Read at day 14, which is 13 calendar days after posting (S4, ruled 8 December 2026) | Stood over. To change |
| `01-foundations-spec-v0.2.md` | Section 7, formula table | Add: organic views, cost per paid view, blended cost per view, the creator's 6-second share, estimated 6-second views. "Cost per view, all views" may go (S9) | Stood over. To change |
| `01-foundations-spec-v0.2.md` | Section 7, last line: "the two costs per view" | The three costs per view | Stood over. To change |
| `01-foundations-spec-v0.2.md` | Section 13, O3 | Answered on 8 December 2026: all three costs are shown, and the money in the organic cost is the price charged to the client ("Client's price") | Stood over. To change |
| `01-foundations-spec-v0.2.md` | Section 7: "Cost per organic view = Final rate ÷ organic views" | The price charged to the client ÷ organic views. Cost per engagement and CPM also use the price charged to the client ("Client's price too", ruled 8 December 2026) | Stood over. To change |
| `01-foundations-spec-v0.2.md` | Section 4.5, `activations`: planned cost, quoted rate, final rate | A fourth figure is needed: the price charged to the client for the creator. The specifications hold no such column; the data team's own build has a "client price" that its cost per view already divides | Stood over. To change; where the figure comes from and who sees it is to ask (reporting S9) |
| `02-module-1-campaign-management-spec-v0.2.md` | Section 6.1, the grid's columns: estimated views and planned cost; no planned engagements | A "planned engagements" column and planned views for the campaign (reporting S16); whether "planned cost" is the client cost (reporting S17) | To ask, then to change |
| `02-module-1-campaign-management-spec-v0.2.md` | Section 8.2, the rate check: planned cost per view of the creator's final rate against the benchmark | "Cost will always be the client cost": whether the rate check moves to the client cost is not ruled (reporting S17) | To ask |
| `02-module-1-campaign-management-spec-v0.2.md` | Section 8.2, the fields of "Log final rate" (quoted rate, final rate, deliverables, proof) and the grid view of section 5 | A place to enter the price charged to the client; v0.3 puts it beside the final rate until ruled | To ask (reporting S9), then to change |
| `01-foundations-spec-v0.2.md` | Section 3: twelve roles, none for digital operations | A thirteenth role, `digital_ops`, types paid views and boost spend ("Digital operations", ruled 8 December 2026). What else it sees and does is not ruled (reporting S11) | Stood over. To change; part to ask |
| `02-module-1-campaign-management-spec-v0.2.md` and `03-module-2-content-management-spec-v0.2.md` | "Who can do what": no line for digital operations | Whether the new role sees anything in either module is not ruled; v0.3 gives it nothing there | To ask (reporting S11) |
| `01-foundations-spec-v0.2.md` | Section 4, `platforms` and the deliverable formats, which list YouTube | Not untrue: a YouTube piece can still be planned and posted. Whether YouTube stays on the lists is not ruled | To ask (reporting S10) |
| `01-foundations-spec-v0.2.md` | Section 4, `benchmarks`: the measure "cost per view" | Which of the three costs a benchmark is compared with is not ruled; v0.3 uses the organic cost | To ask (reporting S9) |
| `03-module-2-content-management-spec-v0.2.md` | Section 5, `content_pieces`: one "insights due date" | The four read days, two of them due dates | Stood over. To change in content management v0.3 |
| `03-module-2-content-management-spec-v0.2.md` | Section 7.1 (queue: "insights due"), 7.3 (piece page: "the insights due date") | Each of the two creator readings | Stood over. To change |
| `03-module-2-content-management-spec-v0.2.md` | Section 8, "Record posted": "The insights due date is set" | The four read days are set from the posted date, which is now the date every read day counts from | Stood over. To change |
| `03-module-2-content-management-spec-v0.2.md` | Section 9, "Insights" | Two due dates; the report counted from the latest day 14 | Stood over. To change |
| `03-module-2-content-management-spec-v0.2.md` | Done-test C18: "an insights due date 14 days after the posted date" | The four read days set (days 3, 7, 10, 14) | Stood over. To change |
| `02-module-1-campaign-management-spec-v0.2.md` | Section 11, the overall clock, as shown to the client: "Insights: 14 calendar days after each post. Report: 5 after the last post's insights" | Creator readings on day 7 and day 14, the posting day being day 1: the final figure is due 13 calendar days after each post, one day earlier than the client was shown (S4, ruled 8 December 2026) | Stood over. To change; the timeline shown to the client changes by one day |
| `README.md` (the builders' guide) | Reading order item 4 and the status table name v0.2 and 14 done-tests; "What is needed from you first" item 5 asks for a comparison of fetch services | v0.3, 22 done-tests; the service is Apify, and what is owed is its monthly cost and the Instagram test | To change when v0.3 is issued to the data team |
| `package-for-data-team-2026-12-06/` | Part 6 is v0.2 | A new part 6, or a new package, when the admin issues v0.3 | To do, on the admin's word |
| `BUILD-MANAGER.md` | "the 117 done-tests"; "R1 to R14"; part 6 points at the v0.2 file | 125 done-tests; R1 to R22; the v0.3 file | To change when v0.3 is issued |
| `../working/2026-12-06-next-steps-and-pending-actions.md` | Lists the fetch service comparison as owed and the open points S1 and S2 | S1 answered in part, S2 answered; fifteen open points in reporting. Its table of days also carries the data team's line "Weekly fetch, YouTube, new fields": the weekly fetch is now a daily one and YouTube is out, so those days need asking again | To change at its next update |
| `../working/2026-11-15-kol-operations-system-blueprint-v0.1.html` (the drawings) | The reporting screens show one set of figures per post | Already listed as not brought up to version 0.2 | No new action |

Checked and not touched by the change: campaign management sections 1 to 10 and 12 to 14; content management sections 1 to 4, 6, 10 to 12; foundations sections 3, 5, 6, 8 to 12. Open point O4 of the foundations (where the paid and organic split of a creator's past posts comes from) is a different question and is not answered by these rulings.

## 5. The build board: cards the change touches
Nothing on the board was changed. The board is outward: the build manager changes it only after the admin's yes. Rows 2 to 11 of `build/05-change-list.md` carry the same list.

| Card (number in `build/03-task-list.md`) | What changes |
|---|---|
| 10. O Comparison of services fetching post figures | Becomes: the monthly cost of Apify at this volume, and the Instagram test |
| 15. D Which cost per view a report leads with | First half answered; what is left is the money in the costs (S9) |
| 24. D Fetch service and its monthly cost | The service is ruled; the cost is still to decide |
| 76. C Tell creator to post, record posted | C18's wording: four read days in place of one insights due date |
| 85. R Readings per post and the weekly fetch | New title and text: the read days and the daily fetch; R1 and R3 changed |
| 86. R Typed figures with proof | The creator's screenshot at day 7 and day 14; R5 changed |
| 87. R Rounded and exact figures | R6 changed |
| 88. R Boosted mark and three totals | Paid views and boost spend typed; organic worked out; R7 changed |
| 89. R Performance flag | R8 changed |
| 90. R Insights and report due dates | Two creator readings; R10 changed |
| 91. R Report kept as checked | Three costs per view; R12 changed |
| New cards needed | R15 (stand-in fetch), R16 (organic views worked out), R17 (three costs per view), R18 (6-second estimate), R19 (platform not covered), R20 (the weekly report), R21 (reads after day 14), R22 (planned beside achieved); and one decision card for each of S6 to S15 (S4 and S5 were ruled on 8 December 2026; S9 in part) |

## 6. Not decided here
Every point where a ruling could be read two ways against the specification is written as an open point in section 11 of v0.3 (S4 to S15), each with what v0.3 builds until the admin rules. **S4 was ruled the same day, after the first draft: "Posting day is day 1", so day 14 is 13 calendar days after posting, as v0.3 already built it; v0.3 was edited in place, being an unissued draft.** **S5 was ruled next: "End of due day", so the stand-in fetch runs the morning after day 7 or day 14, again as v0.3 already built it.** **S9 was ruled in part: "Client's price", so the cost per organic view divides the price charged to the client, not the creator's final rate. This did change v0.3: the formula, test R17 and a new figure on the activation. It matches what the data team's build does today. It also opened two new questions, kept under S9: where that price comes from for each creator, and who may see it beside the final rate (ruled later the same day: "All staff roles", digital operations included; never a client). He then ruled the blended cost: "Client's price too", the client's price plus boost spend over all views, as v0.3 already built it. And cost per engagement and CPM: "Client's price too" (section 12, test R17 reworded). Then, in his words: "Cost will always be the client cost. In the client cost, there are planned views, planned engagements, and then there are achieved views and achieved engagements. That distinction must be preserved." Written as section 12.1 (planned and achieved side by side, planned figures never changed by a reading, forecast accuracy for engagements added), section 8, test R12 reworded and new test R22. Two new open points: S16 (how planned views and engagements are set) and S17 (whether the grid's planned cost is the client cost, and the rate check).** **S10 was ruled: "Cover them", so creator posts on X and Threads are covered by the same rules; only YouTube is out. This changed v0.3 (sections 1, 4, 5, 12 and test R19) and adds a test the data team owes: X and Threads through Apify.** **S13 was ruled: "Keep weekly report", so the system keeps a weekly report for every running campaign each Monday (v0.3 section 8, a new setting and test R20). He then ruled "One per campaign", as v0.3 built it. And "Yes, checked": a named person checks each weekly report before it is used (section 8, section 9, test R20 reworded). Then who checks it: "KOL operations", as v0.3 built it. Then by when: "Same day, Monday", so the check is due by the end of that Monday and a late one is flagged "Weekly report late" (section 8, a setting, test R20 reworded). And "Yes, a reading": the KOL Planner writes a short reading in each weekly report (section 8, section 9, test R20 reworded). Then "No, check anyway": the check does not wait for the reading; a reading written after the check is added once and kept (section 8, test R20 reworded). And the holiday: "Next working day", as v0.3 built it. S13 is fully answered; whether a client is shown the weekly report belongs to S3.** **S11 was ruled: "Digital operations" types paid views and boost spend, not KOL operations. This changed v0.3 (sections 5 and 9, test R7) and needs a thirteenth role, `digital_ops`, in the foundations; what else that role sees and does is kept open under S11.** **S6 was ruled: "Keep reading", then in his words "Read the post only while the campaign is active; once the campaign ends, stop reading it. This applies to both paid and organic posts." v0.3 changed (section 4.2, a new kind of reading, a setting, test R21); day 14 is no longer called the final figure. He then ruled what "ends" means: "Marked completed", not the end date, as v0.3 already built it. And which figure the report and the costs use: "Newest reading", not the day-14 creator figure, again as v0.3 built it. He then ruled the paid figures after day 14: "Yes, weekly", so digital operations types a boosted post's paid views and boost spend again each week while the campaign is active (section 5, test R21 reworded). And how often a post is read after day 14: "Once a week", as v0.3 built it. And the last point: "Yes, stop then", so the weekly paid figures stop once a post's boost has ended. This changed v0.3: a date the boost ended on `post_marks`, recorded by digital operations with the final figures (sections 3, 5, 9, 12; test R21 reworded). S6 is now fully answered.** The ones still open that change the most if ruled the other way: S9 (the money in the three costs) and S10 (X and Threads).

Loose end 586, points 2 to 4 (the campaign code issued by the database, no sign-in, one final rate on file), and loose end 556 (one campaign code format across the company) are not touched by this change and stay open.

## 7. Version 0.3 of the other parts and the package (written 8 December 2026, on the operator's word)
The operator, 8 December 2026: "Please handle the Version 3 Foundation Content Management, Campaign Management, Builder Guide, and Package Reissue." Written as new files; every v0.2 file is kept.

| File | What changed from v0.2 |
|---|---|
| `01-foundations-spec-v0.3.md` | A thirteenth role, `digital_ops`; every staff role sees the price charged to the client; on activations, the price charged to the client, planned views and planned engagements; the settings for the read days, reads after day 14, the report due date, the weekly report and its check; the formulas: every cost on the client cost, planned beside achieved, the reporting measures named with a pointer to reporting section 12, "planned cost per view" of the rate check renamed "cost per estimated view"; forecast accuracy for engagements; O3 answered; O7 to O9 new. New done-test F22 (22 in all) |
| `02-module-1-campaign-management-spec-v0.3.md` | The grid gains two optional columns, planned views and planned engagements; the price charged to the client is typed when the final rate is logged and shown on the grid; the rate check reads "cost per estimated view"; every cost on the client cost; the overall clock's creator readings on day 7 and day 14; `digital_ops` sees nothing; tests use the v0.3 grid; M36 reworded; new done-test M48 (48 in all); P4 and P5 new |
| `03-module-2-content-management-spec-v0.3.md` | The four read days in place of the insights due date (sections 5, 7.1, 7.3, 8, 9); `digital_ops` sees nothing; C18 reworded (35 tests, as before) |
| `04-reporting-additions-spec-v0.3.md` | Now points at foundations v0.3; section 13 says the other parts carry its lines |
| `README.md` (builders' guide) | Version 0.3 throughout; reading order with the new test counts; decided items 14 and 15 (the organic view; every cost on the client cost); item 5 of what is needed: the Instagram, X and Threads test through Apify, the monthly cost later (operator, 8 December 2026: "We can address the monthly cost later") |
| `test-data/sample-grid-v0.3.csv` | The v0.2 grid with two columns, planned views and planned engagements, filled for `@sample_creator_01` only |
| `tools/build_package_v03.py` | The package builder for version 0.3 |
| `package-for-data-team-2026-12-08/` | The version 0.3 package: start here (written for this package), seven parts, one PDF of 58 pages, the grid, the zip. Stand-alone check CLEAN on all eight PDFs, and every part and section reference followed by hand (one wrong reference to the grid's section found and corrected before the final build). Not sent: sending is the operator's |

127 done-tests in all at that point: F1 to F22, M1 to M48, C1 to C35, R1 to R22. See section 8 for the count after the answers of the same evening.

The lines of section 4 marked "Stood over. To change" for the foundations, campaign management, content management, the builders' guide and the package are now done. The lines marked "To ask" are open points in the parts: foundations O7 to O9, campaign management P4 and P5, reporting S9, S11, S16, S17.

Still not done, and not asked for: `BUILD-MANAGER.md` (it says 117 done-tests and maps parts to the v0.2 files; true until the operator sends v0.3); `../working/2026-12-06-next-steps-and-pending-actions.md`; the build board (11 cards touched and new cards for F22, M48, R15 to R22 and the open points, on the operator's yes).

## 8. The operator's answers to the eleven questions (8 December 2026, evening)
He answered the box question and the questions on S9, S11, S16 and S17 in one message. The version 0.3 files were changed in place, being unsent drafts, and the package rebuilt (59 pages at the time, CLEAN on all eight PDFs).

| His answer | Where it went |
|---|---|
| No CPM; use CPV (cost per view) | CPM removed everywhere; CPV is the name of the cost per view |
| Every cost metric in three versions, organic, paid and blended, in the database and the calculation | CPV and cost per engagement each organic, paid and blended (reporting section 12; foundations section 7); paid engagements typed by digital operations; organic engagements worked out |
| Views are organic, paid or blended only; no "all views"; no invented terms | "All views" replaced by "blended views" in every file; "cost per view, all views" and the invented "cost per estimated view" removed; a "Words used" paragraph in reporting section 1 |
| The client cost is set by KOL operations after negotiating with the creator and uploaded to the grid | A "Client cost" grid column, read from uploads by KOL operations; a second upload may change it (campaign management, section 6.1) |
| The planned cost is the client's CPV for the tier times the estimated views | Planned cost worked out, no longer typed; the grid's planned cost column removed (foundations section 7; campaign management 6.1) |
| No agency fee; tax later if the team decides | Reporting section 12; foundations O9 |
| The results show the client's benchmark and the final price, and achieved CPV and cost per engagement where they differ from plan | Reporting sections 7 and 8 |
| Point 7, yes: the rate check moves to the client cost and checks the creator database | Rate check compares the client cost with the planned cost, with Last paid and the creator's earlier client costs shown (campaign management 8.2) |
| KOL operations downloads boost codes, creative links and campaign or video links | Content board export with creative link, posted link, content ID and boost code (content management 7.2, C36; assumption D6 reads "campaign links" as the posted links) |
| Digital operations extracts the content to be boosted, with content IDs, to set it up under the creative's name for automatic fetch later | Boost set-up list (reporting section 6, R23); the creative name's format is new open point S18; automatic reading from the ad accounts listed as not built yet |
| Boosted marked by KOL operations, boost end by digital operations; digital operations types the paid figures | Kept as built |
| Planned views and engagements typed by the KOL Planner in the grid, checked against the KOL database, changeable after the client's approval | Required grid columns; estimated views shown beside them; every change kept (campaign management 6.1, 15; P4 answered) |
| The workbook pulls from the KOL sheet of the combined integrated media plan | Not a KoLINKS line: passed to project 09 as a loose end; campaign management P2 notes the KOL sheet |

Two readings written as open point P6 for him to confirm: "Over budget" now compares the client cost total with the budget; the house benchmark stands in where the client has none. **Answered the same evening:** the house benchmark, agreed; "Over budget" compares the creators' fees with the budget, "since client cost will be calculated in the media plan", as in v0.2. He also agreed the creative name format (S18). Both written into v0.3 and the package rebuilt, CLEAN.

Done-tests now: 129 in all: F1 to F22, M1 to M48, C1 to C36, R1 to R23. Sample grid v0.3 rebuilt: no planned cost column; planned views, planned engagements and client cost columns, with planned figures on every row.

## 9. Codes from the code site (8 December 2026, late evening)
A check of the related documents found that version 0.3 disagreed with the code system ruled the same day in the Mayora Workshop project: there, the company's code site issues every code, the KOL plan code and the content codes included, and builds the ad account name of a boosted creator post, `KOL_<content code>_<duration>_<brand show>`; version 0.3 had KoLINKS make its own campaign code and a creative name of its own (S18). Set side by side, the operator chose "Code site pattern", then "Make the other changes and fix the remaining gaps."

| File | Change |
|---|---|
| `01-foundations-spec-v0.3.md` | Section 2 row 4; `campaigns` holds the KOL plan code and the media plan code; section 6 rewritten: every code from the code site and entered, none made here, the old code kept in a column of its own, the data team sends the highest code number it has made; no ad account name made here; F8 reworded; O2 answered |
| `02-module-1-campaign-management-spec-v0.3.md` | The KOL plan code and the media plan code entered at set-up; the campaign list shows the KOL plan code; M1 and M33 reworded |
| `03-module-2-content-management-spec-v0.3.md` | A content code on each piece, entered from the code site (one by one or by pasting the list), checked against the campaign's KOL plan code; on the board and in the export in place of the post's own number; C36 reworded |
| `04-reporting-additions-spec-v0.3.md` | The boost set-up list carries the content code; the name is built on the code site, not here; S18 answered again; R23 reworded; section 13 |
| `README.md` | Decided item 16; needed item 7 (the highest code number) |
| `package-for-data-team-2026-12-08/` | Part 1 names part 8 (the pick-up flow, issued separately the same day, unchanged); rebuilt, CLEAN on all eight PDFs |
| `build/07-change-log.md` | Brought up to date (rows 14 to 20) |

The "content IDs" he asked digital operations to receive are read as the content codes. Done-tests stay at 129 (F8, M1, M33, C36 and R23 reworded).

## 10. The last open points answered (8 December 2026, night)
| Point | His answer | Where it went |
|---|---|---|
| S3 | The client sees the weekly report and the campaign report: the reporting module is for the client and the team | Reporting section 9 (checked reports of its own brands only), R13; foundations rule 2, section 10, F13, F14; content management sections 3 and 7.4; campaign management section 6.3; builders' guide item 1. To confirm: the Planner's reading shown to the client as written |
| S7 | The 6-second figure on TikTok comes from the creator's screenshot, uploaded by KOL operations for each creative | Reporting section 5 |
| S8 | No 6-second estimate for now; the figure is shown once the creator provides it | The two estimate measures removed (reporting section 12, foundations section 7); R18 reworded |
| S12 | The boost rule is decided with the client at the workshop, then written | Reporting section 6 and S12 |
| S14 | The labels: Rounded, Fetched, Creator screenshot, TikTok One export, Ad account | Reporting section 5; the proof kind "other platform export" removed |
| S15 | Deferred until the current work is done | Reporting S15 |
| O7 | YouTube stays in the share of voice work, not in the organic view for now | Foundations O7; the platforms list keeps it for planning (Atlas's reading, to confirm) |
| Board cards | Handled by the build manager on the company account | Follow-up prompt given to him; changes on his yes there |

Done-tests stay at 129 (F13, F14, R13 and R18 reworded). Package rebuilt, 62 pages, CLEAN on all eight PDFs.

