-- =====================================================================
-- 0026 ORGANIZATION HEALTH REPORT
-- Group-level insight for client organizations, for organizational health,
-- never for judging individuals.
--  * Organization leaders (org_admins) see their whole organization.
--    Team managers see their own team. Karen (admin) sees everything.
--  * Individual answers (self-assessment, check-ins, quizzes, reflections)
--    are NEVER returned. Only group results, and only when at least
--    5 people contributed (min_group). Smaller groups show "not enough
--    people yet".
--  * The roster shows course progress and completion only (professional
--    development tracking).
-- Safe to run more than once.
-- =====================================================================

create table if not exists public.org_admins (
  org_id   uuid not null references public.organizations(id) on delete cascade,
  user_id  uuid not null references public.profiles(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key (org_id, user_id)
);
alter table public.org_admins enable row level security;
drop policy if exists "admin org admins" on public.org_admins;
create policy "admin org admins" on public.org_admins for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "own org admin rows" on public.org_admins;
create policy "own org admin rows" on public.org_admins for select using (user_id = auth.uid());
grant select, insert, delete on public.org_admins to authenticated;
grant all on public.org_admins to service_role;

-- What this person may open on the Organization Health page.
create or replace function public.my_health_scopes()
returns table (org_id uuid, org_name text, team_id uuid, team_name text)
language sql stable security definer set search_path = public as $$
  select o.id, o.name, null::uuid, null::text from org_admins a join organizations o on o.id = a.org_id where a.user_id = auth.uid()
  union
  select o.id, o.name, t.id, t.name from team_members tm join teams t on t.id = tm.team_id join organizations o on o.id = t.org_id
   where tm.user_id = auth.uid() and tm.role = 'manager'
  union
  select o.id, o.name, null::uuid, null::text from organizations o where public.is_admin()
  order by 2, 4 nulls first;
$$;
grant execute on function public.my_health_scopes() to authenticated;

create or replace function public.org_health(p_org uuid, p_team uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
declare
  v_min int := 5; v_people uuid[]; v_out jsonb; v_org text; v_team text;
begin
  if p_org is null then raise exception 'Choose an organization.'; end if;
  if p_team is not null and not exists (select 1 from teams t where t.id = p_team and t.org_id = p_org) then raise exception 'That team is not in this organization.'; end if;
  if not (is_admin()
          or exists (select 1 from org_admins a where a.org_id = p_org and a.user_id = auth.uid())
          or (p_team is not null and exists (select 1 from team_members x where x.team_id = p_team and x.user_id = auth.uid() and x.role = 'manager'))) then
    raise exception 'You can only see reports for the organization or team you lead.';
  end if;
  select name into v_org from organizations where id = p_org;
  select name into v_team from teams where id = p_team;

  -- learners in scope (managers are learners too if they take courses)
  select coalesce(array_agg(distinct tm.user_id), '{}') into v_people
  from team_members tm join teams t on t.id = tm.team_id
  where t.org_id = p_org and (p_team is null or t.id = p_team);

  with
  lc as (select l.id, l.kind, l.body, m.course_id, m.position as mpos, m.title as mtitle from lessons l join modules m on m.id = l.module_id),
  -- a person is "in" a course if they can open it or have started it
  pc as (
    select distinct e.user_id, c.id as course_id from entitlements e join courses c on c.product_id = e.product_id
     where e.active and e.user_id = any(v_people)
    union
    select distinct lp.user_id, lc.course_id from lesson_progress lp join lc on lc.id = lp.lesson_id where lp.user_id = any(v_people)
    union
    select distinct lt.user_id, lc.course_id from lesson_time lt join lc on lc.id = lt.lesson_id where lt.user_id = any(v_people)
  ),
  pcs as (
    select pc.user_id, pc.course_id,
      (select count(*) from lc where lc.course_id = pc.course_id) as total,
      (select count(*) from lesson_progress lp join lc on lc.id = lp.lesson_id where lc.course_id = pc.course_id and lp.user_id = pc.user_id) as done,
      (select coalesce(sum(lt.active_seconds), 0) from lesson_time lt join lc on lc.id = lt.lesson_id where lc.course_id = pc.course_id and lt.user_id = pc.user_id) as secs,
      (select max(lp.completed_at) from lesson_progress lp join lc on lc.id = lp.lesson_id where lc.course_id = pc.course_id and lp.user_id = pc.user_id) as last_done
    from pc
  ),
  -- latest self-assessment per person and kind
  sa as (
    select distinct on (ar.user_id, lc.body->>'assessment') ar.user_id, lc.body->>'assessment' as kind, ar.data
    from activity_responses ar join lc on lc.id = ar.lesson_id
    where ar.user_id = any(v_people) and lc.body->>'assessment' in ('baseline', 'final')
    order by ar.user_id, lc.body->>'assessment', ar.updated_at desc
  ),
  sa_items as (
    select sa.kind, sa.user_id, k.key as item, (k.value #>> '{}')::numeric as score
    from sa, jsonb_each(sa.data) k
    where k.key ~ '^[CRAP][1-3]$' and (k.value #>> '{}') ~ '^[1-5]$'
  ),
  refl as (select ce.reflection from certificates ce where ce.user_id = any(v_people) and coalesce(ce.reflection, '') <> ''),
  first_ci as (
    select distinct on (ca.user_id, ca.lesson_id, ca.question) ca.user_id, ca.lesson_id, ca.correct
    from checkin_attempts ca where ca.user_id = any(v_people) order by ca.user_id, ca.lesson_id, ca.question, ca.created_at
  ),
  first_quiz as (
    select distinct on (qa.user_id, qa.lesson_id) qa.user_id, qa.lesson_id, qa.passed
    from quiz_attempts qa where qa.user_id = any(v_people) order by qa.user_id, qa.lesson_id, qa.created_at
  )
  select jsonb_build_object(
    'organization', v_org, 'team', v_team, 'min_group', v_min, 'generated_at', now(),
    'people', cardinality(v_people),
    'learners', (select count(distinct user_id) from pcs),
    'started', (select count(distinct user_id) from pcs where done > 0 or secs > 0),
    'completed_any', (select count(distinct user_id) from pcs where total > 0 and done >= total),
    'enrollments', (select count(*) from pcs),
    'completions', (select count(*) from pcs where total > 0 and done >= total),
    'hours', round((select coalesce(sum(secs), 0) from pcs) / 3600.0, 1),
    'active_30d', (select count(distinct lt.user_id) from lesson_time lt where lt.user_id = any(v_people) and lt.last_active_at > now() - interval '30 days'),
    'courses', coalesce((select jsonb_agg(x order by x->>'title') from (
        select jsonb_build_object('title', c.title, 'enrolled', count(*), 'started', count(*) filter (where done > 0 or secs > 0),
          'completed', count(*) filter (where total > 0 and done >= total),
          'avg_progress', round(100.0 * avg(done::numeric / greatest(total, 1))),
          'hours', round(sum(secs) / 3600.0, 1)) as x
        from pcs join courses c on c.id = pcs.course_id group by c.title) s), '[]'::jsonb),
    -- check-in and quiz results by module (the book's themes), only for groups of 5+
    'modules', coalesce((select jsonb_agg(x order by x->>'course', (x->>'module')::int) from (
        select jsonb_build_object('course', c.title, 'module', lc.mpos, 'title', lc.mtitle,
          'learners', count(distinct fc.user_id),
          'checkin_first_try_pct', case when count(distinct fc.user_id) >= v_min then round(100.0 * avg(case when fc.correct then 1 else 0 end)) end,
          'quiz_first_try_pass_pct', (select case when count(distinct fq.user_id) >= v_min then round(100.0 * avg(case when fq.passed then 1 else 0 end)) end
                                      from first_quiz fq join lc q on q.id = fq.lesson_id where q.course_id = lc.course_id and q.mpos = lc.mpos)) as x
        from first_ci fc join lc on lc.id = fc.lesson_id join courses c on c.id = lc.course_id
        group by c.title, lc.course_id, lc.mpos, lc.mtitle) s), '[]'::jsonb),
    -- CRAP self-assessment, averaged across people (1 = low obstruction, 5 = urgent)
    'crap', (select jsonb_object_agg(kind, v) from (
        select kd.kind, case when count(distinct si.user_id) >= v_min then jsonb_build_object('n', count(distinct si.user_id),
             'C', round(avg(score) filter (where left(item, 1) = 'C'), 1), 'R', round(avg(score) filter (where left(item, 1) = 'R'), 1),
             'A', round(avg(score) filter (where left(item, 1) = 'A'), 1), 'P', round(avg(score) filter (where left(item, 1) = 'P'), 1))
           else jsonb_build_object('n', count(distinct si.user_id), 'hidden', true) end as v
        from (values ('baseline'), ('final')) kd(kind) left join sa_items si on si.kind = kd.kind group by kd.kind) s),
    'crap_items', case when (select count(distinct user_id) from sa_items where kind = 'baseline') >= v_min then
        (select jsonb_agg(jsonb_build_object('item', item, 'avg', a) order by a desc) from (
           select item, round(avg(score), 1) as a from sa_items where kind = 'baseline' group by item) s) end,
    -- themes leaders named in their final reflection (counts only, never the words)
    'reflection_count', (select count(*) from refl),
    'reflection_themes', case when (select count(*) from refl) >= v_min then (select jsonb_build_object(
        'complacency', count(*) filter (where reflection ~* 'complacen|coast|status quo|always done|last year'),
        'red_tape',    count(*) filter (where reflection ~* 'red tape|process|approval|form|paperwork|step|meeting'),
        'assumptions', count(*) filter (where reflection ~* 'assum|label|judg|bias|first impression'),
        'politics',    count(*) filter (where reflection ~* 'politic|favorit|fair|influence|criteria'),
        'real_thing',  count(*) filter (where reflection ~* 'conversation|feedback|honest|truth|say it|clear'),
        'coaching',    count(*) filter (where reflection ~* 'coach|listen|mentor|develop|ask '),
        'standards',   count(*) filter (where reflection ~* 'standard|accountab|toleran|integrity|exception'),
        'boundaries',  count(*) filter (where reflection ~* 'boundar|rescu|hand back|handoff|carry|burnout|capacity|delegat')) from refl) end,
    -- activity over the last 12 months
    'monthly', coalesce((select jsonb_agg(jsonb_build_object('month', to_char(mth, 'YYYY-MM'),
         'active_learners', (select count(distinct lt.user_id) from lesson_time lt where lt.user_id = any(v_people) and date_trunc('month', lt.last_active_at) = mth),
         'lessons_completed', (select count(*) from lesson_progress lp where lp.user_id = any(v_people) and date_trunc('month', lp.completed_at) = mth)) order by mth)
       from generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month') mth), '[]'::jsonb),
    -- professional development roster: progress and completion only
    'roster', coalesce((select jsonb_agg(jsonb_build_object('name', coalesce(nullif(p.full_name, ''), p.email), 'course', c.title,
         'progress', round(100.0 * pcs.done / greatest(pcs.total, 1)), 'hours', round(pcs.secs / 3600.0, 1),
         'completed', case when pcs.total > 0 and pcs.done >= pcs.total then pcs.last_done end) order by coalesce(nullif(p.full_name, ''), p.email), c.title)
       from pcs join profiles p on p.id = pcs.user_id join courses c on c.id = pcs.course_id), '[]'::jsonb)
  ) into v_out;
  return v_out;
end $$;
grant execute on function public.org_health(uuid, uuid) to authenticated;
