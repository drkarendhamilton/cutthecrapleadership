-- 0047: One honest-review ask to website book buyers.
-- Karen (Dec 28): about a week after someone buys the book on the website, ask once for an honest Amazon review.
--   Who:   paid, not refunded, book orders (eBook, book + workbook bundle, signed paperback) placed after the switch is turned on.
--   When:  7 days after an eBook or bundle purchase; 14 days after a signed paperback is marked mailed.
--   Once:  one email per buyer, ever. Skips Karen's own addresses, people who unsubscribed, and suppressed addresses.
--   Rules: asks for an honest review only. No reward, discount or gift for reviewing (Amazon's rules).
-- OFF until Karen says go: to turn on, set enabled = true and started_at = now() in settings 'book_review_ask'.
-- Safe to run more than once.

alter table public.orders add column if not exists review_ask_at timestamptz;   -- when the review ask was sent (or skipped for good)

insert into public.settings (key, value) values ('book_review_ask',
  jsonb_build_object('enabled', false, 'days', 7, 'shipped_days', 14, 'daily_max', 10, 'started_at', null))
on conflict (key) do nothing;

-- Every day at 15:20 UTC (9:20 AM Central): send the asks that are due.
select cron.unschedule('book-review-asks') where exists (select 1 from cron.job where jobname = 'book-review-asks');
select cron.schedule('book-review-asks', '20 15 * * *', $cron$
  select net.http_post(
    url := 'https://ytmaramqllpwwroqzbkc.supabase.co/functions/v1/email',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-drip-secret', (select value from public.private_config where key = 'drip_secret')),
    body := '{"action":"book_review_asks"}'::jsonb);
$cron$);
