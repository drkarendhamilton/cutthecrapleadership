-- Media Studio tab in the Business Portal (Sprint 1: spending controls, episode workspace, asset vault).
--   studio_providers: the AI video and voice services, each with a monthly spending limit Karen sets.
--   studio_jobs:      every paid generation, estimated before it runs. A job cannot be approved
--                     when it would pass the provider's limit or the overall monthly budget, and
--                     the same job cannot be paid for twice. Only an admin can approve a job.
--   studio_episodes / studio_scenes: scripts and shot lists; each scene is approved or sent back by itself.
--   studio_assets:    an index of approved looks, logos, footage and music. It links to Google Drive;
--                     no files are stored or moved here.
-- Admin only. Nothing here calls a provider or spends money: no provider is connected yet.
-- No personal or financial amounts are seeded: this file is public on GitHub. Limits start at $0.

create table if not exists public.studio_providers (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null unique,
  monthly_limit_cents  integer not null default 0 check (monthly_limit_cents >= 0),   -- 0 = no spending allowed
  billing              text,                                                          -- how it charges, in plain words
  notes                text,
  created_at           timestamptz not null default now()
);

create table if not exists public.studio_episodes (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  format      text not null default 'cinematic' check (format in ('cinematic','prerecorded','live','short','promo')),
  status      text not null default 'idea' check (status in ('idea','script','production','review','approved','scheduled','published')),
  air_on      date,
  objectives  text,
  script      text,
  video_url   text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.studio_scenes (
  id          uuid primary key default gen_random_uuid(),
  episode_id  uuid not null references public.studio_episodes(id) on delete cascade,
  position    integer not null default 1,
  camera      text not null default 'B' check (camera in ('A','B','C','D','E')),   -- A wide, B medium, C close-up, D side, E cafe activity
  seconds     numeric(6,1),
  look        text,          -- wardrobe / approved look
  props       text,
  line        text,          -- what is said
  direction   text,          -- delivery, movement, sound
  status      text not null default 'draft' check (status in ('draft','approved','redo')),
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists studio_scenes_episode on public.studio_scenes (episode_id, position);

create table if not exists public.studio_jobs (
  id            uuid primary key default gen_random_uuid(),
  provider_id   uuid not null references public.studio_providers(id),
  episode_id    uuid references public.studio_episodes(id) on delete set null,
  scene_id      uuid references public.studio_scenes(id) on delete set null,
  model         text,
  purpose       text not null,                 -- what it makes, in plain words
  est_cents     integer not null check (est_cents >= 0),
  actual_cents  integer check (actual_cents >= 0),
  status        text not null default 'requested' check (status in ('requested','approved','running','done','failed','cancelled')),
  input_hash    text,                          -- same script + look + settings = same hash
  output_url    text,
  approved_at   timestamptz,
  approved_by   uuid references auth.users(id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists studio_jobs_month on public.studio_jobs (created_at);
-- A job that is approved, running or done blocks a second copy of itself.
create unique index if not exists studio_jobs_no_duplicates on public.studio_jobs (input_hash)
  where input_hash is not null and status in ('approved','running','done');

create table if not exists public.studio_assets (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null default 'other' check (kind in ('look','photo','voice','character','set','logo','graphic','footage','b-roll','music','sound','document','template','other')),
  name        text not null,
  url         text,                            -- Google Drive or storage link
  status      text not null default 'approved' check (status in ('approved','reference','retired')),
  tags        text,
  notes       text,
  created_at  timestamptz not null default now()
);

-- The calendar: a post can belong to an episode.
alter table public.social_posts add column if not exists episode_id uuid references public.studio_episodes(id) on delete set null;

-- The spending gate. Money counts against the month (Central time) the job was created in. A job that is
-- approved or running counts at its estimate, so charges that arrive late are already reserved.
create or replace function public.studio_job_gate() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  month_start     timestamptz := date_trunc('month', now() at time zone 'America/Chicago') at time zone 'America/Chicago';
  this_cost       integer := coalesce(new.actual_cents, new.est_cents);
  provider_limit  integer;
  provider_name   text;
  overall_limit   integer;
  provider_spent  integer;
  overall_spent   integer;
begin
  new.updated_at := now();
  if tg_op = 'INSERT' and new.status <> 'requested' then
    raise exception 'A new job starts as requested. It is approved as a separate step.';
  end if;
  if tg_op = 'UPDATE' and new.status in ('running','done') and old.status not in ('approved','running','done') then
    raise exception 'This job has not been approved.';
  end if;
  if tg_op = 'UPDATE' and new.status = 'approved' and old.status is distinct from 'approved' then
    if not public.is_admin() then raise exception 'Only the owner can approve a paid job.'; end if;
    new.approved_at := now(); new.approved_by := auth.uid();
  end if;
  -- The budget is checked when a job is approved, or when an approved job's estimate goes up. Recording
  -- what a finished job really cost is never refused: the ledger has to stay true, and an overrun then
  -- blocks the next approval.
  if new.status = 'approved' and (old.status is distinct from 'approved' or new.est_cents > old.est_cents) then
    select monthly_limit_cents, name into provider_limit, provider_name from public.studio_providers where id = new.provider_id;
    select coalesce((value->>'monthly_budget_cents')::integer, 0) into overall_limit from public.settings where key = 'media_studio';
    select coalesce(sum(coalesce(j.actual_cents, j.est_cents)) filter (where j.provider_id = new.provider_id), 0),
           coalesce(sum(coalesce(j.actual_cents, j.est_cents)), 0)
      into provider_spent, overall_spent
      from public.studio_jobs j
     where j.id <> new.id and j.status in ('approved','running','done') and j.created_at >= month_start;
    if provider_spent + this_cost > coalesce(provider_limit, 0) then
      raise exception 'Over the monthly limit for %: $% already committed plus $% for this job is more than the $% limit.',
        provider_name, to_char(provider_spent / 100.0, 'FM999990.00'), to_char(this_cost / 100.0, 'FM999990.00'), to_char(coalesce(provider_limit, 0) / 100.0, 'FM999990.00');
    end if;
    if overall_spent + this_cost > coalesce(overall_limit, 0) then
      raise exception 'Over the monthly Media Studio budget: $% already committed plus $% for this job is more than the $% budget.',
        to_char(overall_spent / 100.0, 'FM999990.00'), to_char(this_cost / 100.0, 'FM999990.00'), to_char(coalesce(overall_limit, 0) / 100.0, 'FM999990.00');
    end if;
  end if;
  return new;
end $$;
drop trigger if exists studio_job_gate on public.studio_jobs;
create trigger studio_job_gate before insert or update on public.studio_jobs
  for each row execute function public.studio_job_gate();

alter table public.studio_providers enable row level security;
alter table public.studio_episodes  enable row level security;
alter table public.studio_scenes    enable row level security;
alter table public.studio_jobs      enable row level security;
alter table public.studio_assets    enable row level security;
drop policy if exists "admin studio providers" on public.studio_providers;
create policy "admin studio providers" on public.studio_providers for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin studio episodes" on public.studio_episodes;
create policy "admin studio episodes" on public.studio_episodes for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin studio scenes" on public.studio_scenes;
create policy "admin studio scenes" on public.studio_scenes for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin studio jobs" on public.studio_jobs;
create policy "admin studio jobs" on public.studio_jobs for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin studio assets" on public.studio_assets;
create policy "admin studio assets" on public.studio_assets for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.studio_providers, public.studio_episodes, public.studio_scenes, public.studio_jobs, public.studio_assets from anon;
grant select, insert, update, delete on public.studio_providers, public.studio_episodes, public.studio_scenes, public.studio_jobs, public.studio_assets to authenticated;
grant all on public.studio_providers, public.studio_episodes, public.studio_scenes, public.studio_jobs, public.studio_assets to service_role;

-- The services the plan compares. Every limit starts at $0, so nothing can be approved until Karen sets one.
insert into public.studio_providers (name, billing) values
  ('HeyGen',     'Plan credits in the web app; the API is a separate prepaid balance'),
  ('Google Veo', 'Pay per second of video'),
  ('Runway',     'Pay per second of video'),
  ('ElevenLabs', 'Monthly plan or pay per minute of audio')
on conflict (name) do nothing;

-- Overall monthly Media Studio budget starts at $0.
insert into public.settings (key, value) values ('media_studio', '{"monthly_budget_cents": 0}'::jsonb)
on conflict (key) do nothing;

-- Karen, Dec 17 2026: the monthly revenue goal starts at $3,000 and is raised as it is reached.
update public.settings set value = jsonb_set(value, '{monthly_goal_cents}', '300000'::jsonb) where key = 'command_center';
