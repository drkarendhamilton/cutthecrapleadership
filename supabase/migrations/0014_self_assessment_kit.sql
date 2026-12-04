-- Free Self-Assessment: emailed automatically when someone requests it on the website.
update public.settings set value = jsonb_set(value::jsonb, '{kits,selfassessment}', '{
  "name": "Free CRAP Leadership Self-Assessment",
  "subject": "Your free CRAP Leadership Self-Assessment",
  "auto": true,
  "intro": "Thank you for requesting the CRAP Leadership Self-Assessment. It takes about ten minutes. Think about your team over the last 60 to 90 days, score the twelve statements, and look at your highest letter first. Remember: rate behaviors and systems, not people.",
  "files": [{"title": "The CRAP Leadership Self-Assessment (PDF)", "path": "products/crap-leadership-self-assessment.pdf"}],
  "after": "Want to take the next step? Cut the CRAP Essentials is a short online course that shows you how to run this assessment with your whole team and choose your first cut. Visit cutthecrapleadership.com/academy/store.html."
}'::jsonb, true) where key = 'client_downloads';
select jsonb_object_keys(value::jsonb->'kits') from public.settings where key = 'client_downloads';
