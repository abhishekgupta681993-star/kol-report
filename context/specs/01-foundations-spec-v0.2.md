# KOL operations system: foundations specification, v0.2

For the data team. Supplied by the admin, 6 December 2026. It replaces v0.1 and every line of `CHANGES-FOR-V0.2.md` that concerns the foundations. Read `README.md` in this folder first. Where a line is marked **New** or **Changed**, it differs from v0.1.

## 1. What this step delivers
A hosted website with a live address and a separate test address; sign-in for listed staff with a company Google account and for listed client reviewers; roles enforced in the database; the tables, look-up lists and settings below; one place where every formula lives; daily backups; and the nightly copy to the company store. Every module rests on this step, so it comes first.

## 2. Against what is already built
From the data team's written answers. Each line is a change to the system that exists, not a new build.

| # | Today | Needed |
|---|---|---|
| 1 | No sign-in; the screens read the database with a master key that passes every rule | Sign-in (section 3) and reads made as the signed-in user, so the database's rules by role apply |
| 2 | Six planned roles: `kol_specialist`, `campaign_planner`, `campaign_manager`, `finance`, `data_steward`, `admin` | The twelve seats of section 3. Keep your stored names where the meaning is the same, and send the mapping |
| 3 | Every measure is worked out in screen code; both engagement rates are fixed there | One database view or function per measure, read by every screen and by the nightly copy (section 7) |
| 4 | The campaign code is rebuilt whenever category, brand, platforms or PO change | Stored once on the day the campaign is made, never rebuilt (section 6) |
| 5 | Cost per view of a campaign = client price ÷ organic views | Two named measures (section 7); which one a report leads with is the admin's ruling |
| 6 | No hosting, no test version apart from the live one, no backups | Sections 9 and 10 |
| 7 | Post figures are kept per creator in a campaign | Per post and per reading: see the reporting specification |

## 3. Sign-in and roles
- **Staff** sign in with a company Google account only. A person can enter only if their email address is in `users` and marked active. Anyone else sees one line: "You do not have access. Ask the Admin."
- **New. Client reviewers** sign in with an email address outside the company, listed in `users` with the role `client`. Propose the method (a one-time link sent to that address, or the reviewer's own Google account). No password is kept by the system.
- Each user has exactly one role.

| Role (stored value) | Seat | Status |
|---|---|---|
| `kol_executive` | KOL Executive | |
| `senior_kol_executive` | Senior KOL Executive | New |
| `kol_admin` | KOL Admin. More than one person may hold it | New |
| `kol_lead` | KOL Operations Lead (Head of KOL Operations) | |
| `kol_planner` | KOL Planner | |
| `strategy_lead` | Strategy lead (Head of KOL Strategy) | New |
| `planning_lead` | Planning lead of a brand group | New |
| `client_lead` | Client lead of a brand group | New |
| `finance_admin` | Finance team | |
| `client` | Client reviewer | New |
| `admin` | Admin | |
| `builder` | Data team | |

- "KOL operations" below means `kol_executive`, `senior_kol_executive`, `kol_admin` and `kol_lead`.
- What each role may do is stated in each module's "Who can do what". Three rules belong here:
  1. **Changed.** Every staff role sees creator rates and contacts, for now. The database must still be able to withhold a named column from a named role when a rule is switched on.
  2. **New.** A `client` never receives, by any route: a rate, a cost, a budget, a contact detail, an internal note, a vetting line, another client's data, or any campaign management screen. This is enforced in the database itself, not by hiding things on the screen.
  3. A `kol_executive` or `senior_kol_executive` can change only campaigns where they are listed in `campaign_members`. A `kol_lead` and an `admin` can change all.
- **New.** A `planning_lead`, a `client_lead` and a `client` act only on the brands listed for them in `user_brands`. More than one person may be listed for a brand, which covers absence.
- Only an `admin` can add, change or deactivate users, and edit look-up lists, except where a list names another seat.

## 4. Tables
Names are suggestions; keep the meaning, and keep your own names where a table already exists. "Key" means the unique identifier of a row. Every table also carries `created_at`, `created_by`, `updated_at`, `updated_by`. Nothing is ever hard-deleted from the tables marked (keep).

### 4.1 Look-up lists and settings
| Table | Columns | Notes |
|---|---|---|
| `users` | key, email, full name, role, active, introduction message, **screen language**, **message language** | The introduction message is the user's outreach template. Languages: English or Bahasa Indonesia. Default message language: Bahasa Indonesia |
| `user_brands` (new) | user, brand | For `planning_lead`, `client_lead` and `client` |
| `clients` | key, client name, client group | |
| `brands` | key, client, brand name, industry | Brand name must match the master brand list of the company data store |
| `client_contacts` | key, brand, contact name, email | Edited by the Admin only |
| `industries` | name | Starting values: FMCG, Automotive, Electronics |
| `categories` | name | What the creator makes (food, comedy, family). Starting values to come from the KOL Operations Lead |
| `roles_persona` (new) | name | The part a creator plays in a campaign. A separate list from categories |
| `communities` (new) | name | The audience a creator speaks to. Starting values: school students, gamers, mothers, food, sport, music |
| `platforms` | name | Instagram, TikTok, YouTube, X, **Threads** |
| `tier_bands` | tier name, lowest followers, highest followers | The system's own tiers. See 4.2 |
| `client_bands` (new) | client, band name, basis (followers or average views), lowest, highest | A client's own size groups, typed and changed on the settings screen. Empty until the client supplies them |
| `benchmarks` (new) | client (empty for the house figure), tier or band, platform, measure, value, date | Measures: cost per view; cost per 6-second view; engagement rate, lowest and highest of the range; lowest expected views; median content engagement rate. Typed and changed on the settings screen |
| `vetting_lines` (new) | order, heading, line, who ticks, values allowed | The nine lines of the campaign management specification, section 8.3. A list, not fixed in code |
| `compliance_lines` (new) | order, line, pass rule, needs the client when failed (yes or no) | The seven lines of the content management specification, section 4 |
| `holidays` (new) | date, name | Public holidays and collective leave, kept by the admin. Skipped in every working-day count |
| `settings` (new) | name, value, unit, client (empty for the default), date changed | Every day count, limit and threshold is read from here. A client can have its own value. See 4.6 |
| `other_entries` (new) | list name, text, entered by, date, named as (empty until a lead names it), named by | See 4.7 |
| `formulas` | measure name, written definition, the expression used, date ruled | One row per calculated measure. See section 7 |

### 4.2 Tier bands
| Tier | Lowest followers | Highest followers |
|---|---|---|
| Nano | 1,000 | 9,999 |
| Micro | 10,000 | 99,999 |
| Macro | 100,000 | 999,999 |
| Mega | 1,000,000 | 4,999,999 |
| Mega+ | 5,000,000 | 9,999,999 |
| Mega++ | 10,000,000 | 19,999,999 |
| Mega+++ | 20,000,000 | no upper limit |

- A creator account's tier is always worked out from its followers and this table. It is never typed.
- Below 1,000 followers the tier is empty and the screen shows "Below Nano".
- "Handled directly" means Mega+, Mega++ or Mega+++.
- **Changed.** Where a client has rows in `client_bands`, the client's band is worked out the same way and shown beside the tier wherever the creator appears in that client's campaigns. It is never typed. The system's own tier stays by followers for every client.

### 4.3 Creators (the KOL database)
| Table | One row is | Columns |
|---|---|---|
| `creators` (keep) | One person or channel owner | key (creator ID), creator name |
| `creator_accounts` (keep) | One account of a creator on one platform | key, creator ID, handle (stored without "@", lower case), platform, profile link, followers, date followers were read, category, role (persona), **community**, **the last-posts block** (below), source (grid upload, discovery tool, listening tool, manual, historic), date last refreshed |
| `creator_contacts` (keep) | Contact details of one creator account | creator account, WhatsApp number, email, manager or agency name, manager contact |

- Handle plus platform is unique in `creator_accounts`.
- **New. The last-posts block**, read from the creator's most recent posts inside the window set in `settings`: number of posts counted; average views of all of them; number of those posts that were paid; average views of the paid ones; average views of the organic ones; average engagements; date read; source of the figures. With fewer posts than the setting asks for, what exists is used and the block is marked "fewer posts".
- Not in these tables: spend, cost per view, cost per engagement, industry, brand. Those belong to activations.
- Identity, tax and bank details are not stored anywhere in this step. They are designed with finance in January.

### 4.4 Campaigns
| Table | One row is | Columns |
|---|---|---|
| `campaigns` (keep) | One campaign | key (the database's own, never shown), **campaign code** (section 6), title, campaign name (made by the system), industry, client, brand, month, **date the brief reached the team**, **planned live date**, start date, end date, planned start date (the start date as first saved), budget in IDR, objective, KPI, target, **media plan number**, contract due date (optional), **the approvals of the grid** (campaign management, section 6), owner, status (`draft`, `active`, `completed`), grid file link |
| `campaign_platforms` | One platform of a campaign | campaign, platform |
| `campaign_pos` | One PO number of a campaign | campaign, PO number |
| `campaign_briefs` | One brief file of a campaign | campaign, tier (empty for the whole campaign), version (`short`, `full`), file link, date |
| `campaign_approvals` (new) | One approval or its withdrawal | campaign, subject (`grid`, `brief`), for a brief the tier of the pair (empty for the campaign's pair), step (`vetted`, `client_lead`, `planning_lead`, `client_names_only`, `client_final`), user, date, proof file link (optional), note, withdrawn (date, user, reason) |
| `campaign_members` | One user working on a campaign | campaign, user |
| `campaign_intake` (new) | One item of the brief intake checklist | campaign, item, ticked, note or file link |
| `issues` (new) | One issue raised on a campaign | campaign, activation (optional), what happened, impact, options, recommendation, rating (Low, High), time raised, time reported to the client, time of the client's decision, time closed |

- **Changed.** A campaign exists in `draft` from the day the brief arrives, becomes `active` when its grid is uploaded, and `completed` when it is closed.
- **Changed.** The media plan number is the one number shared with the TV and digital plans. It is optional in `draft`. An `active` campaign without one shows "No media plan number".

### 4.5 Activations (the activation database)
| Table | One row is | Columns |
|---|---|---|
| `activations` (keep) | One creator account in one campaign | key, campaign, creator account, followers at activation, tier at activation, **priority (`P1` first choice, `P2` approved back-up)**, average views, estimated views, **source of estimate**, **date the figures were pulled**, **audience fit**, planned cost in IDR (the estimated price from the grid), quoted rate in IDR, final rate in IDR, proof of agreed rate (file link), **rate check (inside, above, below, no benchmark) and its reason**, **full brief shared (date, user)**, posting due date, assigned user, handled directly (yes or no), way out (`none`, `no_reply`, `declined`, `dropped`, `replaced`), way-out reason, **drop asked by and confirmed by**, the activation this one replaces (optional), **performance flag and the decision taken on it**, notes |
| `activation_vetting` (new) | One vetting line of one activation | activation, line, value (Pass, Fail, Not checked, No record), evidence (text or file link), checked by, date |
| `activation_deliverables` | One kind of deliverable agreed with the creator | activation, format (Reel, Story, Feed post, TikTok video, YouTube video, YouTube Short, X post, Threads post, Other), quantity |
| `activation_steps` | One ticked step of an activation | activation, step number (1 to 10), date and time ticked, ticked by |
| `step_log` (keep) | One event in an activation's history | activation, date and time, user, kind, step number (optional), channel (optional), text, file link (optional) |
| `content_pieces` (keep) | One piece of content a creator owes | See the content management specification, section 5 |

- Campaign plus creator account is unique in `activations`.
- Month, industry, client group and brand of an activation are read from its campaign. Do not store them twice.

### 4.6 Settings: starting values
Each is one row in `settings`. A client's own value, where one exists, is used in that client's campaigns.

| Setting | Starting value |
|---|---|
| Days between follow-ups | 2 working days |
| "At risk" window | 2 working days |
| Days to build the grid | 5 working days |
| Days for the price check | 5 working days |
| Client reply time, for each approval | 2 working days |
| Insights due after a post | 14 calendar days |
| Report due after the last post's insights | 5 working days |
| Names proposed, lowest share of names needed | 130% |
| Names approved, lowest share of names needed | 120% |
| Rate check band, either side of the benchmark | 25% |
| Rate rise that fails the rate line | 30% in 6 months |
| Posts in the last-posts block | 10 (Mayora: 5, to be confirmed after 9 December) |
| Window for the last-posts block | 6 months |
| Saves counted in engagements | Yes (Mayora: no, to be confirmed after 9 December) |
| Performance flag | 2 posts in a row under 50% of estimated views, read 14 days after posting |
| Monthly spot-check of content | 10% of the month's pieces |
| Nano pieces sent to the client | 10% |
| Issue reported to the client within | 1 hour |
| Takedown after the client's decision within | 24 hours |
| Budget at which the KOL Operations Lead joins a campaign | IDR 1 billion |
| Shortest notice before a live date | 17 working days |
| Most campaigns in execution for one KOL Executive | 3 |
| Timeline step days | The list in the campaign management specification, section 11 |

### 4.7 "Other" entries
Wherever a list offers "Other", choosing it opens a text box. The text is stored in `other_entries`. For the `categories`, `roles_persona` and `communities` lists, the entry then waits for the `kol_lead` or the `strategy_lead`: one of them names it, either by picking an existing value or by adding a new one to the list. Until then the record shows "Other: <text>". For every other list the entries are reviewed monthly by the admin.

## 5. Settings screen (new)
One screen, reached from the user menu.
- **Day counts, limits and thresholds:** the rows of 4.6, with the default and each client's own value. Changed by `admin` and `kol_lead`.
- **A client's bands and benchmark prices:** `client_bands` and the client's rows of `benchmarks`. Typed and changed by `admin`, `kol_lead` and `strategy_lead`. Every change keeps the earlier value and its date.
- **The house benchmarks** per tier and platform: the same, for rows with no client.
- **Holidays, look-up lists, vetting lines, compliance lines, stand-ins for vetting a grid:** `admin` only.
- **Entries waiting to be named:** the "Other" entries of 4.7, for `kol_lead` and `strategy_lead`.

## 6. Identifiers
- **Changed.** Three numbers on every campaign:
  1. The database's own key. It is the row key and is never shown or typed.
  2. The campaign code, a short text people read and quote. **Its format is being agreed across the company's planning work, so make it by one function and store the result.** Until agreed, keep your present pattern (category, brand, platforms, PO) with two changes: the code is stored on the day the campaign is made and never rebuilt when a field is edited, and a running number is added at the end so that two campaigns can never share a code.
  3. The media plan number, typed, shared with the TV and digital plans.
- Campaign name, made by the system and rebuilt when a field changes: `Industry | Client | Brand | Platforms | Mon YYYY | Title`, with platforms shortened to IG, TT, YT, X, TH and joined by "+". Example: `FMCG | Mayora | Kopiko | IG+TT | Jan 2027 | January push`.
- Staff task numbers elsewhere in the company begin with "T-". Nothing here may begin with "T-".

## 7. Formulas
- Every calculated measure is defined once: a row in `formulas`, and one database view or function that every screen, every export and the nightly copy use. No measure is worked out in screen code.
- A measure that depends on a setting (how many posts, whether saves count) reads the setting for the campaign's client.
- An empty reading stays empty. Never show zero for "no reading". Never divide by an empty or zero value; show an empty cell. Where one part of a sum is missing, the sum is shown as incomplete, never as a smaller total.

| Measure | Definition |
|---|---|
| Estimated views | Average views of the organic posts in the creator's last-posts block |
| **View rate** (new: ruled to stay) | Average views of all posts in the last-posts block ÷ followers. Always shown with the organic average and the paid average beside it |
| Planned cost per view | Planned cost ÷ estimated views |
| Cost per organic view | Final rate ÷ organic views of the creator's posts in the campaign |
| Cost per view, all views | Final rate ÷ all views of the creator's posts in the campaign |
| Cost per engagement | Final rate ÷ engagements |
| CPM | Final rate ÷ views × 1,000 |
| Engagements | Likes + comments + shares, plus saves where the setting says so |
| Profile engagement rate (before a campaign) | Average engagements of the last-posts block ÷ followers |
| Content engagement rate (after a campaign) | Engagements ÷ views |
| Forecast accuracy | Actual views ÷ estimated views |
| Times worked with Netlink | Number of the creator's activations with step 10 ticked |
| Last paid | Final rate and month of the creator's most recent such activation |

- The two engagement rates and the two costs per view are always shown under their own names and never mixed or shortened to one label.

## 8. The nightly copy to the company store
- Every night, copy into the company store as one dataset named for KOL operations: campaigns, activations (flattened with month, industry, client group, brand, handle, platform, tier), ticked steps, creator accounts.
- Never copied: `creator_contacts`, users' email addresses, proof file links.
- Rates and costs are not copied until the admin rules who may read them in the store. Build the copy so that adding those columns later is one change.
- The copy follows the company data store's own standard: a notes file, a manifest, a catalogue row, the agreed brand names, the load date on every row. A failed copy leaves yesterday's tables in place and writes the failure where the store's freshness check reads it.

## 9. Hosting, test version and backups
- **Not yet decided: where the working database is hosted.** Your documents name Cloud SQL for PostgreSQL for live use and Supabase for tests only. Send the monthly cost of the live set-up; nothing is created or paid for before the admin's yes.
- A test address, apart from the live one, with its own database. Done-tests pass on a hosted address, not on a laptop.
- **New.** A backup of the live database every day, kept for at least 7 days, and a written way to restore one.
- No key, token or password in any file or in the repository. No real creator's contact or identity data in the test version.

## 10. Home page and languages
- Home: the module tiles (a tile for a module not yet built says "Coming" and cannot be clicked), the list "Needs you today", and the user's profile (name, role, introduction message, the two languages, editable by the user).
- **New.** Every screen is available in English and in Bahasa Indonesia. A switch at the top of every screen changes the language at once and is remembered in the user's profile. Data typed by people is shown as typed.
- **New.** A `client` sees no Home page and no tiles: only the client review screen of the content management specification.

## 11. Done-tests
| # | Test | Passes when |
|---|---|---|
| F1 | Open the site signed in with a company Google account that is in `users` and active | The home page shows the user's name and role |
| F2 | Open the site with a company account not in `users`, and with a personal Google account | Both see only the no-access line; no table can be read |
| F3 | Deactivate a user while they are signed in | Their next click shows the no-access line |
| F4 | Changed. Switch on a rule that withholds `final_rate_idr` from `kol_planner`, then as `kol_planner` ask the database directly for it. Switch the rule off and ask again | Nothing is returned while the rule is on; the rate is returned when it is off |
| F5 | As `kol_executive` not listed on a campaign, try to change it directly in the database | The change is refused |
| F6 | Save creator accounts with 999; 1,000; 9,999; 10,000; 999,999; 1,000,000; 4,999,999; 5,000,000; 19,999,999; 20,000,000 followers | Tiers read: Below Nano, Nano, Nano, Micro, Macro, Mega, Mega, Mega+, Mega++, Mega+++ |
| F7 | Save the handle "@Sample_Creator_02" on Instagram, then "sample_creator_02" on Instagram | The second is refused as a duplicate; the first is stored as `sample_creator_02` |
| F8 | Changed. Create two campaigns with the same category, brand, platforms and no PO; then change the brand's category and add a PO to the first | The two codes differ; neither code changes after the edits; the first campaign's name shows the new values |
| F9 | Try to delete a campaign, an activation and a log row as each role | No role can delete; a campaign can only be set to `completed` |
| F10 | Run the nightly copy, then read the dataset in the company store | The four tables are there with today's load date, a notes file, a manifest and a catalogue row; no contact detail, email address, rate or proof link appears anywhere in it |
| F11 | Break the copy on purpose and run it | Yesterday's tables are still readable; the failure is recorded where the freshness check reads it |
| F12 | Search the code and the repository for any key, token or password | None is found |
| F13 | New. As `client` listed for one brand, ask the database directly for: any rate, cost or budget; `creator_contacts`; an internal note; a vetting line; a piece of another client's brand; the campaign list | Nothing is returned for any of them |
| F14 | New. Sign in as a `client` with an address outside the company that is in `users`; then with one that is not | The first reaches the client review screen and nothing else; the second sees the no-access line |
| F15 | New. Switch the language at the top of a screen to Bahasa Indonesia, sign out and in again | Every label on the screens of the built modules is in Bahasa Indonesia, and stays so after signing in again; typed data is unchanged |
| F16 | New. Set the "At risk" window to 3 working days for one client only | That client's campaigns use 3; every other campaign uses 2 |
| F17 | New. Add a holiday on a Monday. Count 2 working days from the Friday before | The result is the Wednesday |
| F18 | New. Type a client's bands and two benchmark prices on the settings screen, then change one | A creator in that client's campaign shows the client's band beside the tier; the earlier price and its date are kept |
| F19 | New. Change the "saves counted" setting to "no" for one client | Engagements and both engagement rates for that client's campaigns leave saves out, on every screen and in the export, with no change to the code |
| F20 | New. Restore yesterday's backup into the test version | The test version shows yesterday's data |
| F21 | New. In a category list choose "Other" and type a value; then as `kol_lead` name it as a new category | The record shows "Other: <text>" until named, then the new category; the new value is on the list for everyone |

## 12. Assumptions to confirm
| # | Assumption | Who confirms |
|---|---|---|
| A1 | One campaign has one media plan number and one or several PO numbers | Finance |
| A2 | A `kol_admin` can, until finance and billing is built, read everything and edit the KOL database | KOL Operations Lead |
| A3 | A client lead and a planning lead see every campaign of their brands, with rates, and can change nothing but their own approvals | Admin |
| A4 | A `strategy_lead` sees every campaign, names "Other" entries and edits a client's bands and benchmarks, and approves nothing | Admin |

## 13. Open points (the admin rules)
- O1: where the working database is hosted, and its monthly cost.
- O2: the campaign code's format.
- O3: which cost per view a report leads with, and whether the money in it is the creator's final rate or the price charged to the client.
- O4: where the split of paid and organic views in the last-posts block comes from: the listening tool's export, or typed from the creator's own figures. Until ruled, the three averages can be typed, with their source.
- O5: whether rates and costs are copied to the company store, and who may read them there.
- O6: whether any creator data may be hosted outside Indonesia.
