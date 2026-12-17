-- Consent ("Shall I save you a seat?") for imported contacts, preferences, and a consent record (Karen, Dec 17 2026).
-- Safe to run more than once. Existing subscribers and unsubscribe records are left exactly as they are.

-- "pending" = imported contact who has been (or will be) invited once and has not answered. Never receives newsletters.
alter table public.subscribers drop constraint if exists subscribers_status_check;
alter table public.subscribers add constraint subscribers_status_check
  check (status in ('subscribed','pending','unsubscribed','bounced','complained'));

alter table public.subscribers add column if not exists contact_type text not null default 'subscriber';
alter table public.subscribers drop constraint if exists subscribers_contact_type_check;
alter table public.subscribers add constraint subscribers_contact_type_check
  check (contact_type in ('subscriber','professional','podcast_guest'));
alter table public.subscribers add column if not exists prefs jsonb not null default '{"notes": true, "updates": true, "podcast": true}'::jsonb;
alter table public.subscribers add column if not exists consent_at  timestamptz;   -- when they pressed "Yes, Save Me a Seat!" (or joined on the website)
alter table public.subscribers add column if not exists invited_at  timestamptz;   -- when the one consent invitation was sent
alter table public.subscribers add column if not exists declined_at timestamptz;   -- when they pressed "No, Thank You"
alter table public.subscribers add column if not exists context     text;          -- private note on how Karen knows them (never shown to them)

-- People who joined on the website consented when they joined.
update public.subscribers set consent_at = created_at where consent_at is null and status = 'subscribed';

-- What each newsletter is about, so preferences can be honored: notes | updates | podcast
alter table public.campaigns add column if not exists topic text not null default 'notes';

-- One line per consent action: invited, confirmed, preferences, declined, unsubscribed, resubscribed.
create table if not exists public.subscriber_events (
  id            bigint generated always as identity primary key,
  at            timestamptz not null default now(),
  subscriber_id uuid references public.subscribers(id) on delete set null,
  email         text not null,
  event         text not null,
  detail        jsonb not null default '{}'::jsonb
);
create index if not exists subscriber_events_sub on public.subscriber_events (subscriber_id, at desc);
alter table public.subscriber_events enable row level security;
drop policy if exists "admin subscriber events" on public.subscriber_events;
create policy "admin subscriber events" on public.subscriber_events for select using (public.is_admin());
grant select on public.subscriber_events to authenticated;
grant all on public.subscriber_events to service_role;

select status, contact_type, count(*) from public.subscribers group by 1, 2 order by 1, 2;

-- A pending contact who signs up on the website has now asked to join: that is their consent. Someone who left stays out.
create or replace function public.lead_to_subscriber() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.newsletter then
    insert into public.subscribers (email, name, source, consent_at)
    values (lower(trim(new.email)), new.name, new.kind, now())
    on conflict (email) do update set status = 'subscribed', consent_at = now(), welcome_step = greatest(public.subscribers.welcome_step, 1)
      where public.subscribers.status = 'pending';
  end if;
  return new;
end $$;
