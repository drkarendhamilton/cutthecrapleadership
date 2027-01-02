/* Sales tab of the Business Portal. Built from the "Simple Sales System" plan (December 17, 2026).
   Shows who is warm today, fills Dr. K's saved reply templates with the person's real details,
   reminds her about quiet proposals (two follow-ups at most), groups the pipeline by offer,
   builds a team seat quote, and counts the month. Nothing here sends email: every draft is
   copied or opened in her own mail app, and she presses Send herself.
   Rules kept: only people who came to her first; closed leads, unsubscribes and bounces stay out. */
import { sb, money, date, esc, $ } from '../assets/app.js?v=20261204';
import { loadPrices, usd, GROUPS } from '../assets/service-prices.js?v=20270102';

const TZ = 'America/Chicago';
const FREE_MAIL = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|aol|icloud|me|mac|comcast|att|sbcglobal|bellsouth|verizon|proton|protonmail|pm|gmx|mail|duck)\./i;
const PIPE_KINDS = /speak|workshop|coach|book(ing)?\s*request|training|keynote|team|2027 inquiry|bulk/i;
const TYPE_LABEL = { course: 'Course', speaking: 'Speaking', organization: 'Organization' };
const SIGNAL_LABEL = { assessment: 'Took the Self-Assessment', buyer: 'Bought from the store', finisher: 'Finished a course' };
const TEAM_TIERS = [[100, null], [50, 25], [25, 20], [10, 15], [5, 10]]; // Karen's Dec 15 team discounts
const SIGN = 'Dr. Karen Hamilton';
/* Prices come from the one price list, never typed into a draft by hand. */
let PRICES = { items: [], deposit_pct: 50, mission_pct: 15 };
export const setPrices = (p) => { PRICES = p; };
const cents = (key) => PRICES.items.find((i) => i.key === key)?.price_cents || 0;
const pr = (key) => cents(key) ? usd(cents(key)) : '[price]';

let st = { flash: () => {}, d: null, draft: null };
const ctDate = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: TZ });
const first = (name) => (String(name || '').trim().split(/\s+/)[0] || '').replace(/^(dr|mr|mrs|ms)\.?$/i, '') || 'there';
const lower = (e) => String(e || '').trim().toLowerCase();
const domainOf = (e) => lower(e).split('@')[1] || '';
const daysAgo = (iso) => Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
/* Business days between a date (YYYY-MM-DD) and today, Central time. */
function bizDaysSince(day) {
  if (!day) return 0;
  const d = new Date(day + 'T12:00'), end = new Date(ctDate() + 'T12:00'); let n = 0;
  while (d < end) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n++; }
  return n;
}
export function typeOf(l) {
  if (l.lead_type) return l.lead_type;
  const k = l.kind || '';
  if (/speak|keynote|booking request|podcast guest/i.test(k)) return 'speaking';
  if (/workshop|team|training|bulk|book club|2027 inquiry/i.test(k)) return 'organization';
  if (/coach/i.test(k)) return l.organization ? 'organization' : 'course';
  return 'course';
}

/* ---------- Templates (wording from the approved plan; she edits each draft before it goes) ---------- */
const AREAS = { C: 'Complacency', R: 'Red Tape', A: 'Assumptions', P: 'Politics' };
/* Same scoring as the results email: the mean of the three answers per letter, highest first. */
export function highestArea(d) {
  if (!d || !('C1' in d)) return null;
  const mean = (l) => { const xs = [1, 2, 3].map((i) => Number(d[l + i])).filter((x) => x >= 1 && x <= 5); return xs.length >= 2 ? xs.reduce((a, c) => a + c, 0) / xs.length : null; };
  const s = Object.keys(AREAS).map((l) => [l, mean(l)]).filter(([, v]) => v !== null);
  if (!s.length) return null;
  const mx = Math.max(...s.map(([, v]) => v));
  return s.filter(([, v]) => v === mx).map(([l]) => AREAS[l]).join(' and ');
}
export const TEMPLATES = {
  assessment: (p) => {
    const area = highestArea(p.details);
    return { subject: 'One question about your results', body:
`Hi ${first(p.name)},

A week ago you took the CRAP Leadership Self-Assessment. Most people take a quiz and move on. You stopped long enough to look in the mirror, and I respect that.

Your highest area was ${area || '[Complacency / Red Tape / Assumptions / Politics]'}. So here is my one question: what is it costing the people you lead?

You don't have to answer me. But answer it for yourself, on paper, this week.

If you want help with the next step, [course or tool that matches their highest area] was built for exactly this. And if you would rather just reply and tell me what you are seeing, I read every note.

Pick one cut. This week.

${SIGN}` };
  },
  buyer: (p) => ({ subject: 'Did you use it yet?', body:
`Hi ${first(p.name)},

Thank you for picking up ${p.what || '[product name]'}. I mean that.

Now the honest question: have you used it yet? A tool in a folder changes nothing. A tool used once, on one real situation, changes Monday.

So here is my ask. Pick one real situation on your plate right now and use it there before Friday.

When you are ready for more, [next step product] goes deeper on the same work. No rush. Use what you have first.

I'm rooting for you.

${SIGN}` }),
  speaking: (p) => ({ subject: `Your event${p.when ? ' on ' + p.when : ''}`, body:
`Hi ${first(p.name)},

Thank you for thinking of me for ${p.event || '[event name]'}. I'd be glad to learn more.

I speak to leaders in every field about cutting what gets in the way of good work: complacency, red tape, assumptions and politics. People leave with something they can do on Monday morning, not just something that sounded good in the room.

My keynotes start at ${pr('keynote')} plus travel in person, and ${pr('keynote_virtual')} for a virtual session. To send you the right topic and a firm quote, I need four things:

1. The date, the place, and whether it is in person or online
2. Who will be in the room, and about how many
3. How long you want me to speak
4. The one thing you want your people to do differently afterward

Reply with those and I will come back to you within two business days. My media kit is here: https://cutthecrapleadership.com/media-kit.html

${SIGN}` }),
  organization: (p) => ({ subject: "Your team and what you're tolerating", body:
`Hi ${first(p.name)},

Thank you for reaching out about ${p.topic || '[workshop / team training / books for your team]'}.

Before I send options, let me ask the question I ask every leader first. What is your team tolerating right now that is costing the people you serve?

Your answer tells me where to start. Some teams need to learn to say the real thing. Some need to stop carrying what isn't theirs. Some need the whole reset.

So you can plan: workshops start at ${pr('half_day')} for a half day and ${pr('full_day')} for a full day, plus travel. Academy seats for teams of five or more come with a group rate. Send me three things and I will reply with a clear recommendation and a firm quote:

1. How many leaders
2. In person, online, or self-paced in the Academy
3. Your timeline

You went first by asking. That matters.

${SIGN}` }),
  finisher: (p) => ({ subject: 'You finished. Now what?', body:
`Hi ${first(p.name)},

You finished ${p.what || '[course name]'}. Most people who start a course don't. You did the work.

I'd love to know one thing: what did you cut?

And here is a thought to sit with. If this changed how you lead, what would happen if the leaders around you did the same work? I offer the Academy for teams, with reports so you can see who finished what. If that would serve your organization, reply and tell me how many leaders you have in mind.

If not, keep going on your own. One cut at a time.

${SIGN}` }),
  followup: (p) => ({ subject: `Checking back: ${p.topic || 'the details I sent'}`, body:
`Hi ${first(p.name)}, I'm checking back on the ${p.topic || '[speaking / workshop]'} details I sent on ${p.sent || '[date]'}. A yes, a no, or a "not yet" all help me plan. Which is it?

${SIGN}` }),
};
const topicOf = (l) => /speak|keynote|booking/i.test(l.kind) ? 'speaking' : /workshop/i.test(l.kind) ? 'workshop' : /coach/i.test(l.kind) ? 'coaching' : /bulk|book club/i.test(l.kind) ? 'books for your team' : 'team training';
function leadTemplate(l) {
  const d = l.details || {}, find = (re) => (Object.entries(d).find(([k]) => re.test(k)) || [])[1];
  if (typeOf(l) === 'speaking') return TEMPLATES.speaking({ name: l.name, event: find(/event|occasion|conference/i) || l.organization, when: find(/date|when/i) });
  return TEMPLATES.organization({ name: l.name, topic: topicOf(l) });
}

/* ---------- Warm today (pure, so it can be tested without the database) ---------- */
export function buildWarm({ leads = [], orders = [], certs = [], subs = [], suppress = [], touches = [], adminEmails = [] }) {
  const out = new Set(suppress.map((s) => lower(s.email)));
  subs.filter((s) => s.status !== 'subscribed').forEach((s) => out.add(lower(s.email)));   // unsubscribed, bounced, complained
  leads.filter((l) => l.status === 'closed').forEach((l) => out.add(lower(l.email)));        // closed stays closed
  adminEmails.forEach((e) => out.add(lower(e)));
  const touched = new Set(touches.map((t) => lower(t.email) + '|' + t.signal));
  const inPipe = new Set(leads.filter((l) => ['contacted', 'proposal', 'booked'].includes(l.status)).map((l) => lower(l.email)));
  const ok = (email, signal) => email && !out.has(email) && !touched.has(email + '|' + signal);
  const rows = [], seen = new Set();
  const push = (r) => { const k = r.email + '|' + r.signal; if (seen.has(k)) return; seen.add(k); rows.push({ ...r, work: !FREE_MAIL.test(r.email) }); };

  // Assessment taken 7 to 21 days ago: results email and welcome series have run; one personal note.
  leads.filter((l) => /assessment/i.test(l.kind || '')).forEach((l) => {
    const e = lower(l.email), age = daysAgo(l.created_at);
    if (age >= 7 && age <= 21 && ok(e, 'assessment') && !inPipe.has(e))
      push({ email: e, name: l.name, signal: 'assessment', when: l.created_at, why: `Took the Self-Assessment ${age} days ago`, details: l.details, ref: l.id });
  });
  // Paid store order 3 to 14 days ago.
  orders.forEach((o) => {
    const e = lower(o.email), age = daysAgo(o.paid_at || o.created_at);
    const what = (o.order_items || []).map((i) => i.title).join(' and ');
    if (age >= 3 && age <= 14 && ok(e, 'buyer'))
      push({ email: e, name: o.name, signal: 'buyer', when: o.paid_at || o.created_at, why: `Bought ${what || 'from the store'} ${age} days ago`, what, ref: o.id });
  });
  // Certificate earned in the last 30 days.
  certs.forEach((c) => {
    const e = lower(c.email), age = daysAgo(c.issued_at);
    if (age <= 30 && ok(e, 'finisher'))
      push({ email: e, name: c.full_name, signal: 'finisher', when: c.issued_at, why: `Finished ${c.course || 'a course'} ${age === 0 ? 'today' : age + ' days ago'}`, what: c.course, ref: c.id });
  });
  // Count people per organization email domain in the last 60 days (assessment, orders, certificates).
  const byDomain = {};
  const note = (email, name, when) => { const e = lower(email), dm = domainOf(e); if (!dm || FREE_MAIL.test(e) || daysAgo(when) > 60 || out.has(e)) return; (byDomain[dm] ||= new Map()).set(e, name); };
  leads.forEach((l) => note(l.email, l.name, l.created_at));
  orders.forEach((o) => note(o.email, o.name, o.paid_at || o.created_at));
  certs.forEach((c) => note(c.email, c.full_name, c.issued_at));
  // Never named in a draft (that would tell one person about another). It only flags a possible team sale for Karen.
  rows.forEach((r) => { const n = byDomain[domainOf(r.email)]?.size || 0; if (n >= 2) r.org = `${n} people from ${domainOf(r.email)} have come to you in the last 60 days. Possible team sale.`; });
  return rows.sort((a, b) => new Date(b.when) - new Date(a.when));
}

/* Proposals that are due a follow-up: first at 5 business days, second and last at 10. */
export function buildFollowups(leads = []) {
  return leads.filter((l) => l.status === 'proposal').map((l) => {
    const sent = l.proposal_on, n = l.followups || 0, biz = bizDaysSince(sent);
    let due = null;
    if (!sent) due = 'date';
    else if (n === 0 && biz >= 5) due = 'first';
    else if (n === 1 && biz >= 10) due = 'second';
    else if (n >= 2 && bizDaysSince(l.last_followup_on) >= 5) due = 'close';
    return { ...l, biz, due };
  }).filter((l) => l.due);
}

export function teamQuote({ seats, unitCents, mission }) {
  const tier = TEAM_TIERS.find(([min]) => seats >= min);
  if (!tier) return { ok: false, msg: 'Team pricing starts at 5 people. A smaller group enrolls at the list price in the Academy store.' };
  if (tier[1] == null) return { ok: false, msg: '100 or more people is a custom quote. Write this one yourself.' };
  const pct = tier[1], afterTeam = Math.round(unitCents * (100 - pct) / 100);
  const each = mission ? Math.round(afterTeam * (100 - PRICES.mission_pct) / 100) : afterTeam;
  return { ok: true, pct, afterTeam, each, total: each * seats, list: unitCents * seats };
}

/* ---------- Load ---------- */
async function load() {
  const q = (p) => p.then((r) => (r.error ? (st.err ||= r.error.message, []) : (r.data || [])));
  st.err = null;
  const since = (n) => new Date(Date.now() - n * 864e5).toISOString();
  const monthStart = ctDate().slice(0, 8) + '01';
  const [leads, allOrders, certs, subs, suppress, touches, products, profiles, settings, deals] = await Promise.all([
    q(sb.from('leads').select('*').gte('created_at', since(365)).order('created_at', { ascending: false })),
    q(sb.from('orders').select('id, email, user_id, status, amount_total_cents, paid_at, created_at, referral_source, order_items(title)').eq('livemode', true).in('status', ['paid', 'partially_refunded']).gte('created_at', since(90))),
    q(sb.from('certificates').select('id, user_id, full_name, issued_at, courses(title)').gte('issued_at', since(60))),
    q(sb.from('subscribers').select('email, status')),
    q(sb.from('email_suppressions').select('email')),
    q(sb.from('sales_touches').select('email, signal, action, created_at')),
    q(sb.from('products').select('title, price_cents, kind, status').eq('status', 'published').in('kind', ['course', 'program', 'bundle']).order('price_cents')),
    q(sb.from('profiles').select('id, email, full_name, role')),
    q(sb.from('settings').select('key, value').in('key', ['command_center', 'service_prices', 'client_agreement'])),
    q(sb.from('client_deals').select('id, token, created_at, client_name, organization, status, total_cents, paid_cents, valid_until, signed_at').order('created_at', { ascending: false }).limit(50)),
  ]);
  const orders = allOrders.filter((o) => o.referral_source !== 'client_page');   // workshop and coaching clients are not store buyers
  const set = (k) => settings.find((x) => x.key === k)?.value;
  if (set('service_prices')) PRICES = set('service_prices');
  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
  orders.forEach((o) => { o.name = byId[o.user_id]?.full_name || ''; });
  certs.forEach((c) => { c.email = byId[c.user_id]?.email || ''; c.course = c.courses?.title || ''; });
  const adminEmails = profiles.filter((p) => p.role === 'admin').map((p) => p.email);
  const goal = set('command_center')?.monthly_goal_cents ?? 300000;
  st.d = { leads, orders, products, goal, deals, agreement: set('client_agreement'), monthStart,
    warm: buildWarm({ leads, orders, certs, subs, suppress, touches, adminEmails }), follow: buildFollowups(leads) };
}

/* For the Command Center "Needs you" card. Quiet if the Sales tables are not installed yet. */
export async function salesCounts() {
  try { await load(); return st.err ? null : { follow: st.d.follow.length, warm: st.d.warm.length }; } catch { return null; }
}

/* ---------- Draw ---------- */
function draw() {
  const d = st.d, m = d.monthStart;
  $('#slErr').innerHTML = st.err ? (/does not exist|schema cache|column/i.test(st.err)
    ? '<div class="notice error">The Sales tab isn&rsquo;t set up yet. Run migrations <code>0045_sales_system.sql</code> and <code>0053_service_prices_and_client_pages.sql</code> in the Supabase SQL editor, then reload.</div>'
    : `<div class="notice error">${esc(st.err)}</div>`) : '';
  // Month in numbers
  const inMonth = (iso) => iso && ctDate(new Date(iso)) >= m;
  const store = d.orders.filter((o) => inMonth(o.paid_at)).reduce((s, o) => s + (o.amount_total_cents || 0), 0);
  const kpi = (l, v) => `<div class="card kpi"><div class="value">${v}</div><div class="label">${l}</div></div>`;
  $('#slMonth').innerHTML = kpi('New leads', d.leads.filter((l) => inMonth(l.created_at)).length)
    + kpi('Proposals sent', d.leads.filter((l) => l.proposal_on && l.proposal_on >= m).length)
    + kpi('Booked now', d.leads.filter((l) => l.status === 'booked').length)
    + kpi('Store sales', money(store));
  const pct = Math.min(100, Math.round(100 * store / (d.goal || 1)));
  $('#slGoal').innerHTML = `Store sales are ${pct}% of your ${money(d.goal)} monthly goal. Booked speaking, workshops and coaching count once the payment is recorded in Bookkeeping.`;

  // Follow-ups
  const F = { first: 'First follow-up is due', second: 'Second and last follow-up is due', close: 'Two follow-ups sent and still quiet', date: 'Add the date you sent the proposal' };
  $('#slFollow').innerHTML = d.follow.length ? d.follow.map((l) => `<div class="card" style="margin:10px 0;display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:space-between">
      <div><strong>${esc(l.name || l.email)}</strong>${l.organization ? ' &middot; ' + esc(l.organization) : ''} <span class="badge">${TYPE_LABEL[typeOf(l)]}</span><br>
        <span class="muted" style="font-size:14px">${F[l.due]}${l.proposal_on ? `. Proposal sent ${date(l.proposal_on + 'T12:00')}, ${l.biz} business days ago.` : '.'}</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${
        l.due === 'date' ? `<input type="date" data-slpdate="${l.id}" aria-label="Date the proposal was sent" style="width:auto">`
        : l.due === 'close' ? `<button class="btn small" type="button" data-slclose="${l.id}">Close This Lead</button>`
        : `<button class="btn small" type="button" data-slfollow="${l.id}">Draft Follow-up</button>`}</div></div>`).join('')
    : '<p class="muted" style="margin:0">No proposal is waiting on a follow-up today.</p>';

  // Warm today
  $('#slWarm').innerHTML = d.warm.length ? `<table><thead><tr><th>Who</th><th>Why they are warm</th><th></th></tr></thead><tbody>${d.warm.map((w, i) => `<tr>
      <td><strong>${esc(w.name || '—')}</strong><br><span style="font-size:13px">${esc(w.email)}</span>${w.work ? '<br><span class="badge">work email</span>' : ''}</td>
      <td>${esc(w.why)}<br><span class="muted" style="font-size:13px">${SIGNAL_LABEL[w.signal]}</span>${w.org ? `<br><strong style="font-size:13px">${esc(w.org)}</strong>` : ''}</td>
      <td style="white-space:nowrap"><button class="btn small" type="button" data-slwarm="${i}">Draft a Note</button> <button class="btn small ghost" type="button" data-slskip="${i}">Skip</button></td></tr>`).join('')}</tbody></table>`
    : '<p class="muted" style="margin:0">Nobody new is warm today. This list fills by itself when someone takes the assessment, buys, or finishes a course.</p>';

  // Pipeline by offer
  const open = d.leads.filter((l) => l.status !== 'closed' && (PIPE_KINDS.test(l.kind || '') || l.lead_type || ['proposal', 'booked'].includes(l.status)));
  $('#slPipe').innerHTML = ['speaking', 'organization', 'course'].map((t) => {
    const rows = open.filter((l) => typeOf(l) === t);
    return `<h3 style="margin:22px 0 8px">${TYPE_LABEL[t]} <span class="muted" style="font-size:14px">(${rows.length})</span></h3>` + (rows.length ? `<table><thead><tr><th>Who</th><th>Asked about</th><th>Type</th><th>Status</th><th></th></tr></thead><tbody>${rows.map((l) => `<tr>
      <td><strong>${esc(l.name || '—')}</strong>${l.organization ? '<br>' + esc(l.organization) : ''}<br><span style="font-size:13px">${esc(l.email)}</span></td>
      <td>${esc(l.kind)}<br><span class="muted" style="font-size:13px">${date(l.created_at)}</span></td>
      <td><select data-sltype="${l.id}" aria-label="Lead type">${Object.entries(TYPE_LABEL).map(([v, n]) => `<option value="${v}" ${v === t ? 'selected' : ''}>${n}</option>`).join('')}</select></td>
      <td><span class="badge">${esc(l.status)}</span>${l.event_on ? '<br><span style="font-size:13px">' + date(l.event_on + 'T12:00') + '</span>' : ''}</td>
      <td style="white-space:nowrap">${['new', 'contacted'].includes(l.status) ? `<button class="btn small" type="button" data-slreply="${l.id}">Draft Reply</button> <a class="btn small" href="proposal.html?lead=${l.id}">Make Proposal</a> <button class="btn small ghost" type="button" data-slprop="${l.id}">Proposal Sent</button>` : ''}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted" style="margin:0">Nothing open.</p>');
  }).join('');

  drawPrices();
  // Client pages
  const D = { draft: 'Draft', sent: 'Sent, waiting for a signature', signed: 'Signed, waiting for payment', deposit_paid: 'Deposit paid', paid: 'Paid in full', cancelled: 'Cancelled' };
  $('#slDeals').innerHTML = d.deals.length ? `<table><thead><tr><th>Client</th><th>Where it stands</th><th>Total</th><th>Paid</th><th></th></tr></thead><tbody>${d.deals.map((x) => `<tr><td><strong>${esc(x.organization || x.client_name)}</strong><br><span class="muted" style="font-size:13px">${esc(x.client_name)}, ${date(x.created_at)}</span></td><td>${x.status === 'sent' && x.valid_until < ctDate() ? 'Expired without a signature' : D[x.status]}</td><td>${usd(x.total_cents)}</td><td>${usd(x.paid_cents)}</td><td><a class="btn small ghost" href="proposal.html?id=${x.id}">Open</a></td></tr>`).join('')}</tbody></table>` : '<p class="muted" style="margin:0">No proposals yet.</p>';
  // Team quote helper
  for (const [v, k, n] of [['half', 'half_day', 'Half'], ['full', 'full_day', 'Full']]) $(`#slQAudit option[value="${v}"]`).textContent = `${n} day, from ${pr(k)} plus travel`;
  if (!$('#slQProduct').options.length) $('#slQProduct').innerHTML = d.products.map((p) => `<option value="${p.price_cents}">${esc(p.title)} (${money(p.price_cents)})</option>`).join('');
  quote();
}

/* The price list editor. Saving here is the only place a service price is ever changed. */
function drawPrices() {
  const box = $('#slPrices'); if (box.dataset.dirty) return;
  box.innerHTML = Object.entries(GROUPS).map(([g, name]) => `<h3 style="margin:18px 0 6px">${name}</h3><table><thead><tr><th>Service</th><th>Price ($)</th><th>Starting at</th><th>Small note</th><th>Offer it</th></tr></thead><tbody>${PRICES.items.map((i, n) => i.group !== g ? '' : `<tr data-n="${n}">
      <td><input data-f="label" value="${esc(i.label)}" aria-label="Service name"></td>
      <td style="width:130px"><input data-f="price" type="number" min="1" step="0.01" value="${i.price_cents / 100}" aria-label="Price of ${esc(i.label)}">${i.per ? `<span class="muted" style="font-size:12px">${esc(i.per)}</span>` : ''}</td>
      <td><input data-f="starting_at" type="checkbox" style="width:auto" ${i.starting_at ? 'checked' : ''} aria-label="Show as starting at"></td>
      <td><input data-f="note" value="${esc(i.note || '')}" aria-label="Note"></td>
      <td><input data-f="active" type="checkbox" style="width:auto" ${i.active !== false ? 'checked' : ''} aria-label="Offer this service"></td></tr>`).join('')}</tbody></table>`).join('');
  if (!$('#slAgree').dataset.dirty) $('#slAgree').value = st.d.agreement?.body || '';
}
async function savePrices() {
  const items = PRICES.items.map((i) => ({ ...i }));
  for (const tr of $('#slPrices').querySelectorAll('tr[data-n]')) {
    const i = items[+tr.dataset.n], f = (k) => tr.querySelector(`[data-f="${k}"]`);
    i.label = f('label').value.trim(); i.price_cents = Math.round(parseFloat(f('price').value) * 100); i.note = f('note').value.trim();
    i.starting_at = f('starting_at').checked; i.active = f('active').checked;
    if (!i.label || !(i.price_cents > 0)) return st.flash('Every service needs a name and a price above zero.', 'error');
  }
  const value = { ...PRICES, items }, { error } = await sb.from('settings').upsert({ key: 'service_prices', value });
  if (error) return st.flash(esc(error.message), 'error');
  PRICES = value; delete $('#slPrices').dataset.dirty; draw();
  st.flash('Prices saved. The automatic email, your drafts, team quotes and new proposals use them now. Proposals you already sent keep their price.');
}
async function saveAgreement() {
  const body = $('#slAgree').value.trim(); if (body.length < 500) return st.flash('That looks too short to be the whole agreement, so it was not saved.', 'error');
  const value = { version: new Date().toISOString().slice(0, 16), body }, { error } = await sb.from('settings').upsert({ key: 'client_agreement', value });
  if (error) return st.flash(esc(error.message), 'error');
  st.d.agreement = value; delete $('#slAgree').dataset.dirty; st.flash('Agreement saved. New proposals use this wording. Proposals you already sent keep theirs.');
}

function quote() {
  const seats = parseInt($('#slQSeats').value, 10) || 0, sel = $('#slQProduct');
  const unit = parseInt(sel.value, 10) || 0, title = sel.selectedOptions[0]?.textContent.replace(/\s*\(\$[^)]*\)$/, '') || '';
  const r = teamQuote({ seats, unitCents: unit, mission: $('#slQMission').checked });
  if (!seats) { $('#slQOut').value = ''; $('#slQNote').textContent = 'Enter the number of leaders.'; return; }
  if (!r.ok) { $('#slQOut').value = ''; $('#slQNote').textContent = r.msg; return; }
  $('#slQNote').textContent = `Team discount ${r.pct}%${$('#slQMission').checked ? `, then the ${PRICES.mission_pct}% mission discount on top (only after their proof is approved)` : ''}. Tennessee sales tax is added where it applies; confirm with your tax preparer.`;
  const AUDIT = { half: ['half-day', cents('half_day')], full: ['full-day', cents('full_day')] }[$('#slQAudit').value];
  // Company offer: audit workshop first, program seats for the leaders, and the same audit again at Day 90.
  const ninety = AUDIT && /90-Day/i.test(title);
  $('#slQOut').value =
`${ninety ? `The 90-Day Team Program for ${seats} leaders

Day 1: a live CRAP Audit workshop (${AUDIT[0]}) with your team
Days 1 to 90: a 90-Day Transformation Program seat for each leader
Day 90: the same audit again, so you can see what changed

Program seats` : `${title} for a team of ${seats}`}

List price: ${money(unit)} per person
Team rate (${r.pct}% off for ${seats} people): ${money(r.afterTeam)} per person${$('#slQMission').checked ? `\nMission discount (${PRICES.mission_pct}% for churches, nonprofits and schools): ${money(r.each)} per person` : ''}
Total for ${seats} people: ${money(r.total)} (list ${money(r.list)})${AUDIT ? `

CRAP Audit workshop, ${AUDIT[0]}: from ${money(AUDIT[1])}, plus travel
Seats and workshop together: from ${money(r.total + AUDIT[1])}, plus travel` : ''}

Each person gets their own sign-in, a certificate of completion and a badge. You get reports that show who finished what. Sales tax is added where it applies. This quote is good for 30 days.

${SIGN}`;
}

function openDraft({ to, t, after }) {
  st.draft = { to, after };
  $('#slDTo').value = to; $('#slDSubject').value = t.subject; $('#slDBody').value = t.body;
  $('#slDWarn').hidden = !/\[[^\]]+\]/.test(t.subject + t.body);
  $('#slDlg').showModal();
}
const copy = async (text) => { try { await navigator.clipboard.writeText(text); st.flash('Copied.'); } catch { st.flash('Select the text and copy it.', 'error'); } };
async function upd(id, patch, msg) {
  const { error } = await sb.from('leads').update(patch).eq('id', id);
  if (error) { st.flash(esc(error.message), 'error'); return false; }
  st.flash(msg); await load(); draw(); return true;
}

export function initSales({ flash }) {
  st.flash = flash;
  const lead = (id) => st.d.leads.find((l) => l.id === id);
  $('#sales').addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
    if (ds.slwarm) { const w = st.d.warm[+ds.slwarm];
      return openDraft({ to: w.email, t: TEMPLATES[w.signal](w), after: { touch: w } }); }
    if (ds.slskip) { const w = st.d.warm[+ds.slskip];
      const { error } = await sb.from('sales_touches').insert({ email: w.email, signal: w.signal, action: 'skipped', ref: String(w.ref || '') });
      if (error) return flash(esc(error.message), 'error'); flash('Skipped.'); await load(); return draw(); }
    if (ds.slreply) { const l = lead(ds.slreply); return openDraft({ to: l.email, t: leadTemplate(l), after: { contacted: l.id } }); }
    if (ds.slprop) return upd(ds.slprop, { status: 'proposal', proposal_on: ctDate(), followups: 0, last_followup_on: null }, 'Marked as proposal sent today. You will be reminded in 5 business days.');
    if (ds.slfollow) { const l = lead(ds.slfollow);
      return openDraft({ to: l.email, t: TEMPLATES.followup({ name: l.name, topic: topicOf(l), sent: date(l.proposal_on + 'T12:00') }), after: { followup: l.id } }); }
    if (ds.slclose) { if (window.confirm('Close this lead? They stay on the newsletter if they joined it. No more personal follow-up.')) return upd(ds.slclose, { status: 'closed' }, 'Closed.'); }
  });
  $('#sales').addEventListener('change', (e) => {
    const ds = e.target.dataset;
    if (ds.sltype) return upd(ds.sltype, { lead_type: e.target.value }, 'Type saved.');
    if (ds.slpdate && e.target.value) return upd(ds.slpdate, { proposal_on: e.target.value }, 'Date saved.');
    if (e.target.closest('#slQuote')) quote();
  });
  $('#slPrices').addEventListener('input', () => { $('#slPrices').dataset.dirty = '1'; });
  $('#slAgree').oninput = () => { $('#slAgree').dataset.dirty = '1'; };
  $('#slPSave').onclick = savePrices; $('#slASave').onclick = saveAgreement;
  $('#slQSeats').oninput = quote;
  $('#slQCopy').onclick = () => $('#slQOut').value && copy($('#slQOut').value);
  $('#slDCopy').onclick = () => copy(`Subject: ${$('#slDSubject').value}\n\n${$('#slDBody').value}`);
  $('#slDMail').onclick = () => { location.href = `mailto:${encodeURIComponent($('#slDTo').value)}?subject=${encodeURIComponent($('#slDSubject').value)}&body=${encodeURIComponent($('#slDBody').value)}`; };
  $('#slDBody').oninput = $('#slDSubject').oninput = () => { $('#slDWarn').hidden = !/\[[^\]]+\]/.test($('#slDSubject').value + $('#slDBody').value); };
  $('#slDCancel').onclick = () => $('#slDlg').close();
  $('#slDSent').onclick = async () => {
    const a = st.draft?.after || {}; $('#slDlg').close();
    if (a.touch) { const w = a.touch;
      const { error } = await sb.from('sales_touches').insert({ email: w.email, signal: w.signal, action: 'sent', ref: String(w.ref || '') });
      if (error) return flash(esc(error.message), 'error'); flash('Noted. They will not show here again for this.'); await load(); return draw(); }
    if (a.contacted) return upd(a.contacted, { status: 'contacted' }, 'Marked as contacted.');
    if (a.followup) { const l = lead(a.followup); return upd(l.id, { followups: Math.min(2, (l.followups || 0) + 1), last_followup_on: ctDate() }, 'Follow-up noted.'); }
  };
  return async () => { await load(); draw(); };
}
