-- 0032: Real answers in "Your Turn" activities, and scenario choices on record.
-- Karen (Dec 16): students must not finish activities with blank or filler answers,
-- and their written answers stay private (the Portal never shows them).
--  1. answer_is_real(): rejects blank, filler ("n/a", "idk", "asdf", "test"...), repeated
--     characters and keyboard mashing. Longer prompts need at least 2 different words and 10 letters; short
--     prompts (owner, date, role, number...) need a real word or number.
--  2. activity_answers_ok(): every required field answered for real, and no answer
--     copied into another field. Fields whose label says "optional" or "if you'd like" may be blank.
--  3. lesson_progress insert policy: an activity can be marked complete only when (2) holds.
--  4. scenario_attempts: each choice a student makes in a scenario (right or not).
--     learning_detail() adds scenario steps and how many were right on the first try.
-- Safe to run more than once.

create or replace function public.field_is_short(p_label text)
returns boolean language sql immutable as $$
  select p_label ~* '(owner|deadline|date|number of|responsible person|who i asked|team or workstream|\(role\)|your name|name and title|title)';
$$;

create or replace function public.answer_is_real(p_text text, p_short boolean)
returns boolean language plpgsql immutable as $$
declare t text := lower(btrim(coalesce(p_text, '')));
        words text[]; letters int; w text; vowelless int := 0; uniq int;
begin
  t := regexp_replace(t, '\s+', ' ', 'g');
  if t = '' then return false; end if;
  -- filler
  if regexp_replace(t, '[^a-z0-9/ ]', '', 'g') in ('na', 'n/a', 'n a', 'none', 'nothing', 'no', 'yes', 'ok', 'okay', 'idk', 'i dont know', 'dont know', 'not sure', 'unsure',
      'test', 'testing', 'asdf', 'asdfg', 'asdfgh', 'qwerty', 'qwer', 'jkl', 'hjkl', 'blah', 'blah blah', 'xxx', 'xx', 'x', 'tbd', 'same', 'same as above', 'see above', 'whatever', 'nil', 'null', 'abc', 'aaa', 'lol') then
    return false;
  end if;
  letters := length(regexp_replace(t, '[^a-z]', '', 'g'));
  -- one character repeated ("aaaa", "....", "1111")
  if t ~ '^(.)\1*$' or regexp_replace(t, '[^a-z0-9]', '', 'g') ~ '^(.)\1*$' then return false; end if;
  words := array(select x from unnest(regexp_split_to_array(regexp_replace(t, '[^a-z0-9'' ]', ' ', 'g'), ' +')) x where x <> '');
  if p_short then
    -- a name, role, date or number: at least 2 letters or a digit, and not keyboard mash
    if letters < 2 and t !~ '[0-9]' then return false; end if;
  else
    if coalesce(array_length(words, 1), 0) < 2 or letters < 10 then return false; end if;
    select count(distinct x) into uniq from unnest(words) x;
    if uniq < 2 then return false; end if;           -- "test test test"
  end if;
  -- keyboard mashing: most longer words have no vowel ("sdfgh jklm")
  foreach w in array words loop
    if length(w) >= 4 and w !~ '[aeiouy0-9]' then vowelless := vowelless + 1; end if;
  end loop;
  if vowelless > 0 and vowelless * 2 >= coalesce(array_length(words, 1), 0) then return false; end if;
  return true;
end $$;

create or replace function public.activity_answers_ok(p_lesson uuid, p_user uuid)
returns boolean language plpgsql stable security definer set search_path = public as $$
declare v_fields jsonb; v_data jsonb; f jsonb; v_val text; v_seen text[] := '{}'; v_norm text;
begin
  select body->'fields' into v_fields from lessons where id = p_lesson and kind = 'activity';
  if v_fields is null or jsonb_typeof(v_fields) <> 'array' or jsonb_array_length(v_fields) = 0 then return true; end if;
  select data into v_data from activity_responses where lesson_id = p_lesson and user_id = p_user;
  if v_data is null then return false; end if;
  for f in select * from jsonb_array_elements(v_fields) loop
    v_val := btrim(coalesce(v_data->>(f->>'id'), ''));
    if (f->>'label') ~* '(optional|if you''d like)' then continue; end if;
    if f ? 'choices' then
      if v_val = '' then return false; end if;
      continue;
    end if;
    if not answer_is_real(v_val, field_is_short(f->>'label')) then return false; end if;
    v_norm := regexp_replace(lower(v_val), '[^a-z0-9]', '', 'g');
    if not field_is_short(f->>'label') then
      if v_norm = any(v_seen) then return false; end if;    -- same answer pasted into two prompts
      v_seen := v_seen || v_norm;
    end if;
  end loop;
  return true;
end $$;
grant execute on function public.activity_answers_ok(uuid, uuid) to authenticated;

drop policy if exists "own progress write" on public.lesson_progress;
create policy "own progress write" on public.lesson_progress for insert with check (
  user_id = auth.uid() and exists (
    select 1 from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
    where l.id = lesson_id and l.kind <> 'quiz' and (public.has_access(c.product_id) or public.is_admin())
      and (l.kind <> 'activity' or public.is_admin() or public.activity_answers_ok(l.id, auth.uid())))
  and (public.is_admin() or public.prior_lessons_done(lesson_id, auth.uid())));

-- Scenario choices
create table if not exists public.scenario_attempts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  step       integer not null,
  choice     integer not null,
  correct    boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists scenario_attempts_user_lesson on public.scenario_attempts (user_id, lesson_id);
alter table public.scenario_attempts enable row level security;
drop policy if exists "own scenarios" on public.scenario_attempts;
create policy "own scenarios" on public.scenario_attempts for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists "own scenarios write" on public.scenario_attempts;
create policy "own scenarios write" on public.scenario_attempts for insert with check (user_id = auth.uid());
grant select, insert on public.scenario_attempts to authenticated;
grant all on public.scenario_attempts to service_role;

-- Lesson-by-lesson record: add scenario steps and first-try results.
drop function if exists public.learning_detail(uuid, uuid);
create or replace function public.learning_detail(p_user uuid, p_course uuid)
returns table (module int, lesson int, lesson_title text, kind text, first_opened_at timestamptz, completed_at timestamptz,
               active_minutes numeric, video_watched_minutes numeric, video_length_minutes numeric, checkin_tries int, quiz_best int,
               scenario_steps int, scenario_first_try int)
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
    (select max(qa.score) from quiz_attempts qa where qa.user_id = p_user and qa.lesson_id = l.id),
    case when l.kind = 'scenario' then coalesce(jsonb_array_length(l.body->'steps'), 0) end,
    case when l.kind = 'scenario' then (select count(*)::int from (
        select distinct on (sa.step) sa.correct from scenario_attempts sa
        where sa.user_id = p_user and sa.lesson_id = l.id order by sa.step, sa.created_at) f where f.correct) end
  from lessons l join modules m on m.id = l.module_id
  left join lesson_time lt on lt.lesson_id = l.id and lt.user_id = p_user
  left join lesson_progress lp on lp.lesson_id = l.id and lp.user_id = p_user
  where m.course_id = p_course order by m.position, l.position;
end $$;
grant execute on function public.learning_detail(uuid, uuid) to authenticated;
