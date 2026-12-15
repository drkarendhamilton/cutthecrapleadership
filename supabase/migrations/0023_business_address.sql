-- New business mailing address (Dec 15 2026) for the email footer (CAN-SPAM line).
update public.settings
   set value = jsonb_set(value::jsonb, '{address}', '"Cut the Crap Leadership, 6339 Charlotte Pike, Unit #D387, Nashville, TN 37209"')
 where key = 'email';
