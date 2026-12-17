/* Media Studio tab of the Business Portal (Sprint 1): the AI budget and cost ledger, episodes and their
   shot lists, one publishing calendar, and an index of approved brand assets.
   Nothing here calls a video or voice provider or spends money. The database refuses to approve a job
   that would pass a limit; see supabase/migrations/0039_media_studio.sql. */
import { sb, money, date, esc, $ } from '../assets/app.js?v=20261204';

const TZ = 'America/Chicago';
const CAMERAS = { A: 'A · Wide café', B: 'B · Medium', C: 'C · Close-up', D: 'D · Side angle', E: 'E · Café activity' };
const FORMATS = { cinematic: 'Cinematic episode', prerecorded: 'Recorded episode', live: 'Live stream', short: 'Short', promo: 'Promo' };
const EP_STATUS = ['idea', 'script', 'production', 'review', 'approved', 'scheduled', 'published'];
const KINDS = ['look', 'photo', 'voice', 'character', 'set', 'logo', 'graphic', 'footage', 'b-roll', 'music', 'sound', 'document', 'template', 'other'];
const COUNTS = ['approved', 'running', 'done'];        // statuses that use up budget
const ctDate = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: TZ });
const cents = (v) => Math.round(Number(v || 0) * 100);
const dollars = (c) => (Number(c || 0) / 100).toFixed(2);
const kpi = (label, value, sub = '') => `<div class="card kpi"><div class="value">${value}</div><div class="label">${label}</div>${sub ? `<div class="muted" style="font-size:13px;margin-top:6px">${sub}</div>` : ''}</div>`;
const opts = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(l)}</option>`).join('');
const cost = (j) => j.actual_cents ?? j.est_cents;

let st = { flash: () => {}, episode: null };

export function initStudio({ flash }) {
  st.flash = flash;
  $('#stBudgetBtn').onclick = openBudget;  $('#stBudgetSave').onclick = saveBudget;
  $('#stJobBtn').onclick = () => openJob(); $('#stJobSave').onclick = saveJob;
  $('#stEpBtn').onclick = () => openEpisode(); $('#stEpSave').onclick = saveEpisode;
  $('#stSceneSave').onclick = saveScene;
  $('#stAssetBtn').onclick = () => openAsset(); $('#stAssetSave').onclick = saveAsset;
  document.querySelectorAll('[data-stclose]').forEach((b) => b.onclick = () => b.closest('dialog').close());
  $('#stAssetFind').oninput = drawAssets; $('#stAssetKind').onchange = drawAssets;
  $('#stJobs').onclick = (e) => { const b = e.target.closest('button[data-job]'); if (!b) return;
    b.dataset.act === 'edit' ? openJob(b.dataset.job) : setJob(b.dataset.job, b.dataset.act); };
  $('#stEpisodes').onclick = (e) => { const b = e.target.closest('button[data-ep]'); if (!b) return;
    if (b.dataset.act === 'edit') openEpisode(b.dataset.ep); else { st.episode = st.episode === b.dataset.ep ? null : b.dataset.ep; drawEpisodes(); } };
  $('#stScenes').onclick = (e) => { const b = e.target.closest('button[data-scene]'); if (!b) return;
    if (b.dataset.act === 'new') openScene(); else if (b.dataset.act === 'edit') openScene(b.dataset.scene); else setScene(b.dataset.scene, b.dataset.act); };
  $('#stAssets').onclick = (e) => { const b = e.target.closest('button[data-asset]'); if (b) openAsset(b.dataset.asset); };
  return load;
}

async function load() {
  const today = ctDate();
  // Midnight on the 1st in Central time, whichever side of daylight saving it falls on.
  const monthStart = [5, 6].map((h) => new Date(`${today.slice(0, 8)}01T0${h}:00:00Z`)).find((d) => d.toLocaleString('sv-SE', { timeZone: TZ }).slice(11, 16) === '00:00').toISOString();
  const r = await Promise.all([
    sb.from('studio_providers').select('*').order('name'),
    sb.from('studio_jobs').select('*').order('created_at', { ascending: false }).limit(200),
    sb.from('settings').select('value').eq('key', 'media_studio').maybeSingle(),
    sb.from('monthly_bills').select('name, category, amount_cents, amount_note, frequency, due, status').eq('book', 'business').eq('kind', 'bill').in('status', ['active', 'review']).order('name'),
    sb.from('studio_episodes').select('*').order('air_on', { nullsFirst: false }).order('created_at'),
    sb.from('studio_scenes').select('*').order('position'),
    sb.from('studio_assets').select('*').order('kind').order('name'),
    sb.from('social_posts').select('id, platform, title, scheduled_for, status, episode_id').gte('scheduled_for', new Date(Date.now() - 7 * 864e5).toISOString()).order('scheduled_for').limit(120),
  ]);
  const missing = r.some((x) => x.error && /does not exist|schema cache/i.test(x.error.message || ''));
  const err = r.find((x) => x.error);
  $('#stNotice').innerHTML = missing ? '<div class="notice error">The Media Studio tables aren&rsquo;t set up yet. Run migration <code>0039_media_studio.sql</code> in the Supabase SQL editor, then reload.</div>'
    : err ? `<div class="notice error">${esc(err.error.message)}</div>` : '';
  const [providers, jobs, , bills, episodes, scenes, assets, posts] = r.map((x) => x.data ?? []);
  Object.assign(st, { providers, jobs, bills, episodes, scenes, assets, posts, budget: r[2].data?.value?.monthly_budget_cents || 0, monthStart });
  if (st.episode && !episodes.some((e) => e.id === st.episode)) st.episode = null;
  drawCosts(); drawEpisodes(); drawCalendar(); drawAssets();
  $('#stAssetKind').innerHTML = '<option value="">All kinds</option>' + opts(KINDS.map((k) => [k, k]), $('#stAssetKind').value);
}

// ---- Budget, subscriptions and the job ledger ----
function drawCosts() {
  const month = st.jobs.filter((j) => j.created_at >= st.monthStart);
  const sum = (rows, f) => rows.reduce((t, j) => t + (f(j) || 0), 0);
  const committed = sum(month.filter((j) => COUNTS.includes(j.status)), cost);
  const actual = sum(month.filter((j) => j.status === 'done'), (j) => j.actual_cents ?? 0);
  const waiting = st.jobs.filter((j) => j.status === 'requested');
  $('#stKpis').innerHTML = [
    kpi('AI budget, this month', money(st.budget), st.budget ? '' : 'Set a budget before any job can be approved'),
    kpi('Committed', money(committed), 'Approved, running and finished jobs'),
    kpi('Actual cost so far', money(actual), 'Finished jobs with a recorded cost'),
    kpi('Left to spend', money(Math.max(0, st.budget - committed)), waiting.length ? `${waiting.length} job${waiting.length === 1 ? '' : 's'} waiting for your approval (${money(sum(waiting, (j) => j.est_cents))})` : 'No jobs waiting'),
  ].join('');
  $('#stProviders').innerHTML = `<table><thead><tr><th>Service</th><th>How it charges</th><th>Monthly limit</th><th>Committed this month</th></tr></thead><tbody>${st.providers.map((p) => {
    const used = sum(month.filter((j) => j.provider_id === p.id && COUNTS.includes(j.status)), cost);
    return `<tr><td><strong>${esc(p.name)}</strong></td><td class="muted" style="font-size:14px">${esc(p.billing || '')}</td><td>${p.monthly_limit_cents ? money(p.monthly_limit_cents) : '<span class="badge draft">$0 &middot; blocked</span>'}</td><td>${money(used)}</td></tr>`; }).join('')}</tbody></table>`;
  const monthly = (b) => b.amount_cents == null || b.frequency === 'varies' ? null : Math.round(b.amount_cents * ({ weekly: 52 / 12, biweekly: 26 / 12, quarterly: 1 / 3, yearly: 1 / 12 }[b.frequency] ?? 1));
  const known = st.bills.filter((b) => monthly(b) != null);
  $('#stSubs').innerHTML = st.bills.length ? `<table><thead><tr><th>Subscription or bill</th><th>Category</th><th>Amount</th><th>Due</th></tr></thead><tbody>${st.bills.map((b) =>
    `<tr><td>${esc(b.name)}${b.status === 'review' ? ' <span class="badge draft">review</span>' : ''}</td><td>${esc(b.category || '')}</td><td>${b.amount_cents != null ? `${money(b.amount_cents)} <span class="muted" style="font-size:13px">${esc(b.frequency || '')}</span>` : esc(b.amount_note || 'varies')}</td><td>${esc(b.due || '')}</td></tr>`).join('')}</tbody></table>
    <p class="muted" style="font-size:13px;margin:8px 0 0">About ${money(known.reduce((t, b) => t + monthly(b), 0))} a month across ${known.length} business bill${known.length === 1 ? '' : 's'} with a set amount. This list comes from Monthly Bills; change it there.</p>`
    : '<p class="muted" style="margin:0">No business bills are listed in Monthly Bills yet.</p>';
  const name = (id) => st.providers.find((p) => p.id === id)?.name || '';
  const ep = (id) => st.episodes.find((e) => e.id === id)?.title;
  const btn = (j, act, label, ghost = true) => `<button class="btn small${ghost ? ' ghost' : ''}" type="button" data-job="${j.id}" data-act="${act}">${label}</button>`;
  $('#stJobs').innerHTML = st.jobs.length ? `<table><thead><tr><th>Asked</th><th>What it makes</th><th>Estimate</th><th>Actual</th><th>Status</th><th></th></tr></thead><tbody>${st.jobs.slice(0, 40).map((j) => `<tr>
      <td>${date(j.created_at)}</td><td>${esc(j.purpose)}<div class="muted" style="font-size:13px">${esc(name(j.provider_id))}${j.model ? ` &middot; ${esc(j.model)}` : ''}${ep(j.episode_id) ? ` &middot; ${esc(ep(j.episode_id))}` : ''}</div></td>
      <td>${money(j.est_cents)}</td><td>${j.actual_cents != null ? money(j.actual_cents) : '&mdash;'}</td>
      <td><span class="badge ${j.status === 'requested' ? 'draft' : (COUNTS.includes(j.status) ? 'live' : '')}">${j.status === 'requested' ? 'needs your OK' : esc(j.status)}</span></td>
      <td style="white-space:nowrap">${j.status === 'requested' ? btn(j, 'approved', 'Approve', false) + ' ' + btn(j, 'cancelled', 'Decline') : ''} ${btn(j, 'edit', 'Open')}</td></tr>`).join('')}</tbody></table>`
    : '<p class="muted" style="margin:0">No jobs yet. Every paid video or voice job will be listed here with its estimate before it runs.</p>';
}

function openBudget() {
  $('#stBudgetAll').value = dollars(st.budget);
  $('#stBudgetRows').innerHTML = st.providers.map((p) => `<div><label for="stLim_${p.id}">${esc(p.name)} limit ($ a month)</label><input id="stLim_${p.id}" data-limit="${p.id}" type="number" min="0" step="1" value="${dollars(p.monthly_limit_cents)}"></div>`).join('');
  $('#stBudgetDlg').showModal();
}
async function saveBudget() {
  const all = cents($('#stBudgetAll').value); if (!(all >= 0)) return st.flash('Enter a budget of $0 or more.', 'error');
  const res = [await sb.from('settings').upsert({ key: 'media_studio', value: { monthly_budget_cents: all } })];
  for (const i of document.querySelectorAll('#stBudgetRows [data-limit]')) res.push(await sb.from('studio_providers').update({ monthly_limit_cents: Math.max(0, cents(i.value)) }).eq('id', i.dataset.limit));
  const bad = res.find((x) => x.error); if (bad) return st.flash(esc(bad.error.message), 'error');
  $('#stBudgetDlg').close(); st.flash('Budget saved.'); load();
}

function openJob(id) {
  const j = st.jobs.find((x) => x.id === id) || {};
  $('#stJobId').value = j.id || ''; $('#stJobH').textContent = j.id ? 'Job' : 'Add a cost estimate';
  $('#stJobProvider').innerHTML = opts(st.providers.map((p) => [p.id, p.name]), j.provider_id);
  $('#stJobEpisode').innerHTML = '<option value="">Not tied to an episode</option>' + opts(st.episodes.map((e) => [e.id, e.title]), j.episode_id);
  $('#stJobPurpose').value = j.purpose || ''; $('#stJobModel').value = j.model || '';
  $('#stJobEst').value = j.id ? dollars(j.est_cents) : ''; $('#stJobActual').value = j.actual_cents != null ? dollars(j.actual_cents) : '';
  $('#stJobUrl').value = j.output_url || '';
  const next = { requested: ['requested', 'cancelled'], approved: ['approved', 'running', 'done', 'failed', 'cancelled'], running: ['running', 'done', 'failed'], done: ['done'], failed: ['failed'], cancelled: ['cancelled', 'requested'] }[j.status || 'requested'];
  $('#stJobStatus').innerHTML = opts(next.map((s) => [s, s === 'requested' ? 'needs your OK' : s]), j.status || 'requested');
  $('#stJobDoneRow').hidden = !j.id;
  $('#stJobDlg').showModal();
}
async function saveJob() {
  const id = $('#stJobId').value, purpose = $('#stJobPurpose').value.trim();
  if (!purpose || $('#stJobEst').value === '') return st.flash('Say what the job makes and give an estimate.', 'error');
  const row = { provider_id: $('#stJobProvider').value, episode_id: $('#stJobEpisode').value || null, purpose, model: $('#stJobModel').value.trim() || null, est_cents: cents($('#stJobEst').value) };
  if (id) Object.assign(row, { actual_cents: $('#stJobActual').value === '' ? null : cents($('#stJobActual').value), output_url: $('#stJobUrl').value.trim() || null, status: $('#stJobStatus').value });
  const { error } = id ? await sb.from('studio_jobs').update(row).eq('id', id) : await sb.from('studio_jobs').insert(row);
  if (error) return st.flash(esc(error.message), 'error');
  $('#stJobDlg').close(); st.flash(id ? 'Saved.' : 'Estimate added. It waits for your approval.'); load();
}
async function setJob(id, status) {
  const { error } = await sb.from('studio_jobs').update({ status }).eq('id', id);
  if (error) return st.flash(/duplicate|no_duplicates/i.test(error.message) ? 'This exact job was already approved or made. Reuse the saved file instead of paying twice.' : esc(error.message), 'error');
  st.flash(status === 'approved' ? 'Approved. No provider is connected yet, so nothing was generated or charged.' : 'Declined.'); load();
}

// ---- Episodes and shot lists ----
function drawEpisodes() {
  $('#stEpisodes').innerHTML = st.episodes.length ? st.episodes.map((e) => { const sc = st.scenes.filter((s) => s.episode_id === e.id), okd = sc.filter((s) => s.status === 'approved').length;
    return `<div class="card" style="padding:16px 18px;margin-bottom:10px${st.episode === e.id ? ';border-color:var(--camel)' : ''}"><div class="row" style="justify-content:space-between;align-items:center;gap:8px">
      <span><span class="badge">${FORMATS[e.format] || esc(e.format)}</span> <strong>${esc(e.title)}</strong>${e.air_on ? ` &middot; ${date(e.air_on + 'T12:00')}` : ''}
        <span class="muted" style="font-size:13px">&middot; ${sc.length} scene${sc.length === 1 ? '' : 's'}${sc.length ? `, ${okd} approved` : ''}</span></span>
      <span><span class="badge ${['approved', 'scheduled', 'published'].includes(e.status) ? 'live' : 'draft'}">${esc(e.status)}</span>
        <button class="btn small ghost" type="button" data-ep="${e.id}" data-act="edit">Script</button> <button class="btn small" type="button" data-ep="${e.id}" data-act="open">${st.episode === e.id ? 'Hide shot list' : 'Shot list'}</button></span></div></div>`; }).join('')
    : '<p class="muted">No episodes yet. Add one to start a script and a shot list.</p>';
  const e = st.episodes.find((x) => x.id === st.episode);
  if (!e) { $('#stScenes').innerHTML = ''; return; }
  const sc = st.scenes.filter((s) => s.episode_id === e.id), secs = sc.reduce((t, s) => t + Number(s.seconds || 0), 0);
  $('#stScenes').innerHTML = `<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">Shot list: ${esc(e.title)}</h3>
      <span><span class="muted" style="font-size:13px">${sc.length} scene${sc.length === 1 ? '' : 's'} &middot; about ${Math.round(secs)} seconds</span> <button class="btn small" type="button" data-scene="" data-act="new">Add a Scene</button></span></div>
    ${sc.length ? sc.map((s) => `<div style="padding:12px 0;border-top:1px solid var(--line);margin-top:12px"><div class="row" style="justify-content:space-between;align-items:center;gap:8px">
        <span><strong>${s.position}.</strong> <span class="badge">${esc(CAMERAS[s.camera] || s.camera)}</span>${s.seconds ? ` <span class="muted" style="font-size:13px">${Number(s.seconds)} sec</span>` : ''}
          <span class="badge ${s.status === 'approved' ? 'live' : 'draft'}">${s.status === 'redo' ? 'redo' : esc(s.status)}</span></span>
        <span style="white-space:nowrap">${s.status !== 'approved' ? `<button class="btn small" type="button" data-scene="${s.id}" data-act="approved">Approve</button> ` : ''}${s.status !== 'redo' ? `<button class="btn small ghost" type="button" data-scene="${s.id}" data-act="redo">Redo</button> ` : ''}<button class="btn small ghost" type="button" data-scene="${s.id}" data-act="edit">Open</button></span></div>
        ${s.line ? `<p style="white-space:pre-wrap;margin:8px 0 0">${esc(s.line)}</p>` : ''}
        <p class="muted" style="font-size:14px;margin:6px 0 0">${[s.direction, s.look && `Look: ${s.look}`, s.props && `Props: ${s.props}`, s.notes && `Notes: ${s.notes}`].filter(Boolean).map(esc).join(' &middot; ')}</p></div>`).join('')
      : '<p class="muted" style="margin:12px 0 0">No scenes yet.</p>'}</div>`;
}
function openEpisode(id) {
  const e = st.episodes.find((x) => x.id === id) || {};
  $('#stEpId').value = e.id || ''; $('#stEpH').textContent = e.id ? 'Episode' : 'New episode';
  $('#stEpTitle').value = e.title || ''; $('#stEpFormat').innerHTML = opts(Object.entries(FORMATS), e.format || 'cinematic');
  $('#stEpStatus').innerHTML = opts(EP_STATUS.map((s) => [s, s]), e.status || 'idea'); $('#stEpAir').value = e.air_on || '';
  $('#stEpObj').value = e.objectives || ''; $('#stEpScript').value = e.script || ''; $('#stEpUrl').value = e.video_url || ''; $('#stEpNotes').value = e.notes || '';
  $('#stEpDlg').showModal();
}
async function saveEpisode() {
  const id = $('#stEpId').value, title = $('#stEpTitle').value.trim(); if (!title) return st.flash('Give the episode a title.', 'error');
  const row = { title, format: $('#stEpFormat').value, status: $('#stEpStatus').value, air_on: $('#stEpAir').value || null, objectives: $('#stEpObj').value || null,
    script: $('#stEpScript').value || null, video_url: $('#stEpUrl').value.trim() || null, notes: $('#stEpNotes').value || null, updated_at: new Date().toISOString() };
  const { data, error } = id ? await sb.from('studio_episodes').update(row).eq('id', id).select('id').single() : await sb.from('studio_episodes').insert(row).select('id').single();
  if (error) return st.flash(esc(error.message), 'error');
  st.episode = data.id; $('#stEpDlg').close(); st.flash('Saved.'); load();
}
function openScene(id) {
  const s = st.scenes.find((x) => x.id === id) || {}, n = st.scenes.filter((x) => x.episode_id === st.episode).length;
  $('#stSceneId').value = s.id || ''; $('#stSceneH').textContent = s.id ? `Scene ${s.position}` : 'New scene';
  $('#stScenePos').value = s.position || n + 1; $('#stSceneCam').innerHTML = opts(Object.entries(CAMERAS), s.camera || 'B'); $('#stSceneSecs').value = s.seconds ?? '';
  $('#stSceneLine').value = s.line || ''; $('#stSceneDir').value = s.direction || ''; $('#stSceneLook').value = s.look || ''; $('#stSceneProps').value = s.props || ''; $('#stSceneNotes').value = s.notes || '';
  $('#stSceneDlg').showModal();
}
async function saveScene() {
  const id = $('#stSceneId').value;
  const row = { position: Math.max(1, parseInt($('#stScenePos').value, 10) || 1), camera: $('#stSceneCam').value, seconds: $('#stSceneSecs').value === '' ? null : Number($('#stSceneSecs').value),
    line: $('#stSceneLine').value || null, direction: $('#stSceneDir').value || null, look: $('#stSceneLook').value || null, props: $('#stSceneProps').value || null, notes: $('#stSceneNotes').value || null, updated_at: new Date().toISOString() };
  // Changing a scene's words or direction after it was approved sends it back to draft; the other scenes are untouched.
  const old = st.scenes.find((x) => x.id === id);
  if (old && old.status === 'approved' && ['line', 'direction', 'look', 'props', 'camera'].some((k) => (old[k] || null) !== row[k])) row.status = 'draft';
  const { error } = id ? await sb.from('studio_scenes').update(row).eq('id', id) : await sb.from('studio_scenes').insert({ ...row, episode_id: st.episode });
  if (error) return st.flash(esc(error.message), 'error');
  $('#stSceneDlg').close(); st.flash('Saved.'); load();
}
async function setScene(id, status) {
  const { error } = await sb.from('studio_scenes').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return st.flash(esc(error.message), 'error');
  st.flash(status === 'approved' ? 'Scene approved.' : 'Marked to redo. Only this scene changes.'); load();
}

// ---- Calendar: episodes and posts together ----
function drawCalendar() {
  const from = ctDate(new Date(Date.now() - 7 * 864e5));
  const rows = [
    ...st.episodes.filter((e) => e.air_on && e.air_on >= from).map((e) => ({ on: e.air_on, what: FORMATS[e.format] || e.format, title: e.title, status: e.status, time: '' })),
    ...st.posts.map((p) => ({ on: ctDate(new Date(p.scheduled_for)), what: { linkedin: 'LinkedIn', youtube_short: 'YouTube Short', youtube_video: 'YouTube video', youtube_community: 'YouTube post', blog: 'Blog', newsletter: 'Newsletter' }[p.platform] || p.platform,
      title: p.title || '', status: p.status, time: new Date(p.scheduled_for).toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }) })),
  ].sort((a, b) => (a.on + a.time).localeCompare(b.on + b.time));
  $('#stCalendar').innerHTML = rows.length ? `<table><thead><tr><th>Date</th><th>What</th><th>Title</th><th>Status</th></tr></thead><tbody>${rows.map((x) => `<tr><td>${new Date(x.on + 'T12:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${x.time ? ` <span class="muted" style="font-size:13px">${x.time}</span>` : ''}</td>
      <td><span class="badge">${esc(x.what)}</span></td><td>${esc(x.title)}</td><td><span class="badge ${['draft', 'idea', 'script', 'production', 'review'].includes(x.status) ? 'draft' : 'live'}">${esc(x.status)}</span></td></tr>`).join('')}</tbody></table>
      <p class="muted" style="font-size:13px;margin:8px 0 0">Posts are approved in the Command Center, as before. Times are Central.</p>`
    : '<p class="muted" style="margin:0">Nothing is dated yet. Episodes with an air date and scheduled posts show here together.</p>';
}

// ---- Brand asset vault ----
function drawAssets() {
  const q = $('#stAssetFind').value.trim().toLowerCase(), k = $('#stAssetKind').value;
  const list = (st.assets || []).filter((a) => (!k || a.kind === k) && (!q || [a.name, a.tags, a.notes, a.kind].join(' ').toLowerCase().includes(q)));
  $('#stAssets').innerHTML = list.length ? `<table><thead><tr><th>Kind</th><th>Asset</th><th>Status</th><th></th></tr></thead><tbody>${list.map((a) => `<tr><td><span class="badge">${esc(a.kind)}</span></td>
      <td>${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener"><strong>${esc(a.name)}</strong></a>` : `<strong>${esc(a.name)}</strong>`}${a.notes ? `<div class="muted" style="font-size:13px">${esc(a.notes)}</div>` : ''}</td>
      <td><span class="badge ${a.status === 'approved' ? 'live' : 'draft'}">${esc(a.status)}</span></td><td><button class="btn small ghost" type="button" data-asset="${a.id}">Open</button></td></tr>`).join('')}</tbody></table>`
    : `<p class="muted" style="margin:0">${(st.assets || []).length ? 'Nothing matches that search.' : 'No assets listed yet.'}</p>`;
}
function openAsset(id) {
  const a = (st.assets || []).find((x) => x.id === id) || {};
  $('#stAssetId').value = a.id || ''; $('#stAssetH').textContent = a.id ? 'Asset' : 'Add an asset';
  $('#stAssetKindSel').innerHTML = opts(KINDS.map((k) => [k, k]), a.kind || 'look'); $('#stAssetName').value = a.name || ''; $('#stAssetUrl').value = a.url || '';
  $('#stAssetStatus').innerHTML = opts([['approved', 'Approved'], ['reference', 'Reference only'], ['retired', 'Retired, do not use']], a.status || 'approved');
  $('#stAssetTags').value = a.tags || ''; $('#stAssetNotes').value = a.notes || ''; $('#stAssetDlg').showModal();
}
async function saveAsset() {
  const id = $('#stAssetId').value, name = $('#stAssetName').value.trim(), url = $('#stAssetUrl').value.trim();
  if (!name) return st.flash('Give the asset a name.', 'error');
  if (url && !/^https:\/\//i.test(url)) return st.flash('The link must start with https://', 'error');
  const row = { kind: $('#stAssetKindSel').value, name, url: url || null, status: $('#stAssetStatus').value, tags: $('#stAssetTags').value || null, notes: $('#stAssetNotes').value || null };
  const { error } = id ? await sb.from('studio_assets').update(row).eq('id', id) : await sb.from('studio_assets').insert(row);
  if (error) return st.flash(esc(error.message), 'error');
  $('#stAssetDlg').close(); st.flash('Saved.'); load();
}
