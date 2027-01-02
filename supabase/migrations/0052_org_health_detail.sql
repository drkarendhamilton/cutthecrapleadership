-- 0052: the working behind the Organization Health charts (January 2027).
-- Each CRAP average statement by statement, with how many answers went into it, and the counts behind the check-in and quiz percentages.
-- Run after 0049: both use the same people and the same scores. Group results only. Nothing with fewer than five people behind it is returned.
-- Safe to run more than once.
create or replace function public.org_health_detail(p_org uuid, p_team uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare v_min int := 5; v_people uuid[]; v_out jsonb;
begin
  if p_org is null then raise exception 'Choose an organization.'; end if;
  if p_team is not null and not exists (select 1 from teams t where t.id = p_team and t.org_id = p_org) then raise exception 'That team is not in this organization.'; end if;
  if not (is_admin()
          or exists (select 1 from org_admins a where a.org_id = p_org and a.user_id = auth.uid())
          or (p_team is not null and exists (select 1 from team_members x where x.team_id = p_team and x.user_id = auth.uid() and x.role = 'manager'))) then
    raise exception 'You can only see reports for the organization or team you lead.';
  end if;
  select coalesce(array_agg(distinct tm.user_id), '{}') into v_people
  from team_members tm join teams t on t.id = tm.team_id where t.org_id = p_org and (p_team is null or t.id = p_team);

  with
  lc as (select l.id, l.body, m.course_id, m.position as mpos, c.title as course from lessons l join modules m on m.id = l.module_id join courses c on c.id = m.course_id),
  sa as (
    select distinct on (ar.user_id, lc.body->>'assessment') ar.user_id, lc.body->>'assessment' as kind, ar.data
    from activity_responses ar join lc on lc.id = ar.lesson_id
    where ar.user_id = any(v_people) and lc.body->>'assessment' in ('baseline', 'final')
    order by ar.user_id, lc.body->>'assessment', case when lc.body->>'assessment' = 'baseline' then ar.updated_at end, ar.updated_at desc
  ),
  sa_items as (
    select sa.kind, sa.user_id, k.key as item, (k.value #>> '{}')::numeric as score from sa, jsonb_each(sa.data) k
    where k.key ~ '^[CRAP][1-3]$' and (k.value #>> '{}') ~ '^[1-5]$'
  ),
  paired as (select user_id from sa_items group by user_id having count(distinct kind) = 2),
  enough as (select count(*) >= v_min as ok from paired),
  used as (select si.* from sa_items si cross join enough where (si.kind = 'baseline' and not enough.ok) or si.user_id in (select user_id from paired)),
  kinds as (select kind from used group by kind having count(distinct user_id) >= v_min),
  items as (select kind, item, count(*)::int as n, sum(score) as total, round(avg(score), 1) as avg from used where kind in (select kind from kinds) group by kind, item),
  -- the sum and the number of answers are left out when one of the three statements has too few, so nobody can work it out
  letters as (select kind, left(item, 1) as letter, sum(n)::int as n, sum(total) as total, round(sum(total) / sum(n), 1) as avg from items group by 1, 2 having count(*) = 3 and min(n) >= v_min),
  first_ci as (
    select distinct on (ca.user_id, ca.lesson_id, ca.question) ca.user_id, ca.lesson_id, ca.correct
    from checkin_attempts ca where ca.user_id = any(v_people) order by ca.user_id, ca.lesson_id, ca.question, ca.created_at
  ),
  first_quiz as (
    select distinct on (qa.user_id, qa.lesson_id) qa.user_id, qa.lesson_id, qa.passed
    from quiz_attempts qa where qa.user_id = any(v_people) order by qa.user_id, qa.lesson_id, qa.created_at
  ),
  ci as (select lc.course, lc.mpos, count(*)::int as n, (count(*) filter (where f.correct))::int as ok from first_ci f join lc on lc.id = f.lesson_id group by 1, 2 having count(distinct f.user_id) >= v_min),
  qz as (select lc.course, lc.mpos, count(*)::int as n, (count(*) filter (where f.passed))::int as ok from first_quiz f join lc on lc.id = f.lesson_id group by 1, 2 having count(distinct f.user_id) >= v_min)
  select jsonb_build_object(
    'same_people', (select ok from enough),
    'items', coalesce((select jsonb_object_agg(kind, v) from (select kind, jsonb_object_agg(item, jsonb_build_object('avg', avg, 'n', n)) as v from items where n >= v_min group by kind) s), '{}'::jsonb),
    'letters', coalesce((select jsonb_object_agg(kind, v) from (select kind, jsonb_object_agg(letter, jsonb_build_object('n', n, 'total', total, 'avg', avg)) as v from letters group by kind) s), '{}'::jsonb),
    'modules', coalesce((select jsonb_agg(jsonb_build_object('course', coalesce(ci.course, qz.course), 'module', coalesce(ci.mpos, qz.mpos), 'checkins', ci.n, 'checkins_right', ci.ok, 'quizzes', qz.n, 'quizzes_passed', qz.ok))
       from ci full join qz on qz.course = ci.course and qz.mpos = ci.mpos), '[]'::jsonb)
  ) into v_out;
  return v_out;
end $$;
revoke all on function public.org_health_detail(uuid, uuid) from public, anon;
grant execute on function public.org_health_detail(uuid, uuid) to authenticated;
