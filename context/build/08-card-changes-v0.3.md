# KOL operations system build: board changes for version 0.3

Written 8 December 2026 by the build manager, from `CHANGES-FOR-V0.3.md` sections 5, 8, 9 and 10, `07-change-log.md` rows 14 to 21, the four version 0.3 specifications and `03-task-list.md`. **Status: done. The admin said yes on 8 December 2026 and every change below was made on the board the same day: 3 closed, 26 reworded (each with its "Specification changed" comment; 8 checklist lines reworded, none had been ticked), 14 added as cards 93 to 106. Nobody mentioned, invited or messaged.**

Done-tests after the change: 129 (F1 to F22, M1 to M48, C1 to C36, R1 to R23), each on exactly one card (checked by script). Against version 0.2: 12 new tests (F22, M48, C36, R15 to R23) and 17 reworded (F8, F13, F14, M1, M33, M36, C18, R1, R3, R5, R6, R7, R8, R10, R12, R13, R14). R18 was written as new and then reworded the same day; on the board it is simply new.

The card counts change from 92 to 106. Three cards are closed and stay on the board in Done, and 14 cards are added.

## How each change is made on the board (after the yes)
1. **Close:** the ruling goes on the card as a comment with its date ("Answered 8 December 2026: ..."), and the card moves to Done. It stays on the board.
2. **Reword:** the title, description and checklist are changed as below, and the comment from pick-up rule 9 is added: "Specification changed: part, section, version 0.3". A reworded test's checklist line takes the new wording. If that test was already ticked, the tick is removed, because the test must be run again.
3. **New:** the card is added to Backlog with its label, its description in the usual form (What, Specification, Done when, Depends on, Days: not given, Open) and a "Done-tests" checklist.
4. Nobody is mentioned, invited or messaged. Days come only from the builders.

## 1. Cards to close (3)
| Card | Ruling written on the card |
|---|---|
| 14. D Campaign code format | O2: every code comes from the company's code site and is entered, never made in this system. The KOL plan code is `KC-YYMM-NNN`, the media plan code `MP-YYMM-NNN`, and the content codes `KC-YYMM-NNN-Cnnn` |
| 15. D Which cost per view a report leads with | O3, S2, S9: every cost in three versions (organic, paid, blended), none leading. The money is the client cost (the final price charged to the client). There is no CPM |
| 25. D Client results in a later version | S3: the client sees the checked weekly and campaign reports of its own brands; no final rate and no margin in them |

## 2. Cards to reword (26)
Tests shown in bold are reworded in version 0.3.

| Card | New title (if it changes) | What changes | Done-tests |
|---|---|---|---|
| 2. F Read part 3 against what is built | | Reads version 0.3 of part 3. Earlier replies stand, and only the changed sections are replied to again | reply recorded |
| 3. M Read part 4 against what is built | | The same, for part 4 version 0.3 | reply recorded |
| 4. C Read part 5 against what is built | | The same, for part 5 version 0.3 | reply recorded |
| 5. R Read part 6 against what is built | | Part 6 was rebuilt as the organic view: read it all again | reply recorded |
| 10. O Comparison of services fetching post figures | O Apify: Instagram, X and Threads test, and its cost | The service is Apify, run by the data team. What is owed: the 20 test posts read on Instagram, X and Threads, and later the monthly cost at this volume | reply recorded |
| 16. D Where the paid and organic split comes from | | Open line: it now covers only the last-posts block (part 3, s.4.3, O4). Reporting no longer waits on it | ruling recorded |
| 20. D Grid headings from the discovery tool export | | Open line adds: and once the KOL sheet of the combined integrated media plan is ready (P2) | ruling recorded |
| 24. D Fetch service and its monthly cost | D Apify's monthly cost | The service is ruled (Apify). The only thing left to rule is its monthly cost. Needs card 10 | ruling recorded |
| 28. D Confirm assumptions D1 to D5 | D Confirm assumptions D1 to D6 | Part 5, s.16 now holds D6 | ruling recorded |
| 29. D Rule for recommending posts to boost | | Specification: part 6, s.6, open point S12. Decided with the client at the workshop of 9 December 2026, then written. Nothing is built for it | ruling recorded |
| 35. F Roles enforced in the database | | Thirteen roles in place of twelve (digital operations added; its own test is on the new card N1) | F4 F5 F9 |
| 36. F Client reviewer sign-in and blocks | | A client also reads the checked weekly and campaign reports of its own brands, and still never a rate, contact or note | **F13** **F14** |
| 38. F Campaign code stored once | F Codes entered from the code site | The KOL plan code is entered from the code site, checked for its form and that it is unique, never made here. Open: none (O2 answered) | **F8** |
| 44. F Formulas held in the database | | Every cost is on the client cost, in three versions (organic, paid, blended); the planned cost is worked out. Open: none | F19 |
| 46. M Create and edit a campaign | | The KOL plan code and the media plan code are entered from the code site at set-up; the campaign list shows the KOL plan code | **M1** M2 **M33** |
| 48. M Grid upload with preview | | Sample grid version 0.3: client cost, planned views and planned engagements columns; no planned cost column | M3 M4 M5 M6 |
| 53. M Rate check against benchmarks | M Rate check of the client cost | Compares the client cost with the planned cost (the client's benchmark CPV times the planned views), and shows Last paid and the creator's earlier client costs | **M36** |
| 76. C Tell creator to post, record posted | | Recording a post sets its four read days (day 3, 7, 10 and 14; posting day is day 1) in place of one insights due date | **C18** C28 |
| 85. R Readings per post and the weekly fetch | R Read days and the daily fetch | Apify, run daily at 06:00, reads on day 3 and day 10; failures keep the last good reading; removed posts are listed. Depends on: C Tell creator to post, record posted. Open: the Instagram, X and Threads test (card 10) | **R1** R2 **R3** |
| 86. R Typed figures with proof | R Creator screenshots on day 7 and day 14 | The creator's screenshot is the exact figure, uploaded and typed on day 7 and day 14 | R4 **R5** |
| 87. R Rounded and exact figures | | The five labels: Rounded, Fetched, Creator screenshot, TikTok One export, Ad account | **R6** |
| 88. R Boosted mark and three totals | R Boosted mark and paid figures | KOL operations marks a piece Boosted with its boost code. Digital operations types paid views, paid engagements and boost spend, and records the end of the boost. Also depends on: F Digital operations role (N1). Open: none | **R7** |
| 89. R Performance flag | | Read on the newest reading | **R8** R9 |
| 90. R Insights and report due dates | R Creator readings and report due dates | Two creator readings (day 7 and day 14). The report is due 5 working days after the last post's day 14 | **R10** |
| 91. R Report kept as checked | | The report opens with the client's benchmark CPV and the client cost; three costs per view and per engagement. Open: none | R11 **R12** |
| 92. R No client access, no screen formulas | R What a client sees; no screen formulas | A client sees only checked reports of its own brands; no formula of foundations s.7 or reporting s.12 in screen code | **R13** **R14** |

## 3. New cards (14)
All new cards start in Backlog, with "Days: not given".

| # | Card | Specification | Depends on | Open | Label | Done-tests |
|---|---|---|---|---|---|---|
| N1 | F Digital operations role | Part 3, s.3 | F Roles enforced in the database | none | Foundations | F22 |
| N2 | M Client cost and planned figures on the grid | Part 4, s.6.1, 6.2 | M Grid upload with preview | none | Campaign management | M48 |
| N3 | C Content codes from the code site | Part 5, s.5, 7.2 | C Content board and pieces; F Codes entered from the code site | none | Content management | C36 |
| N4 | R Stand-in fetch when a screenshot is late | Part 6, s.4, 5 | R Read days and the daily fetch; R Creator screenshots on day 7 and day 14 | none | Reporting | R15 |
| N5 | R Organic views and engagements worked out | Part 6, s.12 | R Boosted mark and paid figures; F Formulas held in the database | none | Reporting | R16 |
| N6 | R Three costs per view and per engagement | Part 6, s.12 | N5; M Client cost and planned figures on the grid | none | Reporting | R17 |
| N7 | R 6-second figure from the screenshot only | Part 6, s.5 | R Creator screenshots on day 7 and day 14 | none | Reporting | R18 |
| N8 | R Platforms read: X and Threads in, YouTube out | Part 6, s.1, 4 | R Read days and the daily fetch | the Instagram, X and Threads test (card 10) | Reporting | R19 |
| N9 | R Weekly report, checked the same Monday | Part 6, s.8 | R Report kept as checked | none | Reporting | R20 |
| N10 | R Reads after day 14 while the campaign is active | Part 6, s.4, 5 | R Read days and the daily fetch; R Boosted mark and paid figures | none | Reporting | R21 |
| N11 | R Planned beside achieved | Part 6, s.8, 12 | N6 | none | Reporting | R22 |
| N12 | R Boost set-up list for digital operations | Part 6, s.6 | R Boosted mark and paid figures; F Digital operations role; C Content codes from the code site | none | Reporting | R23 |
| N13 | O Highest campaign code number made so far | Part 2, needed first; Part 3, s.6 | nothing | none | Owed by the data team | reply recorded |
| N14 | D Which January 2027 campaign carries the first run | Part 6, open point S15 | see Open | Deferred by the admin until the current work is done | Decision for the admin | ruling recorded |

## 4. Not a card: one question for the admin
S3 leaves one point to confirm: is the KOL Planner's written reading shown to the client as written? Version 0.3 builds it as yes. If the admin confirms, nothing changes. If not, it becomes a decision card.

## 5. What follows once the board is changed
- `03-task-list.md` is brought to 106 cards, and `board-card-ids.json` gets the new card ids.
- `06-card-flow.md` stage 6 drops "the reporting part is being reissued", and its card names follow the new titles. Part 8 in the KoLINKS Drive folder is reissued as version 1.1 only on the admin's word.
