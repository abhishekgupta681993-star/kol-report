# Test fixtures for the data jobs (step 1e-2)

Invented data only (Demo data): client "Demo Client", brand "Demo Biscuit", five creators, campaign MP-2701-901
"Crunch Week" from 5 to 18 January 2027, read on three mornings (13, 14 and 15 January 2027). Made by
`test/tools/make_fixtures.py`; never edit these files by hand. The expected results are in `test/KNOWN-TOTALS.md`.

| File | Stands in for | Used by |
|---|---|---|
| `template-headers.json` | The blank v0.7 template's tab names and header labels | Sheet reader checks S2 and S3 (also used in production) |
| `template-headers-v0.8.json` | The same for the blank v0.8 template, with LinkTrace row 13 (step 1e-8) | Sheet reader check S3 on a v0.8 sheet (also used in production) |
| `sheets/FIXTURE-SHEET-A-morning-<n>.json` | `spreadsheets.get` and `spreadsheets.values.batchGet` (UNFORMATTED_VALUE, SERIAL_NUMBER) for the campaign's sheet on morning n | Sheet reader |
| `sheets/FIXTURE-SHEET-A-morning-1-v0.8.json` | Morning 1 in workbook version 0.8: the same campaign, with Social plan O as the line number, set-up codes on the LinkTrace tab and the ThruPlay plan (step 1e-8) | Sheet reader (KNOWN-TOTALS section 8) |
| `sheets/FIXTURE-SHEET-C.json` | A sheet of version 0.5 (campaign MP-2701-921) | Sheet reader, check S1 |
| `sheet-cases.json` | Changes to morning 1 that must stop the read (S1 to S6, Google 403) | Sheet reader |
| `linktrace-codes.json` | LinkTrace's view `kolinks_codes` (the columns the jobs read) | Sheet reader |
| `apify/runs.json`, `apify/morning-<n>-<platform>.json` | Apify runs and the dataset items they return | Fetcher |
| `paid-source.json` | `v_paid_source` with Ian's future columns | Paid copier |
| `paid-source-today.json` | `v_paid_source` with today's columns only | Paid copier, before Ian's fields |
| `paid-load-log.json` | `v_load_log` | Paid copier |
| `settings.json` | The `settings` table | All jobs |
| `check-cases.json` | One change per nightly accuracy check (C1 to C7), with the `data_check_failed` issues it must leave | The merge's checks (spec 14.2, step 1e-4) |

What each piece row tests (Pieces row, content code):

| Row | Code | Tests |
|---|---|---|
| 5 | C001 | Boosted TikTok piece, ad renamed with its code on 10 January (latest-name rule), a duplicated paid row, link echoed with a query string |
| 6 | C002 | Read error on 13 January (the 12 January reading carries); an ad found although the piece is not marked Boosted |
| 7 | C003 | Link only in the sheet (with a query string); author handle differs |
| 8 | C004 | Sheet link differs from LinkTrace's; no answer on morning 1; posting day differs |
| 9 | C005 | Boosted Instagram piece; Facebook placement rows; paid exceeds total on 12 January; Meta not loaded for 14 January |
| 10 | C006 | Instagram likes hidden |
| 11 | C007 | Boosted with no ad |
| 12 | C008 | Story: proof link, never fetched |
| 13 | C009 | Posted with no link |
| 14 | C010 | Dropped on morning 3 |
| 15 | C011 | Creator not approved |
| 16 | C012 | TikTok link on an Instagram piece |
| 17, 18 | C013, C014 | One link on two pieces |
| 19 | C015 | Boost names an unknown paid line; not posted |
| 20 | C016 | LinkTrace holds another creator key |
| 21 | C017 | Not in LinkTrace |
| 22 | (C018) | Carries row 21's code: refused |
| 23 | C019 | Other post on 13 January; row emptied on morning 3 |
| 24 | C020 | Error on all three mornings (urgent) |
| 25 | C021 | Posted with no link; day 7 screenshot figures used from 13 January |

Social plan rows 32 and 33 are the two paid lines in LinkTrace; row 34 carries a wrong code (refused); row 35 is not
in LinkTrace. LinkTrace also holds campaign MP-2701-911 with no sheet linked and MP-2701-931 with no KOL plan (ignored).
