-- Programs: what each one includes, downloads that live outside products/, real hours.

-- Any file a product lists can be downloaded by its owners (not only files under products/).
drop policy if exists "buyer product downloads" on storage.objects;
create policy "buyer product downloads" on storage.objects for select to authenticated
  using (bucket_id = 'client-downloads' and exists (
    select 1 from public.products p
    where p.files @> jsonb_build_array(jsonb_build_object('path', name))
      and (p.price_cents = 0 or public.has_access(p.id))));

-- 30-Day Challenge: the printable participant workbook
update public.products set files = '[{"path":"the-30-day-challenge-participant-workbook.pdf","title":"The 30-Day Challenge Workbook (PDF)"}]'
 where slug = '30-day-leadership-challenge';

-- 90-Day Program includes the flagship course, the Toolkit and the Workbook
insert into public.product_grants (product_id, granted_product_id)
select p.id, g.id from public.products p, public.products g
where p.slug = '90-day-transformation-program'
  and g.slug in ('art-of-leading-with-clarity', 'executive-leadership-toolkit', 'digital-companion-workbook')
on conflict do nothing;

-- Complete Program includes everything except the membership and the bundle
insert into public.product_grants (product_id, granted_product_id)
select p.id, g.id from public.products p, public.products g
where p.slug = 'complete-leadership-development-program'
  and g.slug not in ('complete-leadership-development-program', 'executive-membership', 'three-course-bundle')
  and g.kind in ('course', 'program', 'digital')
on conflict do nothing;

-- Real hours on the store
update public.products p set hours = c.instructional_hours from public.courses c
 where c.product_id = p.id and c.slug in ('30-day-leadership-challenge', '90-day-transformation');
update public.products set hours = (select round(sum(instructional_hours), 1) from public.courses where slug in ('90-day-transformation', 'art-of-leading-with-clarity'))
 where slug = '90-day-transformation-program';
update public.products set hours = (select round(sum(instructional_hours), 1) from public.courses)
 where slug = 'complete-leadership-development-program';

select p.slug, p.hours, (select count(*) from public.product_grants g where g.product_id = p.id) includes
from public.products p where p.kind in ('program') order by p.sort_order;
