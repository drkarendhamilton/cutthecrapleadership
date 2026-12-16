-- 0033: AI coaching feedback on "Your Turn" worksheets (edge function: coach).
-- Only the date, student, lesson and token cost are logged, for the monthly cap.
-- The student's answers and the feedback text are never stored here.
create table if not exists public.ai_feedback_log (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  input_tokens  integer not null default 0,
  output_tokens integer not null default 0,
  cost_usd      numeric(10,5) not null default 0,
  created_at    timestamptz not null default now()
);
create index if not exists ai_feedback_log_month on public.ai_feedback_log (created_at);
create index if not exists ai_feedback_log_user_lesson on public.ai_feedback_log (user_id, lesson_id);
alter table public.ai_feedback_log enable row level security;
drop policy if exists "admin reads feedback log" on public.ai_feedback_log;
create policy "admin reads feedback log" on public.ai_feedback_log for select using (public.is_admin());
grant select on public.ai_feedback_log to authenticated;
grant all on public.ai_feedback_log to service_role;

-- Monthly cap (US$) and requests per student per worksheet. Change in Portal or here.
insert into public.settings (key, value) values ('ai_feedback', '{"enabled": true, "monthly_limit_usd": 20, "per_lesson": 3}'::jsonb)
on conflict (key) do nothing;
