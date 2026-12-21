-- 0046: "Crap" / "crap" becomes "CRAP" in store product titles, subtitles and descriptions
-- (Karen, Dec 21 2026; ebook and signed paperback titles were the last ones). Whole word only,
-- so slugs and links are untouched. Past orders keep the title they were bought under. Safe to re-run.
update public.products set
  title       = regexp_replace(title,       '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g'),
  subtitle    = regexp_replace(subtitle,    '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g'),
  description = regexp_replace(description, '(?<![-/\w])[Cc]rap(?![-\w])', 'CRAP', 'g'),
  updated_at  = now()
where concat_ws(' ', title, subtitle, description) ~ '(?<![-/\w])[Cc]rap(?![-\w])';
