-- ============================================================
-- 0020 EMAIL SUPPRESSION: never email an address that hard-bounced or complained.
-- Filled in by the ses-events function (Amazon SES -> SNS -> website).
-- Safe to run more than once in Supabase > SQL Editor.
-- ============================================================

create table if not exists public.email_suppressions (
  email          text primary key,                -- always lower-case
  reason         text not null check (reason in ('bounce','complaint','manual')),
  detail         jsonb not null default '{}'::jsonb,
  ses_message_id text,
  created_at     timestamptz not null default now()
);
alter table public.email_suppressions enable row level security;
drop policy if exists "admin email suppressions" on public.email_suppressions;
create policy "admin email suppressions" on public.email_suppressions for all
  using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.email_suppressions to authenticated;
grant all on public.email_suppressions to service_role;

-- Fast lookup for "did this message bounce?"
create index if not exists email_log_ses_message_id on public.email_log (ses_message_id);

-- Record a bounce or complaint in one step: suppress the address, mark the subscriber, mark the send log.
create or replace function public.suppress_email(p_email text, p_reason text, p_message_id text, p_detail jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email));
begin
  insert into public.email_suppressions (email, reason, ses_message_id, detail)
  values (e, p_reason, p_message_id, coalesce(p_detail, '{}'::jsonb))
  on conflict (email) do update
    set reason = case when excluded.reason = 'complaint' then 'complaint' else email_suppressions.reason end,
        detail = excluded.detail, ses_message_id = excluded.ses_message_id;

  update public.subscribers
     set status = case when p_reason = 'complaint' or status = 'complained' then 'complained' else 'bounced' end,
         unsubscribed_at = coalesce(unsubscribed_at, now())
   where lower(email) = e;

  if p_message_id is not null then
    update public.email_log
       set status = case when p_reason = 'complaint' then 'complained' else 'bounced' end
     where ses_message_id = p_message_id and lower(to_email) = e;
  end if;

  insert into public.audit_log (action, detail)
  values ('email.' || p_reason, jsonb_build_object('email', e, 'ses_message_id', p_message_id) || coalesce(p_detail, '{}'::jsonb));
end $$;
revoke all on function public.suppress_email(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.suppress_email(text, text, text, jsonb) to service_role;
