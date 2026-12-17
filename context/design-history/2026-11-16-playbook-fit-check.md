# KOL Team Playbook against the KOL operations system: fit check, v0.1

Written 16 November 2026 by the Workshop (Build 28). Question from the operator: can the system being specified carry the checks, flags and timelines of the KOL Operations Lead's playbook?

Sources: the playbook, "(INTERNAL) KOL Team Playbook (1).pdf", 32 pages, read in full by a helper whose extract is `digests/2026-11-16-kol-playbook-process-extract.md` (every rule with its page); the three specifications in `../system/` (foundations, module 1, module 2, all v0.1). Page numbers below are the playbook's.

## 1. Answer
Yes. Of 35 rules or groups of rules in the playbook:

| Verdict | Count | Meaning |
|---|---|---|
| Already in the specifications | 3 | Nothing to change (rows 8, 27, 35) |
| Can be added to the specifications now | 22 | Seventeen changes, E1 to E17 in section 3. None needs new technology; each is a field, a checklist, a date rule or a lock |
| Belongs to modules 3 and 4 | 5 | Finance (contract clauses, payment, close-out) and reporting (formulas, 7-day capture, report sign-off). Carried into those designs |
| Can be recorded but not enforced | 2 | The system cannot see a client email or a meeting, or pause a post; it can hold the record and the clock (rows 29, 31) |
| Differs from a later decision | 2 | The order of brief and contract, and the tier names (rows 10, 33; section 4) |
| Split across modules | 1 | The four templates "to build" (row 34) |

The largest gap is the timeline. The playbook runs every project on twelve dated steps counted in working days, with a buffer and a fourth flag, "Live date slips". The specifications today hold only two dates per campaign. Change E1 closes this and is the one that most affects the build.

The playbook is a draft: most pages say "proposed", several numbers are marked to be verified, and page 32 lists eight open decisions. Every number below must therefore be a setting the Admin can change, not a fixed value (change E4).

## 2. Rule by rule
"Today" means the v0.1 specifications. Seats are named as the playbook names them; section 4 deals with the difference from the system's seats.

### Timeline and flags
| # | Playbook rule | Page | Today | Verdict |
|---|---|---|---|---|
| 1 | Twelve steps in working days: grid 3, sign-off 1, client approval 2, contracts and briefs 3, drafts 3, draft review 2, client draft approval 2, posting 1 (17 days, handover to live); report 5, sign-off 1, report approval 2, close-out 5 (13 days, last post to Finance) | 19, 20 | Two dates only: contract due, posting due | Add: E1 |
| 2 | Four dates entered: Live Date, Strategy Handover, Client Delay, Last Post Date. Latest dates counted back from the live date. Buffer = working days between actual and latest handover | 21, 22 | Not there | Add: E1. Client delay and last post date can be worked out by the system instead of typed |
| 3 | One flag per project: On track, At risk (due within 2 working days), Late, Live date slips (delays have used up the buffer) | 21 | Flags per creator and per piece; none per campaign; no "Live date slips" | Add: E1 |
| 4 | Late approval: +1 working day on every later date per day late; buffer used first; new dates confirmed to the client in writing the same day | 23 | An optional rule per piece in module 2 | Add: E1 (at campaign level). The written confirmation is recorded, not sent |
| 5 | Team Summary: every project At risk, Late or slipping, and every client approval due in the next 5 working days; reviewed on Friday | 21 | A personal "Needs you today" list only | Add: E2 |
| 6 | Collective leave days (cuti bersama) skipped in every count | 20 | Public holidays not counted (open point P3) | Add: E3 |
| 7 | Numbers are proposals | 32 | Fixed in the text | Add: E4 |

### Gates and approvals
| # | Playbook rule | Page | Today | Verdict |
|---|---|---|---|---|
| 8 | No KOL contracted before the grid is approved | 8 | The approval gate locks the contract step | Already in. The "and PO released" half was dropped on 10 November (grid approval first; PO for invoicing only) |
| 9 | No KOL posts before a signed contract and an approved brief | 27 | Contract: yes, by the step order. Brief approval: no | Add: E5 |
| 10 | KOL documents (identity or tax number, bank details) and signed contract before the KOL brief goes out | 25 | The brief is shared before the rate is agreed (12 November design) | Conflict: K2 |
| 11 | KOL Lookup before any rate negotiation; negotiation opens from the last rate, or the tier median for a new KOL | 27 | "Last paid" and the tier benchmark are shown in the creator panel | Partly in. Add: E6 |
| 12 | A KOL above the last rate or above the tier median stays only with a written reason | 27 | Not enforced | Add: E6 |
| 13 | Two checks before anything leaves: preparer, KOL Manager final check, Head of KOL sign-off within 1 working day, for grid, contract, KOL brief, report and close-out file | 10 | Reports carry a "checked by" stamp. Nothing else | Add: E5 (brief), E7 (grid). Contract and close-out go to module 3; report to module 4. Needs a checker seat: K1 |
| 14 | Content drafts: KOL Executive, then KOL Manager final check, then the client | 10 | A KOL Executive can send to the client alone (assumption D2) | Add: E8 |
| 15 | Two revision rounds; a third needs KOL Manager approval; one failed compliance line counts as a round | 15, 16, 24 | Rounds are counted; no limit | Add: E9 |
| 16 | A budget of IDR 1 billion or more brings the Head of KOL in from the brief | 6 | Not there | Add: E10 |

### Checks
| # | Playbook rule | Page | Today | Verdict |
|---|---|---|---|---|
| 17 | Seven vetting checks per KOL (brand safety, competitor conflict, audience fit, authenticity, performance, rate, reliability). A fail is out of the grid unless the Head of KOL approves in writing | 14 | Not in the system (assumed done while the grid is built) | Add: E11 |
| 18 | Seven-line content compliance check on every draft | 16 | Not there | Add: E9 |
| 19 | Brief intake: eleven items, nine required; a missing item goes back to the client the same day | 9 | Six of the eleven are set-up fields | Add: E12 |

### Results, reporting and the scorecard
| # | Playbook rule | Page | Today | Verdict |
|---|---|---|---|---|
| 20 | Formulas: engagements = likes + comments + shares + saves; ER = engagements ÷ views; view rate = views ÷ followers; CPV, CPE; CPM = spend ÷ views × 1,000 | 17 | CPV and CPE the same. ER and view rate left "Not yet defined" because the 12 November meeting used other definitions | Module 4, after ruling K3. Add CPM: E13 |
| 21 | Results captured 7 days after posting, from the KOL's insight screenshots | 15, 17, 25 | Not stated | Module 4. Add the 7-day clock per piece: E13 |
| 22 | Report shows results against the KPI, actuals against the grid estimate for every KOL, best and weakest KOLs, changes for the next wave; due 5 working days after the last post; signed off in 1; approved by the client in 2 | 17, 20 | "Checked by" stamp only | Module 4. The three dates come with E1 |
| 23 | Monthly scorecard: on-time milestones 90%; client approval delay; forecast accuracy 80 to 120%; revision rounds 2 or fewer; sign-off within 1 day; database logging within 5 days | 30 | Not there | Add: E14. Every figure can be counted from the system's own log once E1 is in |
| 24 | Every estimate traces to actuals, database history or a named benchmark | 27 | Estimated views are stored from the grid, without their source | Add a "source of estimate" field: E13 |

### Finance (module 3)
| # | Playbook rule | Page | Today | Verdict |
|---|---|---|---|---|
| 25 | Contract carries thirteen clauses (deliverables, posting window, live link within 1 hour, 2 revision rounds, keep-up period, usage rights, ad access codes, exclusivity, insights at 7 days, disclosure, takedown within 24 hours, late-post remedy, payment, confidentiality) | 15 | Outline only | Module 3. The terms that the system must act on (usage period, exclusivity, ad code, keep-up) become fields on the activation: E15 |
| 26 | Finance flow: invoice checked against contract and live post within 2 working days; tax by type of payee; close-out file to Finance 5 working days after the report is approved | 25 | Outline only | Module 3, with the finance team |
| 27 | Every post logged in the KOL database within 5 working days of the report; no brand names in the KOL database | 12 | Activations are written as the work happens; the KOL database holds no brand | Already in, and sooner than the rule asks |

### Escalation, capacity and service
| # | Playbook rule | Page | Today | Verdict |
|---|---|---|---|---|
| 28 | Five triggers escalated the same day in a four-part message (what happened, impact, options, recommendation): deadline at risk by 2 or more working days, spend over budget, a KOL misses a post or breaks a term, client complaint, brand-safety risk | 28 | Deadline flags only | Add: E16. The first three can be raised by the system; the last two are raised by a person |
| 29 | Crisis protocol: rate Low or High within 1 hour, pause unposted content within 1 hour, tell the client the same day (2 hours if High), log within 1 working day | 29 | Not there | Record only: E16 holds the rating, the times and the log. The system cannot pause a creator's post |
| 30 | Capacity: 6 active projects per KOL Manager, 3 in execution per KOL Executive; a live date under 17 working days needs the Head of KOL's acceptance the same day | 6 | Not there | Add: E17 (warnings, not locks) |
| 31 | Service commitments: client reply within 4 working hours; meeting recap within 24 hours; brief assigned within 1 working day | 24 | Not there | Record only. The system cannot see email or meetings. Assignment within 1 day can be counted |
| 32 | The weekly meetings run from the tracker on screen, no slides | 11 | | Served by E2 |
| 33 | Tier names: Nano, Micro, Mid, Macro, Mega, Celeb or Super Mega (no bands) | 31 | Netlink bands of 12 November: Nano to Mega+++ | Conflict: K4 |
| 34 | Templates "to build": brief intake form, KOL brief, campaign report, close-out file | 31 | | Intake becomes E12; report is module 4; close-out is module 3. The KOL brief stays a file |
| 35 | Outreach, follow-up and replacement of creators | none | Specified from the 12 November meeting | Already in. The playbook is silent here |

## 3. Changes proposed to the specifications (v0.2)
| # | Change | Specification |
|---|---|---|
| E1 | **Campaign timeline.** Two dates entered at set-up: live date and strategy handover date. The system lays out the twelve steps by counting working days back from the live date, shows the buffer, records the actual date of each step from what happens in the system (grid signed off, grid approved, all contracts signed and briefs sent, drafts in, drafts reviewed, drafts approved, posted, report, close-out), and gives the campaign one flag: On track, At risk, Late, Live date slips. Days lost to a late client approval are counted from the recorded dates, not typed, and move every later date. A campaign is therefore created at handover, not at grid approval | Module 1 |
| E2 | **Team summary screen** for the KOL Operations Lead: every campaign At risk, Late or slipping, and every client approval due in the next 5 working days | Module 1 |
| E3 | **Holiday list**: a look-up table of public holidays and collective leave days, kept by the Admin, skipped in every working-day count | Foundations |
| E4 | **Settings table**: every day count, limit and threshold in the playbook is a setting, with its value, its unit and the date it was last changed | Foundations |
| E5 | **Brief sign-off**: each brief slot is checked, then signed off; "Share brief" is locked until then | Module 1 |
| E6 | **Rate check**: the creator panel shows the suggested opening rate (last paid, or the tier median for a new creator). At "Log final rate", a rate above the last paid or above the tier median needs a written reason and carries a mark | Module 1 |
| E7 | **Grid sign-off**: a tick by the KOL Operations Lead with the date, before the grid goes to the client | Module 1 |
| E8 | **Final check before the client**: a piece reaches "Ready for client" only after a second person has checked it | Module 2 |
| E9 | **Compliance checklist and round limit**: the seven lines are ticked at each review of a draft or final; a failed line can only end in "Ask for revision"; a third round needs approval and is marked | Module 2 |
| E10 | **Large budgets**: a campaign at or above the set amount adds the KOL Operations Lead as a member from the start and marks the campaign | Module 1 |
| E11 | **Vetting block** per creator: seven lines, each Pass, Fail or Not checked, with evidence and who checked. Performance, rate and reliability are filled from Netlink's own history; competitor conflict is warned from past activations; audience fit and authenticity come from the discovery tool's export where it carries them; brand safety is ticked by a person. A Fail or a Not checked locks "Log final rate" unless the KOL Operations Lead overrides with a written reason | Module 1 |
| E12 | **Brief intake checklist** on the campaign: the eleven items, nine required, each with a tick and a note or a file. An incomplete checklist shows "Brief incomplete" on the campaign | Module 1 |
| E13 | **For reporting**: CPM added to the formulas; a 7-day "insights due" clock on every posted piece; a "source of estimate" field beside estimated views | Foundations, module 2, module 4 |
| E14 | **Scorecard**: the six monthly measures counted from the log and shown to the KOL Operations Lead | After go-live |
| E15 | **Contract terms as fields** on the activation: posting window, usage period, ad access code and its duration, exclusivity period, keep-up period | Module 3 |
| E16 | **Issue log**: an "Over budget" mark when final rates exceed the budget; a "Raise an issue" button with the four-part form, the Low or High rating, and the times of each step | Module 1 |
| E17 | **Capacity and short-timeline warnings**: a warning when a person is given more live campaigns than the set limit, and when a live date is fewer than 17 working days from handover, with the KOL Operations Lead's acceptance recorded | Module 1 |

## 4. Points where the playbook and later decisions differ (to settle with the KOL Operations Lead)
| # | Point | Playbook | Since then | Proposed |
|---|---|---|---|---|
| K1 | Seats | Head of KOL; KOL Manager (leads a pod, does every final check); KOL Executive; Admin (contracts, payments, database) | The structure of 10 November has KOL Planners in the strategy team, Senior KOL Executives and KOL Executives. The system has no checker seat, and its "Admin" is the operator's control seat, not the team's administrator | Name who does the final check (proposed: Senior KOL Executive) and add a "KOL administrator" seat for contracts and payments |
| K2 | Order of brief and contract | Documents and signed contract first, then the KOL brief | 12 November: the brief is shared before the rate is agreed | Decide whether there are two documents (a short brief for quoting, the full brief after contract) or one order |
| K3 | Engagement rate and view rate | ER on views; view rate on followers | 12 November: ER on followers; view rate as actual over planned views | Adopt the playbook's written definitions, and keep "actual over planned views" under its playbook name, forecast accuracy |
| K4 | Tiers | Six names, no bands, with Mid and Celeb | 12 November: seven Netlink bands, no Mid | Keep the 12 November bands; the playbook is updated |
| K5 | Who builds the grid | KOL Manager and KOL Executive, 3 working days from handover | The strategy team builds the initial grid | Decide who owns steps 1 and 2 of the timeline and when the clock starts |
| K6 | PO in the gate | Grid approved and PO released | 10 November: grid approval only | Confirm the playbook is updated |
| K7 | Two meanings | "Buffer" is both the 1-day posting step and the days between actual and latest handover; "At risk" is both due within 2 days and slipping by 2 days | | One meaning each before E1 is built |
| K8 | Report clock | Insights at 7 days after posting; report due 5 working days after the last post | | The two can collide; decide which gives way |

## 5. What the system cannot do
- Judge a creator's past content for brand safety, or a draft against the brief. It holds the checklist, the evidence and the name of the person who ticked.
- See client emails, calls or meetings in version one. Reply times and recaps cannot be measured.
- Pause or remove a creator's post.
- Read a creator's private insights. Results at 7 days come from the creator's screenshots or from the reporting route project 06 settles.

## 6. Not yet seen
The playbook shows only four columns of the Team WIP Tracker and no column list for the KOL Grid Template, the KOL Database, KOL Lookup or the Benchmarks tab. Those sheets are needed before E1, E6 and E11 are written in full.
