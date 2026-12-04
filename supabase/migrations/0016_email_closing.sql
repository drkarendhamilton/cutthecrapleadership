-- Every email's closing now comes from the email design itself; remove typed sign-offs from the drafts.
update public.welcome_emails set body = regexp_replace(body, E'\\n\\n(Cut the crap\\. Keep the care\\. Do the work\\.\\n\\n)?Dr\\. Karen Hamilton\\s*$', ''), updated_at = now();
update public.campaigns set body = regexp_replace(body, E'\\n\\n(Cut the crap\\. Keep the care\\. Do the work\\.\\n\\n)?Dr\\. Karen Hamilton\\s*$', ''), updated_at = now() where status = 'draft';
update public.welcome_emails set body = replace(body, 'I''m Dr. Karen Hamilton. I''ve led teams', 'I''m Dr. Karen Hamilton, though most people just call me Dr. K. I''ve led teams') where position = 1;
select 'welcome ' || position, right(body, 40) from public.welcome_emails union all select subject, right(body, 40) from public.campaigns where status = 'draft';
