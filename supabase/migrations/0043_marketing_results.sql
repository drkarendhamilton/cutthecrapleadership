-- Marketing Results tab in the Business Portal (Karen's monitoring brief, Dec 19 2026).
-- Builds on what the Portal already keeps (Amazon snapshots, youtube_weekly, business_metrics, prospects, leads,
-- email_log, Bookkeeping). Adds only what was missing:
--   site_events:          cookieless counts of page visits, button clicks and video plays on the public website,
--                         with where the visitor came from. No names, emails, IP addresses or visitor ids are stored.
--   video_stats:          numbers for each video (episodes, Shorts, commercial, book ad, podcast ads, livestreams),
--                         typed in from YouTube Studio or LinkedIn. Kept per placement so paid and organic stay apart.
--   social_posts stats:   impressions and engagement for each LinkedIn post, so topics can be compared.
--   daily_updates:        two more kinds (marketing_daily, marketing_weekly, alert) and the colored signals of the day.
--   prospects:            a "completed" stage, the meeting date, and actual revenue received (kept apart from estimates).
-- Nothing here sends, posts or spends. No personal or financial data is seeded: this file is public. Safe to run twice.

create table if not exists public.site_events (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  event       text not null check (event in ('view','click','play')),
  page        text not null check (char_length(page) <= 120),
  target      text check (char_length(target) <= 60),      -- for clicks and plays: amazon_paperback, kindle, youtube, linkedin, store, download, video name
  source      text check (char_length(source) <= 40),      -- linkedin, youtube, email, google, direct, other site ...
  campaign    text check (char_length(campaign) <= 40),    -- from a tagged link, e.g. ctc2027 or bookad
  is_new      boolean                                      -- first visit from this browser (a date kept in the browser, not an id)
);
create index if not exists site_events_day on public.site_events (created_at desc);
alter table public.site_events enable row level security;
drop policy if exists "anyone can add a site event" on public.site_events;
create policy "anyone can add a site event" on public.site_events for insert to anon, authenticated with check (true);
drop policy if exists "admin reads site events" on public.site_events;
create policy "admin reads site events" on public.site_events for select using (public.is_admin());
drop policy if exists "admin clears site events" on public.site_events;
create policy "admin clears site events" on public.site_events for delete using (public.is_admin());
revoke all on public.site_events from anon;
grant insert on public.site_events to anon, authenticated;
grant select, delete on public.site_events to authenticated;
grant all on public.site_events to service_role;

create table if not exists public.video_stats (
  id            uuid primary key default gen_random_uuid(),
  video_key     text not null,                 -- YouTube id, or a short name for a LinkedIn or email placement
  title         text not null,
  category      text not null default 'other' check (category in ('episode','short','commercial','book_ad','podcast_ad','livestream','other')),
  placement     text not null default 'YouTube (organic)',   -- YouTube (organic), YouTube (paid promotion), LinkedIn, Email, Website
  url           text,
  captured_on   date not null default current_date,
  views         integer,
  watch_hours   numeric(10,1),
  avg_view_pct  numeric(5,1),                  -- audience retention: average percentage viewed
  avg_view_secs integer,
  impressions   integer,
  ctr_pct       numeric(5,2),                  -- impressions click-through rate
  likes         integer,
  comments      integer,
  shares        integer,
  subs_gained   integer,
  link_clicks   integer,                       -- only where the platform reports them (for example paid promotion clicks)
  spend_cents   integer,                       -- paid promotion only; actual amount charged
  top_source    text,                          -- plain words, e.g. "Channel pages 40%, external 30%"
  note          text,
  created_at    timestamptz not null default now(),
  unique (video_key, placement, captured_on)
);
alter table public.video_stats enable row level security;
drop policy if exists "admin video stats" on public.video_stats;
create policy "admin video stats" on public.video_stats for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.video_stats from anon;
grant select, insert, update, delete on public.video_stats to authenticated;
grant all on public.video_stats to service_role;

alter table public.social_posts add column if not exists impressions integer;
alter table public.social_posts add column if not exists reactions   integer;
alter table public.social_posts add column if not exists comments    integer;
alter table public.social_posts add column if not exists shares      integer;
alter table public.social_posts add column if not exists link_clicks integer;
alter table public.social_posts add column if not exists topic       text;      -- e.g. Complacency, Red Tape, Assumptions, Politics, Book, Podcast
alter table public.social_posts add column if not exists stats_on    date;      -- the day these numbers were read

alter table public.daily_updates drop constraint if exists daily_updates_kind_check;
alter table public.daily_updates add constraint daily_updates_kind_check check (kind in ('daily','weekly_compliance','note','marketing_daily','marketing_weekly','alert'));
alter table public.daily_updates add column if not exists signals jsonb;       -- [{area, color, text}] for the marketing summary

alter table public.prospects drop constraint if exists prospects_status_check;
alter table public.prospects add constraint prospects_status_check check (status in ('research','review','approved','contacted','replied','in_conversation','proposal','won','completed','declined','no_response','do_not_contact'));
alter table public.prospects add column if not exists meeting_on    date;
alter table public.prospects add column if not exists revenue_cents integer;   -- actual money received. Never an estimate.

-- Daily totals of website counts, for the Marketing Results tab (admin only, through the table's own rules).
create or replace view public.site_events_daily with (security_invoker = true) as
select (created_at at time zone 'America/Chicago')::date as day, event, page, target, source, campaign, is_new, count(*)::int as n
from public.site_events group by 1, 2, 3, 4, 5, 6, 7;
revoke all on public.site_events_daily from anon;
grant select on public.site_events_daily to authenticated;
