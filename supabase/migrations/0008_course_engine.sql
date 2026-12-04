-- ============================================================
-- 0008 COURSE ENGINE: graded quizzes, saved activities, certificates
-- Quiz answers live in quiz_keys, which students can never read.
-- Quizzes are graded on the server by submit_quiz().
-- ============================================================

create table if not exists public.quiz_keys (
  lesson_id uuid primary key references public.lessons(id) on delete cascade,
  key       jsonb not null            -- {"answers":[1,0,...], "explain":["...", ...]}
);
alter table public.quiz_keys enable row level security;
create policy "admin quiz keys" on public.quiz_keys for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.quiz_keys to authenticated;
grant all on public.quiz_keys to service_role;

create table if not exists public.quiz_attempts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  score      integer not null,
  passed     boolean not null,
  answers    jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.quiz_attempts enable row level security;
create policy "own attempts" on public.quiz_attempts for select using (user_id = auth.uid() or public.is_admin());
grant select on public.quiz_attempts to authenticated;
grant all on public.quiz_attempts to service_role;

-- Students' saved answers on activity lessons (e.g. their Coasting Audit)
create table if not exists public.activity_responses (
  user_id    uuid not null references auth.users(id) on delete cascade,
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
alter table public.activity_responses enable row level security;
create policy "own activity" on public.activity_responses for all
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid());
grant select, insert, update on public.activity_responses to authenticated;
grant all on public.activity_responses to service_role;

-- Students may mark non-quiz lessons complete themselves, only for courses they own.
-- Quiz completion is written only by submit_quiz().
drop policy if exists "own progress write" on public.lesson_progress;
create policy "own progress write" on public.lesson_progress for insert with check (
  user_id = auth.uid() and exists (
    select 1 from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
    where l.id = lesson_id and l.kind <> 'quiz' and (public.has_access(c.product_id) or public.is_admin())));

-- Grade a quiz on the server.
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

-- Certificates
create table if not exists public.certificates (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  course_id  uuid not null references public.courses(id) on delete cascade,
  full_name  text not null,
  hours      numeric(5,2),
  issued_at  timestamptz not null default now(),
  unique (user_id, course_id)
);
alter table public.certificates enable row level security;
create policy "own certificates" on public.certificates for select using (user_id = auth.uid() or public.is_admin());
grant select on public.certificates to authenticated;
grant all on public.certificates to service_role;

-- Issue a certificate when every lesson is complete and every quiz is passed.
create or replace function public.claim_certificate(p_course uuid, p_name text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_id uuid; v_missing int; v_product uuid; v_hours numeric;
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
  if coalesce(trim(p_name), '') = '' then raise exception 'Please enter your name as it should appear.'; end if;
  insert into certificates (user_id, course_id, full_name, hours) values (v_uid, p_course, left(trim(p_name), 120), v_hours) returning id into v_id;
  return v_id;
end $$;
grant execute on function public.claim_certificate(uuid, text) to authenticated;

-- Anyone with a certificate link can verify it.
create or replace function public.verify_certificate(p_id uuid)
returns table (full_name text, course_title text, hours numeric, issued_at timestamptz)
language sql security definer set search_path = public stable as $$
  select ce.full_name, co.title, ce.hours, ce.issued_at from certificates ce join courses co on co.id = ce.course_id where ce.id = p_id;
$$;
grant execute on function public.verify_certificate(uuid) to anon, authenticated;

-- Certificate signer (editable in Settings)
insert into public.settings (key, value) values
  ('certificate', jsonb_build_object('signer', 'Dr. Karen D. Hamilton, DSL', 'title', 'Founder, Cut the Crap Leadership™ Academy', 'signature_url', ''))
on conflict (key) do nothing;
drop policy if exists "public certificate settings" on public.settings;
create policy "public certificate settings" on public.settings for select using (key = 'certificate');
