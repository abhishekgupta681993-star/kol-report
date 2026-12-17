# KOL Reporting build guidebook

Version 0.2, 17 December 2026. The steps behind every task in `docs/CHECKLIST.md`. Each checklist row names one or
more guide steps (for example C3, or G1 to G4); this file holds them, grouped in parts A to N.

## How to use it

Open a Claude session on this repository and ask: **"Give me the steps for step 2b-3."** Claude then:
1. Finds the row 2b-3 in `docs/CHECKLIST.md` and tells you, in one or two lines, the task, who does it, by when and
   what must be finished first (the "Starts after" column). If something it starts after is not done, it says so.
2. Gives the guide steps named in the row's Guide column, from this file, in your language, one numbered action at
   a time if you ask.
3. Ends with the "Done when" line, which says what proof to post on the build board card.

**Rules for Claude when giving steps.**
- Never ask for, repeat or store a password, key, token, database address with a password, or any secret. Each is
  typed straight into Supabase, Google, GitHub or the settings file on the VPS by the person who holds it.
- If a command's output looks wrong, ask for the output with any secret blanked out.
- A terminal or server command is run only by the step's owner. Claude in a cloud session never connects to the
  VPS or the live database.
- Code goes in on a branch; nothing enters `main` without the operator's word (G7).
- Test data uses invented clients, brands and creators only. No creator's name or screenshot in any file.
- Dates like 18 December 2026; times in WIB; money in Rupiah with the unit written.

**The design.** The approved whiteboard "KOL reporting system: data flow and design v0.3" (sections 1 to 12) and the
demo dashboard v0.1 (both approved by the operator on 17 December 2026). The specification of the jobs is
`docs/SPEC-DATA-JOBS.md` (from step 1e-1). Where this guide and the specification differ, the specification wins and
the build manager is told.

**Names used here.** Site: KOL Reporting. Addresses: `kolreport.uplink.id` (live), `kolreport-test.uplink.id`
(test). VPS user `kolreport`; folders `/srv/kolreport` and `/etc/kolreport`; ports 3110 (live) and 3111 (test).
Database schemas `kol_report` and `kol_report_test`; logins `kol_report_app` and `kol_report_test_app`.

---

## Part A. Access for a new builder (Thalia)

**A1. GitHub.** The builder sends their GitHub username to the operator. An organisation owner of Netlink-IT-Team
(Ian, or Claude on the operator's yes) invites them to the organisation and gives write access to `kol-report`
only: GitHub, the repository, Settings, Collaborators and teams, Add people, role **Write**. The builder accepts the
email invite. Done when the builder can open `https://github.com/Netlink-IT-Team/kol-report`.

**A2. Claude Code on the work account.**
1. Sign in at claude.ai with the company account; open claude.ai/code.
2. Connect GitHub when asked (the builder's own GitHub account from A1).
3. Start a session on `Netlink-IT-Team/kol-report`. If the repository is not offered, the Claude GitHub app may need
   approving for the organisation: tell the operator.
4. First message in the session: "Read docs/CHECKLIST.md and docs/GUIDE.md and tell me my steps."
Done when the session answers with the builder's steps.

**A3. Build board.** The operator adds the builder's email to the KoLINKs Builds Trello board (Share). Cards there
carry no client, brand or people's names, no figures and no secrets. Done when the builder sees the board.

**A4. The design artifacts.** The operator shares whiteboard v0.3 and demo dashboard v0.1 with the builder from each
artifact's Share button. Done when the builder can open both.

**A5. The campaign folder.** The operator (Google Workspace admin) gives the builder **Viewer** on the first
campaign's folder in the company shared drive (that folder only). Done when the builder can open the sheet.

**A6. Read-only look at the test database.** Asfa makes a read-only login on `kol_report_test` (select only, no
write, never the live schema) and hands its address to the builder through a password manager, never by chat or
email. The builder keeps it out of every file and every Claude message. Done when the builder can count rows in a
test table.

**A7. Apify connector.** The operator, as Claude admin, turns on the Apify connector for the builder. It is for spot
checks of single posts only; the morning runs use the company key on the VPS. Done when the builder's Claude can
read one public post through Apify.

**A8. LinkTrace test copy.** The operator, as LinkTrace admin, adds the builder's company email as a user on
`linktrace-test.uplink.id`. Done when the builder signs in there.

**A9. KOL Reporting test copy.** Nothing to grant: any company Google account signs in as staff. Done when the
builder signs in on `kolreport-test.uplink.id` (after step 3-5).

## Part B. Database (Asfa, in Supabase)

**B1. Run the set-up scripts.** Supabase, central IT login, the **KoLINKS** project, SQL Editor, New query: paste all
of `db/setup.sql`, Run. New query: paste all of `db/setup-test.sql`, Run. Once each. Done when both say "Success".
They add two schemas, two logins and read access; no KoLINKS table changes.

**B2. Two passwords.** In a password manager, make two passwords of about 32 letters and digits, no symbols,
different from each other. SQL Editor: `alter role kol_report_app with password '...';` Run, then delete the query
from the saved list. The same for `kol_report_test_app`. Done when both are set.

**B3. Two addresses.** **Connect**: copy the **Session pooler** address (port 5432). Make two: live with user
`kol_report_app.<project id>`, test with `kol_report_test_app.<project id>`, each with its password in place of
`[YOUR-PASSWORD]`. Not the Transaction pooler, not the Direct connection. Keep them in the password manager for
steps 3-2 and 5-1. Done when both are saved.

**B4. Proof.** Signed in as each login: `select count(*) from code_site.kolinks_codes;` (test login:
`code_site_test.kolinks_codes`) and `select count(*)` on each paid view. Done when the four counts return numbers.
Tell the room the numbers, never an address.

**B5. Network restriction.** Project Settings, Database, Network restrictions: if on, add the VPS's IP. Note the
session pooler's pool size; the site uses up to 5 connections (3 live, 2 test). Done when checked.

## Part C. Prepare the VPS (Ian)

**C1. Look first.** By SSH, as a user with sudo: `sudo ss -ltnp | grep -E ':311[01]'` prints nothing (ports 3110
and 3111 free); `free -h` shows 1 to 2 GB free for a build (an estimate). LinkTrace (3100, 3101) and the self-hosted
Supabase stay untouched. Change no firewall rule; never run `ufw enable` or `ufw reset`.

**C2. User and folders.**
`sudo adduser --system --group --home /srv/kolreport kolreport`, then
`sudo mkdir -p /etc/kolreport && sudo chown root:kolreport /etc/kolreport && sudo chmod 750 /etc/kolreport`.

**C3. Deploy key.** `sudo -u kolreport ssh-keygen -t ed25519 -N "" -f /srv/kolreport/.ssh/id_ed25519 -C kolreport-vps`,
then `sudo cat /srv/kolreport/.ssh/id_ed25519.pub`. A repository admin adds that one line: GitHub, kol-report,
Settings, Deploy keys, Add, title "KOL Reporting VPS", write access off.

**C4. Two checkouts.**
`sudo -u kolreport git clone git@github.com:Netlink-IT-Team/kol-report.git /srv/kolreport/live` and the same into
`/srv/kolreport/test`. The second runs the `test` branch once it exists.

**C5. Services.** Copy `scripts/vps/systemd/*` from the live checkout into `/etc/systemd/system/`,
`sudo systemctl daemon-reload`, `sudo systemctl enable kolreport@live kolreport@test`. Do not start them yet.
Done when `systemctl list-unit-files 'kolreport*'` lists them as enabled.

## Part D. Addresses and HTTPS (Ian)

**D1. DNS records.** At uplink.id's DNS provider, two **A** records, `kolreport` and `kolreport-test`, pointing to
the VPS's public IP (the same VPS as LinkTrace).

**D2. Check.** `dig +short kolreport.uplink.id` and `dig +short kolreport-test.uplink.id` print the VPS's IP (minutes
to a few hours after D1).

**D3. Nginx.** Copy `/srv/kolreport/live/scripts/vps/nginx-kolreport.conf.example` to
`/etc/nginx/sites-available/kolreport`, `sudo ln -s /etc/nginx/sites-available/kolreport /etc/nginx/sites-enabled/`,
`sudo nginx -t`, `sudo systemctl reload nginx`. LinkTrace's file is not touched.

**D4. HTTPS.** `sudo certbot --nginx -d kolreport.uplink.id -d kolreport-test.uplink.id`; send http to https if
asked. Until step 3-3, "502 Bad Gateway" is expected. Done when both addresses answer on https.

## Part E. Google (the operator (Google Workspace admin))

All in the Google Cloud project that already holds LinkTrace's sign-in. No key or secret goes into chat, email, a
document or Git: each is typed into the settings file in F2.

**E1. Service account.** IAM and Admin, Service accounts, Create: name `kol-report-reader`, no roles. Keys, Add key,
JSON. Keep the file for F2; it is copied straight to `/etc/kolreport/` and deleted from the computer after. Turn on
the Google Sheets API in the project if it is off.

**E2. Share the folder.** Drive, the first campaign's folder (not the whole shared drive), Share, the service
account's email, **Viewer**. Each later campaign folder is shared the same way.

**E3. Sign-in client.** Google Auth Platform, Clients, Create client: Web application, name "KOL Reporting",
Authorised redirect URIs `https://kolreport.uplink.id/api/auth/callback/google` and
`https://kolreport-test.uplink.id/api/auth/callback/google`. Keep the client ID and secret in the password manager
(Google may show the secret only once).

**E4. Mail sender.** Admin console, Apps, Google Workspace, Gmail, Routing, SMTP relay service: add a rule that allows
the VPS's IP to send, from one sender address (for example a no-reply address on uplink.id), with TLS required.
Tell the room the sender address and the relay host (`smtp-relay.gmail.com`, port 587). Done when the rule is saved.

## Part F. Settings file and deploy (Ian with Asfa; the operator for Google)

**F1. Install the file.** Test:
`sudo install -o root -g kolreport -m 640 /srv/kolreport/test/scripts/vps/env.example /etc/kolreport/test.env`,
then `sudo nano /etc/kolreport/test.env`. Live: the same with `live` in place of `test`.

**F2. Each person types their own values** straight into the file, one `NAME=value` per line, no quotes, then save
and `clear`:

| Who | Test file | Live file |
|---|---|---|
| Ian | `APP_ENV=test`, `PORT=3111`, `AUTH_URL=https://kolreport-test.uplink.id`, `AUTH_SECRET` and `CRON_SECRET` (each from `openssl rand -base64 32`), `ADMIN_EMAILS=` the operator's company email | `APP_ENV=production`, `PORT=3110`, `AUTH_URL=https://kolreport.uplink.id`, new `AUTH_SECRET` and `CRON_SECRET` (not the test ones), `ADMIN_EMAILS` |
| Asfa | `DATABASE_URL` (the test address), `DATABASE_SCHEMA=kol_report_test`, `APIFY_TOKEN` | `DATABASE_URL` (the live address), `DATABASE_SCHEMA=kol_report`, `APIFY_TOKEN` |
| The operator | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `GOOGLE_SERVICE_ACCOUNT_FILE` (path of the key file), `SMTP_HOST`, `SMTP_FROM` | The same |

The exact list of names is in `scripts/vps/env.example` (from step 1f-2); if it differs from this table, the file
wins.

**F3. Build.** `sudo /srv/kolreport/test/scripts/vps/deploy.sh test` (live: `... live/... deploy.sh live`). Expect
the migrations listed and "KOL Reporting test is up". If it refuses, nothing changed: copy the message (no secrets
in it) to Claude.

**F4. Timers.** `sudo systemctl enable --now kolreport-morning@test.timer` (live: `@live`), then
`systemctl list-timers 'kolreport*'`. The names are in `scripts/vps/systemd/`.

**F5. Check.** The address shows the sign-in page on https; the timer list shows the next 05:30 run (or the hour
fixed in step 1b-2). Done when Claude has read both.

## Part G. Building with Claude (Thalia and the operator)

**G1. Open a session.** claude.ai/code, the company account, repository `Netlink-IT-Team/kol-report`. Ask: "Read
docs/CHECKLIST.md, docs/GUIDE.md and docs/SPEC-DATA-JOBS.md; give me the steps for step <n>."

**G2. One branch per task.** Ask Claude to start a branch named for the step, for example `build/2h-2-sheet-reader`.
Never work on `main`.

**G3. Build from the specification.** Ask Claude to build exactly what the specification and the step say. If the
specification is silent or seems wrong, Claude stops and asks; the answer is written into the specification by the
build manager, not decided in the session.

**G4. Test on invented data.** Claude may install a local test database inside its own session and load the
invented campaign from `test/fixtures`. No real campaign, client or creator data in the session.

**G5. Match the known totals.** Ask Claude to run the checks and show the output. Every figure in
`test/KNOWN-TOTALS.md` must match. A figure that does not match is not fixed by changing the known totals.

**G6. Ask for the merge.** Push the branch; post on the step's board card: the branch name, what was built, and the
check output (no secrets, no names). Tell the operator.

**G7. Merge (the operator only).** The operator reads the summary and says "merge". Claude merges the branch into
`main`; once automatic deploys are on (K), that deploys. Nothing reaches `main` any other way.

## Part H. The data jobs (Thalia with Claude)

The specification `docs/SPEC-DATA-JOBS.md` holds the detail; this is the outline each step builds.

**H1. Sheet reader (05:30).** For each campaign that is not Completed and whose codes are in use in LinkTrace: read
the sheet through the service account (workbook version 0.6 or 0.7, from Flow A1), write the campaign, its paid
lines and its pieces to the plan tables; check each piece's code against LinkTrace (moved-row check); list every row
it could not read. Stories are not read; buzzer packages are not read.

**H2. Apify fetcher (06:00).** For every piece due a reading (from posting to the later of the day after the
campaign ends and day 14, longer if boosted): one TikTok run and one Instagram run, batched; write each reading
with its time. A failed read is retried once, then flagged.

**H3. Paid copier.** After Ian's load (seen in the load log): copy the paid rows from the read-only views, per ad per
day, into the paid table.

**H4. Merge.** Impressions are the posts' total views. Organic is total less paid, and only once paid covers that
day. Matching is by ad, through the content code in the ad's name. Flag: unmatched ads; boosted pieces with no ad
(not split); links only in the sheet; pieces posted with no link. The split is switched on only once the loader's
new fields are in (step 4b-4).

## Part I. The dashboard (the operator with Claude)

**I1. Skeleton.** Next.js with TypeScript on Node 22, the `postgres` library, Auth.js (next-auth v5), `db/migrations`
applied by the deploy script, and `scripts/vps/` (deploy script, settings example, systemd units, Nginx example).
Copy LinkTrace's patterns where they fit; never copy its secrets.

**I2. Staff sign-in.** Google sign-in restricted to company accounts; admins from `ADMIN_EMAILS`.

**I3. Screens.** As demo dashboard v0.1: the six-step level path (client, brand, campaign, platform, creator,
content); five tiles at each level; the main chart; the organic, paid and blended card; the next-level table; the
trace and daily readings at content level; Needs attention; the run strip; the How it works tab. Every number from
the views; the Unchecked mark on running figures.

**I4. Brand sign-in.** The admin lists each brand email and its brands. The person types their email, gets a 6-digit
code by email (E4), types it, and is in. No self-registration. Codes expire.

**I5. The brand wall.** A brand viewer sees only the listed brands' campaigns that an admin marked visible; no work
lists; no run strip; no cost, spend or cost per view for a client not set as transparent.

## Part J. Paid data (Ian)

**J1. The five answers.** Reply on the board card: (1) is spend in Rupiah, before tax; (2) which time zone cuts an
ad account's day; (3) how many days back a load rewrites, and how late the newest day usually is; (4) what "views"
means in the table by campaign; (5) whether BigQuery holds the fields in J2 and whether the loader can carry them by
Friday 18 December. Answer 2 settles the hour of the morning read (decision D10).

**J2. The loader's extra fields.** Per ad per day: 1-second views (TikTok video views, Meta video plays), ad group
name, campaign id, likes, comments, shares, saves, and the Instagram or Facebook placement. New columns go through
the data team's own change process, into `staging` (and `public` later).

**J3. Check.** One day's rows show the new columns filled. Tell the room the row count.

## Part K. Automatic deploys and the backup copy (Ian)

**K1. Permission to deploy.** `sudo install -o root -g root -m 440 /srv/kolreport/live/scripts/vps/sudoers-kolreport /etc/sudoers.d/kolreport`
and `sudo visudo -cf /etc/sudoers.d/kolreport` ("parsed OK").

**K2. Deploy command.** `sudo install -o root -g root -m 755 /srv/kolreport/live/scripts/vps/ssh-deploy.sh /usr/local/bin/kolreport-ssh-deploy`
and `sudo usermod -s /bin/bash kolreport`.

**K3. Key for GitHub.** `sudo ssh-keygen -t ed25519 -N "" -f /root/kolreport-actions -C github-actions`; add its public half to
`/srv/kolreport/.ssh/authorized_keys`, locked to `/usr/local/bin/kolreport-ssh-deploy` (as LinkTrace's guide step
I5). Add `kolreport` to `AllowUsers` in `/etc/ssh/sshd_config` if that line exists.

**K4. Repository secrets.** On kol-report (a repository admin): `VPS_HOST`, `VPS_KNOWN_HOSTS` (from
`ssh-keyscan -t ed25519 <VPS IP>`), `VPS_SSH_KEY` (the private key, pasted straight in), `VPS_PORT` if not 22. Then
`sudo shred -u /root/kolreport-actions`.

**K5. Backup copy.** On any computer: `ssh-keygen -t ed25519 -N "" -f kolreport-copy -C kolreport-copy`. The public
half goes to the operator's personal `kol-report` repository (Settings, Deploy keys, **write access on**); the
private half is pasted as the secret `PERSONAL_COPY_KEY` on Netlink-IT-Team/kol-report. Delete both files after.

**K6. Check.** Actions: "Deploy to the VPS" and "Copy to personal GitHub" both green after the next push to `main`.

## Part L. LinkTrace changes (the operator with Claude; Ian deploys)

In `Netlink-IT-Team/netlink-code-site`, on one branch, following that repository's own rules.

**L1. Upload message.** The message that tells users to upload the workbook to KoLINKS is reworded: the reporting site now reads
the sheet itself (decision D9 a).

**L2. Correcting a post link.** An admin can correct a wrongly recorded post link, with a reason, kept in the history (decision D9 b).

**L3. Two more columns.** A new migration adds two columns to `kolinks_codes` (and the test view): the live date and when each link
was recorded.

**L4. Merge and deploy.** The operator says "merge"; the deploy goes to LinkTrace's test copy first, then live. Done when the test copy
shows L1 to L3.

**L5. Template setting and first campaign.** LinkTrace live, admin, Settings: the stored workbook template setting accepts version 0.6 and version 0.7.
Then the planning lead records the first campaign: codes issued, its Google Sheet linked, Mark as live. Done when its
content codes show in `code_site.kolinks_codes`.

## Part M. Tests and go-live

**M1. Real-link test (Friday).** A KOL Executive of any running campaign sends ten real post links (5 TikTok, 5 Instagram, one of each
boosted) and the views each creator sees in their own app. Claude runs them through Apify and records in
`docs/TEST-REAL-LINKS.md`, with links shortened to their codes and no creator names: which Instagram play figure
matches the app (videoPlayCount or igPlayCount), whether counts are rounded, whether a boosted post's public count
includes paid views. The operator rules which figure the sums use.

**M2. Test copy check (Monday).** Sign in; walk the six levels against `test/KNOWN-TOTALS.md`; Ian runs
`journalctl -u 'kolreport*' --since "3 days ago"` and sends it with secrets blanked; Claude confirms each weekend
morning ran. Everything goes in `docs/TEST-RECORD.md`.

**M3. First live morning run (Tuesday).** Ian watches from 05:30 and sends the log, secrets blanked; Claude confirms
the sheet reader, the fetcher and the merge finished, and the paid copier after Ian's load. Done when the run strip
shows every step with its time.

**M4. Figure check (Tuesday).** For the first campaign: impressions, pieces posted and, where paid figures are in,
organic share and cost per view, against the campaign sheet and the Apify readings. Every difference explained in
`docs/TEST-RECORD.md`.

**M5. Go or no-go.** On M3 and M4, the operator opens the site to staff and to the listed brand team, or cuts in the
order of decision D8 (first the download in the Report tab's layout, then the weekly check, then brand sign-in) and
opens what passed. The operator tells the team and the brand side himself.

## Part N. Ad names (Kristian, digital ops lead)

**N1. Boosted ads.** Every boosted ad is named with the piece's creative name from LinkTrace (`KOL_<content code>_<seconds>s_Brand@<n>s`).
This is the only link between an ad and a piece.

**N2. Campaigns.** Every campaign in the ad account is named with its set-up code from LinkTrace. An ad that matches no piece
shows in Needs attention as "unmatched ad" until it is renamed.
