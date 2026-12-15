-- =====================================================================
-- 0024 COMPLETION RULES + LEARNING RECORDS + TEAM / ORGANIZATION REPORTS
--  * Lessons must be completed in order (enforced here, not only on the page).
--  * Seat time: minutes actually spent in each lesson (active tab only) and
--    how far into the video the student watched. Kept for reports and for a
--    possible continuing-education audit trail later.
--  * Check-in answers: every "Check yourself" answer, first try and retries.
--  * Final reflection ("my one thing to do") is required for a certificate.
--  * Organizations and teams, with team managers who can see their own
--    team's progress. Karen (admin) sees everything.
-- Safe to run more than once.
-- =====================================================================

-- ---------- In-order completion ----------
create or replace function public.prior_lessons_done(p_lesson uuid, p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  with me as (
    select m.course_id, m.position as mp, l.position as lp
    from lessons l join modules m on m.id = l.module_id where l.id = p_lesson)
  select not exists (
    select 1 from lessons l join modules m on m.id = l.module_id, me
    where m.course_id = me.course_id
      and (m.position < me.mp or (m.position = me.mp and l.position < me.lp))
      and not exists (select 1 from lesson_progress p where p.user_id = p_user and p.lesson_id = l.id));
$$;
grant execute on function public.prior_lessons_done(uuid, uuid) to authenticated;

drop policy if exists "own progress write" on public.lesson_progress;
create policy "own progress write" on public.lesson_progress for insert with check (
  user_id = auth.uid() and exists (
    select 1 from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
    where l.id = lesson_id and l.kind <> 'quiz' and (public.has_access(c.product_id) or public.is_admin()))
  and (public.is_admin() or public.prior_lessons_done(lesson_id, auth.uid())));

-- Same quiz grader as 0008, plus: earlier lessons must be complete first.
create or replace function public.submit_quiz(p_lesson uuid, p_answers jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid(); v_product uuid; v_pass int; v_key jsonb; v_n int; v_right int := 0;
  v_score int; v_passed boolean; v_results jsonb := '[]'::jsonb; i int;
begin
  if v_uid is null then raise exception 'Please sign in.'; end if;
  select c.product_id, c.passing_score into v_product, v_pass
    from lessons l join modules m on m.id = l.module_id join courses c on c.id = m.course_id
    where l.id = p_lesson and l.kind = 'quiz';
  if not found then raise exception 'Quiz not found.'; end if;
  if not (has_access(v_product) or is_admin()) then raise exception 'You do not have access to this course.'; end if;
  if not (is_admin() or prior_lessons_done(p_lesson, v_uid)) then raise exception 'Please finish the lessons before this quiz first.'; end if;
  select key into v_key from quiz_keys where lesson_id = p_lesson;
  if v_key is null then raise exception 'This quiz is not ready yet.'; end if;
  v_n := jsonb_array_length(v_key->'answers');
  for i in 0 .. v_n - 1 loop
    if (p_answers->>i) is not null and (p_answers->>i)::int = (v_key->'answers'->>i)::int then
      v_right := v_right + 1;
      v_results := v_results || jsonb_build_object('correct', true, 'explain', v_key->'explain'->>i);
    else
      v_results := v_results || jsonb_build_object('correct', false, 'explain', v_key->'explain'->>i);
    end if;
  end loop;
  v_score := round(100.0 * v_right / greatest(v_n, 1));
  v_passed := v_score >= coalesce(v_pass, 80);
  insert into quiz_attempts (user_id, lesson_id, score, passed, answers) values (v_uid, p_lesson, v_score, v_passed, p_answers);
  if v_passed then
    insert into lesson_progress (user_id, lesson_id, score) values (v_uid, p_lesson, v_score)
    on conflict (user_id, lesson_id) do update set score = greatest(lesson_progress.score, excluded.score);
  end if;
  return jsonb_build_object('score', v_score, 'passed', v_passed, 'passing', coalesce(v_pass, 80), 'right', v_right, 'total', v_n, 'results', v_results);
end $$;
grant execute on function public.submit_quiz(uuid, jsonb) to authenticated;

-- ---------- Seat time ----------
create table if not exists public.lesson_time (
  user_id         uuid not null references auth.users(id) on delete cascade,
  lesson_id       uuid not null references public.lessons(id) on delete cascade,
  active_seconds  integer not null default 0,   -- time on the lesson with the tab open and the student active
  video_seconds   integer not null default 0,   -- furthest point watched without skipping
  video_length    integer,                      -- video length in seconds, when known
  idle_prompts    integer not null default 0,   -- "Still watching?" prompts shown
  first_opened_at timestamptz not null default now(),
  last_active_at  timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.lesson_time enable row level security;
drop policy if exists "own lesson time read" on public.lesson_time;
create policy "own lesson time read" on public.lesson_time for select using (user_id = auth.uid() or public.is_admin());
grant select on public.lesson_time to authenticated;
grant all on public.lesson_time to service_role;

-- The page reports small slices of time (at most 65 seconds per call), so a student can't post hours at once.
create or replace function public.log_lesson_time(p_lesson uuid, p_seconds int, p_video int default null, p_length int default null, p_idle boolean default false)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_product uuid;
begin
  if v_uid is null then return; end if;
  select c.product_id into v_product from lessons l join modules m on m.id = l.module_id join courses c on c.id = m.course_id where l.id = p_lesson;
  if not found or not (has_access(v_product) or is_admin()) then return; end if;
  insert into lesson_time (user_id, lesson_id, active_seconds, video_seconds, video_length, idle_prompts)
  values (v_uid, p_lesson, least(greatest(coalesce(p_seconds, 0), 0), 65),
          least(greatest(coalesce(p_video, 0), 0), least(greatest(coalesce(p_seconds, 0), 0), 65) * 2 + 5, coalesce(p_length, 2147483647)),
          p_length, case when p_idle then 1 else 0 end)
  on conflict (user_id, lesson_id) do update set
    active_seconds = lesson_time.active_seconds + least(greatest(coalesce(p_seconds, 0), 0), 65),
    -- watched position can only move forward by about the time actually spent
    video_seconds  = least(greatest(lesson_time.video_seconds, least(coalesce(p_video, 0), lesson_time.video_seconds + least(greatest(coalesce(p_seconds, 0), 0), 65) * 2 + 5)),
                           coalesce(p_length, lesson_time.video_length, 2147483647)),
    video_length   = coalesce(p_length, lesson_time.video_length),
    idle_prompts   = lesson_time.idle_prompts + case when p_idle then 1 else 0 end,
    last_active_at = now();
end $$;
grant execute on function public.log_lesson_time(uuid, int, int, int, boolean) to authenticated;

-- ---------- Check-in answers ----------
create table if not exists public.checkin_attempts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  question   integer not null,
  choice     integer not null,
  correct    boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists checkin_attempts_user_lesson on public.checkin_attempts (user_id, lesson_id);
alter table public.checkin_attempts enable row level security;
drop policy if exists "own checkins" on public.checkin_attempts;
create policy "own checkins" on public.checkin_attempts for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "own checkins write" on public.checkin_attempts;
create policy "own checkins write" on public.checkin_attempts for insert with check (user_id = auth.uid());
grant select, insert on public.checkin_attempts to authenticated;
grant all on public.checkin_attempts to service_role;

-- ---------- Final reflection + certificate ----------
alter table public.certificates add column if not exists reflection text;
alter table public.certificates add column if not exists seat_minutes integer;

drop function if exists public.claim_certificate(uuid, text);
create or replace function public.claim_certificate(p_course uuid, p_name text, p_reflection text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_id uuid; v_missing int; v_product uuid; v_hours numeric; v_secs int;
begin
  if v_uid is null then raise exception 'Please sign in.'; end if;
  select product_id, instructional_hours into v_product, v_hours from courses where id = p_course;
  if not found then raise exception 'Course not found.'; end if;
  if not (has_access(v_product) or is_admin()) then raise exception 'You do not have access to this course.'; end if;
  select id into v_id from certificates where user_id = v_uid and course_id = p_course;
  if v_id is not null then return v_id; end if;
  select count(*) into v_missing from lessons l join modules m on m.id = l.module_id
   where m.course_id = p_course and not exists (select 1 from lesson_progress p where p.user_id = v_uid and p.lesson_id = l.id);
  if v_missing > 0 then raise exception 'Finish every lesson and pass every quiz first (% to go).', v_missing; end if;
  if coalesce(trim(p_reflection), '') = '' or length(trim(p_reflection)) < 15 then raise exception 'Please write your one thing to do before your certificate is issued.'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Please enter your name as it should appear.'; end if;
  select coalesce(sum(t.active_seconds), 0) into v_secs from lesson_time t join lessons l on l.id = t.lesson_id join modules m on m.id = l.module_id
   where m.course_id = p_course and t.user_id = v_uid;
  insert into certificates (user_id, course_id, full_name, hours, reflection, seat_minutes)
  values (v_uid, p_course, left(trim(p_name), 120), v_hours, left(trim(p_reflection), 2000), round(v_secs / 60.0)) returning id into v_id;
  return v_id;
end $$;
grant execute on function public.claim_certificate(uuid, text, text) to authenticated;

-- ---------- Organizations and teams ----------
create table if not exists public.organizations (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  contact    text,
  notes      text,
  created_at timestamptz not null default now()
);
create table if not exists public.teams (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references public.organizations(id) on delete cascade,
  name       text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.team_members (
  team_id    uuid not null references public.teams(id) on delete cascade,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  role       text not null default 'member' check (role in ('member', 'manager')),
  added_at   timestamptz not null default now(),
  primary key (team_id, user_id)
);
alter table public.organizations enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
drop policy if exists "admin orgs" on public.organizations;
create policy "admin orgs" on public.organizations for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin teams" on public.teams;
create policy "admin teams" on public.teams for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin team members" on public.team_members;
create policy "admin team members" on public.team_members for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "own team rows" on public.team_members;
create policy "own team rows" on public.team_members for select using (user_id = auth.uid());
grant select, insert, update, delete on public.organizations, public.teams, public.team_members to authenticated;
grant all on public.organizations, public.teams, public.team_members to service_role;

-- Teams this person manages (for the "My Team" page).
create or replace function public.my_managed_teams()
returns table (team_id uuid, team_name text, org_name text)
language sql stable security definer set search_path = public as $$
  select t.id, t.name, o.name from team_members tm join teams t on t.id = tm.team_id join organizations o on o.id = t.org_id
  where tm.user_id = auth.uid() and tm.role = 'manager' order by o.name, t.name;
$$;
grant execute on function public.my_managed_teams() to authenticated;

-- ---------- The learning report ----------
-- One row per student per course they can open or have started.
-- Admin: everyone (optionally one organization or team). Team manager: only their own team.
create or replace function public.learning_report(p_org uuid default null, p_team uuid default null)
returns table (
  user_id uuid, full_name text, email text, organization text, team text,
  course_id uuid, course_title text, lessons_total int, lessons_done int,
  started_at timestamptz, last_activity timestamptz, completed_at timestamptz,
  active_minutes numeric, video_minutes numeric, idle_prompts int,
  checkins_answered int, checkins_first_try_pct int, quiz_avg_best int, quizzes_passed int, quizzes_total int,
  certificate_id uuid, certificate_issued_at timestamptz, reflection text)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not is_admin() and (p_team is null or not exists (
       select 1 from team_members x where x.team_id = p_team and x.user_id = auth.uid() and x.role = 'manager')) then
    raise exception 'You can only see reports for teams you manage.';
  end if;
  return query
  with people as (
    select p.id, p.full_name, p.email,
      (select string_agg(distinct o.name, '; ') from team_members tm join teams t on t.id = tm.team_id join organizations o on o.id = t.org_id where tm.user_id = p.id) as org,
      (select string_agg(distinct t.name, '; ') from team_members tm join teams t on t.id = tm.team_id where tm.user_id = p.id) as tm
    from profiles p
    where (p_team is null or exists (select 1 from team_members x where x.team_id = p_team and x.user_id = p.id))
      and (p_org is null or exists (select 1 from team_members x join teams t on t.id = x.team_id where t.org_id = p_org and x.user_id = p.id))
  ),
  lessons_c as (select l.id, l.kind, m.course_id from lessons l join modules m on m.id = l.module_id),
  pairs as (
    select distinct pe.id as uid, lc.course_id
    from people pe join lesson_progress lp on lp.user_id = pe.id join lessons_c lc on lc.id = lp.lesson_id
    union
    select distinct pe.id, lc.course_id from people pe join lesson_time lt on lt.user_id = pe.id join lessons_c lc on lc.id = lt.lesson_id
    union
    select distinct pe.id, c.id from people pe join entitlements e on e.user_id = pe.id and e.active join courses c on c.product_id = e.product_id
  )
  select pe.id, pe.full_name, pe.email, pe.org, pe.tm, c.id, c.title,
    (select count(*)::int from lessons_c lc where lc.course_id = c.id),
    (select count(*)::int from lesson_progress lp join lessons_c lc on lc.id = lp.lesson_id where lc.course_id = c.id and lp.user_id = pe.id),
    (select min(lt.first_opened_at) from lesson_time lt join lessons_c lc on lc.id = lt.lesson_id where lc.course_id = c.id and lt.user_id = pe.id),
    greatest((select max(lt.last_active_at) from lesson_time lt join lessons_c lc on lc.id = lt.lesson_id where lc.course_id = c.id and lt.user_id = pe.id),
             (select max(lp.completed_at) from lesson_progress lp join lessons_c lc on lc.id = lp.lesson_id where lc.course_id = c.id and lp.user_id = pe.id)),
    case when (select count(*) from lessons_c lc where lc.course_id = c.id) > 0
          and not exists (select 1 from lessons_c lc where lc.course_id = c.id and not exists (select 1 from lesson_progress lp where lp.lesson_id = lc.id and lp.user_id = pe.id))
      then (select max(lp.completed_at) from lesson_progress lp join lessons_c lc on lc.id = lp.lesson_id where lc.course_id = c.id and lp.user_id = pe.id) end,
    round(coalesce((select sum(lt.active_seconds) from lesson_time lt join lessons_c lc on lc.id = lt.lesson_id where lc.course_id = c.id and lt.user_id = pe.id), 0) / 60.0, 1),
    round(coalesce((select sum(lt.video_seconds) from lesson_time lt join lessons_c lc on lc.id = lt.lesson_id where lc.course_id = c.id and lt.user_id = pe.id), 0) / 60.0, 1),
    coalesce((select sum(lt.idle_prompts)::int from lesson_time lt join lessons_c lc on lc.id = lt.lesson_id where lc.course_id = c.id and lt.user_id = pe.id), 0),
    (select count(distinct (ca.lesson_id, ca.question))::int from checkin_attempts ca join lessons_c lc on lc.id = ca.lesson_id where lc.course_id = c.id and ca.user_id = pe.id),
    (select round(100.0 * count(*) filter (where f.correct) / nullif(count(*), 0))::int from (
       select distinct on (ca.lesson_id, ca.question) ca.correct from checkin_attempts ca join lessons_c lc on lc.id = ca.lesson_id
       where lc.course_id = c.id and ca.user_id = pe.id order by ca.lesson_id, ca.question, ca.created_at) f),
    (select round(avg(b.best))::int from (select max(qa.score) as best from quiz_attempts qa join lessons_c lc on lc.id = qa.lesson_id where lc.course_id = c.id and qa.user_id = pe.id group by qa.lesson_id) b),
    (select count(distinct qa.lesson_id)::int from quiz_attempts qa join lessons_c lc on lc.id = qa.lesson_id where lc.course_id = c.id and qa.user_id = pe.id and qa.passed),
    (select count(*)::int from lessons_c lc where lc.course_id = c.id and lc.kind = 'quiz'),
    ce.id, ce.issued_at, case when is_admin() then ce.reflection end  -- reflections stay private from managers
  from pairs pr join people pe on pe.id = pr.uid join courses c on c.id = pr.course_id
  left join certificates ce on ce.user_id = pe.id and ce.course_id = c.id
  order by pe.org nulls last, pe.tm nulls last, pe.full_name, c.title;
end $$;
grant execute on function public.learning_report(uuid, uuid) to authenticated;

-- Lesson-by-lesson detail for one student (admin, or that student's team manager). For audits.
create or replace function public.learning_detail(p_user uuid, p_course uuid)
returns table (module int, lesson int, lesson_title text, kind text, first_opened_at timestamptz, completed_at timestamptz,
               active_minutes numeric, video_watched_minutes numeric, video_length_minutes numeric, checkin_tries int, quiz_best int)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not is_admin() and not exists (
      select 1 from team_members mgr join team_members s on s.team_id = mgr.team_id
      where mgr.user_id = auth.uid() and mgr.role = 'manager' and s.user_id = p_user) then
    raise exception 'Not allowed.';
  end if;
  return query
  select m.position, l.position, l.title, l.kind, lt.first_opened_at, lp.completed_at,
    round(coalesce(lt.active_seconds, 0) / 60.0, 1), round(coalesce(lt.video_seconds, 0) / 60.0, 1), round(lt.video_length / 60.0, 1),
    (select count(*)::int from checkin_attempts ca where ca.user_id = p_user and ca.lesson_id = l.id),
    (select max(qa.score) from quiz_attempts qa where qa.user_id = p_user and qa.lesson_id = l.id)
  from lessons l join modules m on m.id = l.module_id
  left join lesson_time lt on lt.lesson_id = l.id and lt.user_id = p_user
  left join lesson_progress lp on lp.lesson_id = l.id and lp.user_id = p_user
  where m.course_id = p_course order by m.position, l.position;
end $$;
grant execute on function public.learning_detail(uuid, uuid) to authenticated;
