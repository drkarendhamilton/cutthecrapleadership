/* Amazon Book Marketing tab of the Business Portal.
   Tracks the A+ Content project stage by stage and the book's Amazon sales and ranking snapshots.
   Stored in the admin-only settings key "amazon_marketing" (no new table). Nothing here talks to Amazon:
   numbers are typed in from the KDP and Amazon pages. December 19, 2026 is the fixed starting baseline. */
import { sb, esc, $ } from '../assets/app.js?v=20261204';

const KEY = 'amazon_marketing';
const STAGES = [
  ['development', 'A+ Content development'],
  ['graphics', 'Graphic asset completion'],
  ['compliance', 'Compliance verification'],
  ['upload', 'Upload to KDP A+ Content Manager'],
  ['submission', 'Submission to Amazon'],
  ['approval', 'Amazon approval'],
  ['published', 'Published on the product page'],
];
const STATUS = { todo: 'Not started', doing: 'In progress', waiting: 'Waiting on you', review: 'In Amazon review', done: 'Done', rejected: 'Needs changes' };
const RANKS = [['leadership_training', 'Leadership Training'], ['mentoring_coaching', 'Business Mentoring & Coaching'], ['leadership_motivation', 'Leadership & Motivation'], ['overall', 'All Books']];
const DEFAULTS = {
  book: { title: 'Cut the CRAP Leadership', asin: 'B0HW37D82W', isbn: '979-8145453454', goal: 'Top 100 in Leadership Training' },
  stages: {
    development: { status: 'done', on: '2026-12-19', note: 'Five modules: brand banner, CRAP framework, practical tools, meet the author, leadership challenge.' },
    graphics: { status: 'done', on: '2026-12-19', note: 'Eight images sized to Amazon specs. Copies in Google Drive.' },
    compliance: { status: 'done', on: '2026-12-19', note: 'Checked against KDP A+ Content Guidelines. No reviews, endorsements, prices, links or ranking claims.' },
    upload: { status: 'done', on: '2026-12-19', note: 'Saved as a draft in KDP and applied to the paperback.' },
    submission: { status: 'done', on: '2026-12-19', note: 'Submitted for the paperback and the Kindle edition (B0HV61H2VM).' },
    approval: { status: 'waiting', on: '', note: 'In Amazon review since Dec 19. Amazon allows about seven business days.' },
    published: { status: 'todo', on: '', note: '' },
  },
  snapshots: [{ on: '2026-12-19', leadership_training: 171, mentoring_coaching: 372, leadership_motivation: 2228, overall: 294195, reviews: 4, orders: 5, note: 'Starting baseline, before A+ Content.' }],
};
let st = { flash: () => {}, data: null, editing: -1 };
const fmtDate = (d) => d ? new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
const num = (v) => v == null || v === '' ? '' : '#' + Number(v).toLocaleString('en-US');
const sorted = () => [...st.data.snapshots].sort((a, b) => a.on.localeCompare(b.on));

async function save() {
  const { error } = await sb.from('settings').upsert({ key: KEY, value: st.data });
  if (error) { st.flash(esc(error.message), 'error'); return false; }
  return true;
}

function draw() {
  const d = st.data, snaps = sorted(), base = snaps[0], last = snaps[snaps.length - 1];
  $('#amzBook').innerHTML = `<strong>${esc(d.book.title)}</strong> &middot; paperback ASIN ${esc(d.book.asin)} &middot; ISBN ${esc(d.book.isbn)}<br>Current goal: ${esc(d.book.goal)}. Free marketing first: no paid ads, price changes, or category and keyword changes without your OK.`;
  $('#amzStages').innerHTML = `<table><thead><tr><th>Stage</th><th>Status</th><th>Date</th><th>Notes</th></tr></thead><tbody>${STAGES.map(([k, label]) => { const s = d.stages[k] || {}; return `<tr>
    <td style="min-width:200px"><strong>${label}</strong></td>
    <td><select data-amzstage="${k}" data-f="status" style="min-width:150px">${Object.entries(STATUS).map(([v, t]) => `<option value="${v}"${v === (s.status || 'todo') ? ' selected' : ''}>${t}</option>`).join('')}</select></td>
    <td><input type="date" data-amzstage="${k}" data-f="on" value="${esc(s.on || '')}"></td>
    <td style="min-width:260px"><input data-amzstage="${k}" data-f="note" value="${esc(s.note || '')}"></td></tr>`; }).join('')}</tbody></table>`;
  const delta = (k, r, lowerIsBetter) => { if (r === base || r[k] == null || r[k] === '' || base[k] == null) return ''; const ch = Number(r[k]) - Number(base[k]); if (!ch) return ' <span class="muted" style="font-size:12px">same</span>'; const good = lowerIsBetter ? ch < 0 : ch > 0; return ` <span style="font-size:12px;color:var(--${good ? 'success' : 'warning'})">${lowerIsBetter ? (ch < 0 ? 'up ' : 'down ') : (ch > 0 ? '+' : '')}${lowerIsBetter ? Math.abs(ch).toLocaleString('en-US') : ch}</span>`; };
  $('#amzSnaps').innerHTML = `<table><thead><tr><th>Date</th>${RANKS.map(r => `<th>${esc(r[1])}</th>`).join('')}<th>Reviews</th><th>Orders</th><th>Paperback / Kindle</th><th>Royalties (KDP)</th><th>Notes</th><th></th></tr></thead><tbody>${[...snaps].reverse().map(r => `<tr>
    <td style="white-space:nowrap">${fmtDate(r.on)}${r === base ? '<br><span class="badge">Baseline</span>' : ''}</td>
    ${RANKS.map(([k]) => `<td style="white-space:nowrap">${num(r[k])}${delta(k, r, true)}</td>`).join('')}
    <td style="white-space:nowrap">${r.reviews ?? ''}${delta('reviews', r, false)}${r.rating ? `<br><span class="muted" style="font-size:12px">${r.rating} stars</span>` : ''}</td><td style="white-space:nowrap">${r.orders ?? ''}${delta('orders', r, false)}</td>
    <td style="white-space:nowrap">${r.paperback_units ?? ''}${r.paperback_units != null || r.kindle_units != null ? ' / ' : ''}${r.kindle_units ?? ''}</td><td style="white-space:nowrap">${r.royalties == null ? '' : '$' + Number(r.royalties).toFixed(2)}</td>
    <td style="min-width:180px">${esc(r.note || '')}</td>
    <td>${r === base ? '' : `<button class="btn small ghost" type="button" data-amzedit="${st.data.snapshots.indexOf(r)}">Edit</button>`}</td></tr>`).join('')}</tbody></table>`;
  $('#amzSummary').innerHTML = last === base ? 'No numbers logged since the baseline yet. Changes are always measured against December 19, 2026.'
    : `Latest numbers are from ${fmtDate(last.on)}. "Up" means the rank number got smaller, which is better. Changes are measured against the December 19, 2026 baseline.`;
}

function openSnap(i = -1) {
  st.editing = i; const r = i >= 0 ? st.data.snapshots[i] : {};
  $('#amzOn').value = r.on || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
  RANKS.forEach(([k]) => { $('#amz_' + k).value = r[k] ?? ''; });
  $('#amzReviews').value = r.reviews ?? ''; $('#amzOrders').value = r.orders ?? ''; $('#amzNote').value = r.note || '';
  $('#amzRating').value = r.rating ?? ''; $('#amzListing').value = r.listing || ''; $('#amzPaperback').value = r.paperback_units ?? ''; $('#amzKindle').value = r.kindle_units ?? ''; $('#amzRoyalties').value = r.royalties ?? '';
  $('#amzDel').hidden = i < 0; $('#amzDlg').showModal();
}

export function initAmazon({ flash }) {
  st.flash = flash;
  $('#amzAdd').onclick = () => openSnap();
  $('#amzCancel').onclick = () => $('#amzDlg').close();
  $('#amzSave').onclick = async () => {
    const n = (id) => $(id).value === '' ? null : Number($(id).value);
    const row = { on: $('#amzOn').value, reviews: n('#amzReviews'), orders: n('#amzOrders'), rating: n('#amzRating'), listing: $('#amzListing').value || null, paperback_units: n('#amzPaperback'), kindle_units: n('#amzKindle'), royalties: n('#amzRoyalties'), note: $('#amzNote').value.trim() };
    if (!row.on) return;
    RANKS.forEach(([k]) => { row[k] = n('#amz_' + k); });
    if (st.editing >= 0) st.data.snapshots[st.editing] = row; else st.data.snapshots.push(row);
    if (await save()) { $('#amzDlg').close(); flash('Saved.'); draw(); }
  };
  $('#amzDel').onclick = async () => {
    if (st.editing < 0) return;
    st.data.snapshots.splice(st.editing, 1);
    if (await save()) { $('#amzDlg').close(); flash('Removed.'); draw(); }
  };
  $('#amazon').addEventListener('click', (e) => { const b = e.target.closest('[data-amzedit]'); if (b) openSnap(Number(b.dataset.amzedit)); });
  $('#amazon').addEventListener('change', async (e) => {
    const el = e.target.closest('[data-amzstage]'); if (!el) return;
    const s = st.data.stages[el.dataset.amzstage] ||= {};
    s[el.dataset.f] = el.value;
    if (el.dataset.f === 'status' && el.value === 'done' && !s.on) s.on = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Chicago' });
    if (await save()) { flash('Saved.'); draw(); }
  });
  return async () => {
    const { data, error } = await sb.from('settings').select('value').eq('key', KEY).maybeSingle();
    if (error) { $('#amzStages').innerHTML = `<p class="muted">${esc(error.message)}</p>`; return; }
    const v = data?.value || {};
    st.data = { book: { ...DEFAULTS.book, ...(v.book || {}) }, stages: { ...structuredClone(DEFAULTS.stages), ...(v.stages || {}) }, snapshots: v.snapshots?.length ? v.snapshots : structuredClone(DEFAULTS.snapshots) };
    draw();
  };
}
