-- Clara (website helper) question log: every question typed, what she answered, and the page.
create table if not exists public.chat_log (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  question   text not null check (char_length(question) between 1 and 500),
  topic      text check (char_length(topic) <= 60),
  answered   boolean not null default true,
  page       text check (char_length(page) <= 200),
  session    text check (char_length(session) <= 40)
);
alter table public.chat_log enable row level security;
drop policy if exists "log chat" on public.chat_log;
create policy "log chat" on public.chat_log for insert to anon, authenticated with check (true);
drop policy if exists "admin chat" on public.chat_log;
create policy "admin chat" on public.chat_log for all using (public.is_admin()) with check (public.is_admin());
create index if not exists chat_log_created on public.chat_log (created_at desc);
-- Keep it lean: drop entries older than 18 months.
select cron.schedule('chat-log-cleanup', '41 3 * * 0', $$delete from public.chat_log where created_at < now() - interval '18 months'$$);
select 'ok';
-- Table privileges (RLS still decides who sees what).
grant insert on public.chat_log to anon, authenticated;
grant select, update, delete on public.chat_log to authenticated;
