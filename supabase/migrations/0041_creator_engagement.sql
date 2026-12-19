-- Creator Engagement Tracker tab in the Business Portal.
--   creator_engagement:     one row per leadership creator / channel Dr. K is building a relationship with.
--   creator_engagement_log: what happened or is planned (subscribed, watched, comment, creator response, LinkedIn, note).
-- Admin only. Kept apart from subscribers: nothing here is ever emailed or added to a mailing list.

create table if not exists public.creator_engagement (
  id                 uuid primary key default gen_random_uuid(),
  creator_name       text not null,
  channel_name       text,
  channel_url        text,
  subscribers        integer,                 -- the creator's subscriber count when last checked
  subscribers_as_of  date,
  subscribed_on      date,                    -- when Dr. K subscribed
  linkedin_connected_on date,
  linkedin_url       text,
  relationship       text not null default 'new' check (relationship in ('new','watching','engaging','in_conversation','collaborating','paused')),
  collaboration      text,                    -- collaboration opportunities, plain words
  guest_potential    text not null default 'unknown' check (guest_potential in ('unknown','possible','strong','not_a_fit')),
  follow_up_on       date,
  follow_up_note     text,
  audience_notes     text,                    -- subscriber growth and audience engagement notes
  notes              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table if not exists public.creator_engagement_log (
  id           uuid primary key default gen_random_uuid(),
  creator_id   uuid not null references public.creator_engagement(id) on delete cascade,
  happened_on  date not null default current_date,
  kind         text not null check (kind in ('subscribed','watched','comment','response','linkedin','note')),
  status       text not null default 'done' check (status in ('planned','done')),
  video_title  text,
  video_url    text,
  detail       text,                          -- the comment posted, the creator's reply, or a note
  created_at   timestamptz not null default now()
);
create index if not exists creator_engagement_log_creator on public.creator_engagement_log (creator_id, happened_on desc);

alter table public.creator_engagement     enable row level security;
alter table public.creator_engagement_log enable row level security;
drop policy if exists "admin creator engagement" on public.creator_engagement;
create policy "admin creator engagement" on public.creator_engagement for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin creator engagement log" on public.creator_engagement_log;
create policy "admin creator engagement log" on public.creator_engagement_log for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.creator_engagement     to authenticated;
grant select, insert, update, delete on public.creator_engagement_log to authenticated;

-- Starting list: Dr. K's engagement schedule as of Dec 19, 2026. Seeded once.
do $$
declare ramona uuid; mike uuid; ryan uuid;
begin
  if exists (select 1 from public.creator_engagement) then return; end if;
  insert into public.creator_engagement (creator_name, channel_name, channel_url, subscribers, subscribers_as_of, subscribed_on, relationship, follow_up_on, follow_up_note)
    values ('Ramona Shaw', 'The Manager Track with Ramona Shaw', 'https://www.youtube.com/@ramonashawleadership', 974, date '2026-12-19', date '2026-12-19', 'engaging', date '2026-12-23', 'Next scheduled engagement: her promotion episode')
    returning id into ramona;
  insert into public.creator_engagement (creator_name, channel_name, channel_url, subscribers, subscribers_as_of, relationship, follow_up_on, follow_up_note)
    values ('Mike Ashie', 'Leadership with Mike', 'https://www.youtube.com/@LeadershipwithMike', 70600, date '2026-12-19', 'new', date '2026-12-20', 'Scheduled engagement day')
    returning id into mike;
  insert into public.creator_engagement (creator_name, channel_name, channel_url, subscribers, subscribers_as_of, relationship, follow_up_on, follow_up_note)
    values ('Ryan Hawk', 'Ryan Hawk (The Learning Leader Show)', 'https://www.youtube.com/@RyanHawk', 22200, date '2026-12-19', 'new', date '2026-12-21', 'Scheduled engagement day')
    returning id into ryan;
  insert into public.creator_engagement_log (creator_id, happened_on, kind, status, video_title, detail) values
    (ramona, date '2026-12-19', 'subscribed', 'done',    null, 'Subscribed and watching her leadership content.'),
    (ramona, date '2026-12-19', 'watched',    'done',    null, 'Watched one of her videos.'),
    (ramona, date '2026-12-19', 'comment',    'done',    null, 'YouTube comment posted. Creator response pending. No outreach. Stage: initial organic engagement.'),
    (mike,   date '2026-12-20', 'watched',    'planned', null, 'Scheduled engagement day.'),
    (ryan,   date '2026-12-21', 'watched',    'planned', null, 'Scheduled engagement day.'),
    (ramona, date '2026-12-23', 'watched',    'planned', 'Promotion episode', null),
    (ramona, date '2026-12-26', 'watched',    'planned', 'Workplace gossip episode', null);
end $$;

-- Weekly YouTube performance comparison (read from YouTube Studio each Monday).
create table if not exists public.youtube_weekly (
  id                uuid primary key default gen_random_uuid(),
  week_ending       date not null unique,
  period_days       integer not null default 7,    -- 28 for the starting baseline, 7 for weekly rows
  subscribers       integer,                       -- total subscribers on that day
  views             integer,
  watch_hours       numeric(10,1),
  returning_viewers integer,
  retention_pct     numeric(5,1),                  -- average percentage viewed
  traffic_sources   text,                          -- plain words, e.g. "Search 12%, Suggested 8%"
  creator_engagement text,                         -- comments posted, replies, new connections that week
  collaboration     text,                          -- potential collaboration opportunities
  what_it_changes   text,                          -- what the numbers change for episodes, Shorts, titles, thumbnails, timing
  created_at        timestamptz not null default now()
);
alter table public.youtube_weekly enable row level security;
drop policy if exists "admin youtube weekly" on public.youtube_weekly;
create policy "admin youtube weekly" on public.youtube_weekly for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.youtube_weekly to authenticated;

-- Starting baseline, read from YouTube Studio on Dec 19, 2026 (28 days ending Dec 18).
insert into public.youtube_weekly (week_ending, period_days, subscribers, views, watch_hours, traffic_sources, creator_engagement, what_it_changes)
values (date '2026-12-19', 28, 11, 83, 0.9, 'Channel pages 23%, playlists 23%, external 16%. Almost none from search or suggested yet.',
  'Subscribed to Ramona Shaw, watched a video and posted a first comment. Response pending.', 'Starting point. Every later week is compared with this.')
on conflict (week_ending) do nothing;
