/* Command Center tab of the Business Portal: one screen for money, goals, students, leads, email,
   socials, content approvals, deadlines, tool costs, tips & news, and a chat with Claude.
   Everything is read from the signed-in admin's database rows; nothing here sends email or posts. */
import { sb, fnUrl, money, date, esc, $ } from '../assets/app.js?v=20261204';
import { salesCounts } from './sales.js?v=20261221a';

const TZ = 'America/Chicago';
const METRICS = [
  ['youtube_subscribers', 'YouTube subscribers'],
  ['youtube_views_28d', 'YouTube views, 28 days'],
  ['linkedin_followers', 'LinkedIn followers'],
  ['linkedin_impressions_7d', 'LinkedIn impressions, 7 days'],
  ['amazon_reviews', 'Amazon reviews'],
  ['amazon_rating', 'Amazon star rating'],
  ['site_clicks_28d', 'Google clicks to site, 28 days'],
  ['site_impressions_28d', 'Google search views, 28 days'],
  ['heygen_credits_left', 'HeyGen credits left'],
];
const PLATFORM = { linkedin: 'LinkedIn', youtube_short: 'YouTube Short', youtube_video: 'YouTube video', youtube_community: 'YouTube post', blog: 'Blog', newsletter: 'Newsletter' };
const PIPE_KINDS = /speak|workshop|coach|book(ing)?\s*request|training|keynote|team/i;
const CLAUDE_FREE_USD = 100;

const ctDate = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: TZ });          // YYYY-MM-DD in Central time
const mondayOf = (ymd) => { const d = new Date(ymd + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString('en-CA'); };
const addDays = (ymd, n) => { const d = new Date(ymd + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const whole = (cents) => money(Math.round((cents || 0) / 100) * 100).replace(/\.00$/, '');
const kpi = (label, value, sub = '') => `<div class="card kpi"><div class="value">${value}</div><div class="label">${label}</div>${sub ? `<div class="muted" style="font-size:13px;margin-top:6px">${sub}</div>` : ''}</div>`;
const barHtml = (pct, marker) => `<div class="ccbar"><div style="width:${Math.min(100, Math.max(0, pct))}%"></div>${marker != null ? `<i style="left:${Math.min(100, marker)}%" title="Where you'd be on pace today"></i>` : ''}</div>`;

let state = { week: null, chat: [], flash: () => {} };

export function initCommandCenter({ flash }) {
  state.flash = flash;
  $('#ccWeekPrev').onclick = () => { state.week = addDays(state.week, -7); loadContent(); };
  $('#ccWeekNext').onclick = () => { state.week = addDays(state.week, 7); loadContent(); };
  $('#ccApproveWeek').onclick = approveWeek;
  $('#ccLogBtn').onclick = () => openMetric();
  $('#ccGoalBtn').onclick = openGoals;
  $('#ccNewsBtn').onclick = refreshNews;
  $('#ccChatForm').onsubmit = (e) => { e.preventDefault(); ask($('#ccAsk').value); };
  $('#ccChips').onclick = (e) => { const b = e.target.closest('button[data-q]'); if (b) ask(b.dataset.q); };
  $('#ccPace').onclick = (e) => { const b = e.target.closest('[data-plan]'); if (b) { ask(b.dataset.plan); $('#ccChat').scrollIntoView({ behavior: 'smooth' }); } };
  $('#ccPosts').onclick = (e) => { const b = e.target.closest('button[data-post]'); if (b) openPost(b.dataset.post); };
  $('#ccPipe').onchange = async (e) => { const i = e.target.closest('input[data-event]'); if (!i) return;
    const { error } = await sb.from('leads').update({ event_on: i.value || null }).eq('id', i.dataset.event); error ? flash(esc(error.message), 'error') : flash('Date saved.'); };
  $('#ccMetricSave').onclick = saveMetric;
  $('#ccMetricCancel').onclick = () => $('#ccMetricDlg').close();
  $('#ccGoalSave').onclick = saveGoals;
  $('#ccGoalCancel').onclick = () => $('#ccGoalDlg').close();
  $('#ccPostSave').onclick = savePost;
  $('#ccPostCancel').onclick = () => $('#ccPostDlg').close();
  $('#ccMetric').innerHTML = METRICS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
  return load;
}

async function load() {
  const today = ctDate();
  state.week ||= mondayOf(today);
  $('#ccDate').textContent = new Date().toLocaleDateString('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const monthStart = today.slice(0, 8) + '01', yearStart = today.slice(0, 5) + '01-01';
  const since = (n) => new Date(Date.now() - n * 864e5).toISOString();
  const r = await Promise.all([
    sb.from('monthly_profit').select('*'),
    sb.from('other_income').select('received_on, source, amount_cents').gte('received_on', yearStart),
    sb.from('orders').select('amount_total_cents, tax_cents, status, paid_at').eq('livemode', true).in('status', ['paid', 'partially_refunded']).gte('paid_at', yearStart),
    sb.from('sales_tax_transfers').select('kind, amount_cents'),
    sb.from('monthly_bills').select('name, book, kind, amount_cents, amount_note, frequency, due, status').eq('kind', 'bill').in('status', ['active', 'review']),
    sb.from('compliance_items').select('id, title, due_on, status, next_step').in('status', ['open', 'waiting']).order('due_on', { nullsFirst: false }).limit(40),
    sb.from('leads').select('id, kind, name, organization, status, event_on, created_at').gte('created_at', since(365)).order('created_at', { ascending: false }),
    sb.from('subscribers').select('status, created_at'),
    sb.from('campaigns').select('subject, sent_at, sent_count').eq('status', 'sent').order('sent_at', { ascending: false }).limit(1),
    sb.from('profiles').select('created_at'),
    sb.from('entitlements').select('granted_at').eq('active', true),
    sb.from('business_metrics').select('metric, value, captured_on, note').order('captured_on', { ascending: false }).order('created_at', { ascending: false }).limit(300),
    sb.from('ai_feedback_log').select('cost_usd').gte('created_at', monthStart + 'T00:00:00Z'),
    sb.from('assistant_log').select('cost_usd').gte('created_at', monthStart + 'T00:00:00Z'),
    sb.from('settings').select('key, value').in('key', ['command_center', 'assistant']),
    sb.from('mission_verifications').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    sb.from('bulk_requests').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    sb.from('social_posts').select('id', { count: 'exact', head: true }).eq('status', 'draft').gte('week_of', mondayOf(today)),
    sb.from('briefing_items').select('*').order('briefing_on', { ascending: false }).order('kind', { ascending: false }).limit(12),
  ]);
  // The mission discount count is optional: a failure there must not hide the rest of the screen.
  const err = r.find((x, i) => i !== 15 && x.error && !/does not exist|schema cache/i.test(x.error.message || ''));
  if (r.some((x) => x.error && /does not exist|schema cache/i.test(x.error.message || '')))
    $('#ccNeeds').innerHTML = '<div class="notice error">The Command Center tables aren&rsquo;t set up yet. Run migration <code>0037_command_center.sql</code> in the Supabase SQL editor, then reload.</div>';
  else if (err) $('#ccNeeds').innerHTML = `<div class="notice error">${esc(err.error.message || 'Part of this screen could not load. Please reload.')}</div>`;
  else $('#ccNeeds').innerHTML = '';
  const [profit, income, orders, taxMoves, bills, comp, leads, subs, lastCamp, profiles, ents, metrics, fb, asst, settings, , , , brief] = r.map((x) => x.data ?? []);
  const [mvPending, bulkNew, draftPosts] = [r[15], r[16], r[17]].map((x) => ({ count: x.count || 0 }));
  const cfg = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const cc = { monthly_goal_cents: 300000, north_star_cents: 100000000, goal_basis: 'revenue', ...(cfg.command_center || {}) };
  state.cfg = cc;

  // ---- Goals and pace ----
  const thisMonth = profit.find((p) => String(p.month).slice(0, 7) === today.slice(0, 7)) || { revenue_cents: 0, expense_cents: 0, net_cents: 0, website_cents: 0, other_income_cents: 0 };
  const actual = cc.goal_basis === 'net' ? thisMonth.net_cents : thisMonth.revenue_cents;
  const day = +today.slice(8, 10), dim = new Date(+today.slice(0, 4), +today.slice(5, 7), 0).getDate();
  const paceCents = Math.round(cc.monthly_goal_cents * day / dim);
  const allTime = profit.reduce((t, p) => t + (p.revenue_cents || 0), 0);
  $('#ccGoals').innerHTML = `
    <div><div class="row" style="justify-content:space-between;align-items:baseline"><strong>This month: ${whole(actual)} of ${whole(cc.monthly_goal_cents)}</strong>
      <span class="muted" style="font-size:13px">${cc.goal_basis === 'net' ? 'Net profit' : 'Revenue'} &middot; on pace today: ${whole(paceCents)}</span></div>
      ${barHtml(100 * actual / cc.monthly_goal_cents, 100 * day / dim)}</div>
    <div style="margin-top:18px"><div class="row" style="justify-content:space-between;align-items:baseline"><strong>North Star: ${whole(allTime)} of ${whole(cc.north_star_cents)}</strong>
      <span class="muted" style="font-size:13px">Total revenue since you opened</span></div>
      ${barHtml(100 * allTime / cc.north_star_cents)}</div>`;
  const behind = day >= 3 && actual < paceCents * 0.9;
  const webM = thisMonth.website_cents || 0, othM = thisMonth.other_income_cents || 0;
  $('#ccPace').innerHTML = behind ? `<div class="notice" style="border-color:var(--camel)">
      <strong>Behind pace? Do this.</strong> You&rsquo;re at ${whole(actual)}; on pace would be ${whole(paceCents)} by today, so you&rsquo;re ${whole(paceCents - actual)} short. So far this month: website sales ${whole(webM)}, royalties and other income ${whole(othM)}.
      <ol style="margin:10px 0 6px 18px;line-height:1.7">
        <li>Post on LinkedIn about one Academy course, with the link in the first comment.</li>
        <li>Send your list a short email with one course and one clear next step.</li>
        <li>Follow up with speaking and coaching leads who haven&rsquo;t heard from you in two weeks (${leads.filter((l) => l.status === 'contacted' && l.created_at < since(14) && PIPE_KINDS.test(l.kind)).length} waiting).</li></ol>
      <button class="btn small" type="button" data-plan="I'm behind pace on my monthly goal. Look at my numbers and give me 3 specific actions for the next 7 days to close the gap, using my LinkedIn, YouTube, email list and leads. I'll approve anything before it goes out.">Ask Claude for a plan</button></div>` : '';

  // ---- Needs you ----
  const soon = addDays(today, 14);
  const dueSoon = comp.filter((c) => c.due_on && c.due_on <= soon);
  const newLeads = leads.filter((l) => l.status === 'new');
  const needs = [
    draftPosts.count ? `<a href="#ccContent">${draftPosts.count} social post${draftPosts.count === 1 ? '' : 's'} waiting for your approval</a>` : '',
    newLeads.length ? `<a href="#leads" data-goto="leads">${newLeads.length} new website lead${newLeads.length === 1 ? '' : 's'}</a>` : '',
    mvPending.count ? `<a href="#leads" data-goto="leads">${mvPending.count} mission discount request${mvPending.count === 1 ? '' : 's'} to review</a>` : '',
    bulkNew.count ? `<a href="#bulk" data-goto="bulk">${bulkNew.count} new bulk book order${bulkNew.count === 1 ? '' : 's'}</a>` : '',
    ...dueSoon.map((c) => `${c.due_on < today ? '<strong>Overdue:</strong> ' : ''}${esc(c.title)} &middot; due ${date(c.due_on + 'T12:00')}`),
  ].filter(Boolean);
  if (!$('#ccNeeds').innerHTML.includes('notice error')) $('#ccNeeds').innerHTML = `<div class="card"><h3 style="margin-top:0">Needs you</h3>${needs.length
    ? `<ul style="margin:0 0 0 18px;line-height:1.8">${needs.map((n) => `<li>${n}</li>`).join('')}</ul>` : '<p class="muted" style="margin:0">Nothing is waiting on you right now.</p>'}</div>`;
  // Sales follow-ups and warm people are counted after the card shows, so a hiccup there never hides it.
  salesCounts().then((n) => {
    if (!n || !(n.follow + n.warm)) return; const card = $('#ccNeeds .card'); if (!card) return;
    const li = [n.follow ? `<li><a href="#sales" data-goto="sales">${n.follow} proposal${n.follow === 1 ? '' : 's'} to follow up</a></li>` : '',
      n.warm ? `<li><a href="#sales" data-goto="sales">${n.warm} warm ${n.warm === 1 ? 'person' : 'people'} worth a personal note</a></li>` : ''].join('');
    const ul = card.querySelector('ul'); if (ul) ul.insertAdjacentHTML('beforeend', li);
    else { card.querySelector('p.muted')?.remove(); card.insertAdjacentHTML('beforeend', `<ul style="margin:0 0 0 18px;line-height:1.8">${li}</ul>`); }
  });
  $('#ccNeeds').onclick = (e) => { const a = e.target.closest('[data-goto]'); if (a) { e.preventDefault(); document.querySelector(`[data-tab="${a.dataset.goto}"]`)?.click(); } };

  // ---- Money ----
  const ytd = profit.filter((p) => String(p.month) >= yearStart);
  const sumF = (rows, f) => rows.reduce((t, x) => t + (x[f] || 0), 0);
  const taxCollected = sumF(orders, 'tax_cents');
  const setAside = sumF(taxMoves.filter((t) => t.kind === 'set_aside'), 'amount_cents'), paidState = sumF(taxMoves.filter((t) => t.kind === 'paid_state'), 'amount_cents');
  $('#ccMoney').innerHTML = [
    kpi('Website sales, this month', whole(thisMonth.website_cents || 0)),
    kpi('Royalties &amp; other income, this month', whole(othM)),
    kpi('Expenses, this month', whole(thisMonth.expense_cents || 0)),
    kpi('Net profit, this month', whole(thisMonth.net_cents || 0)),
    kpi('Net profit, this year', whole(sumF(ytd, 'net_cents'))),
    kpi('Sales tax to set aside', whole(Math.max(0, taxCollected - setAside - paidState)), `${whole(taxCollected)} collected this year &middot; ${whole(setAside)} set aside`),
  ].join('');
  const bySource = {};
  income.forEach((i) => bySource[i.source] = (bySource[i.source] || 0) + i.amount_cents);
  const monthSource = {};
  income.filter((i) => i.received_on >= monthStart).forEach((i) => monthSource[i.source] = (monthSource[i.source] || 0) + i.amount_cents);
  const srcRows = Object.entries(bySource).sort((a, b) => b[1] - a[1]);
  $('#ccRoyalties').innerHTML = srcRows.length ? `<table><thead><tr><th>Store or source</th><th>This month</th><th>This year</th></tr></thead><tbody>${srcRows.map(([s, c]) =>
    `<tr><td>${esc(s)}</td><td>${whole(monthSource[s] || 0)}</td><td>${whole(c)}</td></tr>`).join('')}</tbody></table>`
    : '<p class="muted" style="margin:0">No royalties recorded yet this year. Add each statement in Bookkeeping &gt; Add income (Amazon KDP, Google Play, Draft2Digital).</p>';
  // Bills due in the next 7 days (monthly bills with a day number like "28th").
  const upcoming = [];
  bills.forEach((b) => { const m = String(b.due || '').match(/(\d{1,2})(st|nd|rd|th)?/); if (b.frequency !== 'monthly' || !m) return;
    for (let i = 0; i <= 7; i++) { const d = addDays(today, i); if (+d.slice(8, 10) === +m[1]) upcoming.push({ ...b, on: d }); } });
  upcoming.sort((a, b) => a.on.localeCompare(b.on));
  const other = bills.filter((b) => b.frequency === 'biweekly' || b.frequency === 'weekly').length;
  $('#ccBills').innerHTML = (upcoming.length ? `<table><tbody>${upcoming.map((b) => `<tr><td>${date(b.on + 'T12:00')}</td><td>${esc(b.name)} <span class="badge">${esc(b.book)}</span></td><td>${b.amount_cents != null ? money(b.amount_cents) : esc(b.amount_note || 'varies')}</td></tr>`).join('')}</tbody></table>`
    : '<p class="muted" style="margin:0">No monthly bills due in the next 7 days.</p>') + (other ? `<p class="muted" style="font-size:13px;margin:8px 0 0">Plus ${other} weekly or every-2-weeks item${other === 1 ? '' : 's'}; see Monthly Bills.</p>` : '');

  // ---- Students, leads, email ----
  const subOk = subs.filter((s) => s.status === 'subscribed');
  const camp = lastCamp[0];
  $('#ccPeople').innerHTML = [
    kpi('New students, 7 days', profiles.filter((p) => p.created_at >= since(7)).length, `${profiles.length} accounts in all`),
    kpi('Active enrollments', ents.length, `${ents.filter((e) => e.granted_at >= since(30)).length} new in 30 days`),
    kpi('Email subscribers', subOk.length, `+${subOk.filter((s) => s.created_at >= since(30)).length} in 30 days &middot; ${subs.filter((s) => s.status === 'unsubscribed').length} left`),
    kpi('Last newsletter', camp ? camp.sent_count : '&mdash;', camp ? `${esc(camp.subject)} &middot; ${date(camp.sent_at)}` : 'None sent yet'),
    kpi('New leads, 7 days', leads.filter((l) => l.created_at >= since(7)).length),
  ].join('');
  const pipe = leads.filter((l) => PIPE_KINDS.test(l.kind || ''));
  const st = (s) => pipe.filter((l) => l.status === s);
  const booked = st('booked').sort((a, b) => (a.event_on || '9').localeCompare(b.event_on || '9'));
  $('#ccPipe').innerHTML = `<div class="grid k4" style="margin-bottom:14px">${[['New', 'new'], ['Contacted', 'contacted'], ['Proposal sent', 'proposal'], ['Booked', 'booked']].map(([l, s]) =>
      `<div class="card kpi" style="padding:14px"><div class="value" style="font-size:30px">${st(s).length}</div><div class="label">${l}</div></div>`).join('')}</div>
    ${booked.length ? `<table><thead><tr><th>Booked</th><th>Type</th><th>Event date</th></tr></thead><tbody>${booked.map((l) => `<tr><td>${esc(l.organization || l.name || '')}</td><td>${esc(l.kind)}</td>
      <td><input type="date" data-event="${l.id}" value="${l.event_on || ''}" aria-label="Event date" style="max-width:170px"></td></tr>`).join('')}</tbody></table>`
      : '<p class="muted" style="margin:0">Move a lead to &ldquo;proposal&rdquo; or &ldquo;booked&rdquo; in Website Leads and it shows here.</p>'}`;

  // ---- Socials and website (logged numbers) ----
  const latest = {};
  metrics.forEach((m) => (latest[m.metric] ||= []).push(m));
  const show = METRICS.filter(([k]) => !['heygen_credits_left', 'site_impressions_28d', 'amazon_rating'].includes(k));
  $('#ccSocial').innerHTML = show.map(([k, l]) => { const [a, b] = latest[k] || [];
    if (!a) return kpi(l, '&mdash;', 'Not logged yet');
    const diff = b ? Number(a.value) - Number(b.value) : null;
    const fmt = (v) => k === 'amazon_rating' ? Number(v).toFixed(1) : Number(v).toLocaleString('en-US');
    const stars = k === 'amazon_reviews' && latest.amazon_rating ? `${Number(latest.amazon_rating[0].value).toFixed(1)} stars &middot; ` : '';
    return kpi(l, fmt(a.value), `${stars}${diff != null ? `${diff >= 0 ? '+' : ''}${fmt(diff)} since ${date(b.captured_on + 'T12:00')} &middot; ` : ''}as of ${date(a.captured_on + 'T12:00')}`); }).join('');
  const searches = (latest.site_clicks_28d || [])[0]?.note;
  $('#ccSearches').innerHTML = searches ? `<p style="margin:0"><strong>Top Google searches:</strong> ${esc(searches)}</p>` : '';

  // ---- Deadlines ----
  $('#ccDeadlines').innerHTML = comp.length ? `<table><thead><tr><th>Due</th><th>What</th><th>Next step</th></tr></thead><tbody>${comp.slice(0, 8).map((c) => `<tr>
    <td>${c.due_on ? `${c.due_on < today ? '<span class="badge draft">overdue</span><br>' : ''}${date(c.due_on + 'T12:00')}` : '<span class="muted">no date</span>'}</td>
    <td>${esc(c.title)}${c.status === 'waiting' ? ' <span class="badge">waiting</span>' : ''}</td><td class="muted" style="font-size:14px">${esc(c.next_step || '')}</td></tr>`).join('')}</tbody></table>
    <p style="margin:10px 0 0"><a href="#compliance" data-goto2="compliance">See all in Compliance &amp; Updates</a></p>` : '<p class="muted">No open deadlines.</p>';
  $('#ccDeadlines').onclick = (e) => { const a = e.target.closest('[data-goto2]'); if (a) { e.preventDefault(); document.querySelector(`[data-tab="${a.dataset.goto2}"]`)?.click(); } };

  // ---- Tool costs ----
  const fbUsd = fb.reduce((t, x) => t + Number(x.cost_usd || 0), 0), asUsd = asst.reduce((t, x) => t + Number(x.cost_usd || 0), 0);
  const claudeUsd = fbUsd + asUsd, hg = (latest.heygen_credits_left || [])[0];
  $('#ccCosts').innerHTML = `
    <div><div class="row" style="justify-content:space-between;align-items:baseline"><strong>Claude API this month: $${claudeUsd.toFixed(2)} of $${CLAUDE_FREE_USD} free credit</strong>
      <span class="muted" style="font-size:13px">Academy feedback $${fbUsd.toFixed(2)} &middot; Command Center $${asUsd.toFixed(2)}</span></div>${barHtml(100 * claudeUsd / CLAUDE_FREE_USD)}</div>
    <p style="margin:16px 0 0"><strong>HeyGen credits left:</strong> ${hg ? `${Number(hg.value).toLocaleString('en-US')} <span class="muted">(as of ${date(hg.captured_on + 'T12:00')})</span>` : '<span class="muted">not logged yet</span>'}</p>`;

  drawNews(brief);
  loadContent();
}

// ---- Content approvals ----
async function loadContent() {
  const wk = state.week;
  $('#ccWeekLabel').textContent = `Week of ${new Date(wk + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`;
  const { data, error } = await sb.from('social_posts').select('*').eq('week_of', wk).order('scheduled_for', { nullsFirst: false });
  if (error) { $('#ccPosts').innerHTML = `<p class="muted">${esc(error.message)}</p>`; return; }
  state.posts = data || [];
  const drafts = state.posts.filter((p) => p.status === 'draft').length;
  $('#ccApproveWeek').hidden = !drafts;
  $('#ccApproveWeek').textContent = `Approve ${drafts === 1 ? 'This Post' : `All ${drafts} Posts`}`;
  $('#ccPosts').innerHTML = state.posts.length ? state.posts.map((p) => `<div class="card" style="padding:16px 18px;margin-bottom:10px">
      <div class="row" style="justify-content:space-between;align-items:center;gap:8px">
        <span><span class="badge">${PLATFORM[p.platform] || esc(p.platform)}</span> <strong>${p.scheduled_for ? new Date(p.scheduled_for).toLocaleString('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'No time set'}</strong>
          ${p.title ? `&middot; ${esc(p.title)}` : ''}</span>
        <span><span class="badge ${p.status === 'draft' ? 'draft' : (p.status === 'skipped' ? '' : 'live')}">${esc(p.status)}</span> <button class="btn small ghost" type="button" data-post="${p.id}">Open</button></span></div>
      <details style="margin-top:8px"><summary class="muted" style="cursor:pointer;font-size:14px">${esc((p.body || '').slice(0, 140))}${(p.body || '').length > 140 ? '&hellip;' : ''}</summary>
        <p style="white-space:pre-wrap;margin:10px 0 0">${esc(p.body)}</p>${p.first_comment ? `<p class="muted" style="white-space:pre-wrap;font-size:14px"><strong>First comment:</strong> ${esc(p.first_comment)}</p>` : ''}
        ${p.media_url ? `<p style="font-size:14px"><a href="${esc(p.media_url)}" target="_blank" rel="noopener">Image or video</a></p>` : ''}</details></div>`).join('')
    : `<p class="muted">No posts drafted for this week yet. Claude adds next week&rsquo;s drafts every Sunday afternoon.</p>`;
}

async function approveWeek() {
  const ids = (state.posts || []).filter((p) => p.status === 'draft').map((p) => p.id); if (!ids.length) return;
  $('#ccApproveWeek').disabled = true;
  const { error } = await sb.from('social_posts').update({ status: 'approved', approved_at: new Date().toISOString(), updated_at: new Date().toISOString() }).in('id', ids);
  $('#ccApproveWeek').disabled = false;
  if (error) return state.flash(esc(error.message), 'error');
  state.flash(`Approved ${ids.length} post${ids.length === 1 ? '' : 's'}. Claude will schedule ${ids.length === 1 ? 'it' : 'them'} and mark each one scheduled.`);
  loadContent();
}

function openPost(id) {
  const p = state.posts.find((x) => x.id === id); if (!p) return;
  $('#ccPostId').value = p.id; $('#ccPostTitleH').textContent = `${PLATFORM[p.platform] || p.platform} post`;
  $('#ccPostBody').value = p.body || ''; $('#ccPostComment').value = p.first_comment || '';
  $('#ccPostWhen').value = p.scheduled_for ? new Date(p.scheduled_for).toLocaleString('sv-SE', { timeZone: TZ }).slice(0, 16).replace(' ', 'T') : '';
  $('#ccPostStatus').value = p.status; $('#ccPostNotes').value = p.notes || '';
  $('#ccPostDlg').showModal();
}

async function savePost() {
  const id = $('#ccPostId').value, p = state.posts.find((x) => x.id === id);
  const when = $('#ccPostWhen').value;
  let iso = null;
  if (when) { // the field is Central time; turn it into a real timestamp
    const guess = new Date(when + ':00Z'); const off = new Date(guess.toLocaleString('en-US', { timeZone: TZ })) - new Date(guess.toLocaleString('en-US', { timeZone: 'UTC' }));
    iso = new Date(guess.getTime() - off).toISOString(); }
  const status = $('#ccPostStatus').value, body = $('#ccPostBody').value;
  const row = { body, first_comment: $('#ccPostComment').value || null, scheduled_for: iso, status, notes: $('#ccPostNotes').value || null, updated_at: new Date().toISOString() };
  if (status === 'approved' && p.status !== 'approved') row.approved_at = new Date().toISOString();
  const { error } = await sb.from('social_posts').update(row).eq('id', id);
  if (error) return state.flash(esc(error.message), 'error');
  $('#ccPostDlg').close(); state.flash('Saved.'); loadContent();
}

// ---- Logged numbers ----
function openMetric() { $('#ccMetricVal').value = ''; $('#ccMetricNote').value = ''; $('#ccMetricOn').value = ctDate(); $('#ccMetricDlg').showModal(); }
async function saveMetric() {
  const value = Number($('#ccMetricVal').value); if (!$('#ccMetricVal').value || Number.isNaN(value)) return state.flash('Enter a number.', 'error');
  const { error } = await sb.from('business_metrics').insert({ metric: $('#ccMetric').value, value, captured_on: $('#ccMetricOn').value || ctDate(), note: $('#ccMetricNote').value || null });
  if (error) return state.flash(esc(error.message), 'error');
  $('#ccMetricDlg').close(); state.flash('Saved.'); load();
}

// ---- Goals ----
function openGoals() {
  $('#ccGoalMonth').value = (state.cfg.monthly_goal_cents / 100).toFixed(0);
  $('#ccGoalStar').value = (state.cfg.north_star_cents / 100).toFixed(0);
  $('#ccGoalBasis').value = state.cfg.goal_basis; $('#ccGoalDlg').showModal();
}
async function saveGoals() {
  const value = { ...state.cfg, monthly_goal_cents: Math.round(Number($('#ccGoalMonth').value) * 100), north_star_cents: Math.round(Number($('#ccGoalStar').value) * 100), goal_basis: $('#ccGoalBasis').value };
  if (!(value.monthly_goal_cents > 0) || !(value.north_star_cents > 0)) return state.flash('Enter both goals.', 'error');
  const { error } = await sb.from('settings').upsert({ key: 'command_center', value });
  if (error) return state.flash(esc(error.message), 'error');
  $('#ccGoalDlg').close(); state.flash('Goals saved.'); load();
}

// ---- Tips & news ----
function drawNews(items) {
  const day = items[0]?.briefing_on, list = items.filter((i) => i.briefing_on === day);
  const tip = list.find((i) => i.kind === 'tip'), news = list.filter((i) => i.kind === 'news');
  $('#ccNewsDate').textContent = day ? `From ${date(day + 'T12:00')}` : '';
  $('#ccNews').innerHTML = !list.length ? '<p class="muted" style="margin:0">Press &ldquo;Get Today&rsquo;s Briefing&rdquo; for a growth tip and fresh leadership headlines, each with its source.</p>' : `
    ${tip ? `<div class="notice" style="margin-top:0"><strong>Tip: ${esc(tip.title)}</strong><br>${esc(tip.summary || '')}${tip.url ? ` <a href="${esc(tip.url)}" target="_blank" rel="noopener">${esc(tip.source || 'Source')}</a>` : ''}</div>` : ''}
    ${news.map((n) => `<div style="padding:12px 0;border-top:1px solid var(--line)"><a href="${esc(n.url)}" target="_blank" rel="noopener"><strong>${esc(n.title)}</strong></a>
      <span class="muted" style="font-size:13px">&middot; ${esc(n.source || '')}</span><p style="margin:6px 0 0">${esc(n.summary || '')}</p>
      ${n.post_idea ? `<p class="muted" style="margin:6px 0 0;font-size:14px"><strong>Post idea:</strong> ${esc(n.post_idea)}</p>` : ''}</div>`).join('')}`;
}
async function refreshNews() {
  const btn = $('#ccNewsBtn'); btn.disabled = true; btn.textContent = 'Searching the news...';
  try {
    const { data: { session } } = await sb.auth.getSession();
    const res = await fetch(fnUrl('assistant'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` }, body: JSON.stringify({ action: 'briefing' }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) state.flash(esc(j.error || 'The briefing is not available right now.'), 'error'); else drawNews(j.items || []);
  } catch { state.flash('The briefing is not available right now.', 'error'); }
  btn.disabled = false; btn.textContent = 'Get Today’s Briefing';
}

// ---- Chat ----
function drawChat() {
  $('#ccChatLog').innerHTML = state.chat.map((m) => `<div class="ccmsg ${m.role}">${m.role === 'assistant' ? '<span class="eyebrow" style="font-size:10px">Claude</span>' : ''}<div>${esc(m.content).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/^#+\s*/gm, '').replace(/\n/g, '<br>')}</div></div>`).join('');
  $('#ccChatLog').scrollTop = $('#ccChatLog').scrollHeight;
}
async function ask(text) {
  text = String(text || '').trim(); if (!text) return;
  $('#ccAsk').value = ''; state.chat.push({ role: 'user', content: text }); state.chat.push({ role: 'assistant', content: 'Looking at your numbers...', pending: true }); drawChat();
  $('#ccSend').disabled = true;
  try {
    const { data: { session } } = await sb.auth.getSession();
    const history = state.chat.filter((m) => !m.pending && !m.error);
    const res = await fetch(fnUrl('assistant'), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` }, body: JSON.stringify({ action: 'chat', messages: history }) });
    const j = await res.json().catch(() => ({}));
    state.chat.pop();
    state.chat.push(res.ok && j.reply ? { role: 'assistant', content: j.reply } : { role: 'assistant', content: j.error || 'The assistant is not available right now.', error: true });
  } catch { state.chat.pop(); state.chat.push({ role: 'assistant', content: 'The assistant is not available right now.', error: true }); }
  $('#ccSend').disabled = false; drawChat();
}
