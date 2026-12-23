-- 009: workbook version 0.9 (docs/SPEC-DATA-JOBS.md version 0.12, step 4h-9).
-- v0.9 moves no cell the reader reads, so only the version check changes. No schema name is written here (spec G1).
alter table campaigns drop constraint campaigns_workbook_version_check;
alter table campaigns add constraint campaigns_workbook_version_check check (workbook_version in ('0.6', '0.7', '0.8', '0.9'));
