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
