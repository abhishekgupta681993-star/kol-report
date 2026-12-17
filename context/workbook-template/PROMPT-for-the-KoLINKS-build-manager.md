# Prompt for the KoLINKS build manager (paste into its session on the company account)

Written by the Workshop, 11 December 2026 (third issue), on the social system workbook v0.5 and the operator's rulings after the QC. Replaces the earlier issues. Paste everything between the two lines. File names updated to v0.6 by work Atlas, the template owner, on 14 December 2026; read `00-NOTE-FROM-THE-TEMPLATE-OWNER-v0.6-2026-12-14.md` in the same folder first.

---

Pull the repository first. Then read the template owner's notes `00-NOTE-FROM-THE-TEMPLATE-OWNER-v0.6-2026-12-14.md` and `00-NOTE-FROM-THE-TEMPLATE-OWNER-v0.6.1-2026-12-15.md` (v0.6.1: YouTube out, the LinkTrace tab KoLINKS ignores) and `00-NOTE-FROM-THE-TEMPLATE-OWNER-v0.7-2026-12-16.md` (v0.7: nothing moves; read the client cost from KOL grid BS after the launch; stories, buzzers) (in the folder named below; they say what changed in v0.6, v0.6.1 and v0.7 and what you must do), then read `04-kol-team/system/CHANGES-FOR-V0.4.md` in full, and the files beside it in `04-kol-team/system/from-the-workshop-2026-12-10/`: the workbook `Template - Social system campaign workbook - v0.7 - blank.xlsx` and its worked example, `03-COLUMN-MAP-v0.7.md` (what the upload reads, what is entered in KoLINKS, the only cells KoLINKS may write), `01-WORKBOOK-GUIDE-v0.7.md`, `02-DASHBOARD-REPORT-VIEW-v0.1.md` (the client report), `04-QC-SOCIAL-SYSTEM-2026-12-10.md` (what did not add up, and how it was settled) and the five pictures in `whiteboard-section-8/`. Ignore `superseded/`.

What has changed, in my words: KoLINKS keeps every module; only the order changes. Reporting goes first and must be live by Friday 18 December 2026 for the Waffelo campaign, as I told Kristian, Asfa and Ferdiansyah at the kickoff on 10 December. Reporting is fed by an upload of our social system campaign workbook (a shared Google Sheet per campaign, uploaded as .xlsx when the client approves the plan and on every change; each upload replaces the plan), by an entry screen in KoLINKS for post links and boosts, by Apify daily from each post link, and by paid data from Wahyu's BigQuery and then the TikTok and Meta ad accounts. Supabase merges them into a stored campaign table that the dashboard only reads. The plan is governed by impressions (reach x frequency; an impression is a 1-second view; at least 20% organic). Cost per view is per 1-second view. Mayora works on transparency, with no margin. Organic views are total views less paid views on both TikTok and Instagram. The KOL discovery tool's export builds the KOL grid and is what we upload to campaign management. After reporting, we build campaign management, then content management.

**Decisions I must take with you in this session; do not let them pass** (with your recommendation on each, before you build anything that depends on them):

- **The version live on 18 December (section 13, step 3 of the note).** Propose the smallest version that is live by then and what follows after.
- **The write-back (Q5).** "Download report" for 18 December, the write-back into the workbook after (proposed), or both now.
- **The Apify stop date (Q13)** and **the day 3 boost candidates (Q6).**
- **What Mayora's brand team sees (Q11)**, given transparency: live costs, the weakest content, the challenges.
- Then Q7, Q9 and Q12.

Your task. Do not change anything yet.

1. Review the note against the v0.3 specifications, the Supabase schema (ask the data team for the current export), `build/06-card-flow.md`, `build/03-task-list.md`, `build/04-sprints.md` and the architecture drawing. Where the note is wrong, incomplete or harder than it looks, say so plainly; check the column map against the workbook file itself.
2. The drawing: open `build/02-architecture.html` and the shared copy (https://claude.ai/artifact/KzA8MDBNZSHRrVEDziVgQT) and decide what the new system needs drawn (section 10).
3. The board: propose the new order, the reworded cards, the new cards (at least the upload and its checks, the entry screen, the link table and the daily Apify run, the BigQuery merge and the ad account pulls, the stored campaign table, the creator database summary, the dashboard on the impressions basis, the client view, "download report", and the done-tests in section 11) and the sprints to 18 December. Close nothing in modules 1 and 2.
4. Write it all as `build/08-card-changes-v0.4.md` in the usual form, log it in `build/07-change-log.md`, and show me the proposal in the chat. Wait for my yes in this session before you touch the board, the drawing or any code.
5. List the specification lines that must change; do not rewrite parts 1 to 4. The Workshop writes version 0.4 of the specifications after my answers.

Keep the builders' guide's promise: it must say, in plain words, that nothing is dropped and only the order has changed.

---
