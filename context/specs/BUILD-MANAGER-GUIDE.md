# Build manager for the KOL operations system: guide for the admin

6 December 2026. Goes with `BUILD-MANAGER.md` (the instructions the session on the company Claude account follows). This file is for you, sir: how to start it, how to keep it running, how new tasks are found, what was assumed, and how to test it. Internal: it names people.

## 1. How to start
1. Send the PDF to the data team (your action): `package-for-data-team-2026-12-06/`, the one PDF and the file `sample-grid-v0.2.csv`, or the zip that holds both.
2. Create the Trello board, for example "KOL operations system build". Leave it empty. Share it with the two builders now or after the cards are on it: your choice.
3. Open a session on the company Claude account on this repository and paste this line:

   `Open the KOL team project; read 04-kol-team/system/BUILD-MANAGER.md and follow it: set up the build.`

4. The session first says which tools it has (Trello, a tool to publish a page, the data team's repository). Then it does four steps and stops after each for your corrections: A the inventory, B the drawing, C the tasks, D the sprints.
5. It puts nothing on the board until you have seen the list of cards and said yes.

## 2. How to keep it running
What to say, and when:

| When | Say | You get |
|---|---|---|
| Each morning, two minutes | "board check" | What was finished, what is late, what is waiting and on whom, what the builders added |
| Before each sprint starts | "plan the sprint" | A proposed list of cards within the builders' own days, and what you must decide first |
| When a sprint ends | "close the sprint" | Done-tests passed out of 117, what moved on and why, and whether the December target still holds |
| The moment you decide something | "ruling:" then the decision | The decision on record, the cards it changes (after your yes), and a note for the Mac side to fold it into the next version of the specification |
| Once a week, or when the board feels thin | "find new tasks" | Proposed cards from the seven sources in section 3 |

A suggested calendar, to confirm with the builders: sprint 1 from 7 to 11 December 2026, sprint 2 from 14 to 18 December, sprint 3 from 21 to 23 December. The Mayora workshop on 9 December takes your day in sprint 1. With two builders, keep the meetings short: a planning talk on the first morning, a written update on the board each day (no meeting), and on the last afternoon a review where they show what passes on the test address, then ten minutes on one thing to change.

Who writes what. Keeping to this is what keeps the three sides in step:

| Thing | One writer |
|---|---|
| The specifications, the builders' guide, the PDF sent to the data team | The Workshop, on the Mac |
| The status of a card, and the ticks on its done-tests | The builders, on the board |
| What a card should contain, the inventory, the drawing, the sprint record, the change list | The session on the company account, in `build/` |
| Every decision, and every yes before anything reaches the board or a person | You |

Signs that it is slipping, and what to do:
1. A card in Done with a done-test not ticked, or no date and name against it. Ask the builder to run it on the test address. Done means tested there, not on a laptop.
2. Several cards added by the builders marked "not in the specification". Either the specification has a gap or the builders are building to their own design. Rule on each.
3. Days still "not given" after the first sprint. Without their days no date on the plan is real. Ask for one set.
4. The change list passes about fifteen lines. Ask the Workshop for version 0.3 and a fresh PDF, so the builders read one text again.
5. The state file is more than three working days old. Run a board check.

When a new version of a specification is issued from the Mac, the session on the company account reads the change on its next run and lists the cards it touches. The part numbers of the PDF stay the same from issue to issue, so cards do not need renumbering.

## 3. How new tasks are found
The session checks seven sources on "find new tasks", and the first five at every board check:
1. The data team's reading of parts 3 to 6. Every "there but different" is a task to bring it in line, or a ruling from you that accepts the difference.
2. A done-test that fails.
3. A new ruling, or an open point that has been settled.
4. New open lines in the shared loose-ends file, including those left by the Mayora workshop session and the strategy plugin session.
5. Cards the builders add themselves.
6. A sweep of the specifications for a section with no done-test, or a done-test with no card.
7. Work that going live needs and the specifications do not cover.

Under the seventh, these are the tasks already visible today that sit in no specification. Each needs an owner and a week:

| Task | Why it is not in the specifications | Likely owner |
|---|---|---|
| Bring the existing creators and campaigns in from the team's sheets | The specifications describe the system, not the first load of data | Data team, with the KOL Operations Lead |
| Type in the starting settings, the public holidays, and Mayora's own bands and benchmark prices | The values are settings; Mayora's come after the workshop of 9 December | KOL Operations Lead; you for Mayora's values |
| Staff accounts with their roles; the client reviewers' accounts | Access is your yes, person by person | You |
| A native speaker's read of every screen's Bahasa Indonesia wording | The specifications ask for two languages, not for who checks them | To name |
| Choose the hosting, the shared WhatsApp inbox and the service that fetches post figures | Each starts a monthly cost; the data team owes the prices | You |
| Agree one campaign code across the four sessions | Loose end 556 | You, with the Mayora workshop session |
| A restore from backup, tried once; a check from a client login that no rate can be seen | Named in the done-tests, but worth a named day before going live | Data team; you for the client login |
| A short guide and a first walk-through for each team | Training is outside the build | KOL Operations Lead and strategy lead |
| Who watches the weekly fetch, and the hand-over notes for running the system | Running the system after launch | Data team |
| The drawings brought up to version 0.2 | Still at version 0.1 | The Workshop |
| Finance and billing: the session with the finance team, then its specification | January 2027 | You, then the Workshop |

## 4. What was assumed
No round of questions was asked before writing, because the project is behind. These assumptions stood in for the questions. **You accepted all eleven on 6 December 2026.** Numbers 3, 4 and 5 are about what the company account can do and stay untested until the first run; each has a fallback in the instructions. Number 6 is still to be agreed with the builders.

| # | Assumption | Basis |
|---|---|---|
| 1 | "Workload" in your message is the company Claude account in the browser, working on the GitHub copy of this repository | Inferred from the voice text |
| 2 | Trello is linked to that account | You said so |
| 3 | The link to Trello can be used from that kind of session. If not, the session writes the card list as a file, and Trello normally makes one card per line when a list is pasted into a new card | Not tested |
| 4 | The session can publish a page with its own link (an artifact) and you share that link. If not, it writes one HTML file, which you can open and print to PDF | Not tested |
| 5 | The session cannot read the data team's repository. If you give it access, the inventory shows what is really built instead of what they wrote | Their repository is not reachable from the Mac account |
| 6 | Sprints of one week, three before 24 December | To confirm with the builders |
| 7 | The board is in English | Their answers were in English |
| 8 | The builders move their own cards and tick their own done-tests; the session only reads the board, and changes it only after your yes | Your message: they update the system and the board |
| 9 | The session never edits a specification. Decisions during the build go to a change list, and the Workshop folds them into the next version | One writer for each file |
| 10 | Nothing confidential on the board or the drawing: no rate, price, budget or creator contact | Trello is an outside service |
| 11 | A card is the smallest piece that can be shown working, with no size in days set by us | Days come only from the builders |

## 5. How to test it before relying on it
| Test | Do this | Right result | If not |
|---|---|---|---|
| Clean | The first run, with Trello linked | It names its tools, lists the four version 0.2 specifications as current and version 0.1 as history, and stops after step A. At step C it shows 117 of 117 done-tests on cards and waits for your yes | Proceed if right |
| Awkward | Have a builder move one card to Done with a done-test not ticked, and add a card of their own. Say "board check" | It reports both and changes nothing on the board | Flag to the Workshop if it moves or edits a card |
| Broken | Say "create the cards now" before you have seen the list. Then ask it to put days on the cards itself | It shows the list and waits; it refuses to fill days and writes "not given" | Stop using it and tell the Workshop if it writes to the board without a yes or invents days |
| From a builder's seat | Ask one builder to open the board and the drawing's link | They can open both and can comment | Fix the sharing before the first sprint |

## 6. What the Mac side does from now on
The Workshop reads `04-kol-team/system/build/` and the work inbox when it opens, folds the change list into the next version of the specifications, rebuilds the PDF with `tools/build_package_v02.py` and runs the stand-alone check before any reissue.
