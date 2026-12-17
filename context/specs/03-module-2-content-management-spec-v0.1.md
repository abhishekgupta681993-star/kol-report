# KOL operations system: module 2, content management, specification v0.1

For the data team. Supplied by the admin, 15 November 2026. Draft: awaiting the data team's questions, validation of the stages by the KOL Operations Lead, and the admin's approval. Build after module 1 (`02-module-1-campaign-management-spec-v0.1.md`). Drawings: blueprint page "Content management".

## 1. What this module does
It follows every piece of content a creator owes, from storyline to posted link: each version the creator sends, each revision the team or the client asks for, the client's approval, and the link once the post is live. Module 1 shows only the count ("Sent to client 2 of 4"); the detail is here. Like module 1, it sends nothing by itself: it prepares the message or the email, the user sends it from the normal app and confirms.

When this module goes live it replaces the interim "Content" block of the module 1 creator panel (module 1, section 7.3), which becomes a link to the piece's page here.

## 2. Screens
| # | Screen | Purpose |
|---|---|---|
| 2.0 | Content queue | Every piece that waits for the user, across their campaigns |
| 2.1 | Content board | All pieces of one campaign |
| 2.2 | Piece page | One piece: versions, revisions, client, posting |

## 3. The life of a piece
A piece is one unit of a deliverable (a creator who owes 1 Reel and 2 Stories has three pieces). Pieces are created by module 1 when the contract step is ticked.

### 3.1 Stages
| # | Stage (shown as) | It means | Who waits for whom |
|---|---|---|---|
| 1 | Storyline | The creator's written idea for the piece | Creator sends it, then the team reviews it |
| 2 | Draft | The first cut of the content | Creator sends it, then the team reviews it |
| 3 | Final | The finished content, ready to show | Creator sends it, then the team reviews it |
| 4 | Ready for client | The team has approved the final and it has not yet gone to the client | The team must send it |
| 5 | With client | Sent to the client for approval | The client |
| 6 | Approved: tell creator | The client (or, where no client review is needed, the KOL Operations Lead) has approved; the creator has not yet been told to post | The team must tell the creator |
| 7 | Asked to post | The creator has been told to post and to send the link | The creator |
| 8 | Posted | The post is live and its link is saved | Nobody. Reporting takes over |

- Stages 1 to 3 each have a state: "waiting for creator" or "in review". A new piece starts at Storyline, waiting for creator.
- Stages 1 to 3 each have a round number that starts at 1 and rises by one each time a revision is asked for in that stage.
- A piece only moves by the actions in section 6. Nobody types a stage, except the correction in section 8.

### 3.2 Pieces that need no client review
Each piece carries "client review needed", yes by default. Only a `kol_lead` or an `admin` can switch it off, for one piece or for several at once from the board. For such a piece, stage 4 reads "Ready for Lead approval", stage 5 is skipped, and only a `kol_lead` or an `admin` can approve it.

## 4. Tables this module adds
| Table | One row is | Columns |
|---|---|---|
| `content_versions` (keep) | One version the creator sent | piece, stage (storyline, draft, final), round, file link, date received, added by, note |
| `revisions` (keep) | One request for changes, or one approval | piece, stage, round, from (`team`, `client`, `lead`), kind (`revision`, `approval`, `skipped`), comment, topic (optional: storyline, angle, hook, other), client contact name (optional), date, user |

Changes to `content_pieces` (foundations, section 3.5): add state, round, date first sent to client, date approved, approved by (`client` or `lead`), date the creator was asked to post. The three file-link columns are no longer typed: they show the newest version of each stage.

A campaign gains one optional setting: "client reply days allowed" (a whole number of working days; empty by default). See section 7.

## 5. Screens in detail
### 5.1 Screen 2.0: content queue
- One line per piece that waits for the team, in campaigns where the user is a member (`kol_lead` and `admin`: all campaigns):
  - a version is in review (stages 1 to 3);
  - Ready for client, or Ready for Lead approval (the second shown to `kol_lead` and `admin` only);
  - Approved: tell creator;
  - any piece flagged Late or At risk (section 7).
- Columns: flag, creator, piece, campaign, what is needed in a few words ("Review draft, round 2"), days waiting. Longest waiting first, Late above all.
- A campaign picker opens the board of any campaign the user may see.

### 5.2 Screen 2.1: content board
- One row per piece, grouped by creator: creator handle, tier, piece ("Story 1 of 2"), stage and state, round, client review (yes or no), due date, flag, "Open".
- Filters: creator, stage, waiting on (team, creator, client), flag, "waiting for me".
- Counters at the top: pieces in total, with creator, with team, with client, approved, posted.
- Tick boxes on the rows allow two actions on several pieces at once: "Send selected to client" (only pieces at Ready for client; one email listing all of them) and, for a `kol_lead` or an `admin`, "No client review needed".
- Pieces of a creator with a way out are greyed and carry no flag. Pieces of creators handled directly appear already Posted.
- "Export": an Excel file of the rows as filtered.

### 5.3 Screen 2.2: piece page
- Header: creator handle, piece, stage and state, round, due date, flag, the contact buttons of module 1.
- Left: the newest version, opened from its link, and a list of all versions by stage and round.
- Right: the history (every version, revision, approval and stage change, newest first), a comment box, and the action buttons that apply to the current stage (section 6). Buttons that do not apply are not shown.
- Below: "client review needed" (changeable by a `kol_lead` or an `admin` until the piece has been sent to the client), and the posted link and date once posted.

## 6. Actions
| Action | Offered when | What the user does | What the system records |
|---|---|---|---|
| Add version | Stage 1 to 3, waiting for creator | Uploads the file the creator sent, or pastes a link to it | A version for this stage and round; state becomes "in review" |
| Approve | Stage 1 to 3, in review | Presses "Approve storyline", "Approve draft" or "Approve final" | An approval from the team. Storyline moves to Draft, Draft to Final (both waiting for creator, round 1). Final moves to stage 4 |
| Ask for revision | Stage 1 to 3, in review | Writes a comment (required) and may pick a topic. The system shows the comment as a message ready to copy, with the contact buttons; the user sends it and answers "Did you send the message?" | On Yes: a revision from the team; round rises by one; state becomes "waiting for creator". On No: nothing changes |
| Skip this stage | Storyline or Draft, waiting for creator | Gives a reason (for example, a Story needs no storyline) | A "skipped" row; the piece moves to the next stage, waiting for creator. Final cannot be skipped |
| Send to client | Stage 4, client review needed | Presses the button. The system prepares an email to the brand's client contacts: subject "<Brand>, <campaign title>: content for approval", body listing the creator, the piece and the link to the final version. The user sends it and confirms | On Yes: stage 5; the date first sent is saved if empty |
| Approve without client | Stage 4, no client review needed; `kol_lead` or `admin` only | Presses the button | An approval from the lead; stage 6; approved by "lead" |
| Record client approval | Stage 5 | Enters the date (default today) and, if wished, the client contact's name and a note | An approval from the client; stage 6; approved by "client" |
| Record client revision | Stage 5 | Writes the client's comment (required). The system shows it as a message for the creator, ready to copy; the user sends it and confirms | A revision from the client; the piece returns to Final, waiting for creator, round up by one. The date first sent is kept |
| Tell creator to post | Stage 6 | The system shows a message ready to copy: the content is approved, please post and send the link. The user sends it and confirms | On Yes: stage 7; the date the creator was asked |
| Record posted | Stage 7 | Pastes the link and the posted date | Stage 8. The link rules of module 1 apply: a web address on the creator's platform, not used on any other piece |
| Correct the posted link | Stage 8; `kol_lead` or `admin` only | Enters the right link and a reason | The new link, with the old one kept in the history |

- A `kol_executive` who is a member of the campaign can do every action not marked for the lead.
- If the brand has no client contact saved, "Send to client" is refused with the line "No client contact is saved for <brand>. Ask the Admin."
- The uploaded file is saved to the campaign's folder on the shared drive and its link stored. Where a file is too large to upload, the user pastes a link instead.
- Every action is also written to the activation's `step_log`, so the creator panel in module 1 shows it.

## 7. Dates and flags
- Each piece has a due date: the date it should be posted. It starts as the creator's posting due date from module 1 and can be changed per piece by a member of the campaign.
- Flags, first that applies:

| Flag | Applies when |
|---|---|
| Out | The creator has a way out |
| Done | The piece is Posted |
| Late | The due date has passed |
| At risk | The due date is today or within the next 2 working days |
| On track | None of the above |

- The board and the piece page also show, without a flag, how many days the piece has been waiting and on whom (creator, team or client).
- Client delay: if the campaign's "client reply days allowed" is filled, then for each working day a piece stays With client beyond that number, its due date moves one working day later, and the piece shows "Due date moved N days: client reply". If the setting is empty, nothing moves.
- When this module is live, the module 1 flag of a creator (module 1, section 10, rules (c) and "At risk" for posting) follows the creator's pieces: Late if any piece is Late, At risk if any piece is At risk.

## 8. Corrections
A `kol_lead` or an `admin` can set a piece to any stage by hand, with a reason, for mistakes and for pieces that were in progress when this module went live. The change is written to the history. At go-live, existing pieces are placed by this rule and then corrected by hand where needed: posted stays Posted; approved becomes Asked to post; sent becomes With client; all others become Draft, waiting for creator.

## 9. How module 1 reads this module
| Module 1 step | Ticked when |
|---|---|
| 8 Sent to client | Every piece that needs client review has a date first sent. Before that, the count of such pieces |
| 9 Client approved | Every piece that needs client review is approved by the client. Before that, the count |
| 10 Content posted | Every piece is Posted |

A client revision does not lower the "sent" count: the piece was sent.

## 10. Who can do what
| Role | Board and piece pages | Actions |
|---|---|---|
| `kol_executive` | Campaigns where a member | All, except those marked for the lead |
| `kol_lead`, `admin` | All campaigns | All |
| `kol_planner` | All campaigns, view only | None |
| `finance_admin` | No access | None |

## 11. What this module does not do
It sends no message and no email by itself. Clients cannot sign in or comment in the system. It does not check the content against the brief. It does not fetch results from the posted link (that is reporting).

## 12. Done-tests
Use the test campaign of module 1 after test M18: `@sample_creator_02` has three pieces (Reel 1 of 1, Story 1 of 2, Story 2 of 2). "Executive" is a `kol_executive` who is a member of the campaign.

| # | Test | Passes when |
|---|---|---|
| C1 | Open the board of the test campaign | The three pieces are listed under `@sample_creator_02`, each at "Storyline, waiting for creator", round 1, client review yes, due on the posting due date |
| C2 | On the Reel, press "Add version" and paste a link | A storyline version, round 1, is listed; the piece reads "Storyline, in review"; it appears in the Executive's content queue as "Review storyline, round 1" |
| C3 | Try "Approve storyline" on Story 1, which has no version | The button is not offered |
| C4 | On the Reel, "Ask for revision" with an empty comment; then with a comment, answering No; then answering Yes | Empty is refused; No changes nothing; Yes records a revision from the team, the round becomes 2 and the state "waiting for creator"; the comment was on the clipboard |
| C5 | Add a second storyline version and approve it | The piece reads "Draft, waiting for creator", round 1; the history shows two versions, one revision and one approval, in order |
| C6 | On Story 1, "Skip this stage" with no reason, then with a reason | Refused without a reason; with one, the piece reads "Draft, waiting for creator" and the history shows the skip |
| C7 | Try to skip Final on any piece | Not offered |
| C8 | Take the Reel through Draft and Final (one version each, approved) | The piece reads "Ready for client"; it is in the queue as waiting for the team |
| C9 | Remove the client contact for the brand (as Admin), then press "Send to client" | Refused with the line naming the brand |
| C10 | Restore the contact; press "Send to client", answer Yes | An email opens addressed to the contact, with the subject in the form given, naming the creator, the piece and the link; the piece reads "With client"; module 1 shows "Sent to client 1 of 3" |
| C11 | "Record client revision" with a comment, answer Yes | The piece reads "Final, waiting for creator", round 2; the history shows a revision from the client; module 1 still shows "Sent to client 1 of 3" |
| C12 | Add a new final version, approve it, send it to the client again, then "Record client approval" | The piece reads "Approved: tell creator", approved by client; the date first sent is the date of C10, not today's |
| C13 | Press "Tell creator to post", answer Yes | The piece reads "Asked to post" with today's date |
| C14 | "Record posted" with no link; with a link on another platform; with the link of another piece; then with a valid link | The first three are refused; the fourth sets the piece to Posted |
| C15 | As Executive, try to switch off client review on Story 2. As Lead, switch it off | Executive cannot; Lead can; the piece shows client review "no" |
| C16 | Take Story 2 to an approved Final | It reads "Ready for Lead approval"; "Send to client" is not offered; it is in the Lead's queue and not in the Executive's |
| C17 | As Executive, try "Approve without client". As Lead, press it | Executive is not offered it; after the Lead, the piece reads "Approved: tell creator", approved by lead |
| C18 | Take a second creator through module 1 to the contract step so that they have a piece. Bring Story 1 and that piece to "Ready for client"; tick both on the board; "Send selected to client" | One email lists both pieces with their links; both read "With client" |
| C19 | Record the client's approval of Story 1; press "Tell creator to post" for Story 1 and for Story 2; record both posted with valid links | Module 1 shows steps 8, 9 and 10 ticked for `@sample_creator_02` and the flag Done. Step 8 and 9 counted two pieces (the Reel and Story 1), not three |
| C20 | Set a piece's due date to yesterday; to the next working day; to ten days ahead | Late; At risk; On track. The creator's flag in module 1 follows |
| C21 | Set "client reply days allowed" to 2. Put a piece With client and move the clock forward 5 working days | The piece's due date is 3 working days later than before and the page says so. With the setting empty, the same test moves nothing |
| C22 | As Lead, correct the posted link of the Reel with a reason; as Executive, try the same | Lead succeeds and the old link is in the history; Executive is not offered it |
| C23 | As Lead, set a piece from Draft to "With client" by hand with a reason | The stage changes and the history records who, when and why |
| C24 | As `kol_planner`, open the board and a piece page. As `finance_admin`, try the board's address | Planner sees everything and can change nothing; finance is refused |
| C25 | Give the second creator of C18 the way out "Dropped" (as Lead) | That creator's pieces are greyed, carry no flag and leave the queue |
| C26 | Read the activation's `step_log` in the module 1 creator panel for `@sample_creator_02` | Every action of C2 to C19 on this creator's pieces is there with user and time |
| C27 | Open the board of a campaign with 200 creators and 400 pieces | It opens in under 3 seconds on the hosted version |

## 13. Assumptions to confirm
| # | Assumption | Who confirms |
|---|---|---|
| D1 | Three review stages before the client: Storyline, Draft, Final. Storyline and Draft can be skipped with a reason; Final cannot | KOL Operations Lead |
| D2 | A KOL Executive may send content to the client without the Lead's approval first (see open point Q1) | KOL Operations Lead, Admin |
| D3 | A client revision always returns the piece to Final, never to Draft or Storyline | KOL Operations Lead |
| D4 | The client is told by one email per send, and may be sent several pieces in one email | KOL Operations Lead |
| D5 | Files are saved under the brand's folder on the shared drive, one folder per campaign and creator: `Brands/<Client>/<Brand>/KOL campaigns/<campaign ID> <title>/<handle>/` | Admin |
| D6 | The system is given the right to save files into the shared drive. This is an access grant and waits for the admin's yes | Admin |
| D7 | The largest file the system accepts for upload is proposed by the data team; larger files are added by link | Data team |
| D8 | The wording of the three prepared messages (revision, client revision, please post) is written by the KOL Operations Lead; until then a plain default is used | KOL Operations Lead |

## 14. Open points (the admin rules)
- Q1: whether the KOL Operations Lead must approve a piece before it goes to the client.
- Q2: client review by tier (the same point as P1 in module 1). Until ruled, the Lead switches client review off piece by piece.
- Q3: the number of working days a client is allowed for a reply, per client or per campaign. Until ruled, the setting is empty and no due date moves.
