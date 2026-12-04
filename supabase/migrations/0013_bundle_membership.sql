-- Bundle purchases record their own source; membership unlocks every course.
alter table public.entitlements drop constraint if exists entitlements_source_check;
alter table public.entitlements add constraint entitlements_source_check
  check (source in ('purchase','free','admin_grant','membership','corporate','bundle'));

insert into public.product_grants (product_id, granted_product_id)
select p.id, g.id from public.products p, public.products g
where p.slug = 'executive-membership' and g.kind = 'course'
on conflict do nothing;

update public.products set outline = array[
  'Every course in the Academy while you are a member',
  'A new leadership resource each month in the Member Library',
  'Manage or cancel anytime from your dashboard'] where slug = 'executive-membership';
update public.products set outline = array[
  'Pick any three courses from the Academy, including the full course',
  'Save compared with buying them one at a time',
  'All three unlock as soon as your purchase is complete'] where slug = 'three-course-bundle';
