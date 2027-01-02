/* Pilot tracker, in the Learning Reports tab. One row per organization invited to the free
   90-Day Team Program pilot: status, Day 1 and Day 90, live progress, and written permissions.
   The welcome kit signs up a team and sends its letters (email function, pilot_welcome), and only when the button is pressed. */
import { sb, date, esc, $ } from '../assets/app.js?v=20261204';

export const SPOTS = 5, MIN_FINISH = 5;
const STATUS = { invited: 'Invited', interested: 'Interested', accepted: 'Accepted', active: 'In the 90 days', finished: 'Finished', declined: 'Declined' };
const TYPE = { higher_ed: 'College or university', nonprofit: 'Nonprofit', ministry: 'Ministry', other: 'Other' };
const HOLDS = ['accepted', 'active', 'finished'];   // these hold one of the five spots
const ORDER = ['active', 'accepted', 'interested', 'finished', 'invited', 'declined'];
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
const noon = (d) => new Date(d + 'T12:00:00Z');
const show = (d) => d ? date(d + 'T12:00') : '';
const daysBetween = (a, b) => Math.round((noon(b) - noon(a)) / 864e5);
/* Day 1 is the start date itself, so Day 90 is 89 days later. */
export const day90 = (start) => { const d = noon(start); d.setUTCDate(d.getUTCDate() + 89); return d.toISOString().slice(0, 10); };
export function nextStep(p, prog, now = today()) {
  if (p.status === 'declined') return '';
  if (p.status === 'invited') return 'Waiting for a reply';
  if (p.status === 'interested') return 'Confirm the contact, a start date and at least five leaders';
  if (p.status === 'accepted') return !p.start_on ? 'Set the start date' : !p.listing_ok_on ? 'Get a written yes to use their name and logo' : !p.welcomed_on ? 'Open the welcome kit and sign up the team'
    : p.start_on > now ? `Starts ${show(p.start_on)}` : 'Day 1 is here. Change the status to In the 90 days';
  if (!p.org_id) return 'Link the organization to see its progress';
  if (p.status === 'active') {
    const left = daysBetween(now, day90(p.start_on)), day = daysBetween(p.start_on, now) + 1;
    for (const d of [30, 60]) if (day >= d && day < d + 7) return `Send the Day ${d} note`;
    return left > 14 ? 'Underway' : left >= 0 ? 'Ask the team to take the audit again' : 'Day 90 has passed. Check who still needs to finish';
  }
  if (p.listed_on) return `On the website since ${show(p.listed_on)}`;
  if ((prog?.finished || 0) < MIN_FINISH) return `${prog?.finished || 0} of ${MIN_FINISH} leaders finished`;
  return p.listing_ok_on ? 'Ready to go on the website' : 'Get a written yes to use their name and logo';
}
/* learning_report gives one row per person per course. A pilot leader has finished once they
   complete the 90-Day program; progress is read from that course only. */
export function progressOf(rows) {
  const r = (rows || []).filter((x) => /90-day/i.test(x.course_title || ''));
  const people = new Set((rows || []).map((x) => x.user_id)).size;
  const pct = r.map((x) => x.lessons_total ? 100 * x.lessons_done / x.lessons_total : 0);
  return { people, enrolled: r.length, finished: r.filter((x) => x.completed_at).length, avg: pct.length ? Math.round(pct.reduce((a, b) => a + b, 0) / pct.length) : 0 };
}

let rows = [], orgs = [], prog = {}, flash = () => {}, callEmail;
function draw() {
  const held = rows.filter((p) => HOLDS.includes(p.status)).length, count = (s) => rows.filter((p) => p.status === s).length;
  $('#ptKpis').innerHTML = [[`${held} of ${SPOTS}`, 'Spots taken'], [count('invited') + count('interested'), 'Waiting on an answer'], [count('active'), 'In the 90 days'], [rows.filter((p) => p.listed_on).length, 'On the website']]
    .map(([v, l]) => `<div class="card kpi"><div class="value">${v}</div><div class="label">${l}</div></div>`).join('');
  $('#ptFull').hidden = held < SPOTS;
  const yes = (d, t) => `<span class="badge ${d ? 'live' : ''}" style="margin:2px" title="${d ? 'Written yes ' + show(d) : 'No written yes yet'}">${t}: ${d ? 'yes' : 'not yet'}</span>`;
  const list = [...rows].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.organization.localeCompare(b.organization));
  $('#ptTable').innerHTML = list.length ? `<table><thead><tr><th>Organization</th><th>Status</th><th>Dates</th><th>Progress</th><th>Permissions</th><th>Next step</th><th></th></tr></thead><tbody>${list.map((p) => {
    const g = prog[p.org_id];
    const d = p.start_on ? `Day 1: ${show(p.start_on)}<br>Day 90: ${show(day90(p.start_on))}` : p.invited_on ? `Invited ${show(p.invited_on)}` : '';
    return `<tr><td><strong>${esc(p.organization)}</strong><br><span class="muted">${TYPE[p.org_type]}${p.contact_name ? '<br>' + esc(p.contact_name) : ''}${p.contact_email ? `<br><a href="mailto:${esc(p.contact_email)}">${esc(p.contact_email)}</a>` : ''}</span></td>
      <td><span class="badge ${HOLDS.includes(p.status) ? 'live' : ''}">${STATUS[p.status]}</span></td><td>${d}</td>
      <td>${g === null ? '<span class="muted">Could not load</span>' : g ? `${g.people} ${g.people === 1 ? 'person' : 'people'}<br>${g.avg}% average<br>${g.finished} finished` : '<span class="muted">Not linked</span>'}</td>
      <td>${HOLDS.includes(p.status) ? yes(p.listing_ok_on, 'Name and logo') + (p.results_ok_on ? yes(p.results_ok_on, 'A result') : '') + (p.testimonial || p.testimonial_ok_on ? yes(p.testimonial_ok_on, 'Testimonial') : '') : ''}</td>
      <td>${g === null && p.status === 'finished' ? '' : esc(nextStep(p, g))}</td><td><button class="btn small ghost" type="button" data-ptedit="${p.id}">Open</button>${p.status === 'declined' ? '' : ` <button class="btn small" type="button" data-ptkit="${p.id}">Welcome Kit</button>`}</td></tr>`; }).join('')}</tbody></table>`
    : '<p class="muted">No pilot organizations yet. Add each one when you invite them.</p>';
}
async function load() {
  const [a, b] = await Promise.all([sb.from('pilots').select('*'), sb.from('organizations').select('id, name').order('name')]);
  if (a.error || b.error) { $('#ptKpis').innerHTML = ''; $('#ptFull').hidden = true; $('#ptTable').innerHTML = `<p class="muted">The pilot tracker could not load: ${esc((a.error || b.error).message)}</p>`; return; }
  rows = a.data || []; orgs = b.data || []; prog = {};
  await Promise.all(rows.filter((p) => p.org_id).map(async (p) => {
    const { data, error } = await sb.rpc('learning_report', { p_org: p.org_id, p_team: null });
    prog[p.org_id] = error ? null : progressOf(data); }));
  draw();
}
const F = { Org: 'organization', Type: 'org_type', Contact: 'contact_name', Email: 'contact_email', Leaders: 'leaders', Status: 'status', Invited: 'invited_on', Start: 'start_on', Link: 'org_id',
  Quote: 'testimonial', QuoteOk: 'testimonial_ok_on', ListOk: 'listing_ok_on', ResOk: 'results_ok_on', Listed: 'listed_on', Notes: 'notes' };
function drawDay90() { const s = $('#ptStart').value; $('#ptDay90').textContent = s ? `Day 90 is ${show(day90(s))}.` : 'Day 90 is worked out from the start date.'; }
function open(p) {
  const v = p || { org_type: 'higher_ed', status: 'invited', invited_on: today() };
  $('#ptLink').innerHTML = '<option value="">Not linked yet</option>' + orgs.filter((o) => o.id === v.org_id || !rows.some((r) => r.org_id === o.id)).map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('');
  for (const [k, c] of Object.entries(F)) $('#pt' + k).value = v[c] ?? '';
  $('#ptId').value = p?.id || ''; $('#ptH').textContent = p ? p.organization : 'Add a pilot organization';
  $('#ptDel').hidden = !p; $('#ptErr').textContent = ''; drawDay90(); $('#ptDlg').showModal();
}
async function save() {
  const row = Object.fromEntries(Object.entries(F).map(([k, c]) => [c, $('#pt' + k).value.trim() || null])), id = $('#ptId').value;
  const bad = (t) => { $('#ptErr').textContent = t; };
  if (!row.organization) return bad('Add the organization name.');
  if (row.contact_email && !$('#ptEmail').checkValidity()) return bad('Check the email address.');
  if (row.leaders !== null) { row.leaders = Number(row.leaders); if (!Number.isInteger(row.leaders) || row.leaders < 1 || row.leaders > 500) return bad('Enter the number of leaders as a whole number.'); }
  if (['active', 'finished'].includes(row.status) && !row.start_on) return bad('Add the start date before you mark the 90 days as started.');
  if (row.listed_on && !row.listing_ok_on) return bad('Add the date they said yes to using their name and logo first.');
  const others = rows.filter((r) => r.id !== id && HOLDS.includes(r.status)).length, had = HOLDS.includes(rows.find((r) => r.id === id)?.status);
  if (HOLDS.includes(row.status) && !had && others >= SPOTS && !window.confirm(`All ${SPOTS} free spots are taken. Add this one anyway?`)) return;
  row.updated_at = new Date().toISOString();
  const { error } = id ? await sb.from('pilots').update(row).eq('id', id) : await sb.from('pilots').insert(row);
  if (error) return bad(error.message);
  $('#ptDlg').close(); flash('Saved.'); load();
}

/* ---------- welcome kit ---------- */
const first = (n) => { const w = (n || '').trim().split(/\s+/).filter(Boolean); return /^(dr|rev|prof|pastor|bishop|elder|minister)\.?$/i.test(w[0] || '') && w.length > 1 ? `${w[0]} ${w[w.length - 1]}` : w[0] || 'there'; };
const GUIDE = 'https://cutthecrapleadership.com/pilot-guide.html', SIGN = '\n\nDr. Karen Hamilton';
export const MESSAGES = {
  yes: ['They said yes', (p, n) => `Hi ${n},\n\nThank you for saying yes. I am so glad ${p.organization} wants to be one of our first teams. Here is all I need to get you started:\n\n1. The names and email addresses of the 5 to 10 leaders who will take part.\n2. The name and email address of the person who will be the team manager. They will see the team's progress.\n3. The Monday you would like to begin.\n4. Your logo, and this sentence in your reply: "You may use our organization's name and logo in your marketing, including your website."\n\nThere are five free spots, and yours is held once I have all four. Each person will then get a welcome letter with their own sign-in steps. You can see how it works here: ${GUIDE}${SIGN}`],
  d30: ['Day 30 note', (p, n) => `Hi ${n},\n\nYour team is 30 days in, and I hope you are proud of them. By now each leader should be testing one thing to cut.\n\nPlease do two things this week. Open My Team and thank someone who is moving. Then ask anyone who is behind, "How can I help you make time for this?"\n\nQuestions? The answers are here: ${GUIDE}#faq${SIGN}`],
  d60: ['Day 60 note', (p, n) => `Hi ${n},\n\nSixty days in. This is where a good change either holds or quietly slips.\n\nAsk each leader one question this week: "Is your change still working when you are not in the room?" Their Day 60 check will help them answer it honestly.\n\nYou can see everyone's progress on My Team.${SIGN}`],
  d90: ['Day 90 note', (p, n) => `Hi ${n},\n\nYour team is almost at Day 90. Please ask every leader to finish their last lessons and retake their snapshot, because that is what gives you the before and after.\n\nThen open Organization Health. Choose one thing to fix first, one topic for your next staff training, and one result to show your board or senior leaders. Include what did not move, too. That is where the next good work is.${SIGN}`],
  done: ['They finished', (p, n) => `Hi ${n},\n\nCongratulations to you and your team. You did the work.\n\nWith the permission you gave us, we would like to add ${p.organization}'s name and logo to our website. I will show you exactly how it will look first.\n\nIf you would like to share one result or a few words about the experience, I would be honored. That part is your choice, and your results stay private unless you say so in writing.${SIGN}`] };
let kit = null;
/* One person per line: "Jane Lee, jane@x.org". Also reads tabs (pasted from a spreadsheet) and "Jane Lee <jane@x.org>". */
export function readPeople(text) {
  const people = [], bad = [];
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((l) => {
    const e = l.match(/[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+/), name = e ? l.replace(e[0], '').replace(/[<>;,\t]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
    if (e && name) people.push({ name, email: e[0].toLowerCase() }); else bad.push(l); });
  return { people, bad };
}
const seats = () => { const { people, bad } = readPeople($('#pwLeaders').value), m = $('#pwMgrEmail').value.trim().toLowerCase();
  const others = new Set(people.map((x) => x.email).filter((x) => x !== m)); return { people, bad, n: others.size + ($('#pwMgrLearn').checked ? 1 : 0) }; };
function drawSeats() { const { n, bad } = seats(); $('#pwCount').textContent = `${n} ${n === 1 ? 'leader' : 'leaders'} so far. A pilot team has 5 to 10.` + (bad.length ? ` Needs a name and an email: ${bad.join(' | ')}` : ''); }
function drawMsg() { $('#pwText').value = MESSAGES[$('#pwMsg').value][1](kit, first(kit.contact_name)); }
function openKit(p) {
  kit = p; $('#pwH').textContent = `Welcome kit: ${p.organization}`;
  $('#pwMgrName').value = p.contact_name || ''; $('#pwMgrEmail').value = p.contact_email || ''; $('#pwMgrLearn').checked = true; $('#pwLeaders').value = ''; $('#pwResend').checked = false;
  $('#pwErr').textContent = ''; $('#pwOut').innerHTML = ''; $('#pwFrame').hidden = true;
  $('#pwMsg').innerHTML = Object.entries(MESSAGES).map(([k, [t]]) => `<option value="${k}">${t}</option>`).join('');
  const day = p.start_on ? daysBetween(p.start_on, today()) + 1 : 0;
  $('#pwMsg').value = p.status === 'finished' ? 'done' : p.status !== 'active' ? 'yes' : day >= 75 ? 'd90' : day >= 45 ? 'd60' : 'd30';
  drawSeats(); drawMsg(); $('#pwDlg').showModal();
}
async function sendKit() {
  const bad = (t) => { $('#pwErr').textContent = t; }, { people, bad: lines, n } = seats(); bad('');
  if (!kit.start_on) return bad('Close this, choose Open and add the start date first.');
  if (!kit.listing_ok_on) return bad('Close this, choose Open and add the date they said yes in writing to using their name and logo first.');
  const manager = { name: $('#pwMgrName').value.trim(), email: $('#pwMgrEmail').value.trim(), learner: $('#pwMgrLearn').checked };
  if (!manager.name || !manager.email || !$('#pwMgrEmail').checkValidity()) return bad("Add the manager's name and email address.");
  if (lines.length) return bad(`These lines need a name and an email: ${lines.join(' | ')}`);
  if (n < 5 || n > 10) return bad(`A pilot team has 5 to 10 leaders. This list has ${n}.`);
  if (!window.confirm(`Sign up ${kit.organization} and email the welcome letters now?`)) return;
  const btn = $('#pwSend'); btn.disabled = true; btn.textContent = 'Sending';
  try {
    const r = await callEmail({ action: 'pilot_welcome', pilot_id: kit.id, manager, leaders: people, resend: $('#pwResend').checked });
    const T = { sent: 'Letter sent', skipped: 'Skipped', failed: 'Not finished' };
    $('#pwOut').innerHTML = `<table style="margin-top:10px"><tbody>${r.results.map((x) => `<tr><td>${esc(x.name)}<br><span class="muted">${esc(x.email)}</span></td><td><strong>${T[x.status]}</strong>${x.detail ? '<br>' + esc(x.detail) : ''}</td></tr>`).join('')}</tbody></table>`;
    if (r.results.some((x) => x.status === 'failed')) bad('Some people were not finished. Fix the problem and press the button again. Only those people will be sent a letter.');
    load();
  } catch (e) { bad(e.message); } finally { btn.disabled = false; btn.textContent = 'Sign Up and Send Letters'; }
}
async function previewLetter(who) {
  $('#pwErr').textContent = '';
  try { const r = await callEmail({ action: 'preview_pilot', manager: who === 'manager', org: kit.organization, start: kit.start_on, manager_name: $('#pwMgrName').value.trim() }); $('#pwFrame').srcdoc = r.html; $('#pwFrame').hidden = false; }
  catch (e) { $('#pwErr').textContent = e.message; }
}
export function initPilots(opts) {
  flash = opts.flash; callEmail = opts.callEmail;
  $('#ptTable').addEventListener('click', (e) => { const b = e.target.closest('[data-ptkit]'); if (b) openKit(rows.find((r) => r.id === b.dataset.ptkit)); });
  ['#pwLeaders', '#pwMgrEmail', '#pwMgrLearn'].forEach((s) => $(s).addEventListener('input', drawSeats));
  $('#pwMsg').onchange = drawMsg; $('#pwSend').onclick = sendKit; $('#pwClose').onclick = () => $('#pwDlg').close();
  $('#pwDlg').addEventListener('click', (e) => { const b = e.target.closest('[data-pwprev]'); if (b) previewLetter(b.dataset.pwprev); });
  $('#pwCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#pwText').value); } catch { $('#pwText').select(); document.execCommand('copy'); } $('#pwCopy').textContent = 'Copied'; setTimeout(() => { $('#pwCopy').textContent = 'Copy Message'; }, 1500); };
  $('#ptAdd').onclick = () => open();
  $('#ptTable').addEventListener('click', (e) => { const b = e.target.closest('[data-ptedit]'); if (b) open(rows.find((r) => r.id === b.dataset.ptedit)); });
  $('#ptStart').oninput = drawDay90; $('#ptCancel').onclick = () => $('#ptDlg').close(); $('#ptSave').onclick = save;
  $('#ptDel').onclick = async () => {
    if (!window.confirm('Remove this organization from the pilot tracker? Its team and learning records stay.')) return;
    const { error } = await sb.from('pilots').delete().eq('id', $('#ptId').value);
    if (error) { $('#ptErr').textContent = error.message; return; }
    $('#ptDlg').close(); flash('Removed.'); load(); };
  return load;
}
