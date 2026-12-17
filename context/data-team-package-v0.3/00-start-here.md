# KOL operations system: version 0.3, package for the data team

Prepared 8 December 2026 for the builders of the data team. It replaces the version 0.2 package of 6 December 2026 in full: nothing in the earlier package is needed to read this one.

## What this is
The specifications for the KOL operations system, version 0.3, with their done-tests (the checks that say a piece of work is finished). Like version 0.2, it is written against the system you have already built: every specification opens with "Against what is already built".

## What has changed since 6 December
1. The admin has ruled on how creator posts are read and reported. Reporting (part 6) is rebuilt on those rulings and is now called the organic view: how many views each creator post earned by itself, apart from the views that were paid for, and what each kind of view cost.
2. The main changes in reporting:
   - Each post on TikTok, Instagram, X and Threads is read on set days counted from its own posting date. A fetch through Apify, run by the data team, on day 3 and day 10. The creator's own analytics screenshot on day 7 and day 14. Where no screenshot arrives, a fetch takes its place. After day 14, a weekly read while the campaign is active, and nothing once it is marked completed. YouTube creator posts are not read.
   - Views and engagements are of three kinds only: organic, paid and blended (the two together). Organic is worked out as blended minus the paid figures from the ad account. Paid views, paid engagements and boost spend are typed by digital operations, a new role, which also takes the details of the posts to be boosted from a boost set-up list in the system.
   - Every cost is a client cost, never the creator's final rate. The planned cost is the client's benchmark CPV (cost per view) for the creator's tier times the planned views typed by the KOL Planner; the client cost is the final price, entered on the grid by KOL operations after negotiation. CPV and cost per engagement each come organic, paid and blended. There is no CPM. Planned figures are kept apart from achieved ones and shown side by side.
   - A weekly report is kept for each running campaign every Monday, checked by KOL operations the same day, with a short reading by the KOL Planner. The client sees the checked weekly reports and the campaign report of its brands.
   - The 6-second figure comes only from the creator's screenshot, uploaded for each creative; no estimate is shown. Every figure carries one of five labels: Rounded, Fetched, Creator screenshot, TikTok One export, Ad account.
3. Parts 3, 4 and 5 change only where reporting touches them: the new role; the grid's planned views, planned engagements and client cost, with the planned cost worked out and the rate check comparing the two; the settings for the read days; the formulas; the four read days that replace the single insights date; the download of creative links, posted links, content codes and boost codes; and the codes: this system makes no code, and takes the KOL plan code, the media plan code and a content code for each piece from the company's code site. Every changed line in parts 3 to 6 is marked **v0.3**.
4. The scope and the order of work are unchanged.

## What is in the package
| Part | Document | What it is | Done-tests |
|---|---|---|---|
| 1 | Start here | This note | |
| 2 | Builders' guide | Reading order, what is already decided, the order of work, how progress is reported, what is needed from you first | |
| 3 | Foundations specification, v0.3 | Sign-in and roles, tables, the settings screen, identifiers, formulas, the nightly copy, hosting and backups, languages | 22 (F1 to F22) |
| 4 | Campaign management specification, v0.3 | From the brief to the posted content, creator by creator, with the approvals of the grid and the brief | 48 (M1 to M48) |
| 5 | Content management specification, v0.3 | Every piece of content, the compliance checklist, the client's review screen | 36 (C1 to C36) |
| 6 | Reporting additions specification, v0.3 | The organic view: when each post is read, the creator's figures, organic, paid and blended views, the costs, the boost set-up list, the weekly report | 23 (R1 to R23) |
| 7 | The drawings | Four pages of screens, drawn for version 0.1. The look and the flow only | |
| 8 | How to pick up and build a card | Issued separately on 8 December 2026; it still applies to version 0.3 unchanged | |
| File | `sample-grid-v0.3.csv`, sent with the PDF | An invented grid of twelve rows that the done-tests use | |

129 done-tests in all. Test numbers already on the task board keep their numbers; F22, M48, C36 and R15 to R23 are new.

## How the parts refer to each other
Every reference in this package is to a part of the package, by its number, or to the one file sent with it. No part asks you to open anything else. If you find a reference you cannot follow, it is a mistake in the package: tell the admin.

Short names are used inside parts 3 to 6. "Foundations" is part 3. "Module 1" and "campaign management" are part 4. "Module 2" and "content management" are part 5. "Reporting" and "the reporting specification" are part 6. "The drawings" always means part 7. A line such as "foundations, section 7" means section 7 of part 3.

## What is needed back
1. For every section of parts 3 to 6, one of three answers: already there; there but different, and how; not there. If you have already sent these for version 0.2, send them again for the lines marked v0.3 only.
2. One set of days of work per module against version 0.3, saying how many builders it assumes.
3. The items listed in part 2 under "What is needed from you first". For reporting: Instagram, X and Threads posts read through Apify on the 20 test posts. The monthly cost of Apify can follow later. For the codes: the highest campaign code number your system has made, so that the code site's series starts above it.
4. Your questions, by part and section number, and any assumption you find wrong. Each specification lists its assumptions and its open points near the end.

## Four things to keep in mind while reading
1. Where a drawing in part 7 and a specification differ, the specification stands.
2. The open points at the end of parts 3 to 6 are for the admin to rule. Build what each one says to build until it is ruled, and say if one of them would be costly to change later.
3. The system sends no message by itself, and no unofficial WhatsApp connection is used, now or later.
4. No key or password in any file. No real creator's contact or identity data while building. Nothing that costs money, no new account, repository or cloud project, and no access for any person, without the admin's yes on that step.
