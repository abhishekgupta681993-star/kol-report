# Digest: what the two builders did on the Trello board "KoLINKs Builds"

Read on 16 December 2026, read-only, through the Trello connector. Times are Jakarta time (UTC+7). The builders are Ferdiansyah Juliputra (his tick is "ian") and Asfa Lazuardi Wicaksono (tick "asfa"). Where the board is silent this file says "not on the board". Attached files were listed, not opened. US dollar figures are the builders' own; a Rupiah figure is given only where they wrote one.

## A. Cards per list, and every card outside Backlog and This sprint

Backlog 86, This sprint 24, In Progress 2, Blocked 0, Ready for Review 2, Done this week 9, Completed 6.

| No. | Title | List | Who worked on it | Last builder activity | What the builder delivered |
|---|---|---|---|---|---|
| 7 | O One set of days per module | In Progress | Asfa (member); Ferdiansyah moved it | 10 December 2026 (due date only) | Nothing. No comment, checklist or file. Due 11 December, not complete. |
| 33 | S Hosted test address and live address | In Progress | Ferdiansyah, Asfa | 15 December 2026 | A checklist "Steps" of 11 items, none ticked. No address, comment or file. |
| 6 | O Four design documents, data model first | Ready for Review | Ferdiansyah (author), Asfa (reviewer) | 10 December 2026 | Four PDFs and a reply; Asfa's review holds it open on four points. |
| 10 | O Apify: Instagram test and the cost of daily reads | Ready for Review | Ferdiansyah | 10 December 2026 | TikTok and Instagram test on 10 links with cost per row. No file. |
| 1 | S How this board works | Done this week | Ferdiansyah marked it complete | 9 December 2026 | Nothing written. |
| 2 | F Read part 3 against what is built | Done this week | Both | 9 December 2026 | Two ticks. One comment of 7 December on the "v5_0007 plan", with plan.pdf. |
| 3 | M Read part 4 against what is built | Done this week | Both | 9 December 2026 | Two ticks. No reply, no file. |
| 4 | C Read part 5 against what is built | Done this week | Both | 9 December 2026 | Two ticks. No reply, no file. |
| 5 | R Read part 6 against what is built | Done this week | Both | 9 December 2026 | Two ticks. No reply, no file. |
| 105 | O Highest campaign code number made so far | Done this week | Ferdiansyah; Asfa member | 10 December 2026 | "KC-2612-005. still a test data" |
| 9 | O Two shared WhatsApp inbox products priced | Done this week | Asfa | 10 December 2026 | Two options priced; one CSV price file and one link. |
| 8 | O Monthly cost of hosting the live system | Done this week | Asfa | 10 December 2026 | Cost table; three links (Hostinger, Supabase, Apify price pages). |
| 11 | O Client reviewer sign-in: your proposal | Done this week | Ferdiansyah; Asfa moved it to done | 11 December 2026 | Full proposal in a comment. |
| 14, 15, 25, 20, 29, 106 | Six "D" decision cards (code format; which cost per view leads; client results; grid headings; boost rule; first-run campaign) | Completed | No builder | None | Nothing from a builder. Manager's notes: each carries an "Answered" ruling of 8 or 11 December 2026. |

This sprint: no card carries a builder comment, tick or file. On 9 December Ferdiansyah moved cards 12, 13, 34, 35, 39 and 40 into This sprint and back to Backlog within minutes. The release 1 reporting cards (107 to 115, 128) and the question cards 125, 126 and 127 were made by the manager on 11 December and are untouched.

## B. What the builders have built or set up, as the board states it

| Subject | What the board says | Card |
|---|---|---|
| Framework and language | Not named. The checklist mentions "'use cache' pages" and "output: 'standalone'" (Next.js terms: an inference) and migrate.py, ruff and pytest (Python: an inference). CI (the automatic checks) uses Postgres 17. | 33 |
| Repository | "The klinx repository", with a docs/ folder (ERD, PRD, architecture, business notes, design) and an artifacts/ folder. | 6, 11 |
| Hosting and where it runs | Proposed: Hostinger VPS KVM 4 with daily backups, plus hosted Supabase. Planned: a "temporary" deploy to an existing VPS that already runs "3 live projects"; Docker images built in CI, pushed to GHCR (GitHub's image store), run with docker compose behind the reverse proxy, folder /opt/slink, a new subdomain with SSL. | 8, 33 |
| Test and live addresses | Not on the board. Card 33's description is still the manager's original text. No comment, no attachment. No password, key or token is on the card. | 33 |
| What happened on card 33 on 15 December 2026 | Asfa marked the card complete and, two seconds later, incomplete, at 10:44 and again at 12:02. The description was not edited. | 33 |
| Card 33 checklist, all 11 items unticked | Phase 0 (owner): "wipe or keep the test data in public"; GitHub plan; VPS details. Phase 1: "Switch the default schema to staging in the code"; a staging-only database role; documents updated "for one database split by schema"; owner runs "migrate.py --schema staging". Phases 2 to 4: faster frontend start; CI on every push with check_migrations.py; "Backend image becomes a one-shot migration runner". Phases 5 to 7: GitHub rules on main; on merge a "db-check (staging vs public vs repo head)" and image build; VPS, subdomain and SSL; deploy "runs the migration runner on public". | 33 |
| Database | Proposal, put to the manager as a question: "One Supabase project (Singapore) with live in schema public and the test version in its own schema, instead of two projects", with a nightly copy of public into the test schema. The checklist calls the test schema "staging". | 6, 33 |
| Migrations | Run by migrate.py with a --schema option. "The v6 migration is not written yet" (9 December). The one before is called v5_0007. | 2, 6, 33 |
| Sign-in | Designed, not reported built: staff sign in with company Google Workspace accounts, no registration. The Google OAuth client "needs your yes". | 6 |
| Roles | Six roles today (the manager's wording on card 2). Whether ERD v6 has all 13, including digital_ops, was asked by Asfa and not answered. | 2, 6 |
| Screens that exist | One is named: "the app's Apify test page (sidebar, Testing)". The design document "does not yet cover the v0.3 screens (settings, client review, boost set-up list, weekly report)". | 10, 6 |
| Apify test, 10 December 2026, 20:35 | Company Apify account; one run per platform; 5 links each "from the historic KOL import", not the 20 test posts. TikTok, clockworks/tiktok-scraper: 4 of 5 (80%), the fifth "Post not found or private"; USD 0.0160 a run, USD 0.0032 a row. Instagram, apify/instagram-reel-scraper: 5 of 5; USD 0.0425 a run, USD 0.0085 a row, of which USD 0.007 is the paid shares add-on (about USD 0.0015 without shares). Together 9 of 10, USD 0.00585 a row on average. Per-row cost "will fall in larger daily batches". Fields returned: not on the board. | 10 |
| Apify, still open | X and Threads; Instagram on the 20 test posts; whether large TikTok counts come back rounded (no post above 200,000 views in the sample); the monthly cost. | 10 |
| Hosting cost (Asfa; Rp 18,383.45 per US dollar) | Per month before PPN (value added tax), year 1: VPS Rp 244,900; backups Rp 208,900; Supabase Pro, one project, USD 25.00 (about Rp 459,000); Apify USD 20.00 (about Rp 368,000). Total about Rp 1,281,000 a month; year 1 with PPN about Rp 15,968,000; year 2 about Rp 19,432,000. A test address with its own database "would require ... one separate Supabase project (still to be decided)". | 8 |
| Client sign-in proposal (Ferdiansyah) | The reviewer registers with their own email, gets a 6-digit code by email, asks for a brand and waits until the Admin approves. Needs a custom mail sender (company Workspace SMTP relay). Files stay on the shared drive and are streamed by the app through a Google service account. Expected new monthly cost Rp 0 (his estimate). | 11 |
| WhatsApp inbox (Asfa) | Option 1, WhatsApp Business app: no message cost, no inbox inside the system. Option 2, WhatsApp Cloud API from Meta: inbox inside the system; about USD 2,292.33 a month with PPN at an assumed 80,000 outgoing messages (low USD 1,944.32, high USD 2,524.34). Recommends option 2. No Rupiah figure given. | 9 |
| Highest campaign code | "KC-2612-005. still a test data" (Ferdiansyah, 9 December 2026). | 105 |

## C. The builders' replies to the four reading cards

There is no section-by-section reply on any of the four. Each has a checklist "Builders" with two items, "asfa" and "ian", both ticked on 9 December 2026; Ferdiansyah moved all four to Done this week at 16:18 and marked them complete at 16:35.

| Card | Part | Already there | There but different | Not there |
|---|---|---|---|---|
| 2 | 3, foundations | Not on the board | Not on the board | Not on the board |
| 3 | 4, campaign management | Not on the board | Not on the board | Not on the board |
| 4 | 5, content management | Not on the board | Not on the board | Not on the board |
| 5 | 6, reporting | Not on the board | Not on the board | Not on the board |

So for performance readings, post links, paid figures, reports and dashboards, the board holds no statement from a builder of what exists in the built system. What it does hold:

| Source | What it says about reporting |
|---|---|
| Card 2, Ferdiansyah, 7 December 2026 (before version 0.3) | "v5_0007 plan is ready ... the CPV basis is already settled by the package: final rate, both CPVs shown in the report ... Next: architect review and ERD update, then write the migration." The manager replied on 8 December that version 0.3 replaces this (client cost, three costs per view, organic worked out, digital_ops types paid figures). No builder answer followed. |
| Card 6, data model ERD v6, Ferdiansyah, 9 December 2026 | Built from the v5 schema and package 0.3; each table marked built, change or new. New tables: user_brand, client_band, benchmark, formula, campaign_approval, campaign_intake, spot_check, post_reading, post_mark, weekly_report, audit_log. Reporting tables among them: post_reading, post_mark, weekly_report, with benchmark and formula beside them. Removed: "the AI, discovery, shortlist, media plan and KPI grading tables". Columns: not on the board (they are in the PDF). |
| Card 6, formulas | "Worked-out figures are database views and functions ... Draft SQL is not yet run; it is checked by hand against the R22 values." |
| Card 6, state | "The v6 migration is not written yet." The reporting tables are on paper only, as of 9 December. |
| Card 6, version 0.4 tables | The manager asked on 11 December for the paid plan and strategy codes, targets, paid lines, paid table per ad per day, Apify link table, organic readings per piece per day, stored campaign table and upload log, by 14 December. No builder reply. |
| Card 6 attachments (PDF, 9 December) | 01 PRD v2.0.pdf, 02 ERD v6.pdf, 03 Architecture v1.0.pdf, 04 Formulas in the database.pdf. Business notes and design document not updated. |

## D. Days and estimates

| Where | What the builders wrote |
|---|---|
| Card 7 | Nothing. The manager asked for days by 14 December 2026, 10:00. No answer as of 16 December. |
| Card 6 | Business notes "planned after the migration", no date. Asfa asked for "a target completion date"; none given. |
| Elsewhere | No number of days and no finish date from a builder anywhere on the board. Card 33's due date was set by Ferdiansyah to 11 December 2026, 18:00, and has passed. |

## E. Questions asked and decisions awaited, not yet answered on the board

| Card | Date | From | Question or decision |
|---|---|---|---|
| 6 | 9 December 2026 | Ferdiansyah | Does one Supabase project with a test schema meet part 3 section 9, and does a nightly copy meet F20? Card 13 (manager, 11 December) says this still waits on the admin. |
| 6 | 9 December 2026 | Ferdiansyah | Google OAuth client in the company's Google Cloud for staff sign-in: "needs your yes". |
| 6 | 9 December 2026 | Ferdiansyah | Listed as still open: P3 house benchmarks, O4, "Mayora values (5 posts, saves)". No answer found on the cards read. (P2 grid headings was answered on card 20, 11 December.) |
| 6 | 10 December 2026 | Asfa to Ferdiansyah | Confirm ERD v6 has 13 roles, site codes KC, MP and content, and planned views, planned engagements and client cost; update business notes; remove or list the PRD extras. |
| 6 and 18 | 10 December 2026 | Asfa | Supabase in Singapore: data outside Indonesia is still an open question. Card 18 awaits the admin's ruling. |
| 11 and 22 | 10 December 2026 | Ferdiansyah | Approve the email-code method and the file method; create the Google Cloud project and service account; add it to the shared drive; set up the SMTP relay; confirm self-registration against F14. Card 22 awaits the ruling. |
| 33 | undated | Ferdiansyah | Owner items: wipe or keep the test data in public; GitHub plan; VPS details and subdomain. |

The manager's questions the builders have not answered: days (7), paid data access and fields (125), schema export and whether the code site writes into the same database (126), monthly Apify cost and rounding (10), version 0.4 tables (6).

## F. Cards answered in a comment, so treatable as done

| Card | Treat as done? | What stays open |
|---|---|---|
| 105 | Yes | Nothing |
| 8 | Yes | The test database arrangement |
| 9 | Yes | The builder's own list of items to validate |
| 11 | Yes | The admin's approval (card 22) |
| 10 | Partly | Monthly cost; rounding; X and Threads; the 20 test posts |
| 6 | Partly | Business notes; design document; version 0.4 tables; Asfa's four points |

Marked complete but not answered: 2, 3, 4, 5 (ticks only) and 1. Not answered: 7. Not done: 33.

## G. Conflicts with what is known from elsewhere

| Known fact | What the builders' words say | Card |
|---|---|---|
| One Supabase project; public is live, staging is test | Ferdiansyah's proposal and checklist agree. Asfa disagrees: "A test schema in the same project with a nightly database copy does not meet either requirement"; and a test address "would require ... one separate Supabase project". The cost table prices one project. No ruling is on the board. | 6, 8, 33 |
| staging is the test schema | The switch is unticked: "Switch the default schema to staging in the code" and "run migrate.py --schema staging" are both open, and Phase 0 asks whether to "wipe or keep the test data in public". On the board's evidence the code still points at public and public holds test data. | 33 |
| Schemas code_site and code_site_test | Not on the board in the builders' words. Cards 126 and 127 ask whether the code site writes into the same database; no builder answer. | 126, 127 |
| Schema changes go through a separate repository, db-migrations | db-migrations is never named. The builders write of migrate.py, check_migrations.py in the app's CI and a backend image that "becomes a one-shot migration runner" and runs "on public" at deploy. This reads as migrations kept in the application repository (an inference); it does not match. | 6, 33 |
| LinkTrace issues all codes; view code_site.kolinks_codes | Neither name is on the board; cards say "the code site". The builders' own system has made codes up to KC-2612-005 (test data). No builder says how the system will read codes from the code site. | 105, 38 |
| Other | Asfa notes that part 3 section 9 "mentions Cloud SQL; however, we are using Hostinger + Supabase". Six roles built against thirteen specified. | 8, 2 |

## Timeline of builder actions (Jakarta time)

| Date | What the builders did |
|---|---|
| 7 December 2026, 22:07 | Ferdiansyah attached plan.pdf to card 2: "v5_0007 plan is ready". |
| 9 December 2026, morning | Both pulled cards 2 to 11 and 105 into This sprint with members and due dates. |
| 9 December 2026, 10:19 to 16:35 | Ticks on cards 2 to 5; all four to Done this week and complete. |
| 9 December 2026, 14:06 and 17:26 | Asfa posted the hosting cost (8) and the WhatsApp pricing (9); both edited next day and headed "10 December 2026". |
| 9 December 2026, 18:09 to 19:49 | Ferdiansyah answered 105; attached the four PDFs to card 6 and replied; put 7 and 10 In Progress; gave card 33 its checklist. |
| 10 December 2026 | 11:45 card 105 done. 14:36 Ferdiansyah's sign-in proposal (11). 15:17 cards 8 and 9 done. 15:50 Asfa's review of card 6. 18:22 Ferdiansyah ticked "Build Dockerimage" on card 33 (an item since removed in a rewrite of the checklist) and moved it to In Progress. 20:54 Apify test (10). |
| 11 December 2026 | 13:22 Asfa moved card 11 to Done this week. (Manager, 13:07 to 13:27: version 0.4 notes and the release 1 cards.) |
| 12 to 14 December 2026 | No builder action on the board. |
| 15 December 2026, 10:44 and 12:02 | Asfa marked card 33 complete and at once incomplete, twice. |
| 16 December 2026 | No builder action at the time of reading. |

Method note: the board's activity feed fails without a type filter (deleted attachments on card 6), so it was read with every type except attachment events, back to 6 December 2026; attachment events were read card by card.
