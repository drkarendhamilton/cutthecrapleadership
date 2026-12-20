/* CUT THE CRAP IN 2027 campaign dashboard (Business Portal tab).
   Reads what the Portal already tracks: social_posts (calendar), campaigns (emails), settings.amazon_marketing (Amazon numbers),
   youtube_weekly, business_metrics (LinkedIn, website), leads, subscribers, bulk_requests and expenses.
   Adds one table, prospects, for outreach and partnerships. Nothing here sends, posts or emails anyone.
   Actual sales and money are always shown apart from inquiries and possible opportunities. */
import { sb, esc, $, money } from '../assets/app.js?v=20261204';

const TAG = 'ctc2027', START = '2026-12-19', RESET_KIND = 'Leadership Reset Download';
const SEG = { A: 'A. Professional network', B: 'B. Corporate decision-makers', C: 'C. Higher education', D: 'D. Nonprofit leadership', E: 'E. Professional associations', F: 'F. Podcast and media', G: 'G. Existing supporters' };
const OPP = { bulk_books: 'Bulk books', speaking: 'Speaking', workshop: 'Workshop', podcast: 'Podcast', partnership: 'Partnership', coaching: 'Coaching', book_club: 'Book club', sharing: 'Sharing the campaign', other: 'Other' };
const PST = { review: 'For your review', approved: 'Approved to contact', contacted: 'Contacted', replied: 'Replied', in_conversation: 'In conversation', proposal: 'Proposal sent', won: 'Won', declined: 'Declined', no_response: 'No response', do_not_contact: 'Do not contact' };
const PERM = { no_marketing: 'Not on the mailing list', one_to_one_only: 'Personal messages only', subscriber: 'Confirmed subscriber', asked_not_to_contact: 'Asked not to be contacted' };
const ORIGIN = { existing: 'Existing contact', researched: 'Newly researched', chatgpt_import: 'Imported research' };
const WEEKS = [
  { dates: 'January 1 to 3', theme: 'Campaign launch', headline: 'What are you tolerating?', lesson: 'A new year changes nothing by itself. Leaders carry the same problems into a new calendar when they plan what to add and never decide what to stop.', action: 'Write down one thing you are tolerating that you should be eliminating. Keep it where you will see it Monday.', reflection: 'What did I allow last year that I would not allow from someone else?', book: 'The four questions at the heart of the book: What are we tolerating? What is it costing the people we serve? What must we stop, repair, or protect? Who will own the change?', engage: 'What is one thing your team should not have to carry into 2027?', cta: 'Download the free 2027 Leadership Reset.' },
  { dates: 'January 4 to 10', theme: 'Complacency', headline: 'Stop protecting yesterday\u2019s success.', lesson: 'Complacency does not look like failure. It looks like stability. Good people stop asking whether the way still works.', action: 'Find one practice your team protects only because it has always been done that way. Ask the people who live with it: "If we were starting today, would we build it like this?"', reflection: 'Where have I been most comfortable? That may be the first place I need to cut.', book: 'The Complacency part of Cut the CRAP Leadership, and the Leadership Notes article on complacency.', engage: 'What does your organization do out of habit and nothing else?', cta: 'Read the book. Share the challenge with one colleague.' },
  { dates: 'January 11 to 17', theme: 'Red Tape', headline: 'Stop confusing bureaucracy with accountability.', lesson: 'A signature is not accountability. Accountability is a name, a deadline, and an honest report back to the people affected.', action: 'Find one process that slows your people down without protecting anything. Ask the team that uses it what it costs them in a week.', reflection: 'If my newest employee had to explain why our slowest process exists, could they? Could I?', book: 'The Red Tape part of the book: cut the obstacle, never the safeguard. Plus the Leadership Notes article on red tape.', engage: 'What approval or form could your team lose tomorrow and nobody would be less safe?', cta: 'Bring the 2027 Leadership Reset to your next team meeting.' },
  { dates: 'January 18 to 24', theme: 'Assumptions', headline: 'Stop making decisions based on what you think you know.', lesson: 'Ask "How do you know?" to learn, not to embarrass. Most of what we believe about our people was decided long ago and never checked.', action: 'Pick one assumption you are leading from. Go to the people it affects, ask, and let them teach you.', reflection: 'Who on my team have I already decided about? When did I last check?', book: 'The Assumptions part of the book and "Ask, Then Let Them Teach You." Plus the Leadership Notes article on unhealed hurt.', engage: 'What did you believe about your team that turned out to be wrong?', cta: 'Watch Cappuccinos & Cuts with Dr. K and subscribe.' },
  { dates: 'January 25 to 31', theme: 'Politics', headline: 'Stop allowing personal agendas to undermine organizational purpose.', lesson: 'Politics is what happens when who you know matters more than what is true. Your people see who gets the exception, and they adjust their effort to match.', action: 'Look at your last three decisions about people: an assignment, an exception, a promotion. Would each hold up if you explained it to the whole team?', reflection: 'Whose voice carries more weight in my meetings than their evidence does?', book: 'The Politics part of the book and "Guard the Standard." Plus the Leadership Notes article on favoritism.', engage: 'Where does favoritism hide in plain sight at work?', cta: 'Ask about a team workshop or copies for your leadership team.' },
];
const GOALS = [
  ['orders', 'Processed Amazon book orders', 5, '100 cumulative', 100, false], ['reviews', 'Amazon customer reviews', 4, '25', 25, false],
  ['overall', 'Overall Books ranking', 294195, 'Improve substantially', null, true], ['leadership_training', 'Leadership Training rank', 171, 'Top 100', 100, true],
  ['mentoring_coaching', 'Business Mentoring & Coaching rank', 372, 'Top 100', 100, true], ['leadership_motivation', 'Leadership & Motivation rank', 2228, 'Top 500', 500, true],
  ['youtube', 'YouTube subscribers', 11, '100', 100, false], ['bulk', 'Corporate bulk purchase opportunities', 0, '5', 5, false],
  ['podcast', 'Podcast collaboration opportunities', 0, '5', 5, false], ['speaking', 'Speaking or workshop inquiries', 0, '3', 3, false],
];
let st = { flash: () => {}, d: null, editing: null, filter: 'all' };
const n = (v) => v == null || v === '' ? '' : Number(v).toLocaleString('en-US');
const day = (d) => d ? new Date(String(d).slice(0, 10) + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '';
const kpi = (v, l, sub = '') => `<div class="card kpi"><div class="value">${v}</div><div class="label">${l}</div>${sub ? `<div class="muted" style="font-size:12px;margin-top:6px">${sub}</div>` : ''}</div>`;
const tbl = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;
const metric = (k) => (st.d.metrics.find(m => m.metric === k) || null);

async function load() {
  const q = (p) => p.then(r => r.error ? [] : (r.data || []));
  const [posts, emails, amz, yt, metrics, leads, subs, bulk, prospects, exp] = await Promise.all([
    q(sb.from('social_posts').select('id,platform,scheduled_for,title,status,post_url,notes').eq('campaign', TAG).order('scheduled_for')),
    q(sb.from('campaigns').select('id,subject,preheader,status,sent_at,sent_count,send_on').eq('campaign', TAG).order('send_on')),
    sb.from('settings').select('value').eq('key', 'amazon_marketing').maybeSingle().then(r => r.data?.value?.snapshots || []),
    q(sb.from('youtube_weekly').select('*').order('week_ending', { ascending: false }).limit(8)),
    q(sb.from('business_metrics').select('metric,value,captured_on,note').order('captured_on', { ascending: false }).limit(400)),
    q(sb.from('leads').select('id,created_at,kind,newsletter,status').gte('created_at', START)),
    q(sb.from('subscribers').select('status,created_at,consent_at')),
    q(sb.from('bulk_requests').select('id,created_at,quantity,status,organization').gte('created_at', START)),
    q(sb.from('prospects').select('*').order('tier').order('organization')),
    q(sb.from('expenses').select('spent_on,vendor,amount_cents,notes').gte('spent_on', START).ilike('notes', '%' + TAG + '%')),
  ]);
  st.d = { posts, emails, amz: [...amz].sort((a, b) => a.on.localeCompare(b.on)), yt, metrics, leads, subs, bulk, prospects, exp };
}

function draw() {
  const d = st.d, last = d.amz[d.amz.length - 1] || {}, ytNow = d.yt[0];
  const resets = d.leads.filter(l => l.kind === RESET_KIND);
  const inq = (re) => d.leads.filter(l => re.test(l.kind)).length;
  const speakInq = inq(/speak|workshop|keynote/i), podInq = inq(/podcast/i);
  const opp = (k) => d.prospects.filter(p => [].concat(k).includes(p.opportunity) && ['replied', 'in_conversation', 'proposal', 'won'].includes(p.status)).length;
  const now = { orders: last.orders, reviews: last.reviews, overall: last.overall, leadership_training: last.leadership_training, mentoring_coaching: last.mentoring_coaching, leadership_motivation: last.leadership_motivation,
    youtube: ytNow?.subscribers, bulk: d.bulk.length + opp('bulk_books'), podcast: podInq + opp('podcast'), speaking: speakInq + opp(['speaking', 'workshop']) };

  // Overview
  $('#cpGoals').innerHTML = tbl(['Metric', 'Dec 19 baseline', 'Now', 'January 31 working goal', ''], GOALS.map(([k, label, base, goalText, goal, lower]) => {
    const v = now[k]; let flag = '';
    if (v != null && v !== '' && goal != null) flag = (lower ? v <= goal : v >= goal) ? '<span class="badge" style="background:var(--success);color:#fff">Reached</span>' : '';
    return `<tr><td><strong>${label}</strong></td><td>${lower ? '#' : ''}${n(base)}</td><td>${v == null || v === '' ? '<span class="muted">not logged yet</span>' : (lower ? '#' : '') + n(v)}</td><td>${goalText}</td><td>${flag}</td></tr>`; }));
  $('#cpGoalNote').textContent = `Amazon numbers come from the Amazon Book Marketing tab${last.on ? ' (last logged ' + day(last.on) + ')' : ''}. YouTube comes from the weekly comparison. Opportunities count real requests from your website forms plus prospects who have replied. These are working targets, not promises.`;

  // Calendar: posts and emails in one dated list
  const cal = [...d.posts.map(p => ({ on: (p.scheduled_for || '').slice(0, 10), what: p.title, where: { linkedin: 'LinkedIn', youtube_video: 'YouTube + LinkedIn', youtube_short: 'YouTube Short', newsletter: 'Email' }[p.platform] || p.platform, status: p.status, note: p.notes, url: p.post_url })),
    ...d.emails.map(e => ({ on: e.send_on, what: 'Email: ' + e.subject, where: 'Email list', status: e.status, note: e.status === 'sent' ? `Sent to ${e.sent_count}` : 'Draft in Email Marketing. Confirmed subscribers only.' }))]
    .filter(r => !(r.where === 'Email' && /Email launch/.test(r.what))).sort((a, b) => String(a.on).localeCompare(String(b.on)));
  $('#cpCal').innerHTML = cal.length ? tbl(['Date', 'Activity', 'Where', 'Status', 'Notes'], cal.map(r => `<tr><td style="white-space:nowrap">${day(r.on)}</td><td><strong>${esc(r.what)}</strong>${r.url ? ` <a href="${esc(r.url)}" target="_blank" rel="noopener">view</a>` : ''}</td><td>${esc(r.where)}</td><td><span class="badge">${esc(r.status)}</span></td><td class="muted" style="font-size:13px">${esc(r.note || '')}</td></tr>`))
    : '<p class="muted">The campaign calendar has not been loaded yet.</p>';
  $('#cpWeeks').innerHTML = WEEKS.map(w => `<details class="card" style="margin-bottom:10px"><summary style="cursor:pointer"><strong>${w.dates}: ${w.theme}.</strong> ${esc(w.headline)}</summary>
    <p><strong>Leadership lesson.</strong> ${esc(w.lesson)}</p><p><strong>Practical action.</strong> ${esc(w.action)}</p><p><strong>Reflection question.</strong> ${esc(w.reflection)}</p>
    <p><strong>Connection to the book.</strong> ${esc(w.book)}</p><p><strong>Audience question.</strong> ${esc(w.engage)}</p><p><strong>Call to action.</strong> ${esc(w.cta)}</p></details>`).join('');

  // Channels
  const li = metric('linkedin_followers'), imp = metric('linkedin_impressions_7d'), site = metric('site_clicks_28d');
  const base = d.amz[0] || {};
  $('#cpChannels').innerHTML = [
    kpi(last.orders ?? '', 'Amazon orders (actual)', base.orders != null && last.orders != null ? `${last.orders - base.orders >= 0 ? '+' : ''}${last.orders - base.orders} since Dec 19` : ''),
    kpi(last.reviews ?? '', 'Amazon reviews', last.leadership_training ? `Leadership Training #${n(last.leadership_training)}` : ''),
    kpi(ytNow?.subscribers ?? '', 'YouTube subscribers', ytNow ? `${n(ytNow.views)} views, week ending ${day(ytNow.week_ending)}` : 'No weekly row yet'),
    kpi(li ? n(li.value) : '', 'LinkedIn followers', imp ? `${n(imp.value)} impressions in 7 days (${day(imp.captured_on)})` : 'Log this in the Command Center'),
    kpi(site ? n(site.value) : '', 'Website clicks from Google, 28 days', site ? day(site.captured_on) : 'Logged monthly by Search Insights'),
  ].join('');

  // Email + list
  const confirmed = d.subs.filter(s => s.status === 'subscribed'), newSubs = confirmed.filter(s => (s.consent_at || s.created_at) >= START).length;
  $('#cpEmail').innerHTML = [kpi(confirmed.length, 'Confirmed subscribers', `${newSubs} joined since Dec 19`), kpi(d.subs.filter(s => s.status === 'pending').length, 'Pending consent', 'Never emailed by the campaign'),
    kpi(d.emails.filter(e => e.status === 'sent').length + ' of ' + d.emails.length, 'Campaign emails sent'), kpi(resets.length, 'Leadership Reset downloads', `${resets.filter(l => l.newsletter).length} also asked to join the list`)].join('');

  // Conversion: real actions only, in order
  const paidBulk = d.bulk.filter(b => ['paid', 'ordered', 'shipped'].includes(b.status));
  $('#cpFunnel').innerHTML = tbl(['Step', 'Count', 'What it is'], [
    ['Leadership Reset downloads', resets.length, 'Website form'], ['Joined the mailing list from the Reset', resets.filter(l => l.newsletter).length, 'Ticked the box themselves'],
    ['Speaking and workshop inquiries', speakInq, 'Website forms'], ['Podcast guest requests', podInq, 'Website form'],
    ['Bulk order requests', d.bulk.length, 'Website form (inquiry, not a sale)'], ['Bulk orders paid', paidBulk.length, 'Actual sales'],
    ['Amazon orders since Dec 19', base.orders != null && last.orders != null ? last.orders - base.orders : '', 'Actual sales, from KDP reports'],
  ].map(r => `<tr><td><strong>${r[0]}</strong></td><td>${r[1] === '' ? '<span class="muted">not logged</span>' : r[1]}</td><td class="muted">${r[2]}</td></tr>`));
  const spent = d.exp.reduce((s, e) => s + e.amount_cents, 0);
  $('#cpMoney').innerHTML = `<strong>Campaign expenses:</strong> ${money(spent)} of a $0 paid budget.${d.exp.length ? ' ' + d.exp.map(e => `${esc(e.vendor)} ${money(e.amount_cents)}`).join(', ') + '.' : ''} To count an expense here, add it in Bookkeeping with "ctc2027" in the notes. <strong>Possible value in the prospect list:</strong> ${money(d.prospects.filter(p => !['declined', 'do_not_contact', 'won'].includes(p.status)).reduce((s, p) => s + (p.est_value_cents || 0), 0))} (not revenue). <strong>Won:</strong> ${money(d.prospects.filter(p => p.status === 'won').reduce((s, p) => s + (p.est_value_cents || 0), 0))}.`;

  drawProspects();
}

function drawProspects() {
  const all = st.d.prospects, f = st.filter;
  const rows = all.filter(p => f === 'all' ? true : f === 'existing' ? p.origin === 'existing' : f === 'new' ? p.origin !== 'existing' : f === 'review' ? p.status === 'review' : p.opportunity === f || (f === 'speaking' && p.opportunity === 'workshop'));
  $('#cpPFilters').innerHTML = [['all', 'All'], ['review', 'For your review'], ['existing', 'Existing contacts'], ['new', 'Newly researched'], ['bulk_books', 'Bulk books'], ['speaking', 'Speaking and workshops'], ['podcast', 'Podcast'], ['partnership', 'Partnerships']]
    .map(([k, t]) => `<button type="button" class="btn small ${k === f ? '' : 'ghost'}" data-cpf="${k}">${t} (${all.filter(p => k === 'all' ? true : k === 'existing' ? p.origin === 'existing' : k === 'new' ? p.origin !== 'existing' : k === 'review' ? p.status === 'review' : p.opportunity === k || (k === 'speaking' && p.opportunity === 'workshop')).length})</button>`).join(' ');
  $('#cpProspects').innerHTML = rows.length ? tbl(['Tier', 'Who', 'Segment', 'Opportunity', 'Status', 'Follow up', ''], rows.map(p => `<tr>
    <td>${p.tier}</td><td><strong>${esc([p.first_name, p.last_name].filter(Boolean).join(' ') || p.organization)}</strong><br><span class="muted" style="font-size:13px">${esc([p.title, p.first_name || p.last_name ? p.organization : '', p.location].filter(Boolean).join(' · '))}</span><br><span class="badge">${ORIGIN[p.origin]}</span></td>
    <td>${esc(SEG[p.segment])}</td><td>${esc(OPP[p.opportunity])}${p.est_value_cents ? '<br><span class="muted" style="font-size:12px">possible ' + money(p.est_value_cents) + '</span>' : ''}</td>
    <td>${esc(PST[p.status])}<br><span class="muted" style="font-size:12px">${esc(PERM[p.permission])}</span></td><td style="white-space:nowrap">${day(p.follow_up_on)}</td>
    <td><button class="btn small ghost" type="button" data-cpedit="${p.id}">Open</button></td></tr>`)) : '<p class="muted">Nobody here yet. Add a prospect, or paste research with Import Research.</p>';
}

const F = ['first_name', 'last_name', 'title', 'organization', 'industry', 'location', 'email', 'linkedin_url', 'website', 'contact_source', 'origin', 'relationship', 'segment', 'opportunity', 'reason', 'tier', 'outreach_draft', 'contacted_on', 'follow_up_on', 'response', 'status', 'permission', 'notes'];
function openProspect(id) {
  const p = id ? st.d.prospects.find(x => x.id === id) : { origin: 'researched', segment: 'B', opportunity: 'workshop', tier: 2, status: 'review', permission: 'no_marketing' };
  st.editing = id || null;
  F.forEach(k => { $('#cp_' + k).value = p[k] ?? ''; });
  $('#cp_value').value = p.est_value_cents ? p.est_value_cents / 100 : '';
  $('#cp_approved').checked = !!p.approved; $('#cpPDel').hidden = !id; $('#cpPDlg').showModal();
}
async function saveProspect() {
  const row = { updated_at: new Date().toISOString(), approved: $('#cp_approved').checked, est_value_cents: $('#cp_value').value ? Math.round(Number($('#cp_value').value) * 100) : null };
  F.forEach(k => { const v = $('#cp_' + k).value.trim(); row[k] = v === '' ? null : k === 'tier' ? Number(v) : v; });
  if (!row.organization) { st.flash('Add the organization.', 'error'); return; }
  if (row.approved && row.status === 'review') row.status = 'approved';
  const { error } = st.editing ? await sb.from('prospects').update(row).eq('id', st.editing) : await sb.from('prospects').insert(row);
  if (error) { st.flash(esc(error.message), 'error'); return; }
  $('#cpPDlg').close(); st.flash('Saved.'); await load(); draw();
}
// Import research (from ChatGPT or a spreadsheet): CSV with a header row, or a JSON list. Every row lands as "For your review".
function parseImport(text) {
  text = text.trim(); if (!text) return [];
  if (text[0] === '[') return JSON.parse(text);
  const lines = []; let cur = [''], inQ = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (inQ) { if (c === '"' && text[i + 1] === '"') { cur[cur.length - 1] += '"'; i++; } else if (c === '"') inQ = false; else cur[cur.length - 1] += c; }
    else if (c === '"') inQ = true; else if (c === ',' || c === '\t') cur.push(''); else if (c === '\n') { lines.push(cur); cur = ['']; } else if (c !== '\r') cur[cur.length - 1] += c; }
  lines.push(cur);
  const head = lines.shift().map(h => h.trim().toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, ''));
  return lines.filter(l => l.some(c => c.trim())).map(l => Object.fromEntries(head.map((h, i) => [h, (l[i] || '').trim()])));
}
async function runImport() {
  let rows; try { rows = parseImport($('#cpImpText').value); } catch (e) { st.flash('That did not read as a table or a list. ' + esc(e.message), 'error'); return; }
  const alias = { professional_title: 'title', public_professional_email: 'email', linkedin_profile: 'linkedin_url', linkedin: 'linkedin_url', organization_website: 'website', existing_relationship: 'relationship', audience_segment: 'segment', potential_opportunity: 'opportunity', reason_for_targeting: 'reason', priority_level: 'tier', priority: 'tier', personalized_outreach_draft: 'outreach_draft' };
  const have = new Set(st.d.prospects.map(p => [p.first_name, p.last_name, p.organization].join('|').toLowerCase()));
  const clean = [];
  for (const r of rows) {
    const o = {}; Object.entries(r).forEach(([k, v]) => { k = alias[k] || k; if (['first_name', 'last_name', 'title', 'organization', 'industry', 'location', 'email', 'linkedin_url', 'website', 'contact_source', 'relationship', 'reason', 'outreach_draft', 'notes'].includes(k) && v) o[k] = String(v); if (k === 'segment' && /^[A-G]/i.test(v)) o.segment = v[0].toUpperCase(); if (k === 'tier' && /[123]/.test(v)) o.tier = Number(String(v).match(/[123]/)[0]); if (k === 'opportunity') { const m = Object.keys(OPP).find(x => String(v).toLowerCase().replace(/[^a-z]+/g, '_').includes(x.split('_')[0])); if (m) o.opportunity = m; else o.notes = [o.notes, 'Opportunity: ' + v].filter(Boolean).join(' '); } });
    if (!o.organization) continue;
    if (o.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)) { o.notes = [o.notes, 'Email as given did not look valid: ' + o.email].filter(Boolean).join(' '); delete o.email; }
    const key = [o.first_name, o.last_name, o.organization].join('|').toLowerCase(); if (have.has(key)) continue; have.add(key);
    clean.push({ ...o, origin: 'chatgpt_import', status: 'review', approved: false, permission: 'no_marketing' });
  }
  if (!clean.length) { st.flash('Nothing new to add. Rows need an organization, and people already on the list are skipped.', 'error'); return; }
  const { error } = await sb.from('prospects').insert(clean);
  if (error) { st.flash(esc(error.message), 'error'); return; }
  $('#cpImpDlg').close(); $('#cpImpText').value = ''; st.flash(`${clean.length} added for your review. Nobody was contacted or subscribed.`); await load(); draw();
}
function report() {
  const d = st.d, last = d.amz[d.amz.length - 1] || {}, b = d.amz[0] || {}, yt = d.yt[0];
  const t = [`CUT THE CRAP IN 2027: weekly report, ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, '',
    'ACTUAL RESULTS', `Amazon orders: ${last.orders ?? 'not logged'} (baseline ${b.orders ?? 5})`, `Amazon reviews: ${last.reviews ?? 'not logged'} (baseline ${b.reviews ?? 4})`, `Leadership Training rank: ${last.leadership_training ? '#' + last.leadership_training : 'not logged'} (baseline #171)`,
    `YouTube subscribers: ${yt?.subscribers ?? 'not logged'} (baseline 11)`, `Confirmed email subscribers: ${d.subs.filter(s => s.status === 'subscribed').length}`, `Leadership Reset downloads: ${d.leads.filter(l => l.kind === RESET_KIND).length}`,
    `Campaign emails sent: ${d.emails.filter(e => e.status === 'sent').length} of ${d.emails.length}`, `Campaign posts live: ${d.posts.filter(p => p.status === 'posted').length} of ${d.posts.length}`, `Bulk orders paid: ${d.bulk.filter(x => ['paid', 'ordered', 'shipped'].includes(x.status)).length}`, '',
    'INQUIRIES AND POSSIBLE OPPORTUNITIES (not sales)', `Bulk order requests: ${d.bulk.length}`, `Speaking and workshop inquiries: ${d.leads.filter(l => /speak|workshop|keynote/i.test(l.kind)).length}`, `Podcast guest requests: ${d.leads.filter(l => /podcast/i.test(l.kind)).length}`,
    `Prospects: ${d.prospects.length} total, ${d.prospects.filter(p => p.status === 'review').length} waiting for your review, ${d.prospects.filter(p => ['contacted', 'replied', 'in_conversation', 'proposal'].includes(p.status)).length} in progress, ${d.prospects.filter(p => p.status === 'won').length} won`, '',
    `Campaign expenses: ${money(d.exp.reduce((s, e) => s + e.amount_cents, 0))}`];
  $('#cpReport').value = t.join('\n');
}

export function initCampaign({ flash }) {
  st.flash = flash;
  $('#cpPAdd').onclick = () => openProspect(null);
  $('#cpPSave').onclick = saveProspect;
  $('#cpPCancel').onclick = () => $('#cpPDlg').close();
  $('#cpPDel').onclick = async () => { if (!st.editing) return; const { error } = await sb.from('prospects').delete().eq('id', st.editing); if (error) { flash(esc(error.message), 'error'); return; } $('#cpPDlg').close(); flash('Removed.'); await load(); draw(); };
  $('#cpImp').onclick = () => $('#cpImpDlg').showModal();
  $('#cpImpCancel').onclick = () => $('#cpImpDlg').close();
  $('#cpImpRun').onclick = runImport;
  $('#cpReportBtn').onclick = () => { report(); $('#cpReport').hidden = false; $('#cpReport').select(); };
  $('#campaign').addEventListener('click', (e) => {
    const ed = e.target.closest('[data-cpedit]'); if (ed) return openProspect(ed.dataset.cpedit);
    const fl = e.target.closest('[data-cpf]'); if (fl) { st.filter = fl.dataset.cpf; drawProspects(); }
  });
  return async () => { await load(); draw(); };
}
