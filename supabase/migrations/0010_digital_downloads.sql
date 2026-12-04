-- Digital products: PDFs live in the private client-downloads bucket under products/.
-- Buyers (and anyone, for free items) can create short-lived signed links from their dashboard.
alter table public.products add column if not exists files jsonb not null default '[]'::jsonb;

drop policy if exists "buyer product downloads" on storage.objects;
create policy "buyer product downloads" on storage.objects for select to authenticated
  using (bucket_id = 'client-downloads' and name like 'products/%' and exists (
    select 1 from public.products p
    where p.files @> jsonb_build_array(jsonb_build_object('path', name))
      and (p.price_cents = 0 or public.has_access(p.id))));

update public.products set files = '[{"path":"products/crap-leadership-self-assessment.pdf","title":"The CRAP Leadership Self-Assessment (PDF)"}]' where slug = 'crap-leadership-self-assessment';
update public.products set files = '[{"path":"products/leadership-accountability-checklist.pdf","title":"The Leadership Accountability Checklist (PDF)"}]' where slug = 'leadership-accountability-checklist';
update public.products set files = '[{"path":"products/difficult-conversation-field-guide.pdf","title":"The Difficult Conversation Field Guide (PDF)"}]' where slug = 'difficult-conversation-field-guide';
update public.products set files = '[{"path":"products/digital-companion-workbook.pdf","title":"The Digital Companion Workbook (PDF)"}]' where slug = 'digital-companion-workbook';
update public.products set files = '[{"path":"products/executive-leadership-toolkit.pdf","title":"The Executive Leadership Toolkit (PDF)"}]' where slug = 'executive-leadership-toolkit';

-- Bigger programs include the toolkit and workbook downloads.
insert into public.product_grants (product_id, granted_product_id)
select p.id, g.id from public.products p, public.products g
where p.slug in ('90-day-transformation-program', 'complete-leadership-development-program')
  and g.slug in ('executive-leadership-toolkit', 'digital-companion-workbook')
on conflict do nothing;

-- Which downloadable products the signed-in person can open (includes ones granted by a program)
create or replace function public.my_download_products() returns setof uuid
language sql stable security definer set search_path = public as $$
  select id from public.products where files <> '[]'::jsonb and (price_cents = 0 or public.has_access(id));
$$;
grant execute on function public.my_download_products() to authenticated;

select slug, jsonb_array_length(files) files from public.products where kind = 'digital';
