-- 0015 Welcome series (automatic emails to new subscribers) and launch newsletter drafts.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table if not exists public.welcome_emails (
  position   integer primary key check (position between 1 and 12),
  delay_days integer not null default 0 check (delay_days >= 0),
  subject    text not null,
  preheader  text,
  body       text not null,
  updated_at timestamptz not null default now()
);
alter table public.welcome_emails enable row level security;
drop policy if exists "admin welcome emails" on public.welcome_emails;
create policy "admin welcome emails" on public.welcome_emails for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.welcome_emails to authenticated;
grant all on public.welcome_emails to service_role;

alter table public.subscribers add column if not exists welcome_step integer not null default 0;
alter table public.subscribers add column if not exists welcome_last_at timestamptz;

-- Off until Karen turns it on in the Business Portal. Only people who join after it's turned on get the series.
insert into public.settings (key, value) values ('welcome_series', '{"enabled": false, "started_at": null}')
on conflict (key) do nothing;

-- A private key the hourly job uses to ask the email function to send due welcome emails. No one can read this table from the website.
create table if not exists public.private_config (key text primary key, value text not null);
alter table public.private_config enable row level security;
revoke all on public.private_config from anon, authenticated;
grant all on public.private_config to service_role;
insert into public.private_config (key, value) values ('drip_secret', md5(random()::text || clock_timestamp()::text) || md5(random()::text))
on conflict (key) do nothing;

-- Every hour: send any welcome emails that are due.
select cron.unschedule('welcome-series') where exists (select 1 from cron.job where jobname = 'welcome-series');
select cron.schedule('welcome-series', '17 * * * *', $cron$
  select net.http_post(
    url := 'https://ytmaramqllpwwroqzbkc.supabase.co/functions/v1/email',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-drip-secret', (select value from public.private_config where key = 'drip_secret')),
    body := '{"action":"drip"}'::jsonb);
$cron$);

insert into public.welcome_emails (position, delay_days, subject, preheader, body) values (1, 0, $q$Welcome. Here's what to expect.$q$, $q$Thank you for joining. One quick, practical note every month or so.$q$, $q$# Welcome. I'm glad you're here.

I'm Dr. Karen Hamilton. I've led teams since I was fifteen, served as a vice president of academic affairs and a dean, and walked more than a hundred doctoral candidates across the finish line. Along the way I've learned that the problem usually isn't what a team is missing. It's what it's tolerating.

That's what Cut the CRAP Leadership is about. Four things quietly slow good people down:

- **Complacency:** coasting on what used to work
- **Red tape:** steps that cost time without protecting anyone
- **Assumptions:** guesses we treat as facts
- **Politics:** when relationships, image or access outrank fairness

Cutting the crap never means cutting people down. We remove the obstacle, protect the standard and treat people with dignity.

## Start here

Take the free CRAP Leadership Self-Assessment. Twelve honest statements, about ten minutes, and a practical first move for your highest score.

[[Get the Free Self-Assessment|https://cutthecrapleadership.com/self-assessment.html]]

You'll hear from me about once a month with something you can use that week. If you ever have a question, just reply. I read every message.

Cut the crap. Keep the care. Do the work.

Dr. Karen Hamilton$q$) on conflict (position) do nothing;
insert into public.welcome_emails (position, delay_days, subject, preheader, body) values (2, 3, $q$Leadership is often a subtraction problem$q$, $q$What are you tolerating that you'd never design on purpose?$q$, $q$# The job is subtraction.

When something isn't working, most of us reach for something new: another meeting, another approval, another initiative. Some of those help. But adding more to a system that's already clogged often makes the real problem harder to see.

So here's a harder question for this week: **what is already in the way, and what will you stop doing about it?**

Try these four questions with one situation on your team:

1. What are we tolerating?
2. What is it costing the people we serve?
3. What must we stop, repair or protect?
4. Who will own the change and report back?

Then pick **one** thing. Not five. One cut you can actually make this week, and one safeguard you'll keep while you make it.

The answer to question four should include you. The leader goes first.

Dr. Karen Hamilton$q$) on conflict (position) do nothing;
insert into public.welcome_emails (position, delay_days, subject, preheader, body) values (3, 7, $q$The leader goes first$q$, $q$The sentence that changes what your team is willing to tell you.$q$, $q$# The leader goes first.

Here's a sentence I've seen change a room:

**"Here is one thing I have done that made your work harder. Here is what I am changing, and here is when you can hold me to it."**

Then stop talking and listen.

You can't ask a team to be honest about what's slowing them down while protecting your own habits. People watch what happens after someone tells the truth. If honesty is welcomed and acted on, you'll hear more of it. If it's defended against, you won't hear it again.

## Want to take this to your team?

Cut the CRAP Essentials is a short online course (about two and a half hours) that walks you through the four obstructions, how to run the CRAP Audit with your team safely, and how to choose your first cut and prove it worked.

[[See the Academy|https://cutthecrapleadership.com/academy/store.html]]

Dr. Karen Hamilton$q$) on conflict (position) do nothing;
insert into public.welcome_emails (position, delay_days, subject, preheader, body) values (4, 14, $q$Ways to go deeper (and a question for you)$q$, $q$Courses, workshops, book clubs, and one question I'd love you to answer.$q$, $q$# A few ways to go deeper

Over the last two weeks I've shared the core idea: leadership is often a subtraction problem, and the leader goes first. If you want to keep going, here are the ways I can help.

- **The book.** *Cut the Crap Leadership* covers all four cuts and the four tools for leading with clarity, with worksheets you can use the same day.
- **The Academy.** Online courses from a two-hour introduction to the full eight-module course, plus a 30-Day Challenge and a 90-Day Program.
- **Workshops for your team.** The CRAP Audit, a Leadership Team Retreat, or the 30-Day Challenge, run with your people.
- **Book clubs.** Reading with your team? Register your club and get the discussion kit free.

[[Explore Cut the Crap Leadership|https://cutthecrapleadership.com]]

## One question for you

What's the one thing your team tolerates that you wish it didn't? Just hit reply and tell me. I read every answer, and your replies shape what I write next.

Cut the crap. Keep the care. Do the work.

Dr. Karen Hamilton$q$) on conflict (position) do nothing;
insert into public.campaigns (subject, preheader, body, status) select $q$Free: where is the crap costing your team?$q$, $q$Twelve honest statements and a first move for your highest score.$q$, $q$# Where is the crap costing your team?

I've put together a free tool I wish every leader had: **the CRAP Leadership Self-Assessment.**

It's twelve honest statements about how your team works day to day. In about ten minutes you'll see whether Complacency, Red Tape, Assumptions or Politics is costing you the most, and you'll get a practical first move for your highest score.

One rule before you start: rate behaviors and systems, not people.

[[Get the Free Self-Assessment|https://cutthecrapleadership.com/self-assessment.html]]

If you try it, hit reply and tell me your highest letter. I'm curious which one shows up most.

Dr. Karen Hamilton$q$, 'draft' where not exists (select 1 from public.campaigns where subject = $q$Free: where is the crap costing your team?$q$);
insert into public.campaigns (subject, preheader, body, status) select $q$Before you plan next year, try this$q$, $q$The 45-minute Year-End CRAP Review: subtract before you add.$q$, $q$# Before you plan next year

Most year-end reviews add things: new goals, new initiatives, new priorities. This one subtracts first.

Block 45 minutes and ask one question for each letter:

- **Complacency:** What did we keep doing this year only because we did it last year?
- **Red tape:** Which step slowed us down most often, and what does it actually protect?
- **Assumptions:** Which belief shaped a big decision without anyone checking it?
- **Politics:** Where did relationships or appearances outweigh the criteria we said we'd use?

Then choose **one** thing not to carry into next year. Name what you'll protect while you cut it, who owns the change, and the date in the first quarter when you'll check whether it worked.

And go first: name one habit of your own you won't carry forward.

Wishing you a clear and restful end of the year.

Dr. Karen Hamilton$q$, 'draft' where not exists (select 1 from public.campaigns where subject = $q$Before you plan next year, try this$q$);
insert into public.campaigns (subject, preheader, body, status) select $q$The Cut the CRAP Leadership Academy is open$q$, $q$Online courses, a 30-Day Challenge and tools you can use this week.$q$, $q$# The Academy is open.

For the past few months I've been building something I'm proud of: **the Cut the CRAP Leadership Academy**, online courses that turn the book into practice.

- **Cut the CRAP Essentials:** the core idea in about two and a half hours
- **The Art of Leading with Clarity:** the full eight-module course, with a tool for every chapter
- **Four focused courses:** difficult conversations, coaching, fair decisions, and boundaries
- **The 30-Day Challenge:** one short prompt a day for thirty days
- **The 90-Day Transformation Program:** baseline your team, make one cut at a time, and prove it
- **Tools and workbooks:** the Difficult Conversation Field Guide, the Executive Leadership Toolkit and more

Every course includes practice scenarios, saved activities you can print, short quizzes, and a certificate of completion.

[[Visit the Academy|https://cutthecrapleadership.com/academy/store.html]]

Questions about which course fits you or your team? Just reply. I'll point you in the right direction.

Cut the crap. Keep the care. Do the work.

Dr. Karen Hamilton$q$, 'draft' where not exists (select 1 from public.campaigns where subject = $q$The Cut the CRAP Leadership Academy is open$q$);
select (select count(*) from public.welcome_emails) welcome, (select count(*) from public.campaigns where status='draft') drafts, (select count(*) from cron.job where jobname='welcome-series') job;
