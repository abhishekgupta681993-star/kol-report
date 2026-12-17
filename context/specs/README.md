# KOL operations system: build files

For the data team (the builders), who write the code. Supplied by the admin, who approves each module before it goes live and reviews progress. Updated 8 December 2026 for version 0.3 of the specifications.

> **10 December 2026: the build order changes; nothing is dropped.** The admin ruled that every module stays in scope, campaign management and content management included, with all their done-tests. Only the order changes: the reporting system is built first and fully (paid and organic), fed by an upload of Netlink's social system campaign workbook and by the paid, organic and merged tables in Supabase; then campaign management; then content management. The reason: Mayora needs a live dashboard per campaign from 1 January 2027. The change note that describes it is on hold while the flow is redrawn (operator, 10 December 2026) and will be reissued. The builders' guide (part 2 of the package) will say the same in version 0.4.

`00-FILE-INDEX.md` lists every file of this build and what is in it.

## Read in this order
1. `01-foundations-spec-v0.3.md`: sign-in and roles (with the client reviewer and digital operations), tables, settings, formulas, languages, hosting and backups, the nightly copy. 22 done-tests.
2. `02-module-1-campaign-management-spec-v0.3.md`: from the brief to the posted content, creator by creator, with the approvals of the grid and the brief. 48 done-tests.
3. `03-module-2-content-management-spec-v0.3.md`: every piece of content, the compliance checklist, the client's review screen. 36 done-tests.
4. `04-reporting-additions-spec-v0.3.md`: reporting as the organic view of each creator post: when each post is read, the creator's own figures, organic and paid views, every cost on the client cost, planned beside achieved, the boost set-up list for digital operations, the weekly report. 23 done-tests.
5. `test-data/sample-grid-v0.3.csv`: an invented grid of twelve rows used by the done-tests. In v0.3 the planned cost column is gone (the planned cost is worked out) and three columns are added: planned views, planned engagements, client cost.
6. `../working/2026-11-15-kol-operations-system-blueprint-v0.1.html`: the drawings, made for v0.1. They show the look and the flow of the screens. They do not yet show the approvals, the client review screen, the settings screen or the new roles. Where a drawing and a specification differ, the specification stands.

Versions 0.1 and 0.2 are kept as history. Version 0.3 replaces them. What changed from version 0.2: the reporting part, rebuilt on the admin's rulings of 8 December 2026, and the lines of the other three parts that it touches. Every changed line is marked **v0.3**.

Still to come: finance and billing, in January 2027, after a session with the finance team.

## How the specifications are written
You have already built a working system to your own design. Each specification therefore opens with "Against what is already built", taken from your written answers, and is to be read against your screens and your data model. For every section, report one of three things: already there; there but different, and how; not there. Your own names for tables and roles stay where the meaning is the same.

## What is already decided (do not reopen without the admin)
1. Staff use a website. Creators stay on WhatsApp, email and direct messages. A client signs in to review content and (**v0.3**) to read the checked weekly reports and campaign reports of its brands.
2. The system sends nothing by itself. A button opens the conversation and the user confirms what was sent. Creator chats run from one company WhatsApp Business number through WhatsApp's official business interface and a shared inbox product. No unofficial WhatsApp connection is used, now or later.
3. The screens save to a working database (Postgres). Every night agreed tables are copied into the company store. Where the working database is hosted is not yet decided.
4. Files (grids, briefs, drafts, proofs) are kept on the company shared drive. The system stores the link.
5. Every calculated figure comes from one written formula held in the database. No figure is worked out in screen code, and nobody types a calculated number.
6. Every day count, limit and threshold is a setting, and a client can have its own value.
7. The system's tiers are by followers. A client's own bands and benchmark prices are typed and changed on the settings screen.
8. Creators at Mega+ and above are handled directly: no pipeline, results entered by hand.
9. Every screen is available in English and in Bahasa Indonesia.
10. Built module by module, each working end to end before the next: campaign management, content management and reporting in December 2026; finance and billing in January 2027.
11. Any step that starts a monthly cost, creates an account, a repository or a cloud project, or gives a person access waits for the admin's yes on that step.
12. No password, key or token is written in any file, sheet, chat or repository.
13. No real creator's phone number, identity document or bank detail is used while building. Use the invented test data.
14. **New in v0.3.** Reporting reads each creator post on TikTok, Instagram, X and Threads on set days counted from its own posting date: a fetch through Apify, which the data team runs, and the creator's own analytics screenshot twice. YouTube creator posts are not read. Organic views are worked out as blended views minus the paid views from the ad account.
15. **New in v0.3.** Every cost is a client cost, never the creator's final rate. The planned cost is the client's benchmark CPV for the tier times the planned views; the client cost is the final price, set by KOL operations after negotiation. Views, engagements and every cost come in three versions only: organic, paid and blended. CPV means cost per view; there is no CPM. Planned figures are kept apart from achieved ones.
16. **New in v0.3.** This system makes no code and no ad account name. The KOL plan code, the media plan code and a content code for each piece come from the company's code site and are entered here; the name of a boosted post in the ad account is built on the code site from its content code.

## Order of work
Foundations come first, because sign-in, roles and the settings are used by everything else and the client's review screen cannot open without them. After that, propose the order of the three modules and give days for each.

## How to report progress
For each done-test: pass or fail, the date, and who ran it. The done-tests of a card are run by the other builder, never by the one who built it. A module is finished when all its done-tests pass on the hosted test address, not on a laptop. Give one set of days per module against version 0.3 before starting.

## What is needed from you first
1. Your four design documents, the data model first.
2. One set of days of work per module against version 0.2.
3. The monthly cost of hosting the live system, for the admin's decision.
4. Two shared WhatsApp inbox products priced for the team's size.
5. Instagram, X and Threads posts read through Apify on the 20 test posts. The service is decided (Apify); its monthly cost can follow later.
6. How a client reviewer signs in, and how they open a version without access to the shared drive.
7. **New in v0.3.** The highest campaign code number your system has made, before the code site issues its first `KC-` code, so that the site's series starts above it.

## Status
| File | Version | Status |
|---|---|---|
| Foundations specification | v0.3 | Draft, awaiting the data team's read against what is built, and the admin's approval |
| Campaign management specification | v0.3 | The same |
| Content management specification | v0.3 | The same |
| Reporting additions specification | v0.3 | The same |
