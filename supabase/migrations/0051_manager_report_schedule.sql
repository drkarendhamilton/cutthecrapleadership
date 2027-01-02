-- 0051: each manager chooses how often the team progress email comes: daily, weekly, every two weeks, or not at all (January 2027).
-- The email function must be deployed with this one: until then managers keep the usual schedule. Safe to run more than once.
alter table public.profiles add column if not exists team_report_every smallint;
alter table public.profiles drop constraint if exists profiles_team_report_every_check;
alter table public.profiles add constraint profiles_team_report_every_check check (team_report_every is null or team_report_every in (1, 7, 14));

create or replace function public.my_team_report_schedule()
returns table (off boolean, every_days int)
language sql stable security definer set search_path = public as $$
  select p.team_report_off, coalesce(p.team_report_every::int,
    (select (s.value->>'every_days')::int from settings s where s.key = 'team_reports'), 14)
  from profiles p where p.id = auth.uid();
$$;
revoke all on function public.my_team_report_schedule() from public, anon;
grant execute on function public.my_team_report_schedule() to authenticated;

-- 0 = no emails. Anything else must be 1, 7 or 14.
create or replace function public.set_my_team_report_schedule(p_days int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please sign in first.'; end if;
  if p_days is null or p_days not in (0, 1, 7, 14) then raise exception 'Choose daily, weekly, every two weeks or no emails.'; end if;
  update profiles set team_report_off = (p_days = 0),
    team_report_every = case when p_days = 0 then team_report_every else p_days end where id = auth.uid();
end $$;
revoke all on function public.set_my_team_report_schedule(int) from public, anon;
grant execute on function public.set_my_team_report_schedule(int) to authenticated;

-- Same list as 0035, plus the manager's own choice (null = use the setting).
drop function if exists public.team_report_recipients();
create function public.team_report_recipients()
returns table (user_id uuid, email text, full_name text, team_id uuid, team_name text, org_name text,
               last_at timestamptz, token uuid, every_days int)
language sql stable security definer set search_path = public as $$
  select p.id, p.email, p.full_name, t.id, t.name, o.name, p.team_report_last_at, p.reminder_token, p.team_report_every::int
    from team_members tm join profiles p on p.id = tm.user_id
    join teams t on t.id = tm.team_id join organizations o on o.id = t.org_id
   where tm.role = 'manager' and not p.team_report_off
     and not exists (select 1 from email_suppressions s where s.email = lower(p.email))
     and exists (select 1 from team_members x where x.team_id = t.id and x.role = 'member')
   order by p.email, o.name, t.name;
$$;
revoke all on function public.team_report_recipients() from public, anon, authenticated;
grant execute on function public.team_report_recipients() to service_role;

-- Every day at 14:30 UTC (8:30 AM Central in winter). The email function sends weekly and two-week reports on Mondays only.
select cron.unschedule('team-reports') where exists (select 1 from cron.job where jobname = 'team-reports');
select cron.schedule('team-reports', '30 14 * * *', $cron$
  select net.http_post(
    url := 'https://ytmaramqllpwwroqzbkc.supabase.co/functions/v1/email',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-drip-secret', (select value from public.private_config where key = 'drip_secret')),
    body := '{"action":"team_reports"}'::jsonb);
$cron$);

-- Lessons finished by a team each week, for the chart on My Team. Team totals only, no names.
create or replace function public.team_weekly_lessons(p_team uuid, p_weeks int default 12)
returns table (week date, lessons int)
language plpgsql stable security definer set search_path = public as $$
declare v_this date := date_trunc('week', now() at time zone 'America/Chicago')::date; v_n int := least(greatest(coalesce(p_weeks, 12), 1), 26);
begin
  if not is_admin() and not exists (select 1 from team_members x where x.team_id = p_team and x.user_id = auth.uid() and x.role = 'manager') then
    raise exception 'You can only see reports for teams you manage.';
  end if;
  return query
  select w.d::date, (select count(*)::int from lesson_progress lp join team_members tm on tm.user_id = lp.user_id and tm.team_id = p_team
      where date_trunc('week', lp.completed_at at time zone 'America/Chicago')::date = w.d::date)
  from generate_series(v_this - 7 * (v_n - 1), v_this, interval '7 days') w(d) order by 1;
end $$;
revoke all on function public.team_weekly_lessons(uuid, int) from public, anon;
grant execute on function public.team_weekly_lessons(uuid, int) to authenticated;
