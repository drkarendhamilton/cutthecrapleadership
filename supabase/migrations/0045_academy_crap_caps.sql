-- 0045: "crap" / "Crap" becomes "CRAP" in Academy course, module, lesson and quiz text (Karen, Dec 21 2026).
-- Whole word only. Slugs, links and file names (cut-the-crap-..., cutthecrapleadership.com) are left alone,
-- and so are video_path / captions_path. Changes only letter case, so progress, saved answers and
-- certificates are untouched. Safe to re-run. If an older course_*.sql file is ever re-run, run this after it.
begin;

update public.courses set
  title   = regexp_replace(title,   '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g'),
  summary = regexp_replace(summary, '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g')
where concat_ws(' ', title, summary) ~ '(?<![-/\w])[Cc]rap(?![-\w])';

update public.modules set
  title      = regexp_replace(title, '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g'),
  objectives = array(select regexp_replace(o, '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g')
                     from unnest(objectives) with ordinality as t(o, n) order by n)
where title || ' ' || array_to_string(objectives, ' ') ~ '(?<![-/\w])[Cc]rap(?![-\w])';

update public.lessons set
  title = regexp_replace(title, '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g'),
  body  = regexp_replace(body::text, '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g')::jsonb
where title || ' ' || body::text ~ '(?<![-/\w])[Cc]rap(?![-\w])';

update public.quiz_keys set
  key = regexp_replace(key::text, '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g')::jsonb
where key::text ~ '(?<![-/\w])[Cc]rap(?![-\w])';

commit;
