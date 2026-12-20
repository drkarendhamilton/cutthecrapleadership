-- CUT THE CRAP IN 2027 campaign (Karen's brief, Dec 19 2026).
--   prospects:            outreach and partnership list. Kept apart from subscribers: nobody here is emailed by the system
--                         or added to the mailing list. Karen approves every recipient and every message first.
--   social_posts.campaign / campaigns.campaign: tags the campaign's posts and email drafts so the dashboard can show them.
--   campaigns.send_on:    the planned send date for a draft (the Portal still sends only when Karen presses Send).
-- Prospect rows are NOT seeded here (this file is public). They are imported in the Portal with Import Research.
-- Everything seeded here is a DRAFT. Nothing is posted or sent by this file. Safe to run more than once.

create table if not exists public.prospects (
  id              uuid primary key default gen_random_uuid(),
  first_name      text,
  last_name       text,
  title           text,
  organization    text not null,
  industry        text,
  location        text,
  email           text,                      -- public professional email, only when verified
  linkedin_url    text,
  website         text,
  contact_source  text,                      -- where the contact details were verified (page link), or who gave them
  origin          text not null default 'researched' check (origin in ('existing','researched','chatgpt_import')),
  relationship    text,                      -- existing relationship, in plain words
  segment         text not null default 'A' check (segment in ('A','B','C','D','E','F','G')),
  opportunity     text not null default 'other' check (opportunity in ('bulk_books','speaking','workshop','podcast','partnership','coaching','book_club','sharing','other')),
  reason          text,                      -- why this person or organization
  tier            integer not null default 2 check (tier between 1 and 3),
  outreach_draft  text,                      -- the personalized message, for Karen to approve and send herself
  approved        boolean not null default false,   -- Karen approved this recipient and message
  contacted_on    date,
  follow_up_on    date,
  response        text,
  status          text not null default 'review' check (status in ('research','review','approved','contacted','replied','in_conversation','proposal','won','declined','no_response','do_not_contact')),
  ext_id          text unique,               -- id from imported research (for example CTC27-001), so a second import never doubles a row
  contact_channel text,                      -- Email, speaker proposal form, guest application, research only ...
  contact_url     text,                      -- the official form or page to use
  pitch_topic     text,
  email_subject   text,
  planned_on      date,                      -- proposed first outreach date
  proposal_deadline date,                    -- conference or call-for-proposals deadline
  followups_sent  integer not null default 0,-- 0 = none yet. Two follow-ups at most, then the sequence closes.
  est_value_cents integer,                   -- only where a real quote or request supports it
  permission      text not null default 'no_marketing' check (permission in ('no_marketing','one_to_one_only','subscriber','asked_not_to_contact')),
  notes           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists prospects_status on public.prospects (status, tier);
alter table public.prospects enable row level security;
drop policy if exists "admin prospects" on public.prospects;
create policy "admin prospects" on public.prospects for all using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.prospects to authenticated;

alter table public.social_posts add column if not exists campaign text;
alter table public.campaigns    add column if not exists campaign text;
alter table public.campaigns    add column if not exists send_on  date;

-- ---------- Content calendar: 22 dated items, all drafts for Karen's weekly approval ----------
do $$
begin
  if exists (select 1 from public.social_posts where campaign = 'ctc2027') then return; end if;
  insert into public.social_posts (campaign, platform, week_of, scheduled_for, title, body, first_comment, notes) values
  ('ctc2027','linkedin', date '2026-12-21', timestamptz '2026-12-26 08:15-06', 'Campaign teaser',
$p$Something is coming January 1.

It is not another resolution.

It is one question I want every leader to answer before the new year starts:

What are you tolerating that you should be eliminating?

More soon.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com', 'Image: campaign teaser graphic (Drive > 07 Marketing > Cut the CRAP in 2027).'),

  ('ctc2027','youtube_short', date '2026-12-21', timestamptz '2026-12-26 12:00-06', 'Teaser Short: New Year. Same Problems?',
$p$New year. Same problems? January 1, we start cutting. #CutTheCRAP2027 #CutTheCRAPLeadership #leadership #Shorts$p$,
   null, '20-second vertical teaser cut from the commercial (project files ctc-2027/commercial/CTC2027-Teaser-Short-Dec26-9x16.mp4). Opens on Dr. K on camera (Shorts rule). Tick the YouTube AI/altered box.'),

  ('ctc2027','linkedin', date '2026-12-28', timestamptz '2026-12-28 08:15-06', 'What are you leaving behind in 2026?',
$p$Before you write one goal for 2027, write a different list.

What are you leaving behind in 2026?

The meeting nobody needs. The form nobody reads. The conversation you keep postponing. The rule that protects the process and fails the people.

Most leaders plan what to add. Sometimes the responsible move is subtraction.

Name one thing your team should not have to carry into January. Tell me in the comments.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/leadership-reset.html', 'Image: "Leaving behind in 2026" graphic. Same day as the Dec 28 email.'),

  ('ctc2027','youtube_video', date '2026-12-28', timestamptz '2026-12-30 12:00-06', 'Campaign commercial: CUT THE CRAP IN 2027',
$p$Every January, leaders make new plans. But what good is a new strategy when you are still tolerating the same old problems?

2027 is the year we stop tolerating what we should be eliminating.

A new year. A higher standard. No more excuses.

Cut the CRAP. Keep the Care. Do the Work.

Free: The 2027 Leadership Reset https://cutthecrapleadership.com/leadership-reset.html
The book: https://www.amazon.com/dp/B0HW37D82W

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   null, 'Full landscape commercial on YouTube; then set it as the channel trailer for January. Needs Karen''s approval first. Tick the AI/altered box (her digital twin speaks in it).'),

  ('ctc2027','linkedin', date '2026-12-28', timestamptz '2026-12-30 08:15-06', 'Official commercial on LinkedIn',
$p$New year. Same problems?

Every January, leaders make new plans. But a new strategy cannot fix what we keep tolerating.

Complacency. Red tape. Assumptions. Politics.

The CRAP is never the people, and it is never the standard.

Here is the official commercial for CUT THE CRAP IN 2027. Watch it, then tell me: what are you cutting first?

A New Year. A Higher Standard. No More Excuses.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
$p$The book: https://www.amazon.com/dp/B0HW37D82W
Subscribe on YouTube: https://www.youtube.com/@CutTheCrapLeadership
Free 2027 Leadership Reset: https://cutthecrapleadership.com/leadership-reset.html$p$,
   'Native LinkedIn video (square version). Then add it to LinkedIn Featured for January.'),

  ('ctc2027','youtube_short', date '2026-12-28', timestamptz '2026-12-31 12:00-06', 'New Year''s Eve Short: the full commercial',
$p$Tomorrow we start cutting. A New Year. A Higher Standard. No More Excuses. #CutTheCRAP2027 #CutTheCRAPLeadership #leadership #Shorts$p$,
   null, 'Vertical version of the commercial (58 seconds). Tick the YouTube AI/altered box.'),

  ('ctc2027','linkedin', date '2026-12-28', timestamptz '2026-12-31 08:15-06', 'New Year''s Eve leadership countdown',
$p$A New Year's Eve countdown for leaders.

4. Complacency you have been calling experience.
3. Red tape you have been calling accountability.
2. Assumptions you have been calling knowledge.
1. Politics you have been calling leadership.

Changing the calendar does not change the culture.

Tomorrow we start cutting.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/leadership-reset.html', 'Image: countdown graphic.'),

  ('ctc2027','linkedin', date '2026-12-28', timestamptz '2027-01-01 08:15-06', 'Official campaign launch',
$p$2027: A New Year. A Higher Standard. No More Excuses.

Before you add another strategic initiative, schedule another meeting, introduce another policy, or make another leadership resolution, ask yourself one question:

What are you tolerating that you should be eliminating?

Too many organizations are carrying the same problems into a different calendar year.

Complacency disguised as experience.
Red tape disguised as accountability.
Assumptions disguised as knowledge.
Politics disguised as leadership.

A new year means very little if we continue protecting the same behaviors that prevented us from moving forward in the last one.

That's why I'm launching CUT THE CRAP IN 2027.

Throughout January, we're going to challenge the behaviors, systems, and practices that undermine leadership effectiveness and organizational success.

Through my book, Cut the CRAP Leadership, and my podcast, Cappuccinos & Cuts with Dr. K, we'll have the conversations leaders need to have, not just the ones they're comfortable having.

This isn't about attacking people. It's about eliminating what prevents people and organizations from thriving.

The CRAP is never the people, and it is never the standard.

Enough is enough.

Let's stop carrying yesterday's problems into tomorrow's opportunities.

Cut the CRAP. Keep the Care. Do the Work.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
$p$The book: https://www.amazon.com/dp/B0HW37D82W
The podcast: https://www.youtube.com/@CutTheCrapLeadership
Free 2027 Leadership Reset: https://cutthecrapleadership.com/leadership-reset.html$p$,
   'Karen''s approved wording. Image: campaign key art. Links go in the first comment.'),

  ('ctc2027','newsletter', date '2026-12-28', timestamptz '2027-01-02 08:15-06', 'Email launch announcement',
   'See the email draft "The question I want you to answer before Monday" in Email Marketing.', null, 'Email, not a post.'),

  ('ctc2027','linkedin', date '2027-01-04', timestamptz '2027-01-04 08:15-06', 'Week 1 challenge: Complacency',
$p$Week 1: Stop protecting yesterday's success.

Complacency does not look like failure. It looks like stability.

It sounds like "we've always done it this way," said by good people who stopped asking whether the way still works.

This week's challenge: find one practice your team protects only because it has always been done that way. Ask the people who live with it one question. "If we were starting today, would we build it like this?"

Then listen. Do not defend it.

What is one thing your organization does out of habit and nothing else?

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'Free 2027 Leadership Reset: https://cutthecrapleadership.com/leadership-reset.html
The book: https://www.amazon.com/dp/B0HW37D82W', 'Image: Week 1 challenge card.'),

  ('ctc2027','linkedin', date '2027-01-04', timestamptz '2027-01-06 08:15-06', 'Week 1 supporting: complacency article',
$p$Complacency rarely announces itself.

Nobody stands up in a meeting and says, "I have stopped trying." It shows up as a team that is busy, pleasant, and no longer getting better.

I wrote about how to spot it, and what to do first. Link in the comments.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/blog-complacency-in-leadership.html', 'Uses the existing blog post. No new article needed.'),

  ('ctc2027','linkedin', date '2027-01-04', timestamptz '2027-01-08 08:15-06', 'Week 1 reflection',
$p$A Friday question for leaders.

Where have you been most comfortable this year?

That may be the first place you need to cut.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/leadership-reset.html', 'Pair with that week''s Short or podcast episode if one is scheduled. Do not make a new video for it.'),

  ('ctc2027','linkedin', date '2027-01-11', timestamptz '2027-01-11 08:15-06', 'Week 2 challenge: Red Tape',
$p$Week 2: Stop confusing bureaucracy with accountability.

A signature is not accountability. A form is not accountability. Five approvals for a decision one person could make is not accountability.

Accountability is a name, a deadline, and an honest report back to the people affected.

This week's challenge: find one process that slows your people down without protecting anything. Not the safeguard. Not the person. The obstacle.

Ask the team that uses it what it costs them in a week.

What is one approval or form your team could lose tomorrow and nobody would be less safe?

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'Free 2027 Leadership Reset: https://cutthecrapleadership.com/leadership-reset.html
The book: https://www.amazon.com/dp/B0HW37D82W', 'Image: Week 2 challenge card.'),

  ('ctc2027','linkedin', date '2027-01-11', timestamptz '2027-01-13 08:15-06', 'Week 2 supporting: red tape article',
$p$Some rules protect people. Keep those.

Some rules only protect the rule. Those are the ones costing your best people their patience.

Here is how I tell the difference, and how to cut one without cutting a safeguard. Link in the comments.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/blog-cut-red-tape.html', 'Uses the existing blog post.'),

  ('ctc2027','linkedin', date '2027-01-11', timestamptz '2027-01-15 08:15-06', 'Week 2 reflection',
$p$A Friday question for leaders.

If your newest employee had to explain why your slowest process exists, could they?

Could you?

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/leadership-reset.html', 'Pair with that week''s Short or podcast episode if one is scheduled.'),

  ('ctc2027','linkedin', date '2027-01-18', timestamptz '2027-01-18 08:15-06', 'Week 3 challenge: Assumptions',
$p$Week 3: Stop making decisions based on what you think you know.

My favorite leadership question is four words long.

How do you know?

Asked to learn, not to embarrass. Most of what we "know" about our people, we decided a long time ago and never checked.

This week's challenge: pick one assumption you are leading from. About a person, a team, or a problem. Then go ask the people it affects, and let them teach you.

What is one thing you believed about your team that turned out to be wrong?

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'Free 2027 Leadership Reset: https://cutthecrapleadership.com/leadership-reset.html
The book: https://www.amazon.com/dp/B0HW37D82W', 'Image: Week 3 challenge card.'),

  ('ctc2027','linkedin', date '2027-01-18', timestamptz '2027-01-20 08:15-06', 'Week 3 supporting: assumptions article',
$p$Some assumptions come from data. Some come from an old hurt we never dealt with.

The second kind is harder to see, because it feels like wisdom.

I wrote about how unhealed hurt shapes the decisions leaders make, and how to check yourself. Link in the comments.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/blog-unhealed-hurt-leadership-decisions.html', 'Uses the existing blog post.'),

  ('ctc2027','linkedin', date '2027-01-18', timestamptz '2027-01-22 08:15-06', 'Week 3 reflection',
$p$A Friday question for leaders.

Who on your team have you already decided about?

When did you last check?

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/leadership-reset.html', 'Pair with that week''s Short or podcast episode if one is scheduled.'),

  ('ctc2027','linkedin', date '2027-01-25', timestamptz '2027-01-25 08:15-06', 'Week 4 challenge: Politics',
$p$Week 4: Stop allowing personal agendas to undermine organizational purpose.

Politics is what happens when who you know matters more than what is true.

Your people see it. They see who gets the exception, who gets the benefit of the doubt, and whose mistakes get explained away. They adjust their effort to match.

This week's challenge: look at your last three decisions about people. An assignment, an exception, a promotion. Would each one hold up if you had to explain it to the whole team?

Fair is not a feeling. It is a design.

Where does favoritism hide in plain sight at work?

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'Free 2027 Leadership Reset: https://cutthecrapleadership.com/leadership-reset.html
The book: https://www.amazon.com/dp/B0HW37D82W', 'Image: Week 4 challenge card.'),

  ('ctc2027','linkedin', date '2027-01-25', timestamptz '2027-01-27 08:15-06', 'Week 4 supporting: politics article',
$p$Favoritism is expensive.

It costs you the trust of everyone who is not the favorite, and that is most of your team.

Here is what office politics really costs, and where a leader starts. Link in the comments.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/blog-office-politics-favoritism.html', 'Uses the existing blog post.'),

  ('ctc2027','linkedin', date '2027-01-25', timestamptz '2027-01-29 08:15-06', 'Week 4 reflection',
$p$A Friday question for leaders.

Whose voice carries more weight in your meetings than their evidence does?

What would it take to change that?

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'https://cutthecrapleadership.com/leadership-reset.html', 'Pair with that week''s Short or podcast episode if one is scheduled.'),

  ('ctc2027','linkedin', date '2027-01-25', timestamptz '2027-01-31 08:15-06', 'Campaign conclusion and results',
$p$Four weeks. Four cuts. Complacency, red tape, assumptions, politics.

Thank you to every leader who took the challenge with me this month.

Here is what I heard most: [add the real themes from comments and replies before posting].

January is ending. The standard is not.

Pick one cut you made this month and protect it. Then pick the next one.

Cut the CRAP. Keep the Care. Do the Work.

#CutTheCRAP2027 #CutTheCRAPLeadership$p$,
   'Free 2027 Leadership Reset: https://cutthecrapleadership.com/leadership-reset.html
The book: https://www.amazon.com/dp/B0HW37D82W', 'Fill the bracket with real results only. No invented numbers. Claude drafts it from the dashboard the week of Jan 25.');
end $$;

-- ---------- Email sequence: 7 drafts in Email Marketing. Sent only to confirmed subscribers, only when Karen presses Send. ----------
do $$
begin
  if exists (select 1 from public.campaigns where campaign = 'ctc2027') then return; end if;
  insert into public.campaigns (campaign, send_on, topic, subject, preheader, body) values
  ('ctc2027', date '2026-12-28', 'notes', 'What are you leaving behind in 2026?', 'Before you plan one thing for 2027, make a different list.',
$p$# What are you leaving behind in 2026?

This is the week leaders write goals. I want you to write a different list first.

Not what you will add in 2027. What you will stop carrying into it.

The meeting nobody needs. The form nobody reads. The conversation you keep postponing. The rule that protects the process and fails the people.

Most planning is addition. Sometimes the responsible move is subtraction.

## Try this before January 1

Ask yourself four questions:

- What are we tolerating?
- What is it costing the people we serve?
- What must we stop, repair, or protect?
- Who will own the change?

I turned those four questions into a free working guide you can use by yourself or with your team. It is called The 2027 Leadership Reset.

[[Get the 2027 Leadership Reset|https://cutthecrapleadership.com/leadership-reset.html]]

Something new starts January 1. I will tell you about it then.

**One thing to do this week:** write down one thing your team should not have to carry into January. Just one.$p$),

  ('ctc2027', date '2027-01-02', 'notes', 'Cut the CRAP in 2027 — A New Year. A Higher Standard.', 'Four barriers. One month. Practical leadership action.',
$p$# Happy New Year!

I'm excited to officially invite you to join me for **CUT THE CRAP IN 2027**, a leadership initiative inspired by my newly released book, *Cut the CRAP Leadership*, and my podcast, *Cappuccinos & Cuts with Dr. K*.

Every January, leaders establish new goals, introduce new strategies, and make new commitments. But what good is a new strategy if we're still tolerating the same old problems?

Throughout January, we're going to address four things that stand between leaders and their results:

**Complacency. Red Tape. Assumptions. Politics.**

![Watch the Cut the CRAP in 2027 commercial](https://cutthecrapleadership.com/video/cut-the-crap-2027-commercial-thumbnail.jpg){https://youtu.be/jatJjqDN8A4}

[[Watch the Commercial|https://youtu.be/jatJjqDN8A4]]

This initiative is about more than selling a book. It's about challenging the behaviors, systems, and practices that prevent people and organizations from reaching their full potential.

Whether you're an executive, business owner, educator, manager, or emerging leader, I invite you to join the conversation, participate in our weekly leadership challenges, and share this initiative with others.

[[Get Your Copy of Cut the CRAP Leadership|https://www.amazon.com/dp/B0HW37D82W]]

[[YouTube: Join the conversation on YouTube|https://www.youtube.com/@CutTheCrapLeadership]]

Start with the free [2027 Leadership Reset](https://cutthecrapleadership.com/leadership-reset.html): four questions every leader should answer before moving forward.

I'm also welcoming opportunities to partner with organizations interested in leadership development, executive retreats, professional development workshops, corporate book discussions, and speaking engagements. Just reply to this email.

Changing the calendar doesn't change the culture. Leaders do.

A New Year. A Higher Standard. No More Excuses.

Cut the CRAP. Keep the Care. Do the Work.$p$),

  ('ctc2027', date '2027-01-09', 'notes', 'Week 1: Stop protecting yesterday''s success', 'Complacency does not look like failure. It looks like stability.',
$p$# Stop protecting yesterday's success.

Complacency does not look like failure. It looks like stability.

It sounds like "we've always done it this way," said by good people who stopped asking whether the way still works.

And here is the part leaders have to own: we usually built the thing we are now protecting. It worked once. That is exactly why it is hard to cut.

One caution. Don't eliminate a standard just because it is inconvenient. Eliminate the habits that keep you from meeting it.

## This week's challenge

- **Cut this:** one practice your team protects only because it has always been done that way.
- **Do this:** ask the people who live with it, "If we were starting today, would we build it like this?" Then listen. Do not defend it.
- **The tool:** page one of the [2027 Leadership Reset](https://cutthecrapleadership.com/leadership-reset.html). What are we tolerating?

## A question to sit with

Where have you been most comfortable? That may be the first place you need to cut.

If you want to go deeper, I wrote about [how to spot complacency before it costs you](https://cutthecrapleadership.com/blog-complacency-in-leadership.html), and the book spends its first part on it.

[[Read the Book|https://www.amazon.com/dp/B0HW37D82W]]

Hit reply and tell me the practice you picked. I read every answer.$p$),

  ('ctc2027', date '2027-01-16', 'notes', 'Week 2: That is not accountability. That is red tape.', 'A signature is not accountability. A name and a deadline is.',
$p$# Stop confusing bureaucracy with accountability.

A signature is not accountability. A form is not accountability. Five approvals for a decision one person could make is not accountability.

Accountability is a name, a deadline, and an honest report back to the people affected.

Some rules protect people. Keep those. Some rules only protect the rule. Those are the ones costing your best people their patience.

## This week's challenge

- **Cut this:** one process that slows your people down without protecting anything. Not the safeguard. Not the person. The obstacle.
- **Do this:** trace one routine decision from start to finish. Which steps protect safety, quality, compliance, or accountability? Which steps only repeat work? Ask the team that uses it what it costs them in a week. Hours, not opinions.
- **The tool:** question two of the [2027 Leadership Reset](https://cutthecrapleadership.com/leadership-reset.html). What is it costing the people we serve?

## A question to sit with

If your newest employee had to explain why your slowest process exists, could they? Could you?

More on telling a safeguard from an obstacle: [how to cut red tape without cutting what matters](https://cutthecrapleadership.com/blog-cut-red-tape.html).

[[Read the Book|https://www.amazon.com/dp/B0HW37D82W]]

Hit reply and tell me the process you would cut tomorrow.$p$),

  ('ctc2027', date '2027-01-23', 'notes', 'Week 3: How do you know?', 'Four words that will change the decisions you make this week.',
$p$# Stop making decisions based on what you think you know.

My favorite leadership question is four words long.

**How do you know?**

Asked to learn, not to embarrass. And asked of myself first.

Most of what we "know" about our people, we decided a long time ago and never checked. Some of it came from evidence. Some of it came from one bad day, or from an old hurt that has nothing to do with the person in front of us.

## This week's challenge

- **Cut this:** one assumption you are leading from. About a person, a team, or a problem.
- **Do this:** take one decision you are about to make. Write down what you know, what you believe, and what you still need to verify. Then go to the people it affects and ask. Let them teach you.
- **The tool:** question three of the [2027 Leadership Reset](https://cutthecrapleadership.com/leadership-reset.html). What must we stop, repair, or protect?

## A question to sit with

Who on your team have you already decided about? When did you last check?

A little more on where assumptions come from: [how unhealed hurt affects leadership decisions](https://cutthecrapleadership.com/blog-unhealed-hurt-leadership-decisions.html).

[[Read the Book|https://www.amazon.com/dp/B0HW37D82W]]

Hit reply and tell me one thing you believed about your team that turned out to be wrong.$p$),

  ('ctc2027', date '2027-01-30', 'notes', 'Week 4: Fair is not a feeling', 'Your people already know who gets the exception.',
$p$# Stop allowing personal agendas to undermine organizational purpose.

Politics is what happens when who you know matters more than what is true.

Your people see it. They see who gets the exception, who gets the benefit of the doubt, and whose mistakes get explained away. Then they adjust their effort to match.

Fair is not a feeling. It is a design. And the leader goes first. You can be firm without being cruel and compassionate without being vague.

## This week's challenge

- **Cut this:** one decision habit that rewards closeness to you instead of contribution to the mission.
- **Do this:** look at your last three decisions about people. An assignment, an exception, a promotion. Would each one hold up if you had to explain it to the whole team?
- **The tool:** question four of the [2027 Leadership Reset](https://cutthecrapleadership.com/leadership-reset.html). Who will own the change?

## A question to sit with

Whose voice carries more weight in your meetings than their evidence does?

More here: [what office politics and favoritism really cost](https://cutthecrapleadership.com/blog-office-politics-favoritism.html).

[[Read the Book|https://www.amazon.com/dp/B0HW37D82W]]

Hit reply and tell me where favoritism hides in plain sight where you work. No names needed.$p$),

  ('ctc2027', date '2027-02-02', 'notes', 'January is over. The standard is not.', 'Four cuts, what comes next, and one small favor.',
$p$# January is over. The standard is not.

Four weeks. Four cuts. Complacency, red tape, assumptions, politics.

Thank you for doing this with me. I mean that.

Here is what I heard most from leaders this month: [add the real themes from replies and comments before sending].

## What comes next

- **Keep one cut.** Pick the change you made this month that mattered most, and protect it. Name the person responsible, the next action, and a date to review progress.
- **Bring it to your team.** The [2027 Leadership Reset](https://cutthecrapleadership.com/leadership-reset.html) works even better in a room. So does the book.
- **Want me in the room?** I lead keynotes and workshops on this work. [Tell me about your team](https://cutthecrapleadership.com/workshops.html).

## One small favor

If the book has helped you, an honest review on Amazon helps other leaders find it. Two sentences is plenty. Say what was true for you.

[[Leave an Honest Review|https://www.amazon.com/review/create-review?asin=B0HW37D82W]]

**One thing to do this week:** choose your next cut. Just one.

Cut the CRAP. Keep the Care. Do the Work.$p$);
end $$;
