-- ============================================================
-- 0005 EMAIL: website leads, subscribers, newsletters, send log
-- Safe to run once in Supabase > SQL Editor.
-- ============================================================

-- Sender settings (editable in the Business Portal > Email)
insert into public.settings (key, value) values
  ('email', jsonb_build_object(
     'from_name',  'Dr. Karen Hamilton',
     'from_email', 'info@cutthecrapleadership.com',
     'reply_to',   'info@cutthecrapleadership.com',
     'alert_to',   'info@cutthecrapleadership.com',
     'address',    'Cut the Crap Leadership, 6339 Charlotte Pike, Unit #D387, Nashville, TN 37209'))
on conflict (key) do nothing;

-- Every form on the website lands here (speaking, coaching, book clubs, ...)
create table if not exists public.leads (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  kind         text not null,                 -- "Speaking Inquiry", "Early Reader Sign-up", ...
  name         text,
  email        text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  organization text,
  newsletter   boolean not null default false,
  details      jsonb not null default '{}'::jsonb,
  status       text not null default 'new' check (status in ('new','contacted','closed')),
  notified_at  timestamptz
);
alter table public.leads enable row level security;
create policy "submit lead" on public.leads for insert to anon, authenticated
  with check (status = 'new' and notified_at is null);
create policy "admin leads" on public.leads for all using (public.is_admin()) with check (public.is_admin());
grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;
grant all on public.leads to service_role;

alter table public.bulk_requests add column if not exists notified_at timestamptz;

-- Mailing list
create table if not exists public.subscribers (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  email           text not null unique,
  name            text,
  source          text,
  status          text not null default 'subscribed'
                  check (status in ('subscribed','unsubscribed','bounced','complained')),
  token           uuid not null default gen_random_uuid() unique,  -- for unsubscribe links
  unsubscribed_at timestamptz
);
alter table public.subscribers enable row level security;
create policy "admin subscribers" on public.subscribers for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.subscribers to authenticated;
grant all on public.subscribers to service_role;

-- A lead who ticked "send me Karen's notes" joins the list (never re-subscribes someone who left)
create or replace function public.lead_to_subscriber() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.newsletter then
    insert into public.subscribers (email, name, source)
    values (lower(trim(new.email)), new.name, new.kind)
    on conflict (email) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists lead_to_subscriber on public.leads;
create trigger lead_to_subscriber after insert on public.leads
  for each row execute function public.lead_to_subscriber();

-- Newsletters
create table if not exists public.campaigns (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  subject     text not null,
  preheader   text,
  body        text not null default '',     -- simple formatting, turned into branded HTML when sent
  status      text not null default 'draft' check (status in ('draft','sending','sent')),
  sent_at     timestamptz,
  sent_count  integer not null default 0
);
alter table public.campaigns enable row level security;
create policy "admin campaigns" on public.campaigns for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.campaigns to authenticated;
grant all on public.campaigns to service_role;

-- Every email the system sends
create table if not exists public.email_log (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  to_email       text not null,
  subject        text,
  kind           text not null,          -- alert | welcome | campaign | test
  campaign_id    uuid references public.campaigns(id) on delete set null,
  ses_message_id text,
  status         text not null default 'sent',   -- sent | failed | bounced | complained
  error          text
);
create unique index if not exists email_log_one_per_campaign
  on public.email_log (campaign_id, to_email) where campaign_id is not null and status = 'sent';
alter table public.email_log enable row level security;
create policy "admin email log" on public.email_log for select using (public.is_admin());
grant select on public.email_log to authenticated;
grant all on public.email_log to service_role;
