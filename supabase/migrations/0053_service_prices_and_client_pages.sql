-- 0053 SERVICE PRICES AND CLIENT PAGES, January 2027
-- One price list (settings key "service_prices") that the automatic inquiry email, the Sales drafts and quotes,
-- and every new proposal read. Change a price once in Portal > Sales > Prices and everything follows.
-- Client pages: a private link where a client reads the proposal and agreement, signs, and pays by card.
-- Nothing here sends email. Safe to run more than once (it never overwrites prices or wording already saved).
begin;

insert into public.settings (key, value) values ('service_prices', $json${
 "items": [
  {
   "key": "keynote",
   "group": "speaking",
   "label": "Signature keynote, in person",
   "price_cents": 350000,
   "starting_at": true,
   "per": "",
   "note": "45 to 60 minutes, tailored to your event, plus travel",
   "active": true
  },
  {
   "key": "keynote_virtual",
   "group": "speaking",
   "label": "Virtual keynote",
   "price_cents": 200000,
   "starting_at": true,
   "per": "",
   "note": "45 to 60 minutes, live online",
   "active": true
  },
  {
   "key": "breakout",
   "group": "speaking",
   "label": "Breakout or workshop-style session",
   "price_cents": 250000,
   "starting_at": false,
   "per": "",
   "note": "60 to 90 minutes, interactive",
   "active": true
  },
  {
   "key": "panel",
   "group": "speaking",
   "label": "Panel or fireside chat",
   "price_cents": 150000,
   "starting_at": false,
   "per": "",
   "note": "",
   "active": true
  },
  {
   "key": "audit_virtual",
   "group": "workshops",
   "label": "The CRAP Audit, 60 minutes (virtual)",
   "price_cents": 150000,
   "starting_at": false,
   "per": "",
   "note": "Up to 30 people",
   "active": true
  },
  {
   "key": "half_day",
   "group": "workshops",
   "label": "The CRAP Audit, half day",
   "price_cents": 350000,
   "starting_at": true,
   "per": "",
   "note": "Participant workbooks included",
   "active": true
  },
  {
   "key": "full_day",
   "group": "workshops",
   "label": "Full-day workshop",
   "price_cents": 600000,
   "starting_at": true,
   "per": "",
   "note": "Up to about 25 people",
   "active": true
  },
  {
   "key": "retreat_1",
   "group": "workshops",
   "label": "Leadership Team Retreat, 1 day",
   "price_cents": 750000,
   "starting_at": false,
   "per": "",
   "note": "Senior teams, workbooks included",
   "active": true
  },
  {
   "key": "retreat_2",
   "group": "workshops",
   "label": "Leadership Team Retreat, 2 days",
   "price_cents": 1250000,
   "starting_at": false,
   "per": "",
   "note": "Senior teams, workbooks included",
   "active": true
  },
  {
   "key": "series_30",
   "group": "workshops",
   "label": "The 30-Day Challenge series",
   "price_cents": 650000,
   "starting_at": false,
   "per": "",
   "note": "5 guided sessions over 30 days, up to 30 people",
   "active": true
  },
  {
   "key": "coach_single",
   "group": "coaching",
   "label": "Single coaching session",
   "price_cents": 30000,
   "starting_at": false,
   "per": "",
   "note": "60 minutes",
   "active": true
  },
  {
   "key": "coach_six",
   "group": "coaching",
   "label": "6-session coaching package",
   "price_cents": 162000,
   "starting_at": false,
   "per": "",
   "note": "6 one-on-one sessions, 60 minutes each",
   "active": true
  },
  {
   "key": "cohort",
   "group": "coaching",
   "label": "Leadership cohort, 8 weeks",
   "price_cents": 120000,
   "starting_at": false,
   "per": "per person",
   "note": "Small group with peer accountability",
   "active": true
  }
 ],
 "deposit_pct": 50,
 "mission_pct": 15
}$json$::jsonb) on conflict (key) do nothing;
insert into public.settings (key, value) values ('client_agreement', $json${"version": "2027-01", "body": "This Client Services Agreement (the \"Agreement\") is between **Dr. Karen Hamilton, doing business as Cut the Crap Leadership**, 6339 Charlotte Pike, Unit #D387, Nashville, TN 37209 (\"Consultant\"), and the client named in the proposal above (\"Client\"). It starts on the day Client signs.\n\n## 1. Services\n\nConsultant will provide the services listed in the proposal (the \"Services\"), which may include coaching, workshops, retreats, speaking, consulting, assessments, reports and related materials. Any change to the Services must be agreed in writing. Email is fine.\n\n## 2. Fees and payment\n\n- Client will pay the fees in the proposal.\n- **Workshops, retreats, speaking and consulting:** the deposit shown in the proposal reserves the date. The balance is due on or before the day of the first session.\n- **Coaching:** the full fee is paid before the first session.\n- A date is not held until this Agreement is signed and the deposit or coaching fee is paid.\n- Payments are made by card through Stripe. Consultant never sees or stores card numbers.\n- Travel and lodging outside Middle Tennessee are billed at cost unless the proposal includes them. Taxes are added only where the law requires.\n\n## 3. Rescheduling and cancellation\n\n- **Workshops, retreats, speaking and consulting:** with 30 or more days' notice, Client may reschedule once at no charge, or cancel and receive a refund of the deposit, less any travel costs already paid that cannot be recovered. With less than 30 days' notice, the deposit is not refunded.\n- **Coaching:** a session moved with at least 24 hours' notice carries no charge. A session missed or moved with less notice counts as delivered. If Client ends a coaching package early, unused sessions are refunded, and sessions already used are charged at the single-session price in effect when Client signed. Coaching sessions must be used within six months of signing.\n- **If Consultant has to reschedule** because of illness, an emergency or events outside Consultant's control, the parties will choose a new date, or Client will receive a refund for Services not delivered. That is Client's sole remedy for a rescheduled session.\n\n## 4. Education, not professional advice\n\nThe Services are leadership education and development. They are not medical, mental health, legal, human resources, employment, financial, tax or accounting advice, and they do not replace advice from a qualified professional who knows the facts. Consultant's doctorate is a Doctor of Strategic Leadership (DSL). This Agreement does not create a doctor and patient, therapist and client, or attorney and client relationship.\n\n## 5. Coaching is not therapy, and assessments are not diagnoses\n\n- Coaching focuses on leadership goals, decisions and actions. It is not counseling, therapy or treatment. Anyone in crisis in the United States can call or text 988, or call 911 in an emergency.\n- The CRAP Leadership Self-Assessment, the CRAP Audit, team assessments and Organizational Health Reports are self-reported reflection tools. They are not psychological or clinical tests, and they do not diagnose any person or organization.\n- Client will not use results from any assessment, session or report to hire, fire, promote, discipline, rate or pay any individual. Group reports show group results only.\n\n## 6. No guarantee of results\n\nConsultant will deliver the Services with care and professional skill. Outcomes depend on Client, its people and many things outside Consultant's control. **Consultant does not promise or guarantee any particular result**, including improved performance, retention, culture, revenue or promotion.\n\n## 7. Client's responsibilities\n\nClient and its participants are responsible for their own decisions and actions, including any action that affects an employee's job, pay, safety or rights. Client will follow its own policies and the law, and will consult its HR, legal or other advisers before acting. Client will give accurate information, timely access to participants and, for in-person events, a safe and suitable venue.\n\n## 8. Confidentiality\n\nEach party will keep the other's non-public information confidential and use it only for the Services. What a person shares in coaching stays between that person and Consultant, unless there is a risk of harm or the law requires disclosure. If an organization pays for someone's coaching, it will receive only attendance and the goals that person agrees to share. These duties do not cover information that is public, already known or independently developed.\n\n## 9. Materials\n\nAll materials, workbooks, slides, assessments and recordings that Consultant provides remain Consultant's property. Cut the CRAP Leadership\u2122 is a trademark of Dr. Karen Hamilton. Client may use the materials internally with the participants covered by the proposal. Client may not copy, resell, share outside that group or make new works from them without written permission. Sessions may not be recorded without Consultant's written consent.\n\n## 10. Not an accredited program\n\nConsultant's programs are professional development and are not offered by an accredited school. Certificates, badges and transcripts are records of completion. They are not academic credit, a degree, a license, a professional certification or CEUs.\n\n## 11. Limits on liability\n\nTo the fullest extent the law allows, neither party will be liable to the other for indirect, incidental, special, consequential or punitive damages, or for lost profits, revenue, data or business opportunity. Consultant's total liability related to this Agreement will not exceed the fees Client paid under it in the twelve months before the claim. Except as stated in this Agreement, the Services and materials come without warranties of any kind.\n\n## 12. Claims by others\n\nClient will defend, indemnify and hold Consultant harmless from third-party claims, losses and reasonable attorney's fees that arise from Client's or its people's decisions and actions, Client's breach of this Agreement, or the condition of a venue Client provides, except to the extent caused by Consultant's gross negligence or willful misconduct.\n\n## 13. Independent contractor\n\nConsultant is an independent contractor, not an employee, partner or agent of Client. Consultant decides how the Services are delivered and is responsible for Consultant's own taxes.\n\n## 14. Events outside our control\n\nNeither party is responsible for a delay caused by events beyond its reasonable control, such as illness, severe weather, natural disaster, travel disruption, public health orders or outages. The parties will reschedule in good faith.\n\n## 15. Ending this Agreement\n\nThis Agreement runs until the Services are delivered. Either party may end it in writing if the other breaks it and does not fix the problem within 15 days of written notice. Client will pay for Services delivered through the end date. Sections 4 through 12 and 16 continue after this Agreement ends.\n\n## 16. Law and disputes\n\nTennessee law governs this Agreement. The parties will first talk through any disagreement in good faith. Any legal action will be brought in the state or federal courts in Davidson County, Tennessee.\n\n## 17. Entire agreement\n\nThis Agreement and the proposal are the parties' entire agreement about the Services. If they conflict with each other or with the website, this Agreement controls. Changes must be in writing and agreed by both parties. If any part cannot be enforced, the rest stays in effect. Electronic signatures are valid."}$json$::jsonb) on conflict (key) do nothing;

create table if not exists public.client_deals (
  id               uuid primary key default gen_random_uuid(),
  token            text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  rev              integer not null default 1,           -- goes up on every save, so nobody signs an old version
  lead_id          uuid references public.leads(id) on delete set null,
  client_name      text not null check (length(trim(client_name)) > 0),
  client_email     text not null check (client_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  organization     text,
  client_address   text,
  intro            text,                                 -- what we heard and what I recommend
  event_on         date,
  event_details    text,
  items            jsonb not null default '[]'::jsonb,   -- [{key,label,note,qty,unit_cents}] copied from the price list
  discount_cents   integer not null default 0 check (discount_cents >= 0),
  mission          boolean not null default false,
  travel_cents     integer not null default 0 check (travel_cents >= 0),
  total_cents      integer not null check (total_cents >= 0),
  deposit_cents    integer not null check (deposit_cents >= 0),
  valid_until      date not null,
  terms            text not null,                        -- the exact agreement wording this client sees and signs
  terms_version    text not null,
  status           text not null default 'draft' check (status in ('draft','sent','signed','deposit_paid','paid','cancelled')),
  sent_at          timestamptz,
  signed_name      text,
  signed_title     text,
  signed_at        timestamptz,
  signed_ip        text,
  paid_cents       integer not null default 0,
  checkout_session text,
  constraint client_deals_deposit check (deposit_cents <= total_cents)
);
create index if not exists client_deals_lead on public.client_deals (lead_id);
alter table public.client_deals enable row level security;
drop policy if exists "admin client deals" on public.client_deals;
create policy "admin client deals" on public.client_deals for all using (public.is_admin()) with check (public.is_admin());
revoke all on public.client_deals from anon;
grant select, insert, update, delete on public.client_deals to authenticated;
grant all on public.client_deals to service_role;

-- One row per Stripe payment, so a repeated message from Stripe can never count twice.
create table if not exists public.client_payments (
  session_id   text primary key,
  deal_id      uuid not null references public.client_deals(id) on delete restrict,
  created_at   timestamptz not null default now(),
  amount_cents integer not null,
  livemode     boolean not null default false
);
alter table public.client_payments enable row level security;
drop policy if exists "admin client payments" on public.client_payments;
create policy "admin client payments" on public.client_payments for select using (public.is_admin());
revoke all on public.client_payments from anon;
grant select on public.client_payments to authenticated;
grant all on public.client_payments to service_role;

-- Every save raises rev. After a client signs, what they signed can't be changed or deleted.
create or replace function public.client_deal_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    if old.signed_at is not null then raise exception 'A signed agreement cannot be deleted.'; end if;
    return old;
  end if;
  new.updated_at := now();
  if (new.client_name, new.client_email, new.organization, new.client_address, new.intro, new.event_on, new.event_details, new.items,
      new.discount_cents, new.mission, new.travel_cents, new.total_cents, new.deposit_cents, new.valid_until, new.terms, new.terms_version)
     is distinct from
     (old.client_name, old.client_email, old.organization, old.client_address, old.intro, old.event_on, old.event_details, old.items,
      old.discount_cents, old.mission, old.travel_cents, old.total_cents, old.deposit_cents, old.valid_until, old.terms, old.terms_version) then
    if old.signed_at is not null then raise exception 'This agreement is signed, so it can''t be changed. Make a copy instead.'; end if;
    new.rev := old.rev + 1;
  end if;
  if old.signed_at is not null and (new.signed_at, new.signed_name, new.signed_title, new.signed_ip) is distinct from (old.signed_at, old.signed_name, old.signed_title, old.signed_ip) then
    raise exception 'The signature can''t be changed.';
  end if;
  return new;
end $$;
drop trigger if exists client_deal_guard on public.client_deals;
create trigger client_deal_guard before update or delete on public.client_deals for each row execute function public.client_deal_guard();

commit;
