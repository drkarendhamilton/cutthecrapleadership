-- 0035: "Come back" course reminders, and a weekly team progress report for managers.
-- Karen (Dec 16): students who haven't been in their course for a while get a friendly reminder
-- email, and they can always turn reminders off.
--   Who:   students with an active course they haven't finished (no certificate yet).
--   When:  after 5, 14 and 30 days (Karen OK Dec 16) with no Academy activity (days are editable in the Portal).
--          At most three reminders, then nothing more until the student comes back.
--          Any activity (opening the Academy, a lesson, a quiz) resets the count.
--   Limit: at most 20 reminder emails a day (keeps the site well under Resend's 100 a day).
--   Opt out: link in every reminder (one click, no sign-in) or the switch on My Dashboard.
-- On from the start (Karen Dec 16: "make everything live now"); switch in Portal > Email Marketing.
-- Safe to run more than once.

alter table public.profiles add column if not exists reminders_off   boolean not null default false;
alter table public.profiles add column if not exists reminders_off_at timestamptz;
alter table public.profiles add column if not exists reminder_token  uuid not null default gen_random_uuid();
alter table public.profiles add column if not exists reminder_step   integer not null default 0;
alter table public.profiles add column if not exists reminder_last_at timestamptz;
create unique index if not exists profiles_reminder_token on public.profiles (reminder_token);

-- Students can read and change only their own reminder choice (the other columns stay server-side).
create or replace function public.my_reminders() returns boolean
language sql stable security definer set search_path = public as $$
  select not coalesce((select reminders_off from profiles where id = auth.uid()), false);
$$;
grant execute on function public.my_reminders() to authenticated;

create or replace function public.set_my_reminders(p_on boolean) returns boolean
language sql security definer set search_path = public as $$
  update profiles set reminders_off = not p_on, reminders_off_at = case when p_on then null else now() end
   where id = auth.uid()
  returning not reminders_off;
$$;
grant execute on function public.set_my_reminders(boolean) to authenticated;

-- Last time each student did anything in the Academy.
create or replace function public.student_last_active(p_user uuid) returns timestamptz
language sql stable security definer set search_path = public, auth as $$
  select greatest(
    (select seen_at from academy_seats where user_id = p_user),
    (select max(last_active_at) from lesson_time where user_id = p_user),
    (select max(completed_at) from lesson_progress where user_id = p_user),
    (select last_sign_in_at from auth.users where id = p_user),
    (select max(granted_at) from entitlements where user_id = p_user and active));
$$;
revoke all on function public.student_last_active(uuid) from public, anon, authenticated;
grant execute on function public.student_last_active(uuid) to service_role;

-- Everyone who could get a reminder now: one row per student, for the unfinished course
-- they worked in most recently. Used by the daily job and by the Portal's "who's due" list.
create or replace function public.course_reminder_candidates()
returns table (user_id uuid, email text, full_name text, course_title text, course_slug text,
               lessons_done integer, lessons_total integer, next_lesson text, next_minutes integer, last_active timestamptz,
               days_away integer, reminder_step integer, reminder_last_at timestamptz, token uuid)
language sql stable security definer set search_path = public, auth as $$
  with access as (   -- courses each student can open right now (direct purchase, bundle/program, membership)
    select distinct e.user_id, c.id as course_id
      from entitlements e
      join courses c on c.status = 'published'
       and (c.product_id = e.product_id
            or c.product_id in (select g.granted_product_id from product_grants g where g.product_id = e.product_id))
     where e.active and (e.expires_at is null or e.expires_at > now())
  ), open_courses as (
    select a.user_id, c.id as course_id, c.title, c.slug,
      (select count(*) from lessons l join modules m on m.id = l.module_id where m.course_id = c.id)::int as total,
      (select count(*) from lesson_progress p join lessons l on l.id = p.lesson_id join modules m on m.id = l.module_id
        where m.course_id = c.id and p.user_id = a.user_id)::int as done,
      (select max(greatest(t.last_active_at, coalesce(p.completed_at, t.last_active_at)))
         from lessons l join modules m on m.id = l.module_id
         left join lesson_time t on t.lesson_id = l.id and t.user_id = a.user_id
         left join lesson_progress p on p.lesson_id = l.id and p.user_id = a.user_id
        where m.course_id = c.id) as touched,
      (select l.title from lessons l join modules m on m.id = l.module_id
        where m.course_id = c.id
          and not exists (select 1 from lesson_progress p where p.lesson_id = l.id and p.user_id = a.user_id)
        order by m.position, l.position limit 1) as next_lesson,
      (select l.minutes from lessons l join modules m on m.id = l.module_id
        where m.course_id = c.id
          and not exists (select 1 from lesson_progress p where p.lesson_id = l.id and p.user_id = a.user_id)
        order by m.position, l.position limit 1) as next_minutes
      from access a join courses c on c.id = a.course_id
     where not exists (select 1 from certificates ce where ce.user_id = a.user_id and ce.course_id = c.id)
  ), pick as (
    select distinct on (o.user_id) o.*
      from open_courses o
     where o.next_lesson is not null
     order by o.user_id, o.touched desc nulls last, o.title
  )
  select pr.id, pr.email, pr.full_name, k.title, k.slug, k.done, k.total, k.next_lesson, k.next_minutes,
         public.student_last_active(pr.id),
         floor(extract(epoch from now() - public.student_last_active(pr.id)) / 86400)::int,
         pr.reminder_step, pr.reminder_last_at, pr.reminder_token
    from pick k
    join profiles pr on pr.id = k.user_id
   where not pr.reminders_off
     and pr.role <> 'admin'
     and not exists (select 1 from email_suppressions s where s.email = lower(pr.email));
$$;
revoke all on function public.course_reminder_candidates() from public, anon, authenticated;
grant execute on function public.course_reminder_candidates() to service_role;

-- Portal list (admin only): who is away and where they stand.
create or replace function public.course_reminder_report()
returns table (email text, full_name text, course_title text, lessons_done integer, lessons_total integer,
               days_away integer, reminder_step integer, reminder_last_at timestamptz)
language sql stable security definer set search_path = public as $$
  select email, full_name, course_title, lessons_done, lessons_total, days_away, reminder_step, reminder_last_at
    from public.course_reminder_candidates()
   where public.is_admin() and days_away >= 5
   order by days_away desc;
$$;
grant execute on function public.course_reminder_report() to authenticated;

-- Admin: how many students have turned reminders off.
create or replace function public.course_reminder_optouts() returns integer
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then (select count(*)::int from profiles where reminders_off) end;
$$;
grant execute on function public.course_reminder_optouts() to authenticated;

-- The three emails (Karen edits them in the Portal). {first} {course} {done} {total} {next} {minutes} {link}
insert into public.settings (key, value) values ('course_reminders', jsonb_build_object(
  'enabled', true, 'daily_max', 20,
  'emails', jsonb_build_array(
    jsonb_build_object('days', 5,
      'subject', $q$Your next lesson is waiting$q$,
      'preheader', $q$Pick up right where you left off in {course}.$q$,
      'body', $q$# Pick up where you left off.

Hi {first},

It's been a few days since you were last in **{course}**. Life gets full, and leading people takes a lot out of you. I get it.

Your place is saved. You've finished {done} of {total} lessons, and your next one is **{next}**.

[[Continue My Course|{link}]]

One thing to do this week: put one short block on your calendar for your next lesson, and keep it like you'd keep a meeting with your team.$q$),
    jsonb_build_object('days', 14,
      'subject', $q$What's in the way?$q$,
      'preheader', $q$A short note to help you get back to {course}.$q$,
      'body', $q$# What's in the way?

Hi {first},

It's been two weeks since you worked in **{course}**. I'm not writing to make you feel guilty. I'm writing because I know how this goes: the urgent crowds out the important, and growth slides to "later."

So I'll ask you the question I'd ask any team: what's in the way? If it's time, don't try to finish the course this week. Do one lesson. Your next one, **{next}**, takes about {minutes} minutes.

If something about the course isn't working for you, reply and tell me. I read every message.

You're {done} of {total} lessons in.

[[Pick Up Where I Left Off|{link}]]$q$),
    jsonb_build_object('days', 30,
      'subject', $q$Your course is still here for you$q$,
      'preheader', $q$Your progress in {course} is saved whenever you're ready.$q$,
      'body', $q$# Your place is saved.

Hi {first},

It's been about a month since your last visit to **{course}**. This is my last reminder for now, so I'll say it plainly: your progress is saved, and you've already done {done} of {total} lessons.

The leaders who keep growing aren't the ones with the most free time. They're the ones who decide that growth is part of the work, not extra to it.

If this isn't the season, that's okay. When you're ready, start with **{next}**.

[[Return to My Course|{link}]]

If you're working through this with your team, bring one thing you've learned to your next team meeting.$q$)
  )))
on conflict (key) do nothing;

-- ============================================================
-- Team progress report for managers (Karen, Dec 16: "managers should get a progress report").
-- A weekly email to each team manager: per person, course progress, time in lessons, last activity
-- and completion. Never answers, check-ins, quiz answers or reflections (same rule as My Team).
-- On (Karen Dec 16: "make everything live now"), every two weeks. Managers can turn it off (link in the email).
-- ============================================================
alter table public.profiles add column if not exists team_report_off boolean not null default false;
alter table public.profiles add column if not exists team_report_last_at timestamptz;

-- One row per team member per course they can open or have started (server only).
create or replace function public.team_progress_digest(p_team uuid)
returns table (full_name text, email text, course_title text, lessons_done integer, lessons_total integer,
               active_minutes integer, last_activity timestamptz, completed_at timestamptz)
language sql stable security definer set search_path = public, auth as $$
  with people as (
    select p.id, p.full_name, p.email from team_members tm join profiles p on p.id = tm.user_id
     where tm.team_id = p_team and tm.role = 'member'
  ), access as (
    select distinct pe.id as user_id, c.id as course_id
      from people pe join entitlements e on e.user_id = pe.id and e.active and (e.expires_at is null or e.expires_at > now())
      join courses c on c.status = 'published'
       and (c.product_id = e.product_id or c.product_id in (select g.granted_product_id from product_grants g where g.product_id = e.product_id))
    union
    select distinct p.user_id, m.course_id from lesson_progress p join lessons l on l.id = p.lesson_id join modules m on m.id = l.module_id
     where p.user_id in (select id from people)
  )
  select pe.full_name, pe.email, c.title,
    (select count(*) from lesson_progress p join lessons l on l.id = p.lesson_id join modules m on m.id = l.module_id
      where m.course_id = c.id and p.user_id = pe.id)::int,
    (select count(*) from lessons l join modules m on m.id = l.module_id where m.course_id = c.id)::int,
    (select round(coalesce(sum(t.active_seconds), 0) / 60.0) from lesson_time t join lessons l on l.id = t.lesson_id join modules m on m.id = l.module_id
      where m.course_id = c.id and t.user_id = pe.id)::int,
    greatest((select max(t.last_active_at) from lesson_time t join lessons l on l.id = t.lesson_id join modules m on m.id = l.module_id
               where m.course_id = c.id and t.user_id = pe.id),
             (select max(p.completed_at) from lesson_progress p join lessons l on l.id = p.lesson_id join modules m on m.id = l.module_id
               where m.course_id = c.id and p.user_id = pe.id)),
    (select ce.issued_at from certificates ce where ce.user_id = pe.id and ce.course_id = c.id)
  from people pe
  left join access a on a.user_id = pe.id
  left join courses c on c.id = a.course_id
  order by pe.full_name nulls last, pe.email, c.title;
$$;
revoke all on function public.team_progress_digest(uuid) from public, anon, authenticated;
grant execute on function public.team_progress_digest(uuid) to service_role;

-- Managers who should get a report now (server only).
create or replace function public.team_report_recipients()
returns table (user_id uuid, email text, full_name text, team_id uuid, team_name text, org_name text,
               last_at timestamptz, token uuid)
language sql stable security definer set search_path = public as $$
  select p.id, p.email, p.full_name, t.id, t.name, o.name, p.team_report_last_at, p.reminder_token
    from team_members tm join profiles p on p.id = tm.user_id
    join teams t on t.id = tm.team_id join organizations o on o.id = t.org_id
   where tm.role = 'manager' and not p.team_report_off
     and not exists (select 1 from email_suppressions s where s.email = lower(p.email))
     and exists (select 1 from team_members x where x.team_id = t.id and x.role = 'member')
   order by p.email, o.name, t.name;
$$;
revoke all on function public.team_report_recipients() from public, anon, authenticated;
grant execute on function public.team_report_recipients() to service_role;

-- Managers can switch the report on or off on My Team.
create or replace function public.my_team_report() returns boolean
language sql stable security definer set search_path = public as $$
  select not coalesce((select team_report_off from profiles where id = auth.uid()), false);
$$;
grant execute on function public.my_team_report() to authenticated;
create or replace function public.set_my_team_report(p_on boolean) returns boolean
language sql security definer set search_path = public as $$
  update profiles set team_report_off = not p_on where id = auth.uid() returning not team_report_off;
$$;
grant execute on function public.set_my_team_report(boolean) to authenticated;

insert into public.settings (key, value) values ('team_reports', jsonb_build_object(
  'enabled', true, 'every_days', 14,
  'intro', $q$Here's where your team stands in the Academy right now. This report shows progress and time only. Answers, check-ins and reflections stay private to each person.$q$,
  'closing', $q$One thing to do this week: thank one person by name for their progress, and ask anyone who's stalled what's in the way, not why they're behind. The leader goes first.$q$))
on conflict (key) do nothing;

-- Every Monday at 14:30 UTC (8:30 AM Central): team reports, sent every two weeks (the function skips anyone not due yet).
select cron.unschedule('team-reports') where exists (select 1 from cron.job where jobname = 'team-reports');
select cron.schedule('team-reports', '30 14 * * 1', $cron$
  select net.http_post(
    url := 'https://ytmaramqllpwwroqzbkc.supabase.co/functions/v1/email',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-drip-secret', (select value from public.private_config where key = 'drip_secret')),
    body := '{"action":"team_reports"}'::jsonb);
$cron$);

-- Every day at 15:05 UTC (9:05 AM Central): send reminders that are due.
select cron.unschedule('course-reminders') where exists (select 1 from cron.job where jobname = 'course-reminders');
select cron.schedule('course-reminders', '5 15 * * *', $cron$
  select net.http_post(
    url := 'https://ytmaramqllpwwroqzbkc.supabase.co/functions/v1/email',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-drip-secret', (select value from public.private_config where key = 'drip_secret')),
    body := '{"action":"course_reminders"}'::jsonb);
$cron$);
