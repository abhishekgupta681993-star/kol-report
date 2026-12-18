# Real-link test (step 2i-2)

**Owner: the build manager (Abhishek's Claude).** The build manager writes this file from the result of step 2i-2
(checklist row 2i-2; guide M1): Thalia's Claude runs the ten real post links through the company Apify account, and
the build manager records here what they show. Abhishek rules on the figures in step 2i-3. Links are shortened to
their post codes and no creator is named (guide M1, CLAUDE.md rule 5).

No result yet. This first version, of 17 December 2026, holds only one check to run, added by Thalia's Claude at
Thalia's request while building the Apify fetcher (step 2h-3). The build manager may move or reword it.

## Checks to run in 2i-2

| # | Check | How | Why | Result |
|---|---|---|---|---|
| T1 | Posting time: Apify's time against the app's | For each of the ten posts, take Apify's posting time (TikTok `createTimeISO`, and `createTime` in Unix seconds; Instagram `timestamp`), turn it into WIB (UTC+7), and compare it with the posting time the TikTok or Instagram app shows. Note any post whose Jakarta day differs, and whether `createTime` and `createTimeISO` give the same moment | The fetcher reads Apify's times as UTC and takes the Jakarta day from them (spec G3, check A4). If a time came in another zone, early-morning posts would be flagged "posting day differs" by mistake. One question on the TikTok actor's tracker says `createTime` matched someone's local zone; it has no answer | Not yet run |
