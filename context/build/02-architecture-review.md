# KOL operations system build: architecture review (step B)

The drawing is `02-architecture.html`, version 0.3 of 8 December 2026 (PDF in the KoLINKS Drive folder; the version 0.2 PDF is in KoLINKS/Archive). The same drawing is on the shared whiteboard, where the data team replies box by box in its table "Your replies, box by box". Their replies are copied here in their words. Every "differs" becomes a card in `03-task-list.md` or a question for the admin.

Replies to version 0.2: written by the data team on the whiteboard, last change 2026-12-08 (UTC). Version 0.3 changed twelve boxes and added two (31, 32); the whiteboard asks the data team to reply again on those. Until they do, the version 0.2 reply stands beside them for reference.

| Box | Name | Part and section | State in the drawing (v0.3) | Data team's reply to v0.2 | How it differs (their words) | Becomes |
|---|---|---|---|---|---|---|
| 1 | Staff | Part 3, s.3 | Decided | Not built | No staff sign-in: every request runs as one seeded user (lib/actor.ts:12) |  |
| 2 | Client reviewer | Part 3, s.3; Part 5, s.7.4; Part 6, s.9 | Changed in v0.3: please reply again | Not built | No client role, user or route | reply again on v0.3 |
| 3 | Creators | Part 2, decided 1 and 2 | Decided | Matches | Creators never sign in; staff reach them through the WA, Email and DM buttons |  |
| 4 | Data team | Part 3, s.3; Part 6, s.4 | Changed in v0.3: please reply again | Not built | Roles are a fixed list of the 6 old values in the schema (v5_0001:142); no role builder | reply again on v0.3 |
| 5 | Company Google sign-in | Part 3, s.3 | Decided | Not built | No auth library or middleware. The Meta and TikTok OAuth is for creator platforms, not staff |  |
| 6 | Client reviewer sign-in | Part 3, s.3; Part 5, Q1 | Not chosen yet | Not built | Open point Q1; no method proposed yet |  |
| 7 | Shared WhatsApp inbox | Part 4, s.7.1 | Not chosen yet | Not built | Open point P1. The WA button opens wa.me with no introduction message, then asks "Did you send the message?" |  |
| 8 | Email and DMs | Part 4, s.7.1; Part 5, s.8 | Decided | Differs | Email and DM buttons and the "Did you send" log work. No introduction message text, no {creator} {user} {brand} placeholders |  |
| 9 | Discovery tool | Part 4, s.6.1 | Decided; open point named in the box | Differs | discovery_tool exists as a source value, but no mapping for its export (P2). Grid import is generic CSV: only Handle, Platform, Followers required, not 10 headings |  |
| 10 | Campaign management | Part 4, s.3 to 15 | Changed in v0.3: please reply again | Differs | Built: set-up, grid upload, 10-step pipeline, contact buttons, working-day flags, issue log, 9 vetting lines. Missing or different: brief intake checklist, rate check vs benchmark (uses last rate and tier median), drop ask and Lead confirm, overall timeline and team summary, direct-activation hand entry, under-performing flag | reply again on v0.3 |
| 11 | Content management | Part 5, s.3 to 13 | Changed in v0.3: please reply again | Differs | Built: queue, board, piece page, 3 stages x 4 states, 7 named compliance lines, third round, Nano sample flag. Missing: Senior check, "Send selected to client", monthly spot-check. Client reply time is per campaign, not per client | reply again on v0.3 |
| 12 | Client screens | Part 5, s.7.4; Part 6, s.9 | Changed in v0.3: please reply again | Not built | Staff record the client's decisions themselves | reply again on v0.3 |
| 13 | Reporting: the organic view | Part 6, s.3 to 13 | Changed in v0.3: please reply again | Differs | Built: append-only readings per piece, source fetched or typed, report frozen when checked, Planner's text. Missing: rounded mark and proof, fetch result, Boosted mark, all/organic/paid totals, performance flag, report due date, client fields. One cost per view, not two | reply again on v0.3 |
| 14 | Finance and billing | Part 2 | January 2027 | Differs | Built ahead of the spec: finance screens and close-out (features/finance, v5_0004). To check against the January spec |  |
| 15 | Fetch service: Apify | Part 6, s.4 | Changed in v0.3 (chosen, S1 open): please reply again | Not built | No weekly fetch or scheduler (S1). Meta and TikTok OAuth routes exist | reply again on v0.3 |
| 16 | Exact figures | Part 6, s.5 | Changed in v0.3: please reply again | Differs | Figures can be typed (source: typed), but no proof link and no "rounded" mark | reply again on v0.3 |
| 17 | Grid approval | Part 4, s.6.3 | Decided | Differs | One field (not yet / names only / final) with proof; contracts lock until final. No 5 ordered steps, stand-ins or withdrawal |  |
| 18 | Brief approval | Part 4, s.6.4 | Decided | Differs | 4 tier slots (mega, macro, micro, nano) with one sign-off. No short + full pair, no 3-step approval; a re-upload does not withdraw it |  |
| 19 | Content approval, at each stage | Part 5, s.6 and 8 | Decided | Differs | Team checks 7 lines; staff record the client's approve or revise. No Senior check; no client approval inside the system |  |
| 20 | Exceptions go to the KOL Operations Lead | Part 4, s.8.3, 9, 10; Part 5, s.4 | Decided | Differs | Vetting override with a reason: built. Failed compliance line takes a reason only (no Lead, no client proof). Drop needs no Lead confirm. No under-performing flag |  |
| 21 | Each module goes live on the admin's approval | Part 2, how to report progress | Decided | Not built | No hosted test address yet; done-tests can only run locally |  |
| 22 | Sign-in and roles | Part 3, s.3 | Changed in v0.3: please reply again | Not built | 6 old roles, not 12. RLS on with no policies; app uses one pooled login. No column withholding, no client wall, no user_brands | reply again on v0.3 |
| 23 | Home and two languages | Part 3, s.10 | Decided | Differs | Home and "Needs you today" exist for ops roles only. screen_language column, but no EN/ID switch or translations |  |
| 24 | Settings screen | Part 3, s.4.6, 4.7, 5; Part 6, s.13 | Changed in v0.3: please reply again | Not built | Placeholder page. A settings table per client exists, but an edit overwrites (no history) and many starting values are not seeded. No client bands or benchmarks | reply again on v0.3 |
| 25 | Formulas in the database | Part 3, s.7; Part 6, s.12 | Changed in v0.3 (O3 answered): please reply again | Not built | Measures are worked out in screen code (lib/workspace-calculations.ts, lib/pipeline.ts). No formulas table or views | reply again on v0.3 |
| 26 | Codes from the code site | Part 3, s.6 | Changed in v0.3 (O2 answered): please reply again | Differs | Code stored once by a trigger, never rebuilt, but format KC-YYMM-NNN, enforced in the schema (O2). Media plan number stored; no "No media plan number" warning | reply again on v0.3 |
| 27 | Working database (Postgres) | Part 3, s.4 and 9 | Not chosen yet | Differs | Postgres on Supabase for testing only; Cloud SQL is the target (O1) |  |
| 28 | Test version and backups | Part 3, s.9 | Decided; open point named in the box | Not built | Only a test schema with a reset script, and migrate/rollback scripts. No test address, daily backup or restore |  |
| 29 | Company shared drive | Part 2, decided 4 | Decided | Matches | The system stores links (briefs, versions, proofs); files stay on the drive |  |
| 30 | Company store, nightly copy | Part 3, s.8 | Decided; open point named in the box | Not built | Nothing found |  |
| 31 | Code site | Part 3, s.6; Part 6, s.11 (S18) | New in v0.3 |  |  | new in v0.3: reply owed |
| 32 | Ad accounts | Part 6, s.5, 6 and 9 | New in v0.3 |  |  | new in v0.3: reply owed |
