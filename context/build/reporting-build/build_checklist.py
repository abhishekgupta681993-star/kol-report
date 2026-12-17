"""Source of the KOL Reporting build checklist (build manager, 17 December 2026).

Writes docs/CHECKLIST.md into the kol-report repository and checklist.csv here (for the Google Sheet).
Edit the ROWS below, never the outputs. Guide letters point to docs/GUIDE.md in kol-report.
"""
import sys as _sys
if "--force" not in _sys.argv:  # RETIRED 17 December 2026: the Claude Sheet is the master of the checklist and guide
    _sys.exit("Retired: the live checklist is the Claude Sheet https://claude.ai/artifact/4rqohHNsjEUNspRaKvB15f. "
              "This file is the record of v0.4; running it would overwrite docs/CHECKLIST.md. Use --force only to rebuild the record.")
_sys.argv = [a for a in _sys.argv if a != "--force"]

import csv, os, sys

KOL = sys.argv[1] if len(sys.argv) > 1 else "/home/user/kol-report"
HERE = os.path.dirname(os.path.abspath(__file__))

# Step, Checklist task, What it involves, What to do, Who, By when (target, WIB), Starts after, Guide
ROWS = [
# ---------------- Stage 0: set-up (done)
("0-1", "Create the repository", "A private repository Netlink-IT-Team/kol-report for the site's code, with a backup copy later (K5)", "Nothing more to do: created 17 December 2026, 10:51", "Abhishek's Claude (build manager)", "Thu 17 Dec, 11:00 (done)", "Nothing", "-"),
("0-2", "Write the checklist and the guidebook", "docs/CHECKLIST.md (this file) and docs/GUIDE.md, so any builder's Claude can give the steps of any task", "Abhishek reviews this sheet; the owners confirm their times", "Abhishek's Claude (build manager)", "Thu 17 Dec, 13:00 (done)", "0-1", "-"),
# ---------------- Stage 1: Thursday
("1a-1", "Write the live database set-up script", "db/setup.sql: schema kol_report, the login kol_report_app, read access to the LinkTrace view, two read-only views on the paid table and its load log in staging (owned by their owner, staging_dev), and a self-check. The tables come from the site's first migration (1f-1), each with row level security on, as LinkTrace does", "Write on a branch from whiteboard sections 4, 8 and 9; nothing in public or auth; no password in the file", "Abhishek's Claude (build manager)", "Thu 17 Dec, 14:30", "Nothing", "B (what Asfa will run)"),
("1a-2", "Write the test database set-up script", "db/setup-test.sql: the same for kol_report_test, reading code_site_test", "As 1a-1", "Abhishek's Claude (build manager)", "Thu 17 Dec, 14:30", "1a-1", "B"),
("1a-3", "Approve and merge the database scripts", "Abhishek's word is the only way into main", "Read the build manager's one-paragraph summary; say \"merge\"", "Abhishek", "Thu 17 Dec, 15:00", "1a-2", "G7"),
("1b-1", "Answer the five questions on the paid data", "Currency and tax; which time zone cuts a day; days rewritten and lateness; what \"views\" means; whether BigQuery holds the extra per-ad fields and the loader can carry them by Friday", "Reply on the build board card for this step", "Ian", "Thu 17 Dec, 17:00", "Nothing", "J1"),
("1b-2", "Settle the hour of the morning read (decision D10)", "From answer 2 of 1b-1: 06:00, or just after midnight if the ad accounts cut at midnight Jakarta time", "Say which hour", "Abhishek", "Thu 17 Dec, 18:00", "1b-1", "J1"),
("1c-1", "Add the two DNS records", "A records kolreport and kolreport-test on uplink.id, to the VPS's IP", "At uplink.id's DNS provider", "Ian", "Thu 17 Dec, 17:00", "Nothing", "D1"),
("1c-2", "Check the records answer", "Both names print the VPS's IP", "dig, from any computer", "Ian", "Fri 18 Dec, 09:00", "1c-1", "D2"),
("1d-1", "Name the Google Workspace admin", "The person who does steps 2e to 2g: Abhishek (17 December 2026)", "Nothing more to do", "Abhishek", "Thu 17 Dec, 15:00 (done)", "Nothing", "E"),
("1d-2", "Name the first campaign and its people", "The campaign, its client lead, KOL Executive and planning lead: to be decided. Digital ops lead: Kristian (17 December 2026)", "Tell the build manager once decided; needed by Mon 21 Dec for 4c-1 and 4d-2", "Abhishek", "Mon 21 Dec, 09:00", "Nothing", "M1, N1"),
("1d-3", "Name the first campaign's folder", "Whether all campaign sheets sit in the company shared drive, one folder per campaign, and which folder holds this one: to be decided", "Tell the build manager once decided", "Abhishek", "Mon 21 Dec, 09:00", "Nothing", "E2"),
("1d-4", "Create the personal backup repository", "An empty private repository kol-report in Abhishek's personal GitHub account, for the copy job", "GitHub, New repository, private, no files", "Abhishek", "Thu 17 Dec, 18:00", "Nothing", "K5"),
# Thalia's access
("1g-1", "Thalia: give Thalia's GitHub username", "Needed for every GitHub access below", "Thalia tells Abhishek, who passes it on (coming from Abhishek)", "Abhishek", "Thu 17 Dec, 17:00", "Nothing", "A1"),
("1g-2", "Thalia: add Thalia to the GitHub organisation and the repository", "Member of Netlink-IT-Team; write access to kol-report only", "An organisation owner sends the invite; Thalia accepts it", "Ian (organisation owner), or Abhishek's Claude (build manager) on Abhishek's yes", "Thu 17 Dec, 16:00", "1g-1", "A1"),
("1g-3", "Thalia: connect GitHub to Thalia's work Claude account and open a session on kol-report", "Thalia's Claude Code sessions run on the company Claude account in the browser", "claude.ai/code, connect GitHub, choose Netlink-IT-Team/kol-report", "Thalia", "Thu 17 Dec, 17:00", "1g-2", "A2"),
("1g-4", "Thalia: add Thalia to the build board", "The KoLINKs Builds Trello board, where the cards for these steps sit", "Board, Share, Thalia's email", "Abhishek", "Thu 17 Dec, 17:00", "Nothing", "A3"),
("1g-5", "Thalia: share the approved whiteboard and the demo dashboard", "Whiteboard v0.3 and demo dashboard v0.1 are private Claude artifacts; sharing them is Abhishek's act", "Open each, Share, Thalia's name", "Abhishek", "Thu 17 Dec, 17:00", "Nothing", "A4"),
("1g-6", "Thalia: Viewer on the first campaign's folder", "So Thalia can check the dashboard's figures against the sheet (step 6b)", "Drive, the folder, Share, Viewer", "Abhishek", "Fri 18 Dec, 10:00", "1d-3", "A5"),
("1g-7", "Thalia: read-only access to the test database", "To look at the test tables while Thalia builds; never write access, never the live login", "Supabase: a read-only login on kol_report_test, its address typed into Thalia's password manager by Asfa's hand-over", "Asfa", "Fri 18 Dec, 12:00", "2a-4", "A6"),
("1g-8", "Thalia: the Apify connector in Thalia's Claude account", "For spot checks of single posts while Thalia builds the fetcher", "Claude admin settings, Connectors, Apify on for Thalia (org admin)", "Abhishek", "Fri 18 Dec, 12:00", "Nothing", "A7"),
("1g-9", "Thalia: a user on LinkTrace's test copy", "To see the codes the reporting site reads", "LinkTrace test copy, admin, Users, add Thalia's company email", "Abhishek (LinkTrace admin)", "Fri 18 Dec, 12:00", "Nothing", "A8"),
("1g-10", "Thalia: staff sign-in on the KOL Reporting test copy", "Any company Google account signs in as staff; nothing to grant. Checked in 4a-1", "Sign in once the test copy is up", "Thalia", "Mon 21 Dec, 09:00", "3-5", "A9"),
("1e-1", "Write the specification of the data jobs", "docs/SPEC-DATA-JOBS.md: every table and column; the sheet reader, the Apify fetcher, the paid copier and the merge; their inputs, outputs, checks and failure rules", "Write on a branch from whiteboard sections 3 to 7", "Abhishek's Claude (build manager)", "Thu 17 Dec, 17:00", "Nothing", "H"),
("1e-2", "Write the invented test campaign and its known totals", "A test sheet and readings with invented names, seeded so every problem rule fires once; the totals every build must match", "Write test/fixtures and test/KNOWN-TOTALS.md", "Abhishek's Claude (build manager)", "Thu 17 Dec, 18:00", "1e-1", "G5"),
("1e-3", "Approve and merge the specification", "Abhishek's word", "Read the summary; say \"merge\"", "Abhishek", "Thu 17 Dec, 18:30", "1e-2", "G7"),
("1f-1", "Build the site skeleton", "Next.js with TypeScript on Node 22, the postgres library, Auth.js, db/migrations (the first one makes the tables of whiteboard section 4, row level security on each), the same pattern as LinkTrace", "Claude Code session on kol-report, on a branch", "Abhishek, with Abhishek's Claude", "Thu 17 Dec, 18:00", "0-1", "G1 to G4, I1"),
("1f-2", "Add the server files", "scripts/vps: deploy script, settings example, systemd services and timers, Nginx example for the two addresses on ports 3110 and 3111", "Same session", "Abhishek, with Abhishek's Claude", "Thu 17 Dec, 18:00", "1f-1", "I1"),
("1f-3", "Approve and merge the skeleton", "It must build without errors first", "Say \"merge\"", "Abhishek", "Thu 17 Dec, 18:30", "1f-2", "G7"),
("2a-1", "Run the two database set-up scripts", "Creates the two schemas, two logins, the read access and the views; no KoLINKS table changes", "Supabase, SQL Editor, paste and run each file once", "Asfa", "Thu 17 Dec, 16:00", "1a-3", "B1"),
("2a-2", "Set the two passwords", "One per login, about 32 letters and digits", "Password manager, then alter role in the SQL Editor", "Asfa", "Thu 17 Dec, 16:15", "2a-1", "B2"),
("2a-3", "Make the two database addresses", "Session pooler, port 5432, one per login", "Supabase, Connect", "Asfa", "Thu 17 Dec, 16:30", "2a-2", "B3"),
("2a-4", "Prove the logins work", "Each login counts rows in the LinkTrace view and both paid views", "Four counts; tell the room the numbers only", "Asfa", "Thu 17 Dec, 16:30", "2a-3", "B4"),
("2a-5", "Check the network restriction", "If Supabase restricts addresses, the VPS's IP is allowed", "Project Settings, Database, Network restrictions", "Asfa", "Thu 17 Dec, 16:30", "2a-3", "B5"),
# ---------------- Stage 2: Friday
("2b-1", "Look at the VPS first", "Ports 3110 and 3111 free; memory free for a build", "ss and free, by SSH", "Ian", "Fri 18 Dec, 09:30", "Nothing", "C1"),
("2b-2", "Create the user and folders", "System user kolreport; /srv/kolreport; /etc/kolreport for the settings", "Commands in C2", "Ian", "Fri 18 Dec, 09:45", "2b-1", "C2"),
("2b-3", "Make and add the deploy key", "A read-only key the VPS uses to fetch the code", "Make the key; a repository admin adds its public line on GitHub", "Ian; a repository admin adds it", "Fri 18 Dec, 10:00", "2b-2", "C3"),
("2b-4", "Make the two checkouts", "/srv/kolreport/live and /srv/kolreport/test", "git clone twice as the kolreport user", "Ian", "Fri 18 Dec, 10:15", "2b-3, 1f-3", "C4"),
("2b-5", "Install the services", "The two site services and the morning timers, enabled, not started", "Copy the systemd files, daemon-reload, enable", "Ian", "Fri 18 Dec, 10:30", "2b-4", "C5"),
("2c-1", "Set up Nginx for the two addresses", "Nginx passes kolreport and kolreport-test to ports 3110 and 3111", "Copy the example, link it, nginx -t, reload", "Ian", "Fri 18 Dec, 11:00", "1c-2, 2b-4", "D3"),
("2c-2", "Get the HTTPS certificates", "Both addresses on https", "certbot for the two names", "Ian", "Fri 18 Dec, 11:30", "2c-1", "D4"),
("2d-1", "Add the per-ad, per-day fields to the loader", "1-second views, ad group name, campaign id, likes, comments, shares, saves, placement", "Through the data team's own change process", "Ian", "Fri 18 Dec, 17:00", "1b-1 (if yes)", "J2"),
("2d-2", "Check one day loaded with the new fields", "The paid view shows the new columns filled for one day", "One query; tell the room the row count", "Ian", "Fri 18 Dec, 17:00", "2d-1", "J3"),
("2e-1", "Create the service account", "kol-report-reader, no roles, one key file", "Google Cloud console", "Abhishek", "Fri 18 Dec, 10:30", "1d-1", "E1"),
("2e-2", "Share the first campaign's folder with it", "Viewer on that folder only, not the whole shared drive", "Drive, the folder, Share", "Abhishek", "Fri 18 Dec, 10:30", "2e-1, 1d-3", "E2"),
("2f-1", "Create the Google sign-in client", "Web client \"KOL Reporting\" with the two redirect addresses", "Google Auth Platform, Clients", "Abhishek", "Fri 18 Dec, 10:30", "1d-1", "E3"),
("2g-1", "Allow the mail sender for the sign-in codes", "Workspace SMTP relay lets the VPS send from one no-reply address", "Admin console, Gmail, Routing, SMTP relay", "Abhishek", "Fri 18 Dec, 15:00", "1d-1", "E4"),
("2h-1", "Read the specification and the whiteboard", "What the jobs must do and the known totals they must match", "Open a Claude Code session on kol-report; ask it to walk you through SPEC-DATA-JOBS", "Thalia", "Fri 18 Dec, 09:30", "1e-3, 1g-3", "G1"),
("2h-2", "Build the sheet reader", "Reads each campaign sheet that is not Completed (workbook 0.6 or 0.7) into the plan tables; lists rows it cannot read", "On a branch, with Claude, from the specification", "Thalia, with Thalia's Claude", "Fri 18 Dec, 12:00", "2h-1", "G2 to G4, H1"),
("2h-3", "Build the Apify fetcher", "One TikTok run and one Instagram run for every piece due a reading; writes the readings", "Same branch", "Thalia, with Thalia's Claude", "Fri 18 Dec, 14:30", "2h-2", "H2"),
("2h-4", "Match the known totals", "Both jobs on the invented campaign give the known totals", "Ask Thalia's Claude to run the checks and show the output", "Thalia, with Thalia's Claude", "Fri 18 Dec, 15:00", "2h-3, 1e-2", "G5"),
("2h-5", "Ask for the merge", "Abhishek's word", "Post the check output on the board card; Abhishek says \"merge\"", "Thalia; Abhishek", "Fri 18 Dec, 15:30", "2h-4", "G6, G7"),
("2i-1", "Send ten real post links", "5 TikTok, 5 Instagram, one of each boosted, with the views each creator sees in their own app", "Send to Abhishek; no creator names in any file", "A KOL Executive of any running campaign (to be named)", "Fri 18 Dec, 13:00", "Nothing", "M1"),
("2i-2", "Run the real-link test", "Which Instagram play figure matches the app; whether counts are rounded; whether a boosted post's count includes paid views", "The build manager runs them through Apify and writes docs/TEST-REAL-LINKS.md", "Abhishek's Claude (build manager)", "Fri 18 Dec, 16:00", "2i-1", "M1"),
("2i-3", "Rule on the figures used", "Which play figure the sums use (decision D7 follows)", "Read the result; say which", "Abhishek", "Fri 18 Dec, 17:00", "2i-2", "M1"),
("2j-1", "Build staff sign-in", "Company Google accounts only; the admin from the settings file", "On a branch, with Claude", "Abhishek, with Abhishek's Claude", "Fri 18 Dec, 11:00", "1f-3", "I2"),
("2j-2", "Build the six levels, the tiles and the chart", "Client to content, five tiles each, from the views in kol_report_test, as mockup v0.1", "Same branch", "Abhishek, with Abhishek's Claude", "Fri 18 Dec, 15:00", "2j-1, 2a-4", "I3"),
("2j-3", "Build Needs attention, the run strip and How it works", "As mockup v0.1", "Same branch", "Abhishek, with Abhishek's Claude", "Fri 18 Dec, 17:00", "2j-2", "I3"),
("2j-4", "Match the known totals and merge", "The screens show the invented campaign's known totals", "Abhishek's Claude shows the check; say \"merge\"", "Abhishek, with Abhishek's Claude", "Fri 18 Dec, 17:00", "2j-3, 1e-2", "G5, G7"),
("3-1", "Install the test settings file", "/etc/kolreport/test.env, readable by the site only", "install, then nano", "Ian", "Fri 18 Dec, 16:00", "2b-5", "F1"),
("3-2", "Type the test values", "Each person types their own values straight into the file", "Ian the site values; Asfa the test database address and the Apify key; Abhishek the Google values and the mail relay", "Ian, Asfa, Abhishek", "Fri 18 Dec, 16:30", "3-1, 2a-3, 2e-1, 2f-1, 2g-1", "F2"),
("3-3", "First build of the test copy", "Applies the migrations and starts the test site", "deploy.sh test", "Ian", "Fri 18 Dec, 17:00", "3-2, 2c-2, 2h-5, 2j-4", "F3"),
("3-4", "Turn on the test copy's morning timers", "So three unattended runs happen over the weekend", "systemctl enable --now the timers; list them", "Ian", "Fri 18 Dec, 17:30", "3-3", "F4"),
("3-5", "Check the test copy is up", "Sign-in page on https; timers list the next run", "Open the address; Ian's Claude reads the timer list", "Ian, with Ian's Claude", "Fri 18 Dec, 17:30", "3-4", "F5"),
# ---------------- Stage 4: Monday
("4a-1", "Sign in and walk the six levels on the test copy", "Every level against the known totals; staff sign-in for Thalia too", "Sign in; Abhishek's Claude checks each number", "Abhishek, with Abhishek's Claude; Thalia signs in", "Mon 21 Dec, 09:00", "3-5", "M2"),
("4a-2", "Read the three weekend run logs", "Every job finished each morning", "Ian pastes the journalctl output, secrets blanked, into Ian's Claude, which reads it and posts the result on the board card", "Ian, with Ian's Claude", "Mon 21 Dec, 09:30", "3-4", "M2"),
("4a-3", "Record the test copy check", "docs/TEST-RECORD.md", "The build manager writes; Abhishek reads", "Abhishek's Claude (build manager)", "Mon 21 Dec, 09:30", "4a-1, 4a-2", "M2"),
("4b-1", "Build the paid copier", "Copies the paid rows from the read-only views after Ian's load", "On a branch, with Claude", "Thalia, with Thalia's Claude", "Mon 21 Dec, 11:30", "2h-5, 2a-4", "H3"),
("4b-2", "Build the merge", "Impressions are total views; organic is total less paid, only once paid covers that day; unmatched ads and boosted pieces with no ad flagged", "Same branch", "Thalia, with Thalia's Claude", "Mon 21 Dec, 13:30", "4b-1", "H4"),
("4b-3", "Match the known totals and merge", "Including the not-split case", "Check output on the board card; Abhishek says \"merge\"", "Thalia; Abhishek", "Mon 21 Dec, 14:00", "4b-2", "G5, G7"),
("4b-4", "Switch on the organic and paid split", "Only once one day with the new fields is loaded", "One setting; Thalia's Claude checks one piece", "Thalia, with Thalia's Claude", "After 2d-2", "2d-2, 4b-3", "H4"),
("4c-1", "Send the brand team's emails and their brands", "Who on the brand side may sign in, and to which brands", "Send to Abhishek", "The client lead (to be named)", "Mon 21 Dec, 10:00", "1d-2", "I4"),
("4c-2", "Build brand sign-in by email code", "The admin lists each email and its brands; a 6-digit code by email; nobody registers themselves", "On a branch, with Claude", "Abhishek, with Abhishek's Claude", "Mon 21 Dec, 13:00", "2g-1, 3-5", "I4"),
("4c-3", "Check the brand wall", "A listed email sees only its brands, no work lists, no run strip, no cost for a client not set as transparent; an unlisted email is refused", "On the test copy, with Claude", "Abhishek, with Abhishek's Claude", "Mon 21 Dec, 15:00", "4c-1, 4c-2", "I5"),
("4d-1", "Template setting accepts version 0.6 and 0.7", "LinkTrace's stored setting still said version 0.5 on 15 December", "LinkTrace live, admin, Settings", "Abhishek (LinkTrace admin)", "Mon 21 Dec, 10:00", "Nothing", "L5"),
("4d-2", "Record the first campaign in LinkTrace", "Codes issued, the Google Sheet linked, Mark as live used", "LinkTrace live", "The planning lead (to be named)", "Mon 21 Dec, 12:00", "4d-1, 1d-2", "L5"),
("4e-1", "LinkTrace: reword the upload message", "It still tells users to upload the workbook to KoLINKS (decision D9 a)", "netlink-code-site, on a branch, with Claude", "Abhishek, with Abhishek's Claude", "Mon 21 Dec, 10:00", "Nothing", "L1"),
("4e-2", "LinkTrace: admin can correct a recorded post link", "With a reason, kept in the history (decision D9 b)", "Same branch", "Abhishek, with Abhishek's Claude", "Mon 21 Dec, 12:00", "4e-1", "L2"),
("4e-3", "LinkTrace: two more columns on the view", "The live date and when each link was recorded", "Same branch, a new migration", "Abhishek, with Abhishek's Claude", "Mon 21 Dec, 12:00", "4e-1", "L3"),
("4e-4", "LinkTrace: merge and deploy", "Test copy first, then live", "Abhishek says \"merge\"; Ian deploys", "Abhishek; Ian", "Mon 21 Dec, 14:00", "4e-2, 4e-3", "L4"),
("4f-1", "Turn on automatic deploys from GitHub", "A push to main deploys live; to test deploys the test copy", "As LinkTrace's guide step I, with the user kolreport", "Ian", "Mon 21 Dec, 12:00", "3-3", "K1 to K4"),
("4f-2", "Turn on the backup copy", "A key that can write only to Abhishek's personal kol-report repository", "Deploy key there; secret PERSONAL_COPY_KEY here", "Ian", "Mon 21 Dec, 12:00", "1d-4", "K5"),
("4f-3", "Check both jobs are green", "One push to main deploys and copies", "GitHub, Actions", "Ian", "Mon 21 Dec, 12:00", "4f-1, 4f-2", "K6"),
("4g-1", "Name boosted ads with the creative name", "The only link between an ad and a piece; every campaign named with its set-up code", "From the first boost of the first campaign", "Kristian (digital ops lead)", "From the first boost", "Nothing", "N1, N2"),
("5-1", "Install and fill the live settings file", "/etc/kolreport/live.env with new secrets and the live database address", "As 3-1 and 3-2 with the live values", "Ian, Asfa, Abhishek", "Mon 21 Dec, 16:30", "4a-3, 4b-3, 4c-3, 4d-2", "F1, F2"),
("5-2", "First live build", "Applies the migrations and starts the live site", "deploy.sh live", "Ian", "Mon 21 Dec, 17:00", "5-1", "F3"),
("5-3", "Turn on the live morning timers", "Tuesday's 05:30 run is listed", "As 3-4", "Ian", "Mon 21 Dec, 17:30", "5-2", "F4, F5"),
# ---------------- Stage 6 and 7: Tuesday
("6a-1", "Watch the first live morning run", "Sheet reader 05:30, fetcher 06:00, merge; paid copier after Ian's load", "Ian pastes the log, secrets blanked, into Ian's Claude, which checks each job and posts the result on the board card", "Ian, with Ian's Claude", "Tue 22 Dec, 07:30", "5-3", "M3"),
("6b-1", "Check the figures against the sheet", "Impressions, posted pieces and, where paid is in, organic share and cost per view, against the sheet and the Apify readings", "With Thalia's Claude; every difference explained in TEST-RECORD", "Thalia, with Thalia's Claude", "Tue 22 Dec, 09:30", "6a-1, 1g-6", "M4"),
("7-1", "Go or no-go", "Open everything, or cut in the order of decision D8", "Read 6a-1 and 6b-1; decide", "Abhishek", "Tue 22 Dec, 10:00", "6a-1, 6b-1", "M5"),
("7-2", "Open the site to Netlink staff", "The address goes to the KOL team", "Abhishek tells the team directly", "Abhishek", "Tue 22 Dec, 10:30", "7-1", "M5"),
("7-3", "Open the site to the brand team", "Listed emails can sign in", "Abhishek or the client lead tells the brand team", "Abhishek", "Tue 22 Dec, 11:00", "7-1, 4c-3", "M5"),
]

# Flows: the parallel lines of work. The step number is the day (stage); the letter is a work package inside that day,
# and the same flow can carry different letters on different days. FLOW names each package's flow.
FLOWS = [  # name, owner, step prefixes
    ("Set-up", "Abhishek's Claude (build manager)", ["0"]),
    ("Database", "Asfa", ["1a", "2a"]),
    ("Server, domain and deploys", "Ian", ["1c", "1d-4", "2b", "2c", "4f"]),
    ("Google set-up", "Abhishek", ["1d-1", "2e", "2f", "2g"]),
    ("Paid data", "Ian", ["1b", "2d"]),
    ("Data jobs", "Thalia, with Thalia's Claude", ["1e", "2h", "4b"]),
    ("Dashboard", "Abhishek, with Abhishek's Claude", ["1f", "2j", "4c"]),
    ("Real-post test", "A KOL Executive; Abhishek's Claude (build manager)", ["2i"]),
    ("Thalia's access", "Abhishek", ["1g"]),
    ("Campaign and LinkTrace", "Abhishek; planning lead; Kristian", ["1d-2", "1d-3", "4d", "4e", "4g"]),
    ("JOIN: test copy", "Everyone", ["3", "4a"]),
    ("JOIN: live and go-live", "Everyone", ["5", "6", "7"]),
]

def flow_of(step):
    best = None
    for name, _, prefixes in FLOWS:
        for pre in prefixes:
            if step == pre or step.startswith(pre + "-") or (len(pre) <= 2 and step.startswith(pre)):
                if best is None or len(pre) > len(best[1]):
                    best = (name, pre)
    assert best, step
    return best[0]

FLOW = {r[0]: flow_of(r[0]) for r in ROWS}

HEAD = ["Step", "Flow", "Checklist task", "What it involves", "What to do", "Who", "By when (target, WIB)", "Starts after", "Guide", "Done"]
STAGES = {"0": "Stage 0. Set-up", "1": "Stage 1. Thursday 17 December 2026", "2": "Stage 2. Friday 18 December 2026",
          "3": "Stage 3. Friday 18 December 2026, the test copy", "4": "Stage 4. Monday 21 December 2026",
          "5": "Stage 5. Monday 21 December 2026, the live copy", "6": "Stage 6. Tuesday 22 December 2026",
          "7": "Stage 7. Tuesday 22 December 2026, go-live"}

ids = [r[0] for r in ROWS]
assert len(ids) == len(set(ids)), "duplicate step"
for r in ROWS:
    for dep in r[6].replace("(if yes)", "").split(","):
        d = dep.strip()
        if d and d not in ("Nothing",) and not d.startswith("After"):
            assert d in ids, (r[0], d)

def cell(s):
    return s.replace("|", "/")

md = [
"# KOL Reporting build checklist",
"",
"Version 0.4, 17 December 2026. Target: live on **Tuesday 22 December 2026**. Generated from the build manager's",
"source; change it through the build manager, not by hand. Each task's full steps are in `docs/GUIDE.md`, under the",
"letter in the Guide column: ask your Claude \"give me the steps for step 2b-3\".",
"",
"**Every time is a target, not an agreement.** Each owner confirms their times or gives new ones; Abhishek then",
"fixes them. Saturday 19 and Sunday 20 December are kept free as a buffer (assumption: the team does not work at",
"weekends); the test copy runs on its own those mornings. \"Done\" is ticked on the build board card, with a comment",
"that shows the proof the guide asks for.",
"",
"| Who | Field |",
"|---|---|",
"| Abhishek | Approvals and every merge into main; Google Workspace admin; access for Thalia; the dashboard screens, with Abhishek's Claude |",
"| Thalia | The data jobs, with Thalia's Claude (sheet reader, Apify fetcher, paid copier, merge); the figure check against the sheet |",
"| Asfa | Supabase and the settings files |",
"| Ian | The VPS, DNS, Nginx, timers, deploys; the paid-data loader |",
"| Kristian | Digital ops lead: ad names in the ad accounts |",
"| Four Claudes | Each builder works with their own Claude on the company account: Abhishek's (the build manager, and the dashboard), Thalia's, Asfa's and Ian's. The Who column names whose Claude does each task; in What to do, Claude means that one. |",
"",
f"{len(ROWS)} tasks. Steps 1g-1 to 1g-10 are the access Thalia needs.",
"",
"**How to read the step numbers.** The number is the day (stage), the letter a work package inside that day, the last",
"number the order inside the package. Packages run in parallel, so one day holds several flows at once. A flow keeps",
"its name across days (the Flow column), even when its letter changes. The flows join at stage 3 (the test copy) and",
"stage 5 (the live copy).",
"",
"| Flow | Owner | Steps |",
"|---|---|---|",
] + [f"| {n} | {o} | {', '.join(r[0] for r in ROWS if FLOW[r[0]] == n)} |" for n, o, _ in FLOWS] + [""]
cur = None
for r in ROWS:
    st = r[0][0]
    if st != cur:
        cur = st
        md += ["", f"## {STAGES[st]}", "", "| " + " | ".join(HEAD) + " |", "|" + "---|" * len(HEAD)]
    md.append("| " + " | ".join(cell(x) for x in (r[0], FLOW[r[0]]) + tuple(r[1:])) + " | " + ("done" if "(done)" in r[5] else "") + " |")
md += ["", "If time runs short, step 7-1 opens the site without, in this order: the download in the Report tab's layout",
       "(a plain table goes first), the weekly check, brand sign-in (decision D8)."]
os.makedirs(os.path.join(KOL, "docs"), exist_ok=True)
open(os.path.join(KOL, "docs", "CHECKLIST.md"), "w").write("\n".join(md) + "\n")
with open(os.path.join(HERE, "checklist.csv"), "w", newline="") as f:
    w = csv.writer(f)
    w.writerow(HEAD)
    for r in ROWS:
        w.writerow([r[0], FLOW[r[0]]] + list(r[1:]) + ["Done" if "(done)" in r[5] else ""])
print(len(ROWS), "tasks;", sum(1 for r in ROWS if r[0].startswith("1g")), "access tasks for Thalia")
