-- Mission discount requests: let the signed-in Portal owner read and update them.
-- 0029 gave signed-in users only INSERT on this table, so the admin list in Portal > Website Leads
-- (and the count on the Command Center) got "permission denied". Row security already limits
-- select and update to admins ("mission: admin" policy); everyone else can still only submit a request.
grant select, update on public.mission_verifications to authenticated;
