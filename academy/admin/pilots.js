/* Pilot tracker, in the Learning Reports tab. One row per organization invited to the free
   90-Day Team Program pilot: status, Day 1 and Day 90, live progress, and written permissions.
   Nothing here sends email or publishes anything. */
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
  if (p.status === 'accepted') return !p.start_on ? 'Set the start date' : !p.org_id ? 'Link the organization, then add its leaders' : `Starts ${show(p.start_on)}`;
  if (!p.org_id) return 'Link the organization to see its progress';
  if (p.status === 'active') {
    const left = daysBetween(now, day90(p.start_on));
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

let rows = [], orgs = [], prog = {}, flash = () => {};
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
      <td>${g === null && p.status === 'finished' ? '' : esc(nextStep(p, g))}</td><td><button class="btn small ghost" type="button" data-ptedit="${p.id}">Open</button></td></tr>`; }).join('')}</tbody></table>`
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
export function initPilots(opts) {
  flash = opts.flash;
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
