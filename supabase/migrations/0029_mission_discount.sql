-- 0029 MISSION DISCOUNT (verified)
-- Churches and ministries, nonprofits, and schools and educators get 15% off Academy courses,
-- programs and team purchases AFTER they upload proof and Karen approves it (Karen, Dec 15 2026).
-- * Public page academy/mission-discount.html uploads the proof to a PRIVATE bucket and saves a request.
-- * Visitors can only ADD a file or a request. They can never read, list or change anything.
-- * Portal > Leads > Mission discount requests: view the document, add review notes, approve or decline.
--   Approving creates a discount code (15%, good for 12 months) and emails it to the organization.
-- Safe to run more than once.

-- 1. Private bucket for proof documents (10 MB, PDF or image).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('verification-docs', 'verification-docs', false, 10485760,
        array['application/pdf','image/jpeg','image/png','image/heic','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "verification docs: anyone can upload" on storage.objects;
create policy "verification docs: anyone can upload" on storage.objects
  for insert to anon, authenticated with check (bucket_id = 'verification-docs');
drop policy if exists "verification docs: admin" on storage.objects;
create policy "verification docs: admin" on storage.objects
  for all using (bucket_id = 'verification-docs' and public.is_admin())
  with check (bucket_id = 'verification-docs' and public.is_admin());

-- 2. Requests.
create table if not exists public.mission_verifications (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text not null,
  organization  text not null,
  org_type      text not null check (org_type in ('Nonprofit 501(c)(3)','Church or ministry','School or educator')),
  ein           text,
  website       text,
  notes         text,
  file_path     text,
  file_name     text,
  status        text not null default 'pending' check (status in ('pending','approved','declined')),
  review_notes  text,
  discount_code text,
  decided_at    timestamptz,
  notified_at   timestamptz,
  created_at    timestamptz not null default now()
);
alter table public.mission_verifications enable row level security;
grant insert on public.mission_verifications to anon, authenticated;
drop policy if exists "mission: anyone can request" on public.mission_verifications;
create policy "mission: anyone can request" on public.mission_verifications
  for insert to anon, authenticated
  with check (status = 'pending' and review_notes is null and discount_code is null and decided_at is null and notified_at is null
              and (file_path is null or file_path like id::text || '/%'));
drop policy if exists "mission: admin" on public.mission_verifications;
create policy "mission: admin" on public.mission_verifications
  for all using (public.is_admin()) with check (public.is_admin());

-- 3. Settings. stripe_coupon_id = the 15% coupon in Stripe (Products > Coupons). Codes need it to work at checkout.
insert into public.settings (key, value) values ('mission_discount', '{"percent": 15, "months": 12, "stripe_coupon_id": null}'::jsonb)
on conflict (key) do nothing;

-- 4. Inquiry auto-reply: say how to get the discount.
update public.settings
set value = jsonb_set(value, '{footer_note}', to_jsonb(
  'Churches and ministries, nonprofits, and schools and educators receive 15% off Academy courses, programs and team purchases once we verify your organization. Upload your proof at https://cutthecrapleadership.com/academy/mission-discount.html. Copies of Cut the Crap Leadership can be added for your group at bulk pricing (10 or more copies, 10% to 30% off).'::text))
where key = 'inquiry_replies' and value->>'footer_note' like 'Nonprofit, church and education organizations receive 15% off.%';
