-- Command Center tab in the Business Portal.
--   social_posts:     LinkedIn and YouTube posts Claude drafts. Karen approves a whole week with one tap;
--                     Claude schedules only approved posts. Nothing is posted from here.
--   business_metrics: numbers that live outside this database (YouTube and LinkedIn stats, Amazon reviews,
--                     Search Console traffic, HeyGen credits). Logged by Karen or by Claude's weekly checks.
--   assistant_log:    token counts and cost of each Command Center chat question, for the monthly cap.
-- Admin only. No personal or financial amounts are seeded here: this file is public on GitHub.

create table if not exists public.social_posts (
  id             uuid primary key default gen_random_uuid(),
  platform       text not null check (platform in ('linkedin','youtube_short','youtube_video','youtube_community','blog','newsletter')),
  week_of        date not null,                    -- Monday of the week the post belongs to
  scheduled_for  timestamptz,                      -- planned publish time
  title          text,                             -- short label (Short title, topic)
  body           text not null default '',         -- the post text, exactly as it will go out
  first_comment  text,                             -- LinkedIn: links go here, Karen pastes it after posting
  media_url      text,                             -- Drive or storage link to the image or video
  status         text not null default 'draft' check (status in ('draft','approved','scheduled','posted','skipped')),
  approved_at    timestamptz,
  post_url       text,                             -- link once it is live
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index if not exists social_posts_week on public.social_posts (week_of, scheduled_for);

create table if not exists public.business_metrics (
  id           uuid primary key default gen_random_uuid(),
  metric       text not null,          -- e.g. youtube_subscribers, linkedin_followers, amazon_reviews, site_clicks_28d, heygen_credits_left
  value        numeric not null,
  captured_on  date not null default current_date,
  note         text,                   -- e.g. top Google searches, where the number came from
  created_at   timestamptz not null default now()
);
create index if not exists business_metrics_metric on public.business_metrics (metric, captured_on desc);

create table if not exists public.assistant_log (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  input_tokens  integer not null default 0,
  output_tokens integer not null default 0,
  cost_usd      numeric(10,5) not null default 0,
  created_at    timestamptz not null default now()
);
create index if not exists assistant_log_month on public.assistant_log (created_at);

-- Tips & Latest News: a daily tip for growing on YouTube and LinkedIn, plus real headlines on leadership
-- and workplace trends (each with its source link) that could become posts. Filled by the Command Center's
-- "Refresh" button (Claude with web search). An item is kept only if its link came back from the search.
create table if not exists public.briefing_items (
  id           uuid primary key default gen_random_uuid(),
  briefing_on  date not null default current_date,
  kind         text not null check (kind in ('tip','news')),
  title        text not null,
  summary      text,
  url          text,
  source       text,
  post_idea    text,
  created_at   timestamptz not null default now()
);
create index if not exists briefing_items_day on public.briefing_items (briefing_on desc);

-- Speaking and coaching pipeline: two more lead stages and the event date once booked.
alter table public.leads drop constraint if exists leads_status_check;
alter table public.leads add constraint leads_status_check check (status in ('new','contacted','proposal','booked','closed'));
alter table public.leads add column if not exists event_on date;

alter table public.social_posts     enable row level security;
alter table public.business_metrics enable row level security;
alter table public.assistant_log    enable row level security;
alter table public.briefing_items   enable row level security;
drop policy if exists "admin briefing items" on public.briefing_items;
create policy "admin briefing items" on public.briefing_items for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.briefing_items to authenticated;
grant all on public.briefing_items to service_role;
revoke all on public.briefing_items from anon;
drop policy if exists "admin social posts" on public.social_posts;
create policy "admin social posts" on public.social_posts for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin business metrics" on public.business_metrics;
create policy "admin business metrics" on public.business_metrics for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin reads assistant log" on public.assistant_log;
create policy "admin reads assistant log" on public.assistant_log for select using (public.is_admin());
revoke all on public.social_posts, public.business_metrics, public.assistant_log from anon;
grant select, insert, update, delete on public.social_posts     to authenticated;
grant select, insert, update, delete on public.business_metrics to authenticated;
grant select on public.assistant_log to authenticated;
grant all on public.social_posts, public.business_metrics, public.assistant_log to service_role;

-- Command Center settings (Karen, Dec 16 2026): this quarter's goal is $10,000 a month in revenue;
-- North Star is $1,000,000 in total revenue. Both can be changed in the Command Center.
-- assistant = the chat box (Claude Fable 5.2) and its monthly cap.
insert into public.settings (key, value) values
  ('command_center', '{"monthly_goal_cents": 1000000, "goal_basis": "revenue", "north_star_cents": 100000000}'::jsonb),
  ('assistant', '{"enabled": true, "monthly_limit_usd": 25}'::jsonb)
on conflict (key) do nothing;
