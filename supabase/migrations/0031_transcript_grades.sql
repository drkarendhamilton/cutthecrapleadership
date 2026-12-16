-- 0031: Professional development transcript with grades.
-- One call returns the signed-in learner's own record: every course they have started,
-- the date started, the completion date (from the certificate), instructional hours,
-- each module quiz with its best score, and the course average.
-- Quizzes are scored automatically by submit_quiz; nothing here is graded by hand.

create or replace function public.my_transcript()
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'Please sign in.'; end if;
  return coalesce((
    select jsonb_agg(row_to_json(t)::jsonb order by t.completed_on nulls last, t.started_on)
    from (
      select c.id as course_id, c.title, c.passing_score,
        coalesce(ce.hours, c.instructional_hours) as hours,
        ce.id as certificate_id,
        coalesce(ce.completed_on, ce.issued_at::date) as completed_on,
        (select min(x.d)::date from (
           select lt.first_opened_at as d from lesson_time lt join lessons l on l.id = lt.lesson_id join modules m on m.id = l.module_id
            where lt.user_id = v_uid and m.course_id = c.id
           union all
           select lp.completed_at from lesson_progress lp join lessons l on l.id = lp.lesson_id join modules m on m.id = l.module_id
            where lp.user_id = v_uid and m.course_id = c.id) x) as started_on,
        (select count(*) from lesson_progress lp join lessons l on l.id = lp.lesson_id join modules m on m.id = l.module_id
          where lp.user_id = v_uid and m.course_id = c.id)::int as lessons_done,
        (select count(*) from lessons l join modules m on m.id = l.module_id where m.course_id = c.id)::int as lessons_total,
        (select coalesce(jsonb_agg(jsonb_build_object(
                  'module', q.module, 'title', q.title, 'best', q.best, 'tries', q.tries,
                  'passed', q.passed, 'passed_on', q.passed_on) order by q.module, q.pos), '[]'::jsonb)
           from (
             select m.position as module, l.position as pos, l.title,
               max(qa.score) as best, count(qa.*)::int as tries, bool_or(qa.passed) as passed,
               min(qa.created_at) filter (where qa.passed)::date as passed_on
             from lessons l join modules m on m.id = l.module_id
             left join quiz_attempts qa on qa.lesson_id = l.id and qa.user_id = v_uid
             where m.course_id = c.id and l.kind = 'quiz'
             group by m.position, l.position, l.title) q) as quizzes,
        (select round(avg(b.best))::int from (
           select max(qa.score) as best from quiz_attempts qa join lessons l on l.id = qa.lesson_id join modules m on m.id = l.module_id
            where qa.user_id = v_uid and m.course_id = c.id group by qa.lesson_id) b) as average
      from courses c
      left join certificates ce on ce.course_id = c.id and ce.user_id = v_uid
      where ce.id is not null
         or exists (select 1 from lesson_progress lp join lessons l on l.id = lp.lesson_id join modules m on m.id = l.module_id
                     where lp.user_id = v_uid and m.course_id = c.id)
         or exists (select 1 from lesson_time lt join lessons l on l.id = lt.lesson_id join modules m on m.id = l.module_id
                     where lt.user_id = v_uid and m.course_id = c.id)
    ) t), '[]'::jsonb);
end $$;
revoke all on function public.my_transcript() from public, anon;
grant execute on function public.my_transcript() to authenticated;
