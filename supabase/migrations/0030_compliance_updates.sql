-- Compliance & Updates tab in the Business Portal.
--   compliance_items: deadlines and standing rules (taxes, licenses, accounts, content rules).
--   daily_updates:    the reports Claude's scheduled checks write (daily update, weekly compliance review).
-- Admin only. Claude's scheduled checks write here from Karen's signed-in Portal.

create table if not exists public.compliance_items (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  category    text not null default 'Other',   -- Taxes, Licenses, Accounts, Website & email, Academy, Publishing & content, Other
  due_on      date,                             -- null = no fixed date (ongoing or waiting)
  recurrence  text,                             -- plain words, e.g. "Every quarter", "Ongoing"
  status      text not null default 'open' check (status in ('open','waiting','done','not_needed')),
  next_step   text,
  notes       text,
  done_on     date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.daily_updates (
  id              uuid primary key default gen_random_uuid(),
  kind            text not null default 'daily' check (kind in ('daily','weekly_compliance','note')),
  report_date     date not null default current_date,
  headline        text not null,
  body            text,                          -- plain text; blank lines between sections
  needs_attention integer not null default 0,    -- how many items need Karen
  created_at      timestamptz not null default now()
);
create index if not exists daily_updates_created on public.daily_updates (created_at desc);

alter table public.compliance_items enable row level security;
alter table public.daily_updates    enable row level security;
drop policy if exists "admin compliance items" on public.compliance_items;
create policy "admin compliance items" on public.compliance_items for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin daily updates" on public.daily_updates;
create policy "admin daily updates" on public.daily_updates for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.compliance_items to authenticated;
grant select, insert, update, delete on public.daily_updates    to authenticated;

-- Starting list (known as of Dec 15, 2026). Seeded once.
insert into public.compliance_items (title, category, due_on, recurrence, status, next_step, notes)
select * from (values
  ('Tennessee sales & use tax account number', 'Taxes', null::date, null, 'waiting',
   'When the state''s letter or email arrives: add Tennessee in Stripe Tax > Registrations, then turn on "Collect at checkout" in Portal Settings.',
   'Registration submitted Dec 14, 2026 (TNTAP). Courses and signed paperback stay Coming soon until this is set up.'),
  ('Tennessee sales tax returns', 'Taxes', null, 'Due the 20th of the month after each filing period', 'waiting',
   'Filing frequency comes with the account number. Use Bookkeeping > Tennessee sales tax for the amount.', null),
  ('Davidson County minimal activity business license', 'Licenses', null, 'Renew when the county says', 'open',
   'Mail the pre-filled paper form (Drive > Codes & Credentials) with a $30 check to "Davidson County Clerk", or apply in person.',
   'The online form could not verify the home address (Dec 15). Clerk confirmed: $30, in person or by mail.'),
  ('Federal estimated tax, 4th quarter 2026', 'Taxes', date '2027-01-15', 'Jan 15, Apr 15, Jun 15, Sep 15', 'open',
   'Ask your tax preparer for the amount, then pay at IRS Direct Pay.', null),
  ('Switch tax info to the EIN on KDP, Draft2Digital and Google Play', 'Taxes', date '2027-01-05', null, 'open',
   'Retry once the IRS system recognizes the new EIN.', 'December tries failed because the EIN was too new.'),
  ('Choose a tax preparer for the 2026 return', 'Taxes', date '2027-01-12', null, 'open',
   'Send the intro email to your chosen CPA.', null),
  ('Collect 1099 forms (Stripe, Amazon KDP, Draft2Digital, Google Play)', 'Taxes', date '2027-02-01', 'Every January', 'open',
   'Download each 1099 and add it to the receipts folder for your preparer.', null),
  ('2026 federal income tax return (Schedule C)', 'Taxes', date '2027-04-15', 'Every April 15', 'open',
   'Export the year from Bookkeeping and give it to your preparer.', null),
  ('Rotate the Resend API key and webhook secret', 'Accounts', null, null, 'open',
   'Make a new key in Resend, update the Supabase secret, then delete the old key.', null),
  ('Domain renewal: cutthecrapleadership.com (Porkbun)', 'Accounts', null, 'Every year', 'open',
   'Check the expiry date in Porkbun and turn on auto-renew.', null),
  ('Mission discount proofs reviewed within 3 days', 'Academy', null, 'Ongoing', 'open',
   'Website Leads > Mission discount requests.', null),
  ('Sign-in watch: shared Academy logins', 'Academy', null, 'Ongoing', 'open',
   'Lesson Videos > Sign-in watch. Reach out kindly before taking any action.', null),
  ('Marketing emails: unsubscribe link and current business address', 'Website & email', null, 'Every send', 'open',
   'Address: 6339 Charlotte Pike, Unit #D387, Nashville, TN 37209.', null),
  ('YouTube: AI disclosure on AI-twin videos; no claimed music', 'Publishing & content', null, 'Every upload', 'open',
   'Mark "Altered or synthetic content: Yes". Never use The_Mountain tracks.', null),
  ('Amazon reviews: honest only, no incentives, no family or direct reports', 'Publishing & content', null, 'Ongoing', 'open', null, null),
  ('Trademark: do not file yet', 'Publishing & content', null, null, 'waiting',
   'Talk with the free UT Law clinic first (two similar Class 41 marks found).', null)
) as v(title, category, due_on, recurrence, status, next_step, notes)
where not exists (select 1 from public.compliance_items);
