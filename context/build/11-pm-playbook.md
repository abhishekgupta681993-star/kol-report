# KoLINKS build: the build manager's board check (playbook)

Version 1.0, 11 December 2026. Read by every board check, whether run in a conversation or by a scheduled check. The plan it enforces is `10-project-plan.md`. The admin's instruction (11 December 2026): monitor In Progress, Blocked, Done this week and Completed; manage the project on his behalf; once tasks are finished, add the next ones to this week's sprint in the order the build manager prefers.

## 1. Where things are

| Thing | Where |
|---|---|
| Board | Trello "KoLINKs Builds", board id `ari:cloud:trello::board/workspace/6b0cf10ce3a3333d148b7f48/6b15252014ffba9db6fb15e5` |
| Lists | Backlog, This sprint, In Progress, Blocked, Ready for Review, Done this week, Completed (ids: read them with the Trello connector, list_by_board) |
| Card numbers and ids | `board-card-ids.json` (pos = card number) |
| Plan and order | `10-project-plan.md` sections 3 and 6 |
| Log of checks | `12-pm-log.md` (append one dated block per check) |
| Builders | Two, both members of the board. Part 8 governs how they pick up, build and test a card |

## 2. The check, in order

1. Pull the repository. Read `10-project-plan.md` and the last block of `12-pm-log.md` to know when the last check ran.
2. Read the board's activity since the last check (comments, moves, attachments, ticks).
3. **Done this week and Completed.** For every card that arrived since the last check:
   - It has a comment giving the deliverable (or a link or attachment), with its date.
   - A build card (labels Foundations, Reporting, Campaign Management, Content Management, Setup) has every done-test ticked, each with a comment "pass, date, who ran it" by the builder who did not build it.
   - A reply card (O) or decision card (D) has the reply or ruling on it.
   - Passes: leave it; log it. Fails: comment what is missing, in one or two lines, and move it back to Ready for Review. Never untick or tick a test yourself.
4. **Ready for Review.** A card waiting more than one working day: comment asking the other builder to test it before claiming new work (part 8 rule).
5. **In Progress.** A card past its target day in the plan: log it as late; if it holds up a later card, say so in the admin summary.
6. **Blocked.** Read the reason. Waiting on the admin: put it in the admin summary. Waiting on a data owner: add a loose end in `shared/08-LOOSE-ENDS.md`. Waiting on the build manager: answer on the card the same check.
7. **This sprint.** Keep it in the order of the plan, section 3: the highest ready card on top (part 8 rule 1: builders take the highest ready card). When fewer than four cards in This sprint are ready, move the next cards from the Backlog in the order of the plan, section 6, to the bottom of This sprint, with the comment "Added to this sprint by the build manager, date".
8. Compare the board with the plan's day. Record on track, at risk or late for each checkpoint.
9. Append the log block to `12-pm-log.md`; commit "KOL build: board check <date> <time>"; push to `main`.
10. **Admin summary**, only if something needs him (a ruling, a block on him, a checkpoint at risk or late): at most six lines, each saying what, which card, and what he should do. Otherwise no message.

## 3. Never

- Put a client or brand name, a person's name, a rate, price, budget, creator name or contact, client figure, password or key on the board; never write an at sign or mention, invite or message anyone on the board.
- Change members, due dates or the "Builders" checklists on cards 2 to 11; tick or untick a done-test; close a card in modules 1 and 2 (campaign management, content management); archive or delete a card.
- Change the specification parts 1 to 4 or `CHANGES-FOR-V0.4.md`: a specification change goes to the Workshop as a HANDOFF line in `shared/09-WORK-SESSION-INBOX.md`.
- Pay for, create or change hosting, a database or an account: that is the builders' work after the admin's ruling.
- Send anything outside the board and this repository without the admin's yes.

## 4. Log block format (`12-pm-log.md`)

```
## <date>, <time> Jakarta
| Checkpoint | State |
| Moved since last check | card: from > to (by builder or build manager), checked yes or no |
| Sent back | card: what was missing |
| Late or at risk | card: why |
| For the admin | line, or "nothing" |
```
