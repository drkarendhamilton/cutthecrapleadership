-- Starter catalog from the proposed introductory pricing.
-- Everything starts as a DRAFT: nothing is visible or purchasable until
-- Karen reviews the price and publishes it from the Business Portal.
-- Where a range was proposed, the low end is entered; change it any time.
insert into public.products (slug, title, subtitle, kind, price_cents, billing, sort_order) values
 ('crap-leadership-self-assessment', 'CRAP Leadership Self-Assessment', 'Find where Complacency, Red Tape, Assumptions and Politics are costing your team.', 'digital',     0, 'one_time',  10),
 ('leadership-accountability-checklist', 'Leadership Accountability Checklist', 'A one-page standard for following through.', 'digital',               700, 'one_time',  20),
 ('difficult-conversation-field-guide', 'Difficult Conversation Field Guide', 'Say the real thing, clearly and kindly.', 'digital',                   1200, 'one_time',  30),
 ('digital-companion-workbook', 'Digital Companion Workbook', 'Every worksheet from the book, ready to fill in.', 'digital',                       1900, 'one_time',  40),
 ('executive-leadership-toolkit', 'Executive Leadership Toolkit', 'The audits, checks and guides from the book in one kit.', 'digital',          3900, 'one_time',  50),
 ('30-day-leadership-challenge', '30-Day Leadership Challenge', 'One small, visible change every day for a month.', 'program',                   3900, 'one_time',  60),
 ('introductory-leadership-course', 'Introductory Leadership Course', 'Start cutting the CRAP in your first week.', 'course',                       4900, 'one_time',  70),
 ('art-of-leading-with-clarity', 'Cut the CRAP Leadership™: The Art of Leading with Clarity', 'The complete eight-module signature course.', 'course', 14900, 'one_time', 80),
 ('three-course-bundle', 'Three-Course Bundle', 'Choose your path through three courses.', 'bundle',                                           19900, 'one_time',  90),
 ('90-day-transformation-program', '90-Day Transformation Program', '90 days of visible change, guided.', 'program',                          24900, 'one_time', 100),
 ('complete-leadership-development-program', 'Complete Leadership Development Program', 'Every course, tool and program.', 'program',       39900, 'one_time', 110),
 ('executive-membership', 'Executive Membership', 'Ongoing access, new resources each month.', 'membership',                                     2900, 'monthly',  120);

-- The flagship course shell (modules are filled with full content in Phase Two).
insert into public.courses (product_id, slug, title, summary, instructional_hours, passing_score)
select id, 'art-of-leading-with-clarity', title, 'Eight modules built on the book: cut Complacency, Red Tape, Assumptions and Politics, then lead with clarity.', 0, 80
from public.products where slug = 'art-of-leading-with-clarity';

insert into public.modules (course_id, position, title)
select c.id, m.pos, m.title from public.courses c,
 (values (1,'Cut Complacency'),(2,'Cut Red Tape'),(3,'Cut Assumptions'),(4,'Cut Politics'),
         (5,'Say the Real Thing'),(6,'Ask, Then Let Them Teach You'),(7,'Guard the Standard'),(8,'Stop Carrying What Isn''t Yours')) as m(pos, title)
where c.slug = 'art-of-leading-with-clarity';
