# KOL operations system: foundations specification, v0.1

For the data team. Supplied by the admin, 15 November 2026. Draft: awaiting the data team's questions and the admin's approval. Read `README.md` in this folder first.

## 1. What this step delivers
A hosted website that a listed member of staff can sign in to with a company Google account, showing a home page; the working database with every table below; the look-up lists filled; and a nightly copy of the agreed tables into the company store. No module screen is part of this step.

## 2. Sign-in and roles
- Sign-in is with a company Google account only. There are no separate passwords.
- A person can enter only if their email address is in the `users` table and marked active. Anyone else sees one line: "You do not have access. Ask the Admin."
- Each user has exactly one role:

| Role (stored value) | Seat |
|---|---|
| `kol_executive` | KOL Executive, Senior KOL Executive |
| `kol_lead` | KOL Operations Lead |
| `kol_planner` | KOL Planner (strategy team) |
| `finance_admin` | Finance admin |
| `admin` | Admin |
| `builder` | Data team |

- What each role may see and change is the table on the blueprint page "Who sees what". Two rules must be enforced in the database itself (row and column rules), not only by hiding things on the screen:
  1. Rates and costs (`quoted_rate_idr`, `final_rate_idr`, `planned_cost_idr`, `budget_idr`, the proof file link) are never returned to a `kol_planner`.
  2. The `creator_contacts` table is never returned to a `kol_planner`.
- A `kol_executive` can change only campaigns where they are listed in `campaign_members`. A `kol_lead` and an `admin` can change all.
- Only an `admin` can add, change or deactivate users, and edit look-up lists.

## 3. Tables
Names are suggestions; keep the meaning. "Key" means the unique identifier of a row. Every table also carries `created_at`, `created_by`, `updated_at`, `updated_by`. Nothing is ever hard-deleted from the tables marked (keep).

### 3.1 Look-up lists
| Table | Columns | Notes |
|---|---|---|
| `users` | key, email, full name, role, active, introduction message | The introduction message is the user's outreach template (module 1, section 6). |
| `clients` | key, client name, client group | |
| `brands` | key, client, brand name, industry | Brand name must match the master brand list of the company data store. |
| `client_contacts` | key, brand, contact name, email | Edited by the Admin only. Used from module 2. |
| `industries` | name | Starting values: FMCG, Automotive, Electronics. The Admin adds more. |
| `categories` | name | Creator categories. Starting values to come from the KOL Operations Lead. |
| `platforms` | name | Fixed: Instagram, TikTok, YouTube, X. |
| `tier_bands` | scheme, tier name, lowest followers, highest followers | See 3.2. |
| `formulas` | measure name, written definition, the expression used, date ruled | One row per calculated measure. See section 5. |

### 3.2 Tier bands (scheme "Netlink")
| Tier | Lowest followers | Highest followers |
|---|---|---|
| Nano | 1,000 | 9,999 |
| Micro | 10,000 | 99,999 |
| Macro | 100,000 | 999,999 |
| Mega | 1,000,000 | 4,999,999 |
| Mega+ | 5,000,000 | 9,999,999 |
| Mega++ | 10,000,000 | 19,999,999 |
| Mega+++ | 20,000,000 | no upper limit |

- A creator account's Netlink tier is always worked out from its followers and this table. It is never typed.
- Below 1,000 followers the tier is empty and the screen shows "Below Nano".
- "Handled directly" means Mega+, Mega++ or Mega+++.
- The table can hold a second scheme later (a client's own tiers). Do not build screens for that now.

### 3.3 Creators (the KOL database)
| Table | One row is | Columns |
|---|---|---|
| `creators` (keep) | One person or channel owner | key (creator ID), creator name |
| `creator_accounts` (keep) | One account of a creator on one platform | key, creator ID, handle (stored without "@", lower case), platform, profile link, followers, date followers were read, category, interest, paid content: total views, total engagement, number of posts counted; organic content: the same three; source (grid upload, discovery tool, manual, historic), date last refreshed |
| `creator_contacts` (keep) | Contact details of one creator account | creator account, WhatsApp number, email, manager or agency name, manager contact |

- Handle plus platform is unique in `creator_accounts`.
- Not in these tables: spend, cost per view, cost per engagement, industry, brand. Those belong to activations.
- Identity, tax and bank details are not stored anywhere in this step. They are designed with finance in module 3.

### 3.4 Campaigns
| Table | One row is | Columns |
|---|---|---|
| `campaigns` (keep) | One campaign | key (campaign ID, see 4), title, campaign name (made by the system), industry, client, brand, month, start date, end date, planned start date (the start date as first saved), budget in IDR, objective, KPI, target, media plan number, contract due date (optional), client grid approval (`not_yet`, `names_only`, `final`), approval date, approval proof link, owner, stage (`draft`, `active`, `closed`), grid file link |
| `campaign_platforms` | One platform of a campaign | campaign, platform |
| `campaign_pos` | One PO number of a campaign | campaign, PO number |
| `campaign_briefs` | One brief slot of a campaign | campaign, slot (`mega`, `macro`, `micro`, `nano`), file link |
| `campaign_members` | One user working on a campaign | campaign, user |

### 3.5 Activations (the activation database)
| Table | One row is | Columns |
|---|---|---|
| `activations` (keep) | One creator account in one campaign | key, campaign, creator account, followers at activation, Netlink tier at activation, client's own tier (optional text), average views, estimated views, planned cost in IDR (all three from the grid), quoted rate in IDR, final rate in IDR, proof of agreed rate (file link), posting due date, assigned user, handled directly (yes or no), way out (`none`, `no_reply`, `declined`, `dropped`, `replaced`), way-out reason, the activation this one replaces (optional), notes |
| `activation_deliverables` | One kind of deliverable agreed with the creator | activation, format (Reel, Story, Feed post, TikTok video, YouTube video, YouTube Short, X post, Other), quantity |
| `activation_steps` | One ticked step of an activation | activation, step number (1 to 10), date and time ticked, ticked by |
| `step_log` (keep) | One event in an activation's history | activation, date and time, user, kind (`step_ticked`, `step_unticked`, `follow_up`, `way_out`, `reopened`, `rate_changed`, `note`, `contact_opened`), step number (optional), channel (optional), text, file link (optional) |
| `content_pieces` (keep) | One piece of content a creator owes | key, activation, format, number within format (for "Story 1 of 2"), stage, round, client review needed (yes or no), due date, links to storyline, draft and final files, posted link, posted date |

- Campaign plus creator account is unique in `activations`.
- Month, industry, client group and brand of an activation are read from its campaign. Do not store them twice in the working database; the copy to the company store flattens them (section 6).
- Results of posts (views, engagement) are written by the reporting module (the dashboard the data team is already building) against `content_pieces`. Agree the table for those readings with that build; it is not created here.

## 4. Identifiers
- Campaign ID: `KC-YYMM-NNN`. YYMM is the campaign's month (January 2027 is 2701). NNN is a running number across all campaigns, starting at 001, never reused. Example: `KC-2701-014`. The ID never changes after it is made, even if the month is edited.
- Campaign name, made by the system and rebuilt when a field changes: `Industry | Client | Brand | Platforms | Mon YYYY | Title`, with platforms shortened to IG, TT, YT, X and joined by "+". Example: `FMCG | Mayora | Kopiko | IG+TT | Jan 2027 | January push`.
- Staff task numbers elsewhere in the company begin with "T-". Nothing here may begin with "T-".

## 5. Formulas
- Every calculated measure (engagement rate, view rate, cost per view, cost per engagement, times worked with Netlink, last paid) is defined once, as a row in `formulas` and as one database view or function that every screen and the nightly copy use.
- Two definitions are not yet ruled: engagement rate and view rate. Until the admin rules, build the mechanism and leave those two measures showing "Not yet defined". Do not pick one.
- Ruled and safe to build: cost per view = final rate divided by views; cost per engagement = final rate divided by engagements; times worked = number of a creator's activations with step 10 ticked; last paid = final rate and month of the creator's most recent such activation.
- An empty reading stays empty. Never show zero for "no reading". Never divide by an empty or zero value; show an empty cell.

## 6. The nightly copy to the company store
- Every night, copy these into the company store as one dataset named for KOL operations: campaigns, activations (flattened with month, industry, client group, brand, handle, platform, tier), ticked steps, creator accounts.
- Never copied: `creator_contacts`, `users`' email addresses, proof file links.
- Rates and costs are not copied until the admin rules who may read them in the store (open point O3). Build the copy so that adding those columns later is one change.
- The copy follows the company data store's own standard: a notes file, a manifest, a catalogue row, the agreed brand names, the load date on every row. A failed copy leaves yesterday's tables in place and writes the failure where the store's freshness check reads it.
- The store is in the company's cloud project in the Jakarta region. Say in your proposal where the working database would be hosted and why.

## 7. Home page
As drawn on the blueprint page "Home": four module tiles (a tile for a module not yet built says "Coming" and cannot be clicked), the list "Needs you today" (empty until module 1 exists), and the user's profile (name, role, introduction message, editable by the user).

## 8. Done-tests
| # | Test | Passes when |
|---|---|---|
| F1 | Open the site signed in with a company Google account that is in `users` and active | The home page shows the user's name and role |
| F2 | Open the site with a company account not in `users`, and with a personal Google account | Both see only the no-access line; no table can be read |
| F3 | Deactivate a user while they are signed in | Their next click shows the no-access line |
| F4 | As `kol_planner`, ask the database directly (not through the screen) for an activation's rates and for `creator_contacts` | Nothing is returned |
| F5 | As `kol_executive` not listed on a campaign, try to change it directly in the database | The change is refused |
| F6 | Save creator accounts with 999; 1,000; 9,999; 10,000; 999,999; 1,000,000; 4,999,999; 5,000,000; 19,999,999; 20,000,000 followers | Tiers read: Below Nano, Nano, Nano, Micro, Macro, Mega, Mega, Mega+, Mega++, Mega+++ |
| F7 | Save the handle "@Sample_Creator_02" on Instagram, then "sample_creator_02" on Instagram | The second is refused as a duplicate; the first is stored as `sample_creator_02` |
| F8 | Create three campaigns for January 2027, then change the month of the first to February | IDs are `KC-2701-001` to `003` (or the next free numbers) and none changes; the first campaign's name now shows Feb 2027 |
| F9 | Try to delete a campaign, an activation and a log row as each role | No role can delete; a campaign can only be set to `closed` |
| F10 | Run the nightly copy, then read the dataset in the company store | The four tables are there with today's load date, a notes file, a manifest and a catalogue row; no contact detail, email address, rate or proof link appears anywhere in it |
| F11 | Break the copy on purpose (for example, withdraw its permission) and run it | Yesterday's tables are still readable; the failure is recorded where the freshness check reads it |
| F12 | Search the code and the repository for any key, token or password | None is found |

## 9. Assumptions to confirm
| # | Assumption | Who confirms |
|---|---|---|
| A1 | Tier boundaries: the lower figure of each band is included, the upper figure belongs to the next band (10,000 followers is Micro; 20,000,000 is Mega+++) | KOL Operations Lead |
| A2 | Below 1,000 followers a creator has no tier | KOL Operations Lead |
| A3 | Platforms in version one: Instagram, TikTok, YouTube, X | KOL Operations Lead |
| A4 | The deliverable formats listed in 3.5 cover what the team buys | KOL Operations Lead |
| A5 | One campaign has one media plan number and one or several PO numbers | Finance |
| A6 | A Senior KOL Executive needs no rights beyond a KOL Executive's | KOL Operations Lead |

## 10. Open points (the admin rules)
- O1: which product hosts the working database, and its monthly cost (data team proposes).
- O2: the definitions of engagement rate and view rate.
- O3: whether rates and costs are copied to the company store, and who may read them there.
- O4: whether any creator data may be hosted outside Indonesia (matters for module 3, not for this step, because no identity document is stored yet).
