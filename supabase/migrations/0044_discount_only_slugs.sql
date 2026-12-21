-- 0044 DISCOUNT CODES LIMITED TO CERTAIN PRODUCTS (Karen, Dec 20 2026)
-- A code can be limited to a list of product slugs. Checkout refuses the code when the cart has anything else.
-- NEIGHBOR15 (apartment newsletter Business Spotlight) = 15% off the ebook only.
-- Safe to run more than once.
alter table public.discount_codes add column if not exists only_slugs text[];
update public.discount_codes set only_slugs = array['cut-the-crap-leadership-ebook'] where upper(code) = 'NEIGHBOR15';
