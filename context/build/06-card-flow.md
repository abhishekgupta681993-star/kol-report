# KOL operations system: how to pick up and build a card

Version 1.1, 8 December 2026, issued at the admin's word: section 4 follows the 106 cards of version 0.3. Version 1.0 (8 December 2026, agreed by the admin) is in KoLINKS/Archive. Written for the builders; it stands alone. Everything below the first line is issued as part 8 of the package for the data team (PDF in the KoLINKS Drive folder) and summed up on the board card "S How this board works".

## 1. The one rule
Take the highest card in **This sprint** that is ready. A card is ready when:
1. every card named in its "Depends on" line is in **Done**, and
2. its "Open" line names no decision that is still open (a "D" card not yet in Done).

If no card in This sprint is ready, take a reading card or an owed card (section 4, stage 1). If none of those is left either, say so in a comment on the "S How this board works" card. Do not start a card that is not in This sprint.

## 2. The steps for one card

| # | Step | Where the card is | What you write on the card |
|---|---|---|---|
| 1 | Check it is ready (section 1) | This sprint | Nothing |
| 2 | Claim it: add yourself to the card and move it | In Progress | Comment: "Started, <date>" |
| 3 | Read the specification part and sections the card names, and every done-test on its checklist | In Progress | A question, if anything is unclear (step 8) |
| 4 | Build it in your own repository, your own way | In Progress | Nothing needed |
| 5 | Put it on the hosted test address and hand it to the other builder for testing | Ready for Review | Comment: "Ready on the test address, <date>". Add the other builder to the card |
| 6 | The other builder runs every done-test on the test address, never on a laptop | Ready for Review | The tester ticks each test that passes. One comment per test: pass or fail, the date, who ran it |
| 7 | A test fails: the tester unticks it and sends the card back to the builder | In Progress | Comment: the test, "fail", the date, who ran it, what happened |
| 8 | Stuck: a question, a missing decision, something owed by someone | Blocked | Comment: on whom, and for what. Move it back to In Progress when the answer comes |
| 9 | Every test ticked, each with its pass comment: the tester moves the card | Done | Nothing more |

## 3. Rules that keep the board true
1. **One card at a time.** Each builder has at most one card in In Progress. A card in Blocked does not count, and nor does testing.
2. **Never test your own work.** The builder who built a card never runs its done-tests; the other builder does, and is the name written against each pass. Before claiming a new card to build, test any card in Ready for Review that you did not build.
3. **The card says who.** The builder who claims the card at step 2 builds it; the other builder, added at step 5, tests it. Two builders never claim the same card to build. To hand a card over, swap the names and add a comment.
4. **Done means tested by the other builder.** A card moves to Done only when every done-test on it is ticked, each with pass, the date and who ran it, on the hosted test address.
5. **Never guess.** If the specification is unclear or seems wrong, do not build your own reading of it. Ask in a comment and move the card to Blocked, on the admin.
6. **New work becomes a new card.** If you find work no card covers, add a card to Backlog that names the part and section, or says "not in the specification". The admin and the builders agree when it moves into a sprint.
7. **The sprint is agreed together.** Cards move from Backlog into This sprint only when the admin and the builders agree the sprint. Builders do not move cards into This sprint on their own.
8. **Decisions and owed items.** A "D" card is the admin's decision; the answer is recorded on the card and it moves to Done. An "O" card is something the data team owes, answered in a comment on the card.
9. **When a specification changes**, the admin adds a comment to every card it touches: "Specification changed: part, section, version". Read the new version before you go on with that card.
10. **The look.** Every screen follows the Netlink house look version 1.0, from the Netlink design kit in the KoLINKS Drive folder. The interface demo shows the layout; the specification decides the content.

## 4. The order of the whole build
The "Depends on" lines set this order; the stages are a summary. Within a stage, cards can be built in parallel. Two builders can run two lanes once stage 2 starts: one on the foundations, one on campaign management.

| Stage | Cards, in order (an arrow means "after") | Waits on |
|---|---|---|
| 1. Read and answer, no code | F, M, C, R Read part 3, 4, 5, 6 against what is built. O Four design documents, data model first → O One set of days per module. The other six O cards | Nothing |
| 2. Foundations that need no sign-in | F Tiers by followers and clean handles. F Codes entered from the code site. F Settings per client and working days → F Settings screen: bands and benchmark prices; F Formulas held in the database | Nothing to start; to pass, the test address (stage 3) |
| 3. The test address and sign-in | S Hosted test address and live address → F Sign-in with company Google accounts; F Nightly copy to the company store; F Backups, restore and no secrets → F Roles enforced in the database → F Digital operations role; F Two languages on every screen → F "Other" entries named by a lead; F Client reviewer sign-in and blocks | D Where the working database is hosted; D How a client reviewer signs in |
| 4. Campaign management | M Create and edit a campaign → M Grid upload with preview → M Client cost and planned figures on the grid; M Brief intake checklist and large budgets; M Issue log → M Brief pairs and their lock; M Contact buttons and introduction message; M Price check and back-up names; M Direct activations (Mega+ and above); M Client band beside the tier → M Ten steps and their locks; M Grid approvals in order; M Who sees which campaign → M Final rate, proof and vetting lines; M Flags in working days; M Ways out and replacements; M Pipeline speed with 200 creators; M Timeline, client delay days, team summary → M Rate check of the client cost; M Contract step creates the pieces → M Pieces sent, approved, posted (interim) → M Complete step log | M Create and edit a campaign can start after F Codes entered from the code site |
| 5. Content management | C Who sees content (after F Roles). C Content board and pieces → C Content codes from the code site; C Versions, review and revisions; C Skip a stage; C Corrections by the lead; C Ways out in content; C Board speed with 400 pieces → C Compliance checklist and approval → C Senior's check before the client; C No client review: Nano and screenshots → C Send to client by email → C Client review screen; C Dates, flags and client reply time; C Monthly spot-check → C Passing on and recording client replies → C Full run to approved, module 1 follows → C Tell creator to post, record posted; C Content actions in the step log | C Content board and pieces starts after M Contract step creates the pieces |
| 6. Reporting | R What a client sees; no screen formulas (after F Client reviewer sign-in and F Formulas). R Read days and the daily fetch; R Creator readings and report due dates → R Creator screenshots on day 7 and day 14; R Performance flag; R Report kept as checked; R Platforms read: X and Threads in, YouTube out → R Rounded and exact figures; R Boosted mark and paid figures (after F Digital operations role); R Stand-in fetch when a screenshot is late; R 6-second figure from the screenshot only; R Weekly report, checked the same Monday → R Organic views and engagements worked out; R Reads after day 14 while the campaign is active; R Boost set-up list for digital operations (after C Content codes from the code site) → R Three costs per view and per engagement (after M Client cost and planned figures on the grid) → R Planned beside achieved | O Apify: Instagram, X and Threads test, and its cost (for those three platforms only) |

## 5. Before the first card
1. Read this part and the card "S How this board works".
2. Give one set of days per module on the card "O One set of days per module". Days are never estimated by anyone else.
3. Agree sprint 1 with the admin.
