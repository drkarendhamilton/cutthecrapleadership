-- 0027 TEAM EMAILS
-- 1. Automatic reply when someone asks about Academy courses for their team (workshops form,
--    Format = "Academy courses for our team" or "Workshop + Academy courses"). Adds an
--    "academy_teams" section to the inquiry auto-replies. Course prices per person are read
--    live from Products & Pricing; team discounts are below (Karen's choice, Dec 15 2026).
-- 2. Welcome email for an organization's leaders and team managers, sent from
--    Portal > Learning Reports when they are added (or with "Send welcome email").
-- Safe to run more than once: it only adds what is missing.

update public.settings
set value = value || jsonb_build_object('academy_teams', $json$
{
  "label": "team training",
  "prices_heading": "Course prices per person",
  "intro": "The Cut the CRAP Leadership™ Academy brings the framework from the book to your whole team as professional development they can finish on their own schedule. Everything below is included.",
  "includes": [
    "**A sign-in for every learner.** Each person works through the lessons at their own pace, on any device.",
    "**Lessons people actually finish.** Each video must be watched before moving on, every lesson ends with a short check-in question, and each module ends with a quiz.",
    "**Certificates of completion.** Learners who finish every lesson and pass every module quiz earn a verified certificate, a badge they can add to LinkedIn, and a transcript for professional development records. Courses do not award formal CEUs.",
    "**A My Team page for managers.** Progress, hours of learning and completion for each person on their team.",
    "**Organization Health reports for your leaders.** Where your people say the crap is (complacency, red tape, assumptions or politics), which ideas are sticking, what leaders committed to change, and suggested next steps. Group results only: individual answers and reflections are never shared, and a result appears only when at least five people contributed.",
    "**Help turning results into action.** A results debrief with your leadership team, plus the CRAP Audit workshop, a leadership team retreat or coaching when you want to go further (quoted separately).",
    "**One invoice.** We prepare a quote for your group, and you pay by secure invoice."
  ],
  "items": [
    ["5 to 9 people", "10% off every course", ""],
    ["10 to 24 people", "15% off every course", ""],
    ["25 to 49 people", "20% off every course", ""],
    ["50 to 99 people", "25% off every course", ""],
    ["100 or more people", "a custom quote", ""]
  ],
  "note": "Tennessee sales tax is added where it applies."
}
$json$::jsonb)
where key = 'inquiry_replies' and not (value ? 'academy_teams');

insert into public.settings (key, value) values ('org_welcome', $json$
{
  "subject": "Welcome to the Academy, {org}",
  "body": "# Welcome, {first}.\n\nThank you for choosing the Cut the CRAP Leadership™ Academy for {org}. You are listed as one of your organization's leaders, so this email has everything your organization gets and how to start.\n\n## What your organization gets\n\n- **A sign-in for every learner.** Each person works through the lessons at their own pace, on any device.\n- **Lessons people actually finish.** Each video must be watched before moving on, every lesson ends with a short check-in question, and each module ends with a quiz.\n- **Certificates of completion.** A verified certificate, a LinkedIn badge and a transcript for professional development records. Courses do not award formal CEUs.\n- **A My Team page for managers.** Progress, hours of learning and completion for each person on their team.\n- **Organization Health reports for you.** Where your people say the crap is, which ideas are sticking, what leaders committed to change, and suggested next steps. You can print or save any report as a PDF.\n- **Help turning results into action.** A results debrief with your leadership team, plus workshops and coaching when you want to go further.\n\n## Built for organizational health, not for judging people\n\nReports show group results only. Individual answers and written reflections are never shared, and a group result appears only when at least five people contributed. Your learners see this same promise in the Academy.\n\n## How to get started\n\n- **Step 1.** Reply to this email with each learner's name and email address. A spreadsheet is fine. Tell me who manages each team.\n- **Step 2.** I enroll everyone, add them to their teams and send each person their sign-in steps.\n- **Step 3.** Sign in to see your Organization Health report. It fills in as your people move through the lessons.\n\n[[Open Organization Health|{site}/academy/org-health.html]]\n\nYour links: [the Academy]({site}/academy/dashboard.html), [My Team]({site}/academy/team.html) and [Organization Health]({site}/academy/org-health.html).\n\nWhen you have results, I'd love to walk your leadership team through them. Just reply to this email and we'll set a time.",
  "manager_subject": "Your team is ready in the Academy",
  "manager_body": "# Welcome, {first}.\n\nYou've been added as a manager for {team} at {org} in the Cut the CRAP Leadership™ Academy. Here is what you can see and how to use it.\n\n## Your My Team page\n\n- **Progress for each person** on your team, course by course.\n- **Hours of learning and completion dates** for professional development records.\n- **Your team's Organization Health report:** where your people say the crap is, which ideas are sticking and suggested next steps.\n\n## Built for team health, not for judging people\n\nYou see progress and completion. Individual answers and written reflections are never shared, and a group result appears only when at least five people contributed.\n\n## One thing to do this week\n\nFinish the first module yourself before you ask your team to. The leader goes first.\n\n[[Open My Team|{site}/academy/team.html]]\n\nQuestions? Just reply to this email."
}
$json$::jsonb)
on conflict (key) do nothing;
