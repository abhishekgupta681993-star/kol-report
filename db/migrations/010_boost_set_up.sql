-- 010: the day digital operations marked a boosted piece as set up in LinkTrace (docs/SPEC-DATA-JOBS.md version 0.13,
-- step 4h-10). set_up_tracked is true once LinkTrace's view carries the mark (kolinks_codes.boost_set_up_at); until
-- then the merge keeps its earlier rule for a boosted piece with no ad. No schema name is written here (spec G1).
alter table pieces
  add column set_up_on date,
  add column set_up_tracked boolean not null default false;
