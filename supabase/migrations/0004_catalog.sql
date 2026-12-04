-- =====================================================================
-- Public Academy catalog: show everything offered, with prices.
-- 'coming_soon' items are visible on the Academy page but cannot be bought
-- (checkout only accepts 'published').
-- =====================================================================
alter table public.products drop constraint if exists products_status_check;
alter table public.products add constraint products_status_check
  check (status in ('draft','coming_soon','published','archived'));
alter table public.products add column if not exists outline text[] not null default '{}';
alter table public.products add column if not exists hours numeric(5,1);

drop policy if exists "public catalog" on public.products;
create policy "public catalog" on public.products for select
  using (status in ('published','coming_soon') or public.is_admin());

-- Focused courses built from single chapters of the book.
insert into public.products (slug, title, subtitle, kind, price_cents, billing, sort_order) values
 ('say-the-real-thing-course', 'Say the Real Thing: Clear, Kind, Difficult Conversations', 'Tell people what is true, make a fair decision, and follow through.', 'course', 7900, 'one_time', 72),
 ('coach-down-learn-up-course', 'Ask, Then Let Them Teach You: Coach Down, Learn Up', 'Draw answers out of your people, and let them sharpen you.', 'course', 7900, 'one_time', 74),
 ('fair-by-design-course', 'Fair by Design: Cutting Politics from Decisions', 'Keep relationships and influence from outranking integrity.', 'course', 7900, 'one_time', 76),
 ('stop-carrying-course', 'Stop Carrying What Isn''t Yours: Boundaries and Delegation', 'Hand work back without abandoning people, and lead for the long game.', 'course', 6900, 'one_time', 78)
on conflict (slug) do nothing;

update public.products set outline = array[
  'Twelve statements across Complacency, Red Tape, Assumptions and Politics, adapted from the book''s CRAP Audit',
  'Instant scoring that shows where obstruction is highest',
  'A suggested first move for your top area'], hours = 0.3
 where slug = 'crap-leadership-self-assessment';
update public.products set outline = array[
  'A one-page standard for following through on what you say',
  'Owner, support and deadline prompts for every commitment',
  'Weekly review questions drawn from the book''s Make It Count sections'] where slug = 'leadership-accountability-checklist';
update public.products set outline = array[
  'The Difficult Conversation Field Guide from the book, expanded',
  'The Truth-to-Action Conversation: fact, impact, what you need to hear, action, follow-up',
  'Opening lines, what to avoid, and how to close with a clear next step'] where slug = 'difficult-conversation-field-guide';
update public.products set outline = array[
  'All eight chapter tools as fillable pages',
  'Team Worksheets 1 to 8: from talk to decision',
  'Space for your answers to each chapter''s closing question'] where slug = 'digital-companion-workbook';
update public.products set outline = array[
  'The CRAP Audit with a facilitator guide and scoring sheet',
  'Coasting Audit, One-Sentence Rule Test, Assumption Check, Influence and Integrity Check',
  'Truth-to-Action Conversation, Leadership Listening Guide, Standards Audit, Three-Column Handoff',
  'Meeting scripts for the process everyone hates and the coaching conversation'] where slug = 'executive-leadership-toolkit';
update public.products set outline = array[
  'Choose one genuine obstruction and one measurable improvement',
  'A short daily prompt, from writing your leadership promise to naming owners',
  'Weekly checkpoints: action, owner and review date',
  'Less friction for your team, not more paperwork'], hours = 6 where slug = '30-day-leadership-challenge';
update public.products set title = 'Cut the CRAP Essentials: The Job Is Subtraction', subtitle = 'The core idea of the book in one short course.',
  outline = array[
  'Why leadership is often a subtraction problem, not an addition problem',
  'The four cuts: Complacency, Red Tape, Assumptions and Politics',
  'Run the CRAP Audit on your own team',
  'Choose your first cut and the measure that will show it worked'], hours = 2 where slug = 'introductory-leadership-course';
update public.products set outline = array[
  'Module 1, Cut Complacency: stop coasting on last year''s win. Tool: the Coasting Audit',
  'Module 2, Cut Red Tape: separate safeguards from stumbling blocks. Tool: the One-Sentence Rule Test',
  'Module 3, Cut Assumptions: act on what you have checked. Tool: the Assumption Check',
  'Module 4, Cut Politics: put integrity and fairness ahead of influence. Tool: the Influence and Integrity Check',
  'Module 5, Say the Real Thing: clarity without cruelty. Tool: the Truth-to-Action Conversation',
  'Module 6, Ask, Then Let Them Teach You: coach down, learn up. Tool: the Leadership Listening Guide',
  'Module 7, Guard the Standard: what you tolerate becomes your standard. Tool: the Standards Audit',
  'Module 8, Stop Carrying What Isn''t Yours: boundaries and the long game. Tool: the Three-Column Handoff',
  'Each module: video lessons, reading, a workplace scenario, worksheets, a graded quiz (80% to pass) and a certificate of completion'],
  hours = 12 where slug = 'art-of-leading-with-clarity';
update public.products set outline = array[
  'Chapter 5 in depth: clarity as a discipline, not a personality trait',
  'The Truth-to-Action Conversation and the Difficult Conversation Field Guide',
  'Practice scenarios: the hard conversation that actually helps'], hours = 3 where slug = 'say-the-real-thing-course';
update public.products set outline = array[
  'Chapter 6 in depth: coaching is not an answer-dumping service',
  'The coaching meeting you can copy, and the Leadership Listening Guide',
  'Building the security to not be the smartest person in the room'], hours = 3 where slug = 'coach-down-learn-up-course';
update public.products set outline = array[
  'Chapter 4 in depth: when relationships and appearances outrank integrity',
  'The Influence and Integrity Check and the Politics and Fairness worksheet',
  'Documenting decisions and explaining them fairly'], hours = 3 where slug = 'fair-by-design-course';
update public.products set outline = array[
  'Chapter 8 in depth: the cost of being everybody''s fixer',
  'The Three-Column Handoff: what only you can do, what you oversee, what others can own',
  'The boundary sentence you will use'], hours = 2.5 where slug = 'stop-carrying-course';
update public.products set subtitle = 'Choose any three focused courses.', outline = array[
  'Pick any three courses from the Academy',
  'Save compared with buying them one at a time'] where slug = 'three-course-bundle';
update public.products set outline = array[
  'Start with a CRAP Audit baseline for your team',
  'The Final Field Guide: 90 Days of Visible Change',
  'Monthly checkpoints and a repeat audit at day 90 to measure progress',
  'Includes the signature course and the Executive Leadership Toolkit'], hours = 20 where slug = '90-day-transformation-program';
update public.products set outline = array[
  'Every course in the Academy',
  'The 30-Day Challenge and the 90-Day Transformation Program',
  'The Digital Companion Workbook and Executive Leadership Toolkit',
  'A professional development transcript of your completed hours'] where slug = 'complete-leadership-development-program';
update public.products set outline = array[
  'Access to every course while you are a member',
  'New leadership resources each month',
  'Cancel anytime'] where slug = 'executive-membership';

-- Show the whole catalog as "coming soon" until each item is opened for sale.
update public.products set status = 'coming_soon' where status = 'draft';
