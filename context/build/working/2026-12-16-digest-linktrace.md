# Digest: LinkTrace (the Netlink code site), for the KOL reporting system

Written 16 December 2026 by a reading sub-agent; nothing was run against any database. Sources: `netlink-code-site` at commit 1d9b9d4 (`main` and `test` are the same commit) and the papers in `11-code-site/`. Only user guide v1.1 exists (no v1.0). Where the code does not say: "not found".

## A. What LinkTrace is, in ten lines

1. An internal web app that issues codes for pieces of work, builds their names, shows the chain between codes, and records what the approved campaign workbook holds.
2. Next.js (App Router), TypeScript, Node 22, PostgreSQL through the `postgres` library, Auth.js with Google, `exceljs` and `jszip` for workbooks.
3. Hosting: Netlink's Hostinger VPS (Ubuntu, Nginx, Jakarta), each copy a systemd service. Vercel is not used.
4. Two copies: live at `linktrace.uplink.id` (branch `main`, port 3100) and test at `linktrace-test.uplink.id` (branch `test`, port 3101).
5. Database: the KoLINKS Supabase project (Singapore), schema `code_site` (live, login `code_site_app`) and `code_site_test` (test, login `code_site_test_app`). Neither login sees the other schema. Both use the session pooler, port 5432.
6. Sign-in: Google only, company domains `uplink.id` and `netlinkindonesia.com`, plus an allow list until the site is opened to all.
7. Deploy: a push to `main` or `test` runs `.github/workflows/deploy-vps.yml`, then `scripts/vps/deploy.sh` on the VPS: fetch, `npm ci`, migrations, build, restart.
8. Migrations: SQL files 001 to 009 in `db/migrations/`, each run once (`schema_migrations`). A test copy may only set up a schema ending in `_test`.
9. The workbook is never stored. Only codes, names, a few plan facts and the post link are kept. Nothing is ever deleted: codes are cancelled.
10. One scheduled job: the daily copy of the register at 00:00 WIB.

## B. The database, schema `code_site`

PK = primary key, FK = foreign key, tstz = timestamp with time zone. Every `id` is a `bigserial` PK. Columns ending `_by` are `bigint` FKs to `users`.

| Table | Columns (type: meaning) | Other keys | Written by |
|---|---|---|---|
| `users` | email text (unique, lower case); name text; role text (`user`, `list_keeper`, `admin`); active boolean; lang text; created_at, last_sign_in tstz | | Sign-in; admin Users screen |
| `allow_list` | email text PK; added_by; added_at | | Admin |
| `settings` | key text PK; value jsonb; updated_by; updated_at | | Migrate (missing defaults only); Settings screen |
| `settings_log` | key; old_value, new_value jsonb; changed_by; changed_at | | Each setting or code-kind change |
| `code_kinds` | kind_key text PK; label; letters; shape (`LL-YYMM-NNN`, `PARENT-SNN`, `PARENT-CNNN`, `RECORDED`); parent_kinds text[]; parent_required, issued, active boolean; last_number int (running number of the series); kolinks_highest int (highest KC number KoLINKS already made); sort int | | Migration 002; Settings; each issue raises last_number |
| `list_values` | list_key; value; short_form; client_id (a brand's client); category_id (a brand's category); active; added_by, added_at, changed_by, changed_at | unique (list_key, lower(value)); client_id and category_id FK to list_values | Lists screens; `scripts/load-lists.ts`; migrations 003, 006 |
| `list_requests` | list_key; value; short_form; client_id; category_id; reason; state (`pending`, `accepted`, `refused`); requested_by, requested_at; decided_by, decided_at; refuse_reason; list_value_id | FKs to list_values | A user asks; a list keeper decides |
| `list_seen` | list_key; value; times int; first_seen, last_seen; last_by; last_where | unique (list_key, lower(value)) | Counts values typed that are not in an "open" list |
| `uploads` | mp_code_id; uploaded_by; uploaded_at; file_name; file_size int; plan_version; template_version; setup_issued, content_issued, reused, already_coded, skipped, cells_written int (media plan upload); upload_kind (`media_plan`, `social_workbook`); kc_code_id; dp_code_id; recorded, unchanged, updated, cancelled int (social upload); source (`file`, `google_sheet`); google_file_id text | mp, kc, dp ids FK to codes | One row per successful submit |
| `upload_lines` | upload_id; tab; row_no int; line_key (`social\|Pieces\|12`); label; action (`issued`, `reused`, `kept`, `skipped`, `recorded`, `unchanged`, `updated`, `cancelled`, `refused`); code_id; code; reason | FK uploads, codes | One row per workbook line per submit |
| `codes` | next table | unique code | Issue, uploads, corrections |
| `code_names` | code_id; name_type (`campaign`, `ad_group`, `creative`); name; first_upload_id; last_upload_id; updated_at | unique (code_id, name_type); FK codes, uploads | Social workbook submit only |
| `code_history` | code_id; changed_by; changed_at; field; old_value; new_value | FK codes | Corrections, cancels, live mark, re-upload changes, numbers marked in error |
| `numbers` | type (`po`, `client_old`); value; note; recorded_by; recorded_at | unique (type, value) | Record a number |
| `number_links` | number_id; code_id; note; recorded_by; recorded_at; in_error boolean; in_error_by; in_error_at; in_error_reason | unique (number_id, code_id) where not in_error; FK numbers, codes | Record a number; the `error` route |
| `sheet_links` | mp_code_id; file_id (Google file id); file_name; linked_by; linked_at; last_used_at; is_current boolean; last_read_by | unique (mp_code_id, file_id); one current per MP; FK codes | Google Sheet submit and update |
| `daily_copies` | made_at; codes_count int; size_bytes int; file_name; bytes bytea (the Excel file) | | The daily copy job |
| `schema_migrations` | name text PK; applied_at | | `db/migrate.ts` |

**`codes`, column by column**

| Column | Type | Meaning |
|---|---|---|
| code | text, unique | The code, stored once, never rebuilt |
| kind_key | text, FK code_kinds | ST, MP, TV, DP, KC, SETUP, CONTENT |
| parent_id | bigint, FK codes | The code above |
| client_id, brand_id | bigint, FK list_values | Children copy the parent's |
| title | text | Campaign title (limit 40 characters) |
| channel | text | `KOL` on workbook content codes, `Digital` on workbook set-up codes; the deck type on ST |
| platforms | text[] | On a workbook content code: the free text after the last upright bar of the creator key, not checked against a list |
| buying_type, country | text | Set-up codes: CPV, CPM or RF; country short form |
| plan_month | date, first of month | Start month; gives the YYMM in the code |
| start_date, end_date | date | Plan dates (paid lines: Social plan F, G) |
| state | text | `draft`, `live`, `closed`, `cancelled`. "live" means the code may be used, not that a campaign runs or a piece is posted |
| note | text | Free note |
| asked_by, asked_at | bigint, tstz | Who got or recorded it, and when |
| source | text | `manual` (Get a code), `upload` (media plan upload), `workbook` (social workbook) |
| upload_id, line_key | bigint FK uploads, text | First upload and workbook line |
| setup_counter, content_counter | int | Running numbers of the children |
| batch_no | int | Batch of content codes issued by hand |
| cancel_reason, cancelled_by, cancelled_at | text, bigint, tstz | Cancel record |
| social_system | boolean | KC and DP: children come from the social workbook |
| approved_on | date | Plan approved by the client on (ST, MP, KC, DP) |
| creator_key, piece_no | text, int | CONTENT: Pieces B and D |
| post_link | text | CONTENT: Pieces Y (section E) |
| sheet_row | int | The workbook row |
| objective, budget_rp, cost_per_view_rp | text, numeric(18,2), numeric(18,4) | SETUP: Social plan E, M, N (planned figures) |
| live_on, live_marked_by, live_marked_at | date, bigint, tstz | Mark as live, on the MP row only (section F) |

**The view `kolinks_codes`** (made in 004; columns added at the end in 005 and 009). One row per code of every kind and state. No person's name or email.

| View column | From | Gives the reporting system |
|---|---|---|
| code, kind | codes.code, kind_key | The key and its kind |
| parent_code | the parent's code | The chain upward: CONTENT to KC to MP to ST |
| client, brand, brand_short | list_values | Who the work is for |
| title, channel, platforms, buying_type, country, plan_month, start_date, end_date | codes | Plan facts |
| state | codes | Leave out `cancelled` (dropped pieces) |
| social_system, approved_on, source | codes | Flow, approval date, origin |
| creator_key, piece_no, post_link | codes | Per content piece: creator, piece number, the post's link |
| objective, budget_rp, cost_per_view_rp | codes | Per paid line |
| issued_at | codes.asked_at | First issued or recorded |
| campaign_name, ad_group_name, creative_name | code_names | Names for joining to ad accounts |
| brand_category (005) | brand's category_id | Category for dashboards |
| google_sheet_url (009) | `https://docs.google.com/spreadsheets/d/<file_id>/edit` from the current `sheet_links` row of this code, its parent or its grandparent | The campaign's live Google Sheet, on the MP, KC, DP and their children. Null when the workbook came as a file |

Not in the view: `live_on`, `sheet_row`, upload times, history, PO numbers.

**Access.** `docs/supabase-setup.sql` makes the role `code_site_reader` (no login). Migration 004 grants it `usage` on the schema and `select` on the view only. KoLINKS's own database role receives it by hand: `grant code_site_reader to <kolinks role>` (runbook step 2c, check in 4c with `select count(*) from code_site.kolinks_codes`). The schema is never added to Supabase's exposed schemas, so the reader connects with SQL, not REST. The same grant runs in `code_site_test`. Whether steps 2c and 4c were done: not found.

## C. The kinds of code

| Kind | Shape, example | Parent | How it comes to exist |
|---|---|---|---|
| ST strategy | `ST-2701-004` | none | Issued (Get a code or the social campaign form); needs the approval date |
| MP media plan | `MP-2701-021` | ST, optional | Issued; approval date |
| TV plan | `TV-2701-003` | MP, required | Issued |
| DP paid social plan | `DP-2701-031` | MP, required | Issued; may carry the Social system mark |
| KC KOL plan | `KC-2701-014` | MP, required | Issued; blocked until `kolinks_highest` is set, numbers run above it; may carry the mark |
| SETUP | `DP-2701-031-S02` | DP or TV | Marked DP: made by the workbook (Social plan O, number = row less 31), recorded on upload; other platforms such as YouTube are got on the site. Unmarked DP: Get a code or the media plan upload |
| CONTENT | `KC-2701-014-C007` | KC | Marked KC: made by the workbook (Pieces E, number = row less 4), recorded on upload. Unmarked KC: batches of up to 200 on the KC's Content tab |
| PO, OLD | a typed value, no code | recorded against codes | Record a number (section E) |

The chain: ST, MP, then KC with its content codes, DP with its set-up codes, and TV. One running number per kind across all months. States: new codes are `live`; the asker, a list keeper or an admin may set draft, live or closed; only an admin cancels, except that the upload cancels a piece with Dropped = Yes. Cancelled numbers are never reused.

## D. The social workbook upload

1. The user opens Upload, chooses the social campaign workbook, and gives an `.xlsx` (4 MB limit, no macros) or links a Google Sheet.
2. Three calls with the same file: preview (`/api/upload/social/preview`, writes nothing), submit (`/submit`, one transaction or nothing), tab (`/tab`, returns the file with the LinkTrace tab).
3. Template check: eleven tabs (Flow, Campaign, Social plan, Discovery, KOL grid, Pieces, Quality check, Digital ops, Report, Brands, Lists); Flow A1 contains "version 0.6"; ten header labels and nine Campaign labels match.
4. Campaign tab: B22 MP (in the register, live); B23 KC and B24 DP (live, under that MP, marked Social system, same as the last upload); B25 ST (the MP's parent); B14 title equals the KC and DP titles; B6 brand equals the MP's brand; B54 approval date filled, not in the future.
5. Pieces, rows 5 to 404 with a creator key in B: B creator key (must be on KOL grid B23:B222), D piece number, E content code, G duration, H brand-at second, **Y post link**, AE creative name (`KOL_<code>_<G>s_Brand@<H>s`), AK Dropped.
6. Social plan, rows 32 to 61 with a platform in C: C platform (TikTok or Instagram only), E objective, F start, G end, M budget, N cost per view, O set-up code, Q to T ad group parts, U note, V buying, W campaign name, X ad group name. Codes and names are worked out again by the site and compared.
7. Refused, among others: a code or name that differs from the worked-out one; a content code twice; a creator not on the grid; a recorded code gone from the file; a creator or platform changed on a recorded code; a recorded post link changed; a dropped piece that came back. One refusal anywhere records nothing.
8. A submit writes: one `uploads` row; per new piece one `codes` row (CONTENT, parent the KC, source `workbook`, creator_key, piece_no, post_link, sheet_row; state `live`, or `cancelled` if dropped); per new paid line one `codes` row (SETUP, parent the DP, platform, buying, country, dates, objective, budget_rp, cost_per_view_rp); `code_names` rows (creative per piece; campaign and ad_group per paid line); one `upload_lines` row per line (`recorded`, `unchanged`, `updated`, `cancelled`); `list_seen` counts; the parents' counters.
9. Re-upload: the same checks. A known code is `unchanged`, `updated` (new values in `codes`, old and new in `code_history`) or `cancelled`. On a piece only the piece number, a first post link and the creative name may change.
10. Google Sheet route (`/api/upload/google/preview`, `/submit`): the person picks the sheet in Google's window and lends a short token (scope `drive.file`, never stored). LinkTrace exports the sheet as Excel through the Drive API and runs the same checks and submit. Differences: `uploads.source = 'google_sheet'` with the file id; a `sheet_links` row becomes the one current sheet of that MP (a different sheet needs a tick; old ones stay as history); the LinkTrace tab is written into the sheet through the Sheets API. If that write fails, the codes stay recorded.
11. "Update from the sheet" (`/api/upload/google/update`): one click, no preview; reads the current sheet again and submits. On the MP, KC and DP pages and on Upload. It runs only when a signed-in person clicks, with that person's Google access. There is no unattended refresh.
12. The LinkTrace tab: B3 title, B4 version, B5 last processed (WIB), B6 processed by, B7 "Upload" or "Google Sheets link", B8 campaign live on, B9 marked live by, B10 PO numbers. Row 13 headers: Kind, Code, Tab, Row, Campaign name, Ad group name, Creative name, Post link, This upload, Recorded in LinkTrace, First recorded on, Last changed on, Note. Rows 14 to 1000: plan codes, set-up codes, content codes; values only.

## E. Post links and numbers

**Where `codes.post_link` comes from.** Only the social workbook: tab Pieces, column Y, the row of that content code (`lib/settings/social-column-map.ts:140`; read at `lib/upload/social.ts:347`). It is typed by the KOL team when the creator posts. LinkTrace stores it on a submit: file upload, Google Sheet link, or Update from the sheet. It is read as the cell's text, with no check that it is a link, that it suits the platform, or that it is not already on another code.

| Case | Result |
|---|---|
| New piece, Y filled | Stored with the new code |
| New piece, Y empty | Code stored, post_link null |
| Recorded piece with no link, Y now filled | Stored; `code_history` row (field `post_link`); `upload_lines` action `updated` |
| Recorded link, Y now different | The whole file is refused (`social.ts:370`) |
| Recorded link, Y now empty | The stored link stays |
| Link typed, workbook not submitted since | LinkTrace does not have it |

No screen or route edits a post link by hand (`lib/codes/manage.ts:28-42` has no such field). How a wrong recorded link is corrected: not found.

**Date posted and performance.** Not stored. The workbook has Pieces X "Date posted"; LinkTrace does not read it. No views, likes, comments, shares, saves, reach or spend is read or stored; the Report tab is only checked to exist. The one moment LinkTrace knows is when it first saw the link (`code_history.changed_at`, or `codes.asked_at` if the link came with the first record); neither is in the view. The papers assign date posted and the day 7 and day 14 figures to KoLINKS (column map v0.6.1, section 5).

**`numbers` and `number_links` are not performance numbers.** `numbers` holds typed references of two types: `po`, the client's purchase order number (up to 40 characters), and `client_old`, the client's old four-digit media plan number. `number_links` ties a number to codes, many to many: a PO against TV, DP and KC codes, an old number against one ST, MP, TV, DP or KC. The Numbers tab on a code's page (`GET /api/codes/[code]/numbers`) lists them with who recorded them and the other codes on the same number, and records a PO. `POST /api/numbers` records one; `GET /api/numbers?value=` finds its codes. PO numbers also appear in the chain, the register export and LinkTrace tab B10.

**The `error` route.** `POST /api/numbers/links/[id]/error` with a reason marks one PO or old-number link "recorded in error". The link stays, flagged, with a `code_history` row. Allowed to the recorder, a list keeper or an admin. It is not about fetch errors.

**Outside services.** Nothing is fetched from TikTok, Instagram, Apify, Scoop or any data service. The only outside calls are to Google: sign-in, the Drive API (name and Excel export of a picked sheet) and the Sheets API (the LinkTrace tab), each with the signed-in person's own token. The column map says "its table of post links tells Apify which posts to fetch" for KoLINKS; no such fetch is in this code.

**The daily list of live post links** can be read today:

```sql
select code, parent_code, client, brand, title, creator_key, piece_no, platforms, post_link, google_sheet_url
from code_site.kolinks_codes
where kind = 'CONTENT' and state = 'live' and post_link is not null;
```

Three cautions. Freshness depends on a person uploading again or clicking Update from the sheet. Practice campaigns sit in the live schema with the word "test" in the title, and no column flags them. "Campaign is live" (`live_on`) is not in the view.

## F. Mark as live

Stored on the **MP code's** row: `live_on` (today or earlier, WIB), `live_marked_by`, `live_marked_at`. Mark and undo (undo needs a reason) each add a `code_history` row, field `live_on`. Routes: `GET`, `POST`, `DELETE /api/codes/[code]/live`. Shown on the MP, KC and DP pages once a social workbook upload exists. Pressed by whoever asked for the MP, KC or DP, an uploader of the campaign's workbook, or an admin. One date per campaign, not per piece. Written to LinkTrace tab B8, B9 and the register export. Not in `kolinks_codes`.

## G. Scheduled jobs

| Job | When | What | Writes |
|---|---|---|---|
| Daily copy: `linktrace-daily-copy.timer` runs `scripts/vps/daily-copy.sh live`, which calls `POST /api/cron/daily-copy` with `CRON_SECRET` as a Bearer token | 00:00 WIB daily, live copy only | The whole register as one Excel file (all columns, post link and live date included) | One `daily_copies` row; keeps the newest 30 |

No other scheduled job exists. Admins download copies at `/admin/copies`.

## H. Users, roles, permissions

| Role | May do |
|---|---|
| `user` | Get codes; the social campaign form; both uploads; link a Google Sheet; record a PO; correct codes they asked for; mark live where allowed; request a list value; look up and export the register |
| `list_keeper` | Also: correct any code; decide list requests; edit lists, settings and code kinds; set the highest KoLINKS KC number; mark any number link in error |
| `admin` | Also: cancel a code; users and roles; the allow list; the `open_to_all` setting; the daily copies |

Sign-in (`lib/auth/decision.ts`): a verified Google email on a domain in `ALLOWED_DOMAINS`, with Google's `hd` claim matching. Emails in `ADMIN_EMAILS` always enter as admin. While `open_to_all` is false (the default), only emails in `allow_list` enter. A person turned off is refused at once. Every route needs a session except sign-in, `/api/lang` and the cron route. There is no API key or service login for another system: a reporting system reads the view.

## I. The workflow

| # | Who (user guide v1.1) | Step |
|---|---|---|
| 1 | Client | Approves the plan |
| 2 | Client lead or planning lead | Get a code, "Get the codes for the workbook": ST, MP, KC, DP in one step (TV if ticked); KC and DP marked Social system |
| 3 | Client lead or planning lead | Copies the template into the campaign folder as a Google Sheet, named as LinkTrace gives it; pastes the codes into Campaign B22 to B25 and the approval date into B54 |
| 4 | Planners, KOL operations | Fill Campaign, Social plan, Discovery, KOL grid, Pieces; the workbook makes the content codes, set-up codes and names |
| 5 | Workbook owner | Upload: link the Google Sheet, read the preview, correct refusals in the sheet, submit |
| 6 | LinkTrace | Records the codes and names and writes the LinkTrace tab into the sheet (or hands back the file) |
| 7 | Workbook owner | Uploads the same workbook to KoLINKS (a separate step, outside this code) |
| 8 | Client lead or finance | Records the PO number against the plans |
| 9 | Requester, uploader or admin | Marks the campaign live |
| 10 | KOL team | On posting, types the date posted (Pieces X) and the post link (Pieces Y) |
| 11 | Workbook owner | Update from the sheet, or uploads again; the workbook's Campaign section 7 turns red when codes or links are not yet recorded |

## J. The build checklist template

**Not found as a file.** The checklist with a "Setup today" sheet is named in `netlink-code-site/CLAUDE.md:15` and `docs/SETUP-RUNBOOK.md:3-4` and `:193` ("checklist task 19"), but neither repository holds it. Looked in: every tracked file of `netlink-code-site`; `11-code-site/` and its subfolders; a text search of both repositories for "checklist", "Setup today", "runbook", "war-room"; file names with those words; the sheet names of all 120 workbooks in both repositories (no match). It is probably a Google Sheet in Drive, which this task did not search. `11-code-site/09-two-claude-github-setup.md` is a small markdown checklist (columns #, Who, Step, Status; items A1 to A5, B1 to B5) about GitHub access only.

The nearest record is `netlink-code-site/docs/SETUP-RUNBOOK.md`, written to mirror that sheet:

| Feature | In the runbook |
|---|---|
| Headings, table of 14 December 2026 | Step, Task, Who, Flow, Starts after, Guide |
| Headings, table of 15 December 2026 | Step, What, Who, State |
| Numbering | Stage number plus a letter for tasks that run side by side: 1a to 1d, 2a to 2d, 3, 4a to 4d, 5a, 5b, 6 |
| Owners | Named people with a field each: Asfa (Supabase, settings), Ian (VPS, DNS, Nginx, KoLINKS), the operator (Google admin, site admin), Claude (checks); pairs such as "Asfa with Ian" |
| Parallel work | The Flow column: "Parallel flow 1" to "Parallel flow 4", and "One flow" for a step everyone waits on |
| Order | "Starts after" names the steps that must finish first |
| Timelines | None: no date, hour or duration per task; only order, and "Done" in State |
| Detail | A section per step with numbered actions and a "done when" line; deeper detail in `docs/DEPLOY-VPS.md`, steps A to I |

Example rows: `1a | Supabase set-up scripts | Asfa | Parallel flow 1 | Nothing`; `2d | Nginx and HTTPS | Ian | Parallel flow 2 | 1b, 1d`; `3 | Live settings file and first build | Asfa with Ian | One flow | 1b, 2a, 2b`. Sixteen steps in all.

## K. What exists to connect to, and what is missing

Exists:
- The view `code_site.kolinks_codes`: content code, parent chain, state, creator key, piece number, post link, names, brand, category, the campaign's Google Sheet link.
- The read-only role `code_site_reader`, granted on the view.
- The same view in `code_site_test`, for building on invented data.
- A stable key per piece (the content code) and a rule that a recorded post link cannot change.
- A daily Excel copy of the whole register.

Missing:
- Date posted and every performance figure.
- Any fetch from a platform or a data service.
- An unattended refresh of post links.
- In the view: `live_on`, when a link was first recorded, any "changed since" column, a flag for practice campaigns.
- A way to correct a recorded post link; any check on the link's form or on duplicates.
- An API, service login, webhook or event for another system.

## L. Open questions and things that look unfinished

| # | Finding | Where |
|---|---|---|
| 1 | The column map says LinkTrace reads Pieces W, Campaign B19, B37, B40, B42 and KOL grid C to E and Y. The code reads none of them; date posted (X) is read by nobody here | `from-the-workshop/03-COLUMN-MAP-v0.6.1.md:188`; `lib/settings/social-column-map.ts:87-143` |
| 2 | `live_on` is not in the view, though the template note expects KoLINKS to compare the live mark with arriving data | `db/migrations/009_current_sheet.sql:15-52`; template note, Part C |
| 3 | A recorded post link is locked and has no correction path | `lib/upload/social.ts:370`; `lib/codes/manage.ts:28-42` |
| 4 | A cell holding a hyperlink is read as its display text, not its target, so a renamed link would store words | `lib/upload/xlsx-read.ts:91` |
| 5 | No check that Y is a link, nor that one link sits on one code | `lib/upload/social.ts:347` |
| 6 | Code default: Views on Instagram = CPM. Guide v1.1 and the demo say CPM is refused and CPV required. Which rule the live setting holds: not found | `lib/settings/social-column-map.ts:152` |
| 7 | The file's comment still says v0.5 while the default is v0.6. A deploy never updates a stored setting, and on 15 December 2026 the stored maps still said v0.5 | `social-column-map.ts:2-3`, `:72`; `lib/settings/index.ts:94`; `docs/notes-for-template-owner-2026-12-15.md:14` |
| 8 | The project spine still says Vercel and "test address not started"; its decision log stops at 13 December 2026 (no VPS ruling, Mark as live or Google link) | `11-code-site/00-SPINE.md:16`, `:20`, `:22` |
| 9 | Stale papers in the code repository: the runbook expects migrations up to 006 (now 009) and its 15 December table has empty State cells; the README's route table lacks the social, Google and live routes | `docs/SETUP-RUNBOOK.md:136`, `:206-212`; `README.md:73-98` |
| 10 | "Upload the same workbook to KoLINKS" is told to users; whether that upload exists is not in this code | `lib/i18n/messages/en.ts:1157` |
| 11 | Practice campaigns live in `code_site` with "test" in the title, to be cleared in bulk later; codes cannot be deleted by the site, so how they are cleared is not found | User guide v1.1, section 1 |
| 12 | Who owns the role that reads the view for a new reporting system (reuse `code_site_reader` or a second role): not decided in any file read | |
