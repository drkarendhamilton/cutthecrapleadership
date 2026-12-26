/* Amazon traffic, sales by platform and Amazon Promotions, inside the Amazon Book Marketing tab of the Business Portal.
   - Link clicks by platform come from the website's own tracking links (go.html) and are counted automatically.
   - Amazon page views, purchases, sales and royalties per platform come from Amazon Attribution reports, typed in or read
     by Claude each week. Until Attribution is set up they show as "Not available", never as zero.
   - Paperback and Kindle sales come from KDP Reports, day by day.
   - Ad spend is what the ad platform actually charged (Marketing Results > Add Video Numbers).
   Three different states are kept apart on purpose: a real 0, "Not logged yet" (the number exists but was not read),
   and "Not available" (nobody can get this number, with the reason). Nothing is estimated. Nothing here spends money.
   Stored in the admin-only settings keys "amazon_attribution" and "amazon_promotions" (no new table). */
import { sb, esc, $ } from '../assets/app.js?v=20261204';

const TZ = 'America/Chicago', LAUNCH = '2026-12-14', PAID = 'YouTube (paid promotion)', AKEY = 'amazon_attribution', PKEY = 'amazon_promotions';
const LINK = 'cutthecrapleadership.com/go.html';
const PLATFORMS = [
  ['youtube-paid', 'YouTube paid promotions', 'The destination link of a paid YouTube promotion'],
  ['youtube', 'YouTube videos and Shorts (unpaid)', 'Video descriptions and pinned comments'],
  ['facebook', 'Facebook', 'Posts and your profile link'],
  ['linkedin', 'LinkedIn', 'First comment under a post'],
  ['instagram', 'Instagram', 'Link in bio and story links'],
  ['website', 'My website', 'The Amazon buttons on your own pages (counted by themselves)'],
  ['podcast', 'Podcast episodes', 'Episode descriptions and show notes'],
];
const FIELDS = [['clicks', 'Link clicks Amazon counted'], ['dpv', 'Book page views'], ['purchases', 'Purchases'], ['units', 'Copies sold'], ['sales', 'Sales in dollars'], ['royalties', 'Royalties in dollars'], ['kenp', 'Kindle pages read']];
const WHY = {
  setup: 'Amazon Attribution is not set up yet. It needs a free Amazon Ads account on your KDP login.',
  nolink: 'This platform does not have its Amazon Attribution link yet.',
  past: 'The December 19 to 23 promotion sent people straight to Amazon with a plain link. Amazon cannot go back and report on clicks that had no Attribution link.',
  before: 'This was before your Amazon Attribution links existed. Amazon only reports from the day a link is created.',
  total: 'Amazon does not show authors the total number of people who viewed a book page. It reports page views only for visits that came through an Attribution link.',
};
// Read from KDP Reports > Orders on December 22, 2026 (processed orders, Amazon.com). Days with no row had no processed order.
const A_DEFAULT = { status: 'active', links: { 'youtube-paid': { url: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_92744389D7CAA9419A92A54E7514362E_afap_abs&ref_=aa_maas&tag=maas', created_on: '2026-12-22' }, 'youtube': { url: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_27A0DFE9CEA908B0B3B2EE3987421008_afap_abs&ref_=aa_maas&tag=maas', created_on: '2026-12-22' }, 'facebook': { url: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_6A9782A46539EDC83066B9BF5A053EC7_afap_abs&ref_=aa_maas&tag=maas', created_on: '2026-12-22' }, 'linkedin': { url: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_752878FAED176DD09AC5134DA0A3B450_afap_abs&ref_=aa_maas&tag=maas', created_on: '2026-12-22' }, 'instagram': { url: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_0824CAC45E809724B8B090E92CBC46EF_afap_abs&ref_=aa_maas&tag=maas', created_on: '2026-12-22' }, 'website': { url: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_0980C8258501B34AAA493D37A0F9B060_afap_abs&ref_=aa_maas&tag=maas', created_on: '2026-12-22' }, 'podcast': { url: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_2263A5B09B2FD40A959255EB77B4049F_afap_abs&ref_=aa_maas&tag=maas', created_on: '2026-12-22' } }, weeks: [], kdp_read_on: '2026-12-22',
  kdp: [{ on: '2026-12-14', paperback: 0, kindle: 1 }, { on: '2026-12-15', paperback: 0, kindle: 1 }, { on: '2026-12-18', paperback: 1, kindle: 0 }, { on: '2026-12-19', paperback: 5, kindle: 0 }, { on: '2026-12-20', paperback: 6, kindle: 0 }, { on: '2026-12-21', paperback: 1, kindle: 0 }] };
const P_STATUS = ['Nominated, waiting on Amazon', 'Offer received, waiting on you', 'Offer accepted', 'Offer declined', 'Promotion running', 'Promotion ended', 'Not selected', 'Nomination expired', 'Not eligible'];
const P_DEFAULT = [
  { name: 'Kindle Deals nomination (Kindle ebook)', submitted_on: '2026-12-22', status: 'Nominated, waiting on Amazon', expires_on: '2027-03-22', renewal: 'Automatic, every 90 days', decision: 'Waiting', offer: '', offer_on: '', starts_on: '', ends_on: '', royalties: null,
    notes: 'Nominated in KDP > Marketing. No cost and no commitment. If Amazon selects the book it emails an offer; nothing is accepted without your OK.' },
  { name: 'Prime Reading (Kindle ebook)', submitted_on: '', status: 'Not eligible', expires_on: '', renewal: 'Does not apply', decision: 'Not submitted', offer: '', offer_on: '', starts_on: '', ends_on: '', royalties: null,
    notes: 'Checked December 22, 2026: KDP lists no eligible book. Prime Reading needs KDP Select, which means the ebook is sold only on Amazon for 90 days at a time. Not enrolled.' },
];
let st = { flash: () => {}, a: null, promos: null, site: [], paid: [], amz: {} };

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
const addDays = (ymd, n) => { const d = new Date(ymd + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const day = (d) => d ? new Date(String(d).slice(0, 10) + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
const fullDay = (d) => d ? new Date(String(d).slice(0, 10) + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
const num = (v) => Number(v).toLocaleString('en-US');
const usd = (v) => '$' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const isNum = (v) => typeof v === 'number' && !Number.isNaN(v);
// The three states that are never mixed up with a real number.
const NA = (why) => ({ na: why }), NL = { nl: true };
const cell = (v, fmt = num) => v && v.na ? `<span class="badge" title="${esc(WHY[v.na] || v.na)}" style="border-style:dashed;white-space:nowrap">Not available</span>`
  : v === NL || v == null ? '<span class="muted" style="font-size:13px;white-space:nowrap">Not logged yet</span>' : v && v.text ? `<span class="muted" style="font-size:13px">${esc(v.text)}</span>` : fmt(v);
const kpi = (v, l, sub = '') => `<div class="card kpi"><div class="value" style="font-size:${isNum(v) || typeof v === 'string' ? 34 : 16}px">${typeof v === 'string' ? v : cell(v)}</div><div class="label">${l}</div>${sub ? `<div class="muted" style="font-size:12px;margin-top:6px">${sub}</div>` : ''}</div>`;
const tbl = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>`;

/* ---- numbers ---- */
const inRange = (d, from, to) => (!from || d >= from) && (!to || d <= to);
// Clicks counted by the website's own tracking links. Automatic, so 0 is a real zero (counting began December 19, 2026).
function portalClicks(key, from, to) {
  return st.site.filter(r => r.event === 'click' && inRange(r.day, from, to) && (
    key === 'website' ? (/^(amazon_paperback|kindle|amazon_author_page)$/.test(r.target) || (/^link_(amazon|kindle)$/.test(r.target) && r.source === 'website'))
      : key === '*' ? /^(amazon_paperback|kindle|amazon_author_page|link_amazon|link_kindle)$/.test(r.target)
        : /^link_(amazon|kindle)$/.test(r.target) && r.source === key)).reduce((s, r) => s + r.n, 0);
}
const otherClicks = (from, to) => portalClicks('*', from, to) - PLATFORMS.reduce((s, [k]) => s + portalClicks(k, from, to), 0);
// Latest reading for each paid promotion video (numbers on a reading are running totals).
function paidTotals(upTo) {
  const seen = new Map();
  st.paid.filter(v => !upTo || v.captured_on <= upTo).forEach(v => { if (!seen.has(v.video_key)) seen.set(v.video_key, v); });   // st.paid is newest first
  const rows = [...seen.values()];
  return { any: rows.length > 0, spend: rows.reduce((s, v) => s + (v.spend_cents || 0), 0) / 100, clicks: rows.reduce((s, v) => s + (v.link_clicks || 0), 0), on: rows.map(v => v.captured_on).sort().pop() };
}
// One Amazon Attribution number for a platform ('*' = every platform) over a date range of week-ending dates.
function attr(key, field, from, to) {
  const a = st.a;
  if (a.status !== 'active') return NA('setup');
  if (key !== '*' && !a.links[key]?.url) return NA('nolink');
  const made = Object.entries(a.links).filter(([k, l]) => (key === '*' || k === key) && l?.url && l.created_on).map(([, l]) => l.created_on).sort()[0];
  if (to && made && to < made) return NA('before');
  const rows = a.weeks.filter(w => (key === '*' || w.platform === key) && inRange(w.week_ending, from, to) && isNum(w[field]));
  return rows.length ? rows.reduce((s, w) => s + w[field], 0) : NL;
}
function kdpUnits(from, to) {
  const a = st.a, end = a.kdp_read_on || '';
  if (!end || from > end) return NL;
  const rows = a.kdp.filter(r => inRange(r.on, from, to));
  return { paperback: rows.reduce((s, r) => s + (r.paperback || 0), 0), kindle: rows.reduce((s, r) => s + (r.kindle || 0), 0), through: to && to <= end ? to : end, partial: !to || to > end };
}
const rate = (purchases, clicks) => purchases?.na ? purchases : clicks?.na ? clicks : !isNum(purchases) || !isNum(clicks) ? NL : clicks === 0 ? { text: 'No clicks yet' } : Math.round(purchases / clicks * 1000) / 10;
const roas = (sales, spend) => sales?.na ? sales : !isNum(spend) ? NL : spend === 0 ? { text: 'No ad spend' } : !isNum(sales) ? NL : Math.round(sales / spend * 100) / 100;

async function save(key) {
  const { error } = await sb.from('settings').upsert({ key, value: key === AKEY ? st.a : { list: st.promos } });
  if (error) { st.flash(esc(error.message), 'error'); return false; }
  return true;
}

/* ---- drawing ---- */
function drawTracking() {
  const a = st.a, t = today(), active = a.status === 'active', paid = paidTotals(), all = kdpUnits(LAUNCH, t), aplus = st.amz.stages?.published?.on || '2026-12-21';
  const snaps = [...(st.amz.snapshots || [])].sort((x, y) => x.on.localeCompare(y.on)), lastSnap = snaps[snaps.length - 1] || {};
  $('#atStatus').innerHTML = active
    ? `<strong>Amazon Attribution is on.</strong> ${esc(a.status_note || '')} Amazon counts a purchase for up to 14 days after someone clicks one of your links, so the newest week keeps filling in.`
    : `<strong>Amazon Attribution is not set up yet.</strong> Your book is eligible: Amazon opened Attribution to KDP authors, for paperbacks and Kindle books, at no cost. It needs a free Amazon Ads account on your KDP login. Until then, link clicks by platform are counted by your own website links below, and the Amazon numbers per platform show as &ldquo;Not available&rdquo;. ${esc(a.status_note || '')}`;
  const spendAll = paid.any ? paid.spend : 0, salesAll = attr('youtube-paid', 'sales');   // only sales that came through a paid link count toward return on ad spend
  $('#atKpis').innerHTML = [
    kpi(all === NL ? NL : all.paperback, 'Paperback copies (KDP)', all === NL ? '' : `Since ${day(LAUNCH)}, read through ${day(all.through)}`),
    kpi(all === NL ? NL : all.kindle, 'Kindle copies (KDP)', all === NL ? '' : `Since ${day(LAUNCH)}, read through ${day(all.through)}`),
    kpi(portalClicks('*', LAUNCH, t), 'Clicks to Amazon your site counted', 'Tracking links and website buttons, since Dec 19'),
    kpi(paid.any ? paid.clicks : NL, 'Visits to Amazon YouTube Ads reported', paid.any ? `As of ${day(paid.on)}. YouTube&rsquo;s own count.` : ''),
    kpi(attr('*', 'dpv'), 'Amazon book page views', 'Only visits through an Attribution link'),
    kpi((() => { const r = rate(attr('*', 'purchases'), attr('*', 'clicks')); return isNum(r) ? r + '%' : r; })(), 'Purchase conversion rate', 'Purchases divided by clicks, from Amazon'),
    kpi(lastSnap.royalties == null || lastSnap.royalties === '' ? NL : usd(lastSnap.royalties), 'Royalties (KDP estimate)', lastSnap.royalties == null || lastSnap.royalties === '' ? 'KDP hides this until you pick a currency in KDP Reports' : `As of ${day(lastSnap.on)}`),
    kpi(usd(spendAll), 'Advertising spend', paid.any ? `Charged so far, as of ${day(paid.on)}` : 'No paid ads logged'),
    kpi((() => { const r = roas(salesAll, spendAll); return isNum(r) ? r.toFixed(2) + 'x' : r; })(), 'Return on ad spend', 'Sales Amazon tied to paid links, divided by ad spend'),
  ].join('');

  // By platform, since launch
  const rows = PLATFORMS.map(([k, label]) => {
    const isPaid = k === 'youtube-paid', pc = portalClicks(k, LAUNCH, t), spend = isPaid ? (paid.any ? paid.spend : 0) : 0;
    const pur = attr(k, 'purchases'), ac = attr(k, 'clicks'), sales = attr(k, 'sales'), r = rate(pur, ac), ro = roas(sales, spend);
    return `<tr><td style="min-width:190px"><strong>${label}</strong>${a.links[k]?.url ? '<br><span class="badge live">Attribution link on</span>' : ''}</td>
      <td style="white-space:nowrap">${num(pc)}${isPaid && paid.any ? `<br><span class="muted" style="font-size:12px">plus ${num(paid.clicks)} visits reported by YouTube Ads</span>` : ''}</td>
      <td>${cell(attr(k, 'dpv'))}</td><td>${cell(pur)}</td><td>${isNum(r) ? r + '%' : cell(r)}</td><td>${cell(sales, usd)}</td><td>${cell(attr(k, 'royalties'), usd)}</td>
      <td style="white-space:nowrap">${usd(spend)}</td><td>${isNum(ro) ? ro.toFixed(2) + 'x' : cell(ro)}</td></tr>`;
  });
  const oc = otherClicks(LAUNCH, t);
  if (oc > 0) rows.push(`<tr><td><strong>Other tracked links</strong><br><span class="muted" style="font-size:12px">Email and older links</span></td><td>${num(oc)}</td><td colspan="7" class="muted" style="font-size:13px">Counted by your website only.</td></tr>`);
  $('#atPlatforms').innerHTML = tbl(['Platform', 'Link clicks', 'Amazon page views', 'Purchases', 'Conversion', 'Sales', 'Royalties', 'Ad spend', 'Return on ad spend'], rows);

  // The reasons behind every "Not available"
  const why = [];
  if (!active) why.push(WHY.setup); else if (PLATFORMS.some(([k]) => !a.links[k]?.url)) why.push(WHY.nolink);
  why.push(WHY.past, WHY.total);
  $('#atWhy').innerHTML = `<strong>What &ldquo;Not available&rdquo; means here.</strong> It is not zero. It means the number cannot be had, for one of these reasons:<ul style="margin:8px 0 0 18px;padding:0">${why.map(w => `<li>${esc(w)}</li>`).join('')}</ul>
    <div style="margin-top:8px">&ldquo;Not logged yet&rdquo; means the number exists and has not been read into the Portal. A plain 0 is a real zero.</div>`;

  // Paid promotion review
  const base = snaps[0];
  $('#atPaid').innerHTML = paid.any ? `<strong>The $40 YouTube promotion (Dec 19 to 23).</strong> As of ${day(paid.on)} YouTube reports ${num(paid.clicks)} visits to your Amazon paperback page for ${usd(paid.spend)}${paid.clicks ? `, about ${usd(paid.spend / paid.clicks)} a visit` : ''}. That is YouTube&rsquo;s count of people who left for Amazon. Amazon page views and purchases from those visits: <span class="badge" style="border-style:dashed" title="${esc(WHY.past)}">Not available</span>. KDP shows the copies sold in those days in the weekly table below, and they cannot all be credited to the ad: your launch outreach ran in the same days.`
    : 'No paid promotion numbers are logged yet (Marketing Results > Add Video Numbers).';

  // Before and after A+ Content
  const before = kdpUnits(LAUNCH, addDays(aplus, -1)), after = kdpUnits(aplus, t), dBefore = Math.round((new Date(aplus) - new Date(LAUNCH)) / 864e5);
  const dAfter = after === NL ? 0 : Math.round((new Date(after.through) - new Date(aplus)) / 864e5) + 1;
  const snapBefore = [...snaps].reverse().find(s => s.on < aplus), per = (u, d) => d > 0 ? (Math.round(u / d * 10) / 10).toFixed(1) : '';
  const rank = (s) => s && s.leadership_training != null ? '#' + num(s.leadership_training) + ` <span class="muted" style="font-size:12px">${day(s.on)}</span>` : cell(NL);
  $('#atAplus').innerHTML = tbl(['', `Before (${day(LAUNCH)} to ${day(addDays(aplus, -1))})`, `After (from ${day(aplus)})`], [
    `<tr><td><strong>Days counted</strong></td><td>${dBefore}</td><td>${after === NL ? cell(NL) : `${dAfter} <span class="muted" style="font-size:12px">through ${day(after.through)}</span>`}</td></tr>`,
    `<tr><td><strong>Paperback copies</strong></td><td>${before === NL ? cell(NL) : before.paperback}</td><td>${after === NL ? cell(NL) : after.paperback}</td></tr>`,
    `<tr><td><strong>Kindle copies</strong></td><td>${before === NL ? cell(NL) : before.kindle}</td><td>${after === NL ? cell(NL) : after.kindle}</td></tr>`,
    `<tr><td><strong>Copies a day</strong></td><td>${before === NL ? cell(NL) : per(before.paperback + before.kindle, dBefore)}</td><td>${after === NL ? cell(NL) : per(after.paperback + after.kindle, dAfter)}</td></tr>`,
    `<tr><td><strong>Leadership Training rank</strong></td><td>${rank(snapBefore || base)}</td><td>${rank(lastSnap.on >= aplus ? lastSnap : null)}</td></tr>`,
    `<tr><td><strong>Amazon page views and conversion</strong></td><td>${cell(NA('total'))}</td><td>${cell(attr('*', 'dpv', aplus))}</td></tr>`,
  ]) + `<p class="muted" style="font-size:13px;margin:12px 0 0">A+ Content went live ${fullDay(aplus)}. KDP counts a paperback on the day it ships, so the newest days fill in late. With only a few days after, it is too early to say what A+ Content did. This table keeps filling in.</p>`;

  // Weekly report: Monday to Sunday
  const weeks = []; for (let s = LAUNCH; s <= t; s = addDays(s, 7)) weeks.push([s, addDays(s, 6)]);
  $('#atWeekly').innerHTML = tbl(['Week', 'Paperback', 'Kindle', 'Clicks to Amazon your site counted', 'Amazon page views', 'Purchases Amazon tied to your links', 'Ad spend logged', 'Return on ad spend'], weeks.reverse().map(([s, e]) => {
    const u = kdpUnits(s, e), sp = paidTotals(e), sp0 = paidTotals(addDays(s, -1)), spend = sp.any ? Math.max(0, sp.spend - (sp0.any ? sp0.spend : 0)) : 0, sales = attr('youtube-paid', 'sales', s, e), ro = roas(sales, spend);
    const through = u !== NL && u.partial ? ` <span class="muted" style="font-size:12px">through ${day(u.through)}</span>` : '';
    return `<tr><td style="white-space:nowrap"><strong>${day(s)} to ${day(e)}</strong>${e >= t ? '<br><span class="badge">This week</span>' : ''}</td><td>${u === NL ? cell(NL) : u.paperback + through}</td><td>${u === NL ? cell(NL) : u.kindle + through}</td>
      <td>${s < '2026-12-19' && e < '2026-12-19' ? cell({ text: 'Counting began Dec 19' }) : num(portalClicks('*', s, e))}</td><td>${cell(attr('*', 'dpv', s, e))}</td><td>${cell(attr('*', 'purchases', s, e))}</td><td>${usd(spend)}</td><td>${isNum(ro) ? ro.toFixed(2) + 'x' : cell(ro)}</td></tr>`;
  })) + '<p class="muted" style="font-size:13px;margin:12px 0 0">Weeks run Monday to Sunday, Central time. Ad spend sits in the week it was read from the ad platform. The Monday marketing report carries these same lines.</p>';

  // Tracking links
  $('#atLinks').innerHTML = tbl(['Platform', 'Paperback link to share', 'Kindle link to share', 'Where it goes', 'Amazon Attribution', ''], PLATFORMS.map(([k, label, where]) => {
    const l = a.links[k] || {}, site = k === 'website';
    return `<tr><td><strong>${label}</strong></td>
      <td>${site ? '<span class="muted" style="font-size:13px">Your Amazon buttons</span>' : `<code style="font-size:12px">${LINK}?to=amazon&amp;s=${k}</code>`}</td>
      <td>${site ? '<span class="muted" style="font-size:13px">Your Kindle buttons</span>' : `<code style="font-size:12px">${LINK}?to=kindle&amp;s=${k}</code>`}</td>
      <td class="muted" style="font-size:13px">${where}</td>
      <td>${l.url ? `<span class="badge live">On</span>${l.created_on ? ` <span class="muted" style="font-size:12px">since ${day(l.created_on)}</span>` : ''}` : '<span class="badge" style="border-style:dashed">Not created yet</span>'}</td>
      <td><button class="btn small ghost" type="button" data-atlink="${k}">Edit</button></td></tr>`;
  })) + `<p class="muted" style="font-size:13px;margin:12px 0 0">Each link counts the click on your side and then sends the person to Amazon. Once Amazon Attribution links exist, the same links pass through them, so nothing you have already posted needs to change. A paid YouTube promotion should use the Amazon Attribution link itself as its destination.</p>`;
  $('#atKdpNote').textContent = a.kdp_read_on ? `KDP daily sales read through ${fullDay(a.kdp_read_on)}.` : 'KDP daily sales have not been read yet.';
}

function window3(p, from, to) { const u = kdpUnits(from, to); return u === NL ? cell(NL) : `${u.paperback + u.kindle} <span class="muted" style="font-size:12px">${u.kindle} Kindle, ${u.paperback} paperback${u.partial ? ', through ' + day(u.through) : ''}</span>`; }
function drawPromos() {
  const snaps = [...(st.amz.snapshots || [])].sort((x, y) => x.on.localeCompare(y.on));
  const rankAt = (d, after) => { const s = after ? snaps.find(x => x.on >= d) : [...snaps].reverse().find(x => x.on <= d); return s && s.leadership_training != null ? `#${num(s.leadership_training)} <span class="muted" style="font-size:12px">${day(s.on)}</span>` : cell(NL); };
  $('#apList').innerHTML = st.promos.length ? st.promos.map((p, i) => {
    const ran = p.starts_on && p.ends_on, len = ran ? Math.round((new Date(p.ends_on) - new Date(p.starts_on)) / 864e5) + 1 : 0;
    const perf = ran ? tbl(['', `Before (${len} days)`, `During (${day(p.starts_on)} to ${day(p.ends_on)})`, `After (${len} days)`], [
      `<tr><td><strong>Copies sold (KDP)</strong></td><td>${window3(p, addDays(p.starts_on, -len), addDays(p.starts_on, -1))}</td><td>${window3(p, p.starts_on, p.ends_on)}</td><td>${window3(p, addDays(p.ends_on, 1), addDays(p.ends_on, len))}</td></tr>`,
      `<tr><td><strong>Leadership Training rank</strong></td><td>${rankAt(addDays(p.starts_on, -1), false)}</td><td>${rankAt(p.ends_on, false)}</td><td>${rankAt(addDays(p.ends_on, 1), true)}</td></tr>`,
      `<tr><td><strong>Estimated royalties (KDP figure)</strong></td><td colspan="3">${p.royalties == null || p.royalties === '' ? cell(NL) : usd(p.royalties)}</td></tr>`])
      : '<p class="muted" style="font-size:13px;margin:0">Sales before, during and after, royalties and ranking changes: no promotion has run yet, so there is nothing to measure. This is not zero sales.</p>';
    const f = (l, v) => `<div><div class="muted" style="font-size:11px;letter-spacing:.14em;text-transform:uppercase">${l}</div><div>${v || '<span class="muted" style="font-size:13px">None</span>'}</div></div>`;
    return `<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">${esc(p.name)}</h3><button class="btn small ghost" type="button" data-apedit="${i}">Edit</button></div>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));margin:14px 0">${f('Submitted', fullDay(p.submitted_on))}${f('Nomination status', esc(p.status))}${f('Expires', fullDay(p.expires_on))}${f('Renewal', esc(p.renewal))}${f('Amazon decision', esc(p.decision))}${f('Offer received', p.offer ? esc(p.offer) + (p.offer_on ? ` <span class="muted" style="font-size:12px">${day(p.offer_on)}</span>` : '') : '')}</div>
      ${p.notes ? `<p class="muted" style="font-size:13px;margin:0 0 14px">${esc(p.notes)}</p>` : ''}<div style="overflow-x:auto">${perf}</div></div>`;
  }).join('') : '<p class="muted">No Amazon promotions yet.</p>';
}

/* ---- one small form dialog for everything on this page ---- */
function ask(title, fields, values, onSave, onDelete) {
  let d = $('#atDlg'); if (!d) { d = document.createElement('dialog'); d.id = 'atDlg'; d.style.maxWidth = '640px'; document.body.appendChild(d); }
  d.innerHTML = `<form method="dialog"><h2 style="margin-top:0">${esc(title)}</h2><div class="rule"></div>${fields.map(([k, label, type, opts]) => `<label for="at_${k}">${label}</label>${
    type === 'select' ? `<select id="at_${k}">${opts.map(o => { const [v, tx] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}"${String(values[k] ?? '') === String(v) ? ' selected' : ''}>${esc(tx)}</option>`; }).join('')}</select>`
      : type === 'area' ? `<textarea id="at_${k}" rows="3">${esc(values[k] ?? '')}</textarea>` : `<input id="at_${k}" type="${type}"${type === 'number' ? ' min="0" step="any"' : ''} value="${esc(values[k] ?? '')}">`}`).join('')}
    <p class="muted" style="font-size:13px">Leave a number blank when it was not reported. Type 0 only when the report really says 0.</p>
    <div class="row" style="margin-top:16px"><button class="btn" id="atSave" type="button">Save</button><button class="btn ghost" id="atCancel" type="button">Cancel</button>${onDelete ? '<button class="btn ghost" id="atDel" type="button">Remove</button>' : ''}</div></form>`;
  $('#atCancel').onclick = () => d.close();
  $('#atSave').onclick = async () => { const out = {}; fields.forEach(([k, , type]) => { const v = $('#at_' + k).value; out[k] = type === 'number' ? (v === '' ? null : Number(v)) : v.trim(); }); if (await onSave(out) !== false) { d.close(); st.flash('Saved.'); drawTracking(); drawPromos(); } };
  if (onDelete) $('#atDel').onclick = async () => { if (await onDelete() !== false) { d.close(); st.flash('Removed.'); drawTracking(); drawPromos(); } };
  d.showModal();
}
const platformOpts = PLATFORMS.map(([k, l]) => [k, l]);

export function initAmazonTracking({ flash }) {
  st.flash = flash;
  $('#atAddWeek').onclick = () => ask('Add Amazon Attribution numbers for one week', [['week_ending', 'Week ending (Sunday)', 'date'], ['platform', 'Platform', 'select', platformOpts], ...FIELDS.map(([k, l]) => [k, l, 'number'])], { week_ending: addDays(today(), -((new Date(today() + 'T12:00').getDay() + 7) % 7)) }, async (v) => {
    if (!v.week_ending) return false;
    st.a.weeks = st.a.weeks.filter(w => !(w.week_ending === v.week_ending && w.platform === v.platform)).concat(v);
    return save(AKEY);
  });
  $('#atAddKdp').onclick = () => ask('Add KDP sales for one day', [['on', 'Day', 'date'], ['paperback', 'Paperback copies', 'number'], ['kindle', 'Kindle copies', 'number'], ['read_on', 'KDP has now been read through', 'date']], { on: today(), read_on: today() }, async (v) => {
    if (!v.on) return false;
    st.a.kdp = st.a.kdp.filter(r => r.on !== v.on).concat({ on: v.on, paperback: v.paperback || 0, kindle: v.kindle || 0 }).sort((x, y) => x.on.localeCompare(y.on));
    if (v.read_on && v.read_on > (st.a.kdp_read_on || '')) st.a.kdp_read_on = v.read_on;
    return save(AKEY);
  });
  $('#atSetup').onclick = () => ask('Amazon Attribution status', [['status', 'Status', 'select', [['not_set_up', 'Not set up yet'], ['active', 'On']]], ['status_note', 'Note', 'area']], st.a, async (v) => { Object.assign(st.a, v); return save(AKEY); });
  $('#apAdd').onclick = () => promoForm(-1);
  $('#amazon').addEventListener('click', (e) => {
    const l = e.target.closest('[data-atlink]'), p = e.target.closest('[data-apedit]');
    if (l) { const k = l.dataset.atlink, cur = st.a.links[k] || {}; ask(`Amazon Attribution link: ${PLATFORMS.find(x => x[0] === k)[1]}`, [['url', 'Attribution link for the paperback (from the Amazon Ads console)', 'url'], ['kindle_url', 'Attribution link for the Kindle book', 'url'], ['created_on', 'Created on', 'date']], cur, async (v) => {
      if ((v.url && !/^https:\/\/(www\.)?amazon\.com\//.test(v.url)) || (v.kindle_url && !/^https:\/\/(www\.)?amazon\.com\//.test(v.kindle_url))) { st.flash('An Attribution link starts with https://www.amazon.com/', 'error'); return false; }
      st.a.links[k] = v; return save(AKEY); }); }
    if (p) promoForm(Number(p.dataset.apedit));
  });
  function promoForm(i) {
    ask(i < 0 ? 'Add an Amazon promotion' : 'Edit Amazon promotion', [['name', 'Promotion name', 'text'], ['submitted_on', 'Submitted on', 'date'], ['status', 'Nomination status', 'select', P_STATUS], ['expires_on', 'Nomination expires on', 'date'], ['renewal', 'Renewal', 'text'],
      ['decision', 'Amazon approval or rejection', 'select', ['Waiting', 'Selected by Amazon', 'Not selected', 'Not submitted']], ['offer', 'Promotional offer received (what Amazon offered)', 'area'], ['offer_on', 'Offer received on', 'date'],
      ['starts_on', 'Promotion starts', 'date'], ['ends_on', 'Promotion ends', 'date'], ['royalties', 'Estimated royalties during the promotion (KDP figure)', 'number'], ['notes', 'Notes', 'area']],
    i < 0 ? { status: P_STATUS[0], decision: 'Waiting' } : st.promos[i], async (v) => { if (!v.name) return false; if (i < 0) st.promos.push(v); else st.promos[i] = v; return save(PKEY); },
    i < 0 ? null : async () => { st.promos.splice(i, 1); return save(PKEY); });
  }
  return async () => {
    const q = (p) => p.then(r => r.error ? [] : (r.data || []));
    const [a, p, amz, site, paid] = await Promise.all([
      sb.from('settings').select('value').eq('key', AKEY).maybeSingle().then(r => r.data?.value || null),
      sb.from('settings').select('value').eq('key', PKEY).maybeSingle().then(r => r.data?.value?.list || null),
      sb.from('settings').select('value').eq('key', 'amazon_marketing').maybeSingle().then(r => r.data?.value || {}),
      q(sb.from('site_events_daily').select('day,event,target,source,n').eq('event', 'click').gte('day', LAUNCH).limit(5000)),
      q(sb.from('video_stats').select('video_key,placement,captured_on,spend_cents,link_clicks').eq('placement', PAID).order('captured_on', { ascending: false }).limit(400)),
    ]);
    st.a = { ...structuredClone(A_DEFAULT), ...(a || {}) }; st.a.links ||= {}; st.a.weeks ||= []; st.a.kdp ||= [];
    st.promos = p || structuredClone(P_DEFAULT); st.amz = amz; st.site = site; st.paid = paid;
    drawTracking(); drawPromos();
  };
}
