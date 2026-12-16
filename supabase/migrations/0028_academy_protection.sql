-- Academy protection: one device at a time, terms agreement, and a sign-in watch for the Portal.
--
-- One device at a time: every Supabase sign-in has its own session id (the session_id claim in
-- the access token). When a student opens the Academy, that sign-in takes the account's "seat".
-- A newer sign-in on another device takes the seat over, and the older device is signed out
-- of the Academy. An older sign-in can never take the seat back; the person has to sign in again,
-- which bumps the other device. Lesson videos only sign for the sign-in that holds the seat.
-- Admins are never limited.

create table if not exists public.academy_seats (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  session_id uuid not null,
  device     text,
  claimed_at timestamptz not null default now(),
  seen_at    timestamptz not null default now()
);

-- Every sign-in that took the seat, kept for the Portal's sign-in watch (no IP addresses).
create table if not exists public.academy_seat_log (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  session_id uuid not null,
  device     text,
  at         timestamptz not null default now(),
  unique (user_id, session_id)
);
create index if not exists academy_seat_log_user_at on public.academy_seat_log (user_id, at desc);

alter table public.academy_seats    enable row level security;
alter table public.academy_seat_log enable row level security;
drop policy if exists "seats admin read" on public.academy_seats;
create policy "seats admin read" on public.academy_seats for select using (public.is_admin());
drop policy if exists "seat log admin read" on public.academy_seat_log;
create policy "seat log admin read" on public.academy_seat_log for select using (public.is_admin());

create or replace function public.current_session_id() returns uuid
language sql stable as $$
  select nullif(auth.jwt() ->> 'session_id', '')::uuid;
$$;

-- Called when a student opens the Academy. Returns 'ok', or 'replaced' when a newer sign-in
-- on another device has taken the seat (this device should sign out).
create or replace function public.claim_academy_seat(p_device text default null) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); sid uuid := public.current_session_id(); cur uuid;
begin
  if uid is null or sid is null then return 'ok'; end if;
  if public.is_admin() then return 'ok'; end if;
  select session_id into cur from academy_seats where user_id = uid;
  if cur = sid then
    update academy_seats set seen_at = now() where user_id = uid;
    return 'ok';
  end if;
  -- This sign-in held the seat before and lost it to a newer one: it may not take it back.
  if exists (select 1 from academy_seat_log where user_id = uid and session_id = sid) then
    return 'replaced';
  end if;
  insert into academy_seats (user_id, session_id, device) values (uid, sid, left(p_device, 120))
    on conflict (user_id) do update set session_id = excluded.session_id, device = excluded.device,
      claimed_at = now(), seen_at = now();
  insert into academy_seat_log (user_id, session_id, device) values (uid, sid, left(p_device, 120))
    on conflict do nothing;
  return 'ok';
end $$;
grant execute on function public.claim_academy_seat(text) to authenticated;

-- Does this sign-in hold the seat? (true for visitors, admins, and accounts with no seat yet)
create or replace function public.academy_seat_ok() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.uid() is null or public.is_admin() or not exists (
    select 1 from academy_seats s where s.user_id = auth.uid()
      and s.session_id is distinct from public.current_session_id());
$$;
grant execute on function public.academy_seat_ok() to anon, authenticated;

-- Lesson videos: the course must be open to this person AND this sign-in must hold the seat.
create or replace function public.can_view_lesson(p_lesson text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or (public.academy_seat_ok() and exists (
    select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
    where l.id::text = p_lesson and (l.is_preview or public.has_access(c.product_id))));
$$;

-- Terms of Use agreement (Academy). Kept on the profile with the version agreed to.
alter table public.profiles add column if not exists academy_terms_at timestamptz;
alter table public.profiles add column if not exists academy_terms_version text;

create or replace function public.accept_academy_terms(p_version text) returns void
language sql security definer set search_path = public as $$
  update profiles set academy_terms_at = now(), academy_terms_version = left(p_version, 20)
  where id = auth.uid();
$$;
grant execute on function public.accept_academy_terms(text) to authenticated;

-- Portal sign-in watch: accounts opened on several devices lately.
create or replace function public.admin_signin_watch(p_days int default 30) returns table (
  user_id uuid, full_name text, email text, devices bigint, sign_ins bigint, last_device text, last_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.email,
         count(distinct coalesce(g.device, g.session_id::text)), count(*),
         (array_agg(g.device order by g.at desc))[1], max(g.at)
  from academy_seat_log g join profiles p on p.id = g.user_id
  where public.is_admin() and g.at > now() - make_interval(days => p_days)
  group by p.id, p.full_name, p.email
  having count(*) >= 3
  order by count(*) desc, max(g.at) desc;
$$;
grant execute on function public.admin_signin_watch(int) to authenticated;

-- ---------- Certificates: locked name, real completion date ----------
-- Certificates were already read-only for students (no update or delete rights). This adds the
-- date the student actually finished the course (their last lesson), shown on the certificate,
-- and verify_certificate returns it so the public verification page always shows the official record.
alter table public.certificates add column if not exists completed_on date;
update public.certificates ce set completed_on = coalesce((
  select max(p.completed_at)::date from lesson_progress p join lessons l on l.id = p.lesson_id
    join modules m on m.id = l.module_id where m.course_id = ce.course_id and p.user_id = ce.user_id),
  ce.issued_at::date) where completed_on is null;

-- Belt and braces: nobody but the database itself (service role) may change a certificate.
revoke insert, update, delete on public.certificates from anon, authenticated;

create or replace function public.claim_certificate(p_course uuid, p_name text, p_reflection text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_id uuid; v_missing int; v_product uuid; v_hours numeric; v_secs int; v_done date;
begin
  if v_uid is null then raise exception 'Please sign in.'; end if;
  select product_id, instructional_hours into v_product, v_hours from courses where id = p_course;
  if not found then raise exception 'Course not found.'; end if;
  if not (has_access(v_product) or is_admin()) then raise exception 'You do not have access to this course.'; end if;
  select id into v_id from certificates where user_id = v_uid and course_id = p_course;
  if v_id is not null then return v_id; end if;
  select count(*) into v_missing from lessons l join modules m on m.id = l.module_id
   where m.course_id = p_course and not exists (select 1 from lesson_progress p where p.user_id = v_uid and p.lesson_id = l.id);
  if v_missing > 0 then raise exception 'Finish every lesson and pass every quiz first (% to go).', v_missing; end if;
  if coalesce(trim(p_reflection), '') = '' or length(trim(p_reflection)) < 15 then raise exception 'Please write your one thing to do before your certificate is issued.'; end if;
  if length(coalesce(trim(p_name), '')) < 2 then raise exception 'Please enter your full name as it should appear.'; end if;
  select coalesce(sum(t.active_seconds), 0) into v_secs from lesson_time t join lessons l on l.id = t.lesson_id join modules m on m.id = l.module_id
   where m.course_id = p_course and t.user_id = v_uid;
  select max(p.completed_at)::date into v_done from lesson_progress p join lessons l on l.id = p.lesson_id join modules m on m.id = l.module_id
   where m.course_id = p_course and p.user_id = v_uid;
  insert into certificates (user_id, course_id, full_name, hours, reflection, seat_minutes, completed_on)
  values (v_uid, p_course, left(regexp_replace(trim(p_name), '\s+', ' ', 'g'), 120), v_hours, left(trim(p_reflection), 2000),
          round(v_secs / 60.0), coalesce(v_done, current_date)) returning id into v_id;
  return v_id;
end $$;
grant execute on function public.claim_certificate(uuid, text, text) to authenticated;

drop function if exists public.verify_certificate(uuid);
create or replace function public.verify_certificate(p_id uuid)
returns table (full_name text, course_title text, hours numeric, issued_at timestamptz, completed_on date)
language sql security definer set search_path = public stable as $$
  select ce.full_name, co.title, ce.hours, ce.issued_at, coalesce(ce.completed_on, ce.issued_at::date)
  from certificates ce join courses co on co.id = ce.course_id where ce.id = p_id;
$$;
grant execute on function public.verify_certificate(uuid) to anon, authenticated;

-- Karen only: fix a typo in a certificate name (students can't). Kept in the certificate's note.
alter table public.certificates add column if not exists name_note text;
create or replace function public.admin_fix_certificate_name(p_id uuid, p_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only.'; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'Enter the corrected name.'; end if;
  update certificates set name_note = coalesce(name_note || E'\n', '') || to_char(now(), 'YYYY-MM-DD') || ': was "' || full_name || '"',
    full_name = left(trim(p_name), 120) where id = p_id;
end $$;
grant execute on function public.admin_fix_certificate_name(uuid, text) to authenticated;
