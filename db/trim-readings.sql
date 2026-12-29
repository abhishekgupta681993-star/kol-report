-- KOL Reporting: removes from the readings already stored every Apify field the report does not use (step T-19,
-- audit finding A-10; Abhishek, 29 December 2026). The new code stores only the needed fields
-- (lib/jobs/reading-fields.ts); this file does the same, once, to the rows stored before it.
--
-- IT CANNOT BE UNDONE. It runs only after ALL of these:
--   1. the code of step T-19 is live, and on the test copy (else the next night stores the full answers again);
--   2. Asfa has a backup of the table post_readings, and has said yes;
--   3. the dry run below has been read, and its last line says "ok".
--
-- Who runs it: Asfa, signed in to Supabase with the central IT login (postgres), in the project
-- "KOL Operations System": SQL Editor, New query, paste this whole file, Run. Outside 00:00 to 03:00 WIB.
--   First:  as it is. It is a DRY RUN: it changes nothing and shows the counts before, and what they would be after.
--   Then:   change 'dry run' to 'trim' on the line marked MODE, and Run.
--   Last:   change it back to 'dry run' and Run: "readings with fields to remove" says 0.
-- For the test copy: change 'kol_report' to 'kol_report_test' on the line marked SCHEMA.
--
-- What it changes: the column raw of post_readings, for the readings of real campaigns. No other column, no other
-- table, no row added or removed. The invented campaign (Demo data) is left alone (spec G15). It checks itself: if any
-- other column or the number of rows would change, or the fetcher is running, it stops and nothing is changed.
-- It shows names of fields and counts only, never what a field holds.

do $$
declare
  the_schema text := 'kol_report';   -- SCHEMA
  the_mode text := 'dry run';        -- MODE: 'dry run' or 'trim'
  tiktok text[] := array['submittedVideoUrl', 'errorCode', 'id', 'createTimeISO', 'createTime',
    'playCount', 'diggCount', 'commentCount', 'shareCount', 'collectCount', 'repostCount'];
  tiktok_author text[] := array['name', 'fans'];
  instagram text[] := array['inputUrl', 'error', 'shortCode', 'ownerUsername', 'timestamp',
    'videoPlayCount', 'igPlayCount', 'likesCount', 'commentsCount'];
  r record;
  small jsonb;
  author jsonb;
  rows_before bigint; rows_after bigint;
  rest_before text; rest_after text;
  n_real bigint := 0; n_extra bigint := 0; n_changed bigint := 0; n_left bigint := 0;
  size_before bigint := 0; size_after bigint := 0;
  gone text[] := '{}';
  n_demo bigint; n_no_piece bigint;
begin
  if the_mode not in ('dry run', 'trim') then raise exception 'MODE must be ''dry run'' or ''trim'''; end if;
  if the_schema not in ('kol_report', 'kol_report_test') then raise exception 'SCHEMA must be kol_report or kol_report_test'; end if;
  -- As the site's own login, in its own schema: this file can reach nothing else
  execute format('set local role %I', the_schema || '_app');
  perform set_config('search_path', the_schema, true);
  if not pg_try_advisory_xact_lock(hashtext('fetcher:' || current_schema())) then
    raise exception 'The fetcher is running. Nothing was changed; try again in a few minutes.';
  end if;

  select count(*), md5(string_agg((to_jsonb(p) - 'raw')::text, '|' order by content_code, reading_date, source))
    into rows_before, rest_before from post_readings p;
  select count(*) filter (where c.is_test_data), count(*) filter (where c.mp_code is null)
    into n_demo, n_no_piece
    from post_readings p left join pieces x using (content_code) left join campaigns c on c.mp_code = x.mp_code;

  for r in
    select p.content_code, p.reading_date, p.source, p.raw, x.platform
    from post_readings p join pieces x using (content_code) join campaigns c on c.mp_code = x.mp_code
    where not c.is_test_data and x.platform in ('tiktok', 'instagram')
    order by 1, 2, 3
  loop
    n_real := n_real + 1;
    select coalesce(jsonb_object_agg(key, value), '{}') into small from jsonb_each(r.raw)
      where key = any(case r.platform when 'tiktok' then tiktok else instagram end)
        and jsonb_typeof(value) not in ('object', 'array');
    if r.platform = 'tiktok' and jsonb_typeof(r.raw -> 'authorMeta') = 'object' then
      select jsonb_object_agg(key, value) into author from jsonb_each(r.raw -> 'authorMeta')
        where key = any(tiktok_author) and jsonb_typeof(value) not in ('object', 'array');
      if author is not null then small := small || jsonb_build_object('authorMeta', author); end if;
    end if;
    size_before := size_before + length(r.raw::text);
    size_after := size_after + length(small::text);
    if small is distinct from r.raw then
      n_extra := n_extra + 1;
      gone := gone || array(select key from jsonb_each(r.raw) where not small ? key);
      if jsonb_typeof(r.raw -> 'authorMeta') = 'object' then
        gone := gone || array(select 'authorMeta.' || key from jsonb_each(r.raw -> 'authorMeta')
                              where not coalesce(small -> 'authorMeta', '{}') ? key);
      end if;
      if the_mode = 'trim' then
        update post_readings p set raw = small
          where p.content_code = r.content_code and p.reading_date = r.reading_date and p.source = r.source;
        n_changed := n_changed + 1;
      end if;
    end if;
  end loop;
  if the_mode = 'trim' then n_left := n_extra - n_changed; end if;

  select count(*), md5(string_agg((to_jsonb(p) - 'raw')::text, '|' order by content_code, reading_date, source))
    into rows_after, rest_after from post_readings p;
  if rows_after <> rows_before or rest_after is distinct from rest_before then
    raise exception 'Something other than raw would change. Nothing was changed.';
  end if;

  perform set_config('trim.result', jsonb_build_array(
    jsonb_build_array(1, 'mode', the_schema, the_mode),
    jsonb_build_array(2, 'readings in the table', rows_before, rows_after),
    jsonb_build_array(3, 'readings of real campaigns', n_real, n_real),
    jsonb_build_array(4, 'readings with fields to remove', n_extra, n_left),
    jsonb_build_array(5, 'characters held in raw, real campaigns', size_before, size_after),
    jsonb_build_array(6, 'readings changed', 0, n_changed),
    jsonb_build_array(7, 'fields removed, by name', coalesce((select string_agg(distinct g, ', ' order by g) from unnest(gone) g), 'none'), ''),
    jsonb_build_array(8, 'left alone: invented campaign (Demo data)', n_demo, n_demo),
    jsonb_build_array(9, 'left alone: no piece found (tell Thalia if not 0)', n_no_piece, n_no_piece),
    jsonb_build_array(10, 'every other column the same', 'ok', 'ok')
  )::text, false);
end $$;

-- In a dry run, "after" is what the trim would leave; "readings changed" stays 0.
select v ->> 1 as what, v ->> 2 as before, v ->> 3 as after
from jsonb_array_elements(current_setting('trim.result')::jsonb) v order by (v ->> 0)::int;
