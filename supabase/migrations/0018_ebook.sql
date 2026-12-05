-- Sell the Cut the Crap Leadership eBook directly from the Academy store.
-- Files go in the private client-downloads bucket under products/ (upload both before publishing).
-- Buyers download from My Academy with short-lived signed links (policy from 0010_digital_downloads.sql).
insert into public.products (slug, title, subtitle, kind, price_cents, billing, sort_order, status, files, outline) values
 ('cut-the-crap-leadership-ebook',
  'Cut the Crap Leadership™: Then Lead with Clarity (eBook)',
  'The complete book, delivered instantly. Read it on any phone, tablet, e-reader or computer.',
  'book', 999, 'one_time', 1, 'coming_soon',
  '[{"path":"products/cut-the-crap-leadership.epub","title":"eBook for e-readers and reading apps (ePub)"},
    {"path":"products/cut-the-crap-leadership.pdf","title":"eBook for computers and printing (PDF)"}]'::jsonb,
  array['The complete book in two formats: ePub for e-readers and reading apps, and PDF for any computer',
        'Instant download from My Academy, available again any time you need it',
        'For one reader. Buying for your team? See bulk pricing or ask about a team license'])
on conflict (slug) do update set files = excluded.files, outline = excluded.outline;

-- Website-only bundle: the eBook plus the Digital Companion Workbook ($9.99 + $19 bought separately).
insert into public.products (slug, title, subtitle, kind, price_cents, billing, sort_order, status, outline) values
 ('ebook-workbook-bundle',
  'The Book + Workbook Bundle',
  'The eBook and the Digital Companion Workbook together. Only available here.',
  'book', 2400, 'one_time', 2, 'coming_soon',
  array['Cut the Crap Leadership™ eBook in ePub and PDF',
        'The Digital Companion Workbook: every worksheet from the book, ready to fill in',
        'Save about $5 compared with buying them separately'])
on conflict (slug) do nothing;

insert into public.product_grants (product_id, granted_product_id)
select p.id, g.id from public.products p, public.products g
where p.slug = 'ebook-workbook-bundle' and g.slug in ('cut-the-crap-leadership-ebook', 'digital-companion-workbook')
on conflict do nothing;

select slug, title, price_cents, status from public.products where kind = 'book' order by sort_order;
