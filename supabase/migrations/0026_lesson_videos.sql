-- Lesson videos: private storage for the Academy's own lesson videos and caption files.
-- Files live in the private lesson-videos bucket under <lesson id>/ (video.mp4 and captions.vtt).
-- A lesson's body holds video_path and captions_path; the course page turns them into
-- short-lived signed links, so only students with access to that course can play them.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-videos', 'lesson-videos', false, 524288000, array['video/mp4', 'text/vtt'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Can the signed-in person open this lesson? (free preview lessons, or access to the course)
create or replace function public.can_view_lesson(p_lesson text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or exists (
    select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
    where l.id::text = p_lesson and (l.is_preview or public.has_access(c.product_id)));
$$;
grant execute on function public.can_view_lesson(text) to anon, authenticated;

drop policy if exists "lesson videos admin" on storage.objects;
create policy "lesson videos admin" on storage.objects for all to authenticated
  using (bucket_id = 'lesson-videos' and public.is_admin())
  with check (bucket_id = 'lesson-videos' and public.is_admin());

drop policy if exists "lesson videos students" on storage.objects;
create policy "lesson videos students" on storage.objects for select to anon, authenticated
  using (bucket_id = 'lesson-videos' and public.can_view_lesson(split_part(name, '/', 1)));
