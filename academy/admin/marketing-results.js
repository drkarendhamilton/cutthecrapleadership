/* Marketing Results tab of the Business Portal: daily summary, channels, videos, email, website, outreach pipeline,
   money and the Monday report. It READS what the Portal already keeps (Amazon Book Marketing, Creator Engagement,
   Command Center numbers, Cut the CRAP in 2027 prospects, Website Leads, Email Marketing, Bookkeeping) and adds
   per-video numbers, LinkedIn post numbers and website counts. Nothing here sends, posts, emails or spends.
   A number that was not logged shows as "not logged" in gray. Nothing is estimated or filled in. */
import { sb, esc, $, money } from '../assets/app.js?v=20261204';

const TZ = 'America/Chicago', START = '2026-12-19', STALE_DAYS = 3;
const CAT = { episode: 'Cappuccinos & Cuts episodes', short: 'YouTube Shorts', commercial: 'CUT THE CRAP IN 2027 commercial', book_ad: 'Evergreen book advertisement', podcast_ad: 'Podcast advertisements', livestream: 'Livestreams', other: 'Other videos' };
const NUMS = [
  ['youtube_subscribers', 'YouTube subscribers (total)'], ['youtube_views_28d', 'YouTube views, 28 days'], ['youtube_watch_hours_28d', 'YouTube watch hours, 28 days'],
  ['youtube_impressions_28d', 'YouTube impressions, 28 days'], ['youtube_ctr_28d', 'YouTube click-through rate %, 28 days'], ['youtube_avg_view_secs', 'YouTube average view duration (seconds)'],
  ['youtube_returning_viewers_28d', 'YouTube returning viewers, 28 days'], ['linkedin_followers', 'LinkedIn followers'], ['linkedin_impressions_7d', 'LinkedIn post impressions, 7 days'],
  ['linkedin_reach_7d', 'LinkedIn members reached, 7 days'], ['linkedin_profile_views_90d', 'LinkedIn profile views (90 days, as LinkedIn shows it)'], ['linkedin_engagements_7d', 'LinkedIn reactions, comments and reposts, 7 days'],
  ['linkedin_link_clicks_7d', 'LinkedIn link clicks, 7 days'], ['linkedin_inquiries', 'LinkedIn messages about speaking, consulting or corporate work (new)'],
  ['site_clicks_28d', 'Google clicks to site, 28 days'], ['site_impressions_28d', 'Google search views, 28 days'],
];
const STAGES = [['research', 'Research'], ['review', 'Qualified'], ['approved', 'Approved'], ['contacted', 'Contacted'], ['replied', 'Responded'], ['in_conversation', 'Meeting'], ['proposal', 'Proposal'], ['won', 'Confirmed'], ['completed', 'Completed']];
const OPP = { bulk_books: 'Corporate bulk purchase', speaking: 'Speaking', workshop: 'Leadership workshop', podcast: 'Podcast collaboration', partnership: 'Professional partnership', coaching: 'Executive coaching', book_club: 'Book club', sharing: 'Sharing the campaign', other: 'Consulting and other' };
const COLOR = { green: 'var(--success)', yellow: 'var(--warning)', red: 'var(--danger)', gray: 'var(--muted)' };
const MEANS = { green: 'Positive movement', yellow: 'Requires monitoring', red: 'Requires attention', gray: 'Data unavailable or no change' };

// Paid promotions are kept apart from organic YouTube and from the CUT THE CRAP IN 2027 campaign. Stored in the admin-only
// settings key "paid_promotions". Daily numbers are video_stats rows for the same video with the paid placement.
const PROMO_KEY = 'paid_promotions', PAID = 'YouTube (paid promotion)';
const PROMOS = [{ key: 'bookad-dec2026', name: 'Evergreen book advertisement: YouTube promotion', video_key: 'AB2wp-C0YJs', url: 'https://youtu.be/AB2wp-C0YJs', status: 'Pending review', budget_dollars: 40, starts_on: '2026-12-19', ends_on: '2026-12-23',
  goal: 'Website visits to the Amazon paperback page', audience: 'United States, ages 25 and up, English, interests Business Professionals and Business Education', demographics: '', royalty_dollars: 8.99, assessment: '' },
  { key: 'amazon-sp-auto-jan2027', kind: 'amazon', name: 'CTC Paperback, Automatic, Jan 2027 (Amazon Sponsored Products)', video_key: 'amazon-sp-auto-jan2027', placement: 'Amazon Sponsored Products', url: '', status: 'Scheduled', budget_dollars: 60, budget_note: '$3 a day, $60 at most', starts_on: '2026-12-29', ends_on: '2027-01-17',
    goal: 'Paperback sales on Amazon', audience: 'United States, automatic targeting', bookkeeping_note: 'amazonads', royalty_dollars: 8.99, demographics: '', assessment: '' },
  { key: 'yt-subscriber-ad-dec2026', kind: 'subscribers', name: 'YouTube subscriber ad: Cappuccinos & Cuts', video_key: '', placement: 'YouTube (paid promotion)', url: '', status: 'Planned', budget_dollars: 40, starts_on: '2026-12-30', ends_on: '2027-01-06',
    goal: 'New subscribers', audience: '', bookkeeping_note: 'bookad2', demographics: '', assessment: '' }];
// Community Business Spotlights: Karen's book spotlight sent to apartment community managers for their resident
// newsletters. Stored in the admin-only settings key "community_spotlights". Visits = website visits whose link
// carried the spotlight's ref (its QR code). Orders = live website orders that used its code or came from its ref.
// Amazon and podcast clicks from a printed QR code cannot be traced; KDP does not say where buyers came from.
const SPOT_KEY = 'community_spotlights';
const SPOT_STATUS = ['Drafted, not sent yet', 'Sent, awaiting response', 'Accepted', 'Published', 'Declined', 'No response'];
const SPOTS = [
  { community: 'Apartment community resident newsletter', contact: 'Community manager (leasing office)', sent_on: '2026-12-20', status: 'Sent, awaiting response', response_on: '', published_on: '', code: 'NEIGHBOR15', ref: 'apartment-spotlight', notes: 'Business Spotlight panel (JPG) emailed by Karen Dec 20.' },
  { community: 'PRIME (Giarratana)', contact: 'Tony Giarratana, President', sent_on: '2026-12-20', status: 'Sent, awaiting response', response_on: '', published_on: '', code: 'PRIME15', ref: 'prime', notes: 'Email with PRIME spotlight panel (JPG + PDF) and QR share graphic. Asked to share with residents.' },
];
let st = { flash: () => {}, d: null, dlg: null };
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
const addDays = (ymd, n) => { const d = new Date(ymd + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const daysAgo = (ymd) => Math.round((new Date(today() + 'T12:00') - new Date(String(ymd).slice(0, 10) + 'T12:00')) / 864e5);
const day = (d) => d ? new Date(String(d).slice(0, 10) + 'T12:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
const n = (v) => v == null || v === '' ? '' : Number(v).toLocaleString('en-US');
const none = '<span class="muted" style="font-size:15px;font-family:var(--font-body)">not logged</span>';
const show = (v, pre = '', post = '') => v == null || v === '' ? none : pre + n(v) + post;
const tbl = (head, rows) => rows.length ? `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table>` : '';
const dot = (c) => `<span title="${MEANS[c]}" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${COLOR[c]};margin-right:10px;vertical-align:-1px"></span>`;
const kpi = (v, l, sub = '') => `<div class="card kpi"><div class="value">${v === '' || v == null ? '<span class="muted" style="font-size:18px">not logged</span>' : v}</div><div class="label">${l}</div>${sub ? `<div class="muted" style="font-size:12px;margin-top:6px">${sub}</div>` : ''}</div>`;
const series = (k) => st.d.metrics.filter(m => m.metric === k);           // newest first
const pair = (k) => { const s = series(k); return [s[0] || null, s.find(x => x.captured_on < s[0]?.captured_on) || null]; };

async function load() {
  const q = (p) => p.then(r => r.error ? [] : (r.data || []));
  const since28 = addDays(today(), -28);
  const [promos, amz, metrics, yt, videos, posts, camps, elog, subs, sev, site, leads, prospects, bulk, income, expenses, orders, spots, spotOrders, spotSite, notes] = await Promise.all([
    sb.from('settings').select('value').eq('key', PROMO_KEY).maybeSingle().then(r => { const l = r.data?.value?.list?.length ? r.data.value.list : []; return [...l, ...structuredClone(PROMOS).filter(x => !l.some(y => y.key === x.key))]; }),
    sb.from('settings').select('value').eq('key', 'amazon_marketing').maybeSingle().then(r => r.data?.value || {}),
    q(sb.from('business_metrics').select('id,metric,value,captured_on,note').order('captured_on', { ascending: false }).order('created_at', { ascending: false }).limit(800)),
    q(sb.from('youtube_weekly').select('*').order('week_ending', { ascending: false }).limit(8)),
    q(sb.from('video_stats').select('*').order('captured_on', { ascending: false }).limit(600)),
    q(sb.from('social_posts').select('id,platform,title,topic,scheduled_for,status,post_url,impressions,reactions,comments,shares,link_clicks,stats_on').eq('platform', 'linkedin').in('status', ['posted', 'scheduled']).order('scheduled_for', { ascending: false }).limit(60)),
    q(sb.from('campaigns').select('id,subject,status,sent_at,sent_count').eq('status', 'sent').order('sent_at', { ascending: false }).limit(12)),
    q(sb.from('email_log').select('campaign_id,status,kind,created_at').gte('created_at', START).limit(5000)),
    q(sb.from('subscribers').select('status,created_at,consent_at')),
    q(sb.from('subscriber_events').select('event,at').gte('at', START).limit(2000)),
    q(sb.from('site_events_daily').select('*').gte('day', since28).limit(5000)),
    q(sb.from('leads').select('id,created_at,kind,status,newsletter').gte('created_at', START).order('created_at', { ascending: false })),
    q(sb.from('prospects').select('id,organization,first_name,last_name,opportunity,status,follow_up_on,proposal_deadline,meeting_on,est_value_cents,revenue_cents,contacted_on,updated_at')),
    q(sb.from('bulk_requests').select('id,created_at,status,quantity').gte('created_at', START)),
    q(sb.from('other_income').select('received_on,source,category,amount_cents').gte('received_on', START)),
    q(sb.from('expenses').select('spent_on,vendor,category,amount_cents,notes').gte('spent_on', START)),
    q(sb.from('orders').select('paid_at,amount_total_cents,status,livemode').gte('paid_at', START).in('status', ['paid', 'partially_refunded']).eq('livemode', true)),
    sb.from('settings').select('value').eq('key', SPOT_KEY).maybeSingle().then(r => r.data?.value?.list?.length ? r.data.value.list : structuredClone(SPOTS)),
    q(sb.from('orders').select('paid_at,created_at,amount_total_cents,status,discount_code,referral_source,order_items(title)').eq('livemode', true).in('status', ['paid', 'refunded', 'partially_refunded']).gte('created_at', START).limit(2000)),
    q(sb.from('site_events_daily').select('day,event,source,n').gte('day', START).limit(5000)),
    q(sb.from('daily_updates').select('id,kind,report_date,headline,body,signals,created_at').in('kind', ['marketing_daily', 'marketing_weekly', 'alert']).order('created_at', { ascending: false }).limit(40)),
  ]);
  st.d = { promos, amz: [...(amz.snapshots || [])].sort((a, b) => a.on.localeCompare(b.on)), stages: amz.stages || {}, metrics, yt, videos, posts, camps, elog, subs, sev, site, leads, prospects, bulk, income, expenses, orders, notes, spots, spotOrders, spotSite };
}

/* ---- Daily executive summary: every line is worked out from logged numbers only ---- */
function signals() {
  const d = st.d, out = [], t = today();
  const stale = (on) => on && daysAgo(on) > STALE_DAYS ? ` Last logged ${day(on)}.` : '';
  const last = d.amz[d.amz.length - 1], prev = d.amz[d.amz.length - 2];
  if (!last) out.push(['Amazon ranking', 'gray', 'No Amazon numbers logged yet.']);
  else if (!prev || last.leadership_training == null || prev.leadership_training == null) out.push(['Amazon ranking', 'gray', `Leadership Training #${n(last.leadership_training)} on ${day(last.on)} (the starting point). No later reading yet.`]);
  else { const ch = prev.leadership_training - last.leadership_training, top = last.leadership_training <= 100;
    out.push(['Amazon ranking', daysAgo(last.on) > STALE_DAYS ? 'gray' : ch > 0 || top ? 'green' : ch < 0 ? 'yellow' : 'gray', `Leadership Training #${n(last.leadership_training)}${ch ? `, ${ch > 0 ? 'up' : 'down'} ${n(Math.abs(ch))} places since ${day(prev.on)}` : ', no change'}${top ? '. In the Top 100.' : '.'}${stale(last.on)}`]); }
  if (last && prev && last.orders != null && prev.orders != null) { const ch = last.orders - prev.orders; out.push(['Book sales', daysAgo(last.on) > STALE_DAYS ? 'gray' : ch > 0 ? 'green' : 'gray', `${n(last.orders)} processed orders in KDP${ch > 0 ? `, ${ch} new since ${day(prev.on)}` : ', no new orders since ' + day(prev.on)}.${stale(last.on)}`]); }
  else out.push(['Book sales', 'gray', last?.orders != null ? `${n(last.orders)} processed orders in KDP on ${day(last.on)}. No later reading yet.` : 'KDP orders not logged yet.']);
  if (last && prev && last.reviews != null && prev.reviews != null) { const ch = last.reviews - prev.reviews; out.push(['Customer reviews', ch > 0 ? 'green' : ch < 0 ? 'yellow' : 'gray', `${n(last.reviews)} reviews${last.rating ? `, ${last.rating} stars` : ''}${ch > 0 ? `. ${ch} new since ${day(prev.on)}.` : ch < 0 ? `. ${-ch} fewer than on ${day(prev.on)}.` : '. No new reviews.'}`]); }
  else out.push(['Customer reviews', 'gray', last?.reviews != null ? `${n(last.reviews)} reviews on ${day(last.on)}. No later reading yet.` : 'Not logged yet.']);
  const two = (label, k, unit) => { const [a, b] = pair(k); if (!a) return [label, 'gray', 'Not logged yet.']; if (!b) return [label, 'gray', `${n(a.value)} ${unit} on ${day(a.captured_on)}. No earlier reading to compare.`];
    const ch = a.value - b.value; return [label, daysAgo(a.captured_on) > STALE_DAYS ? 'gray' : ch > 0 ? 'green' : ch < 0 ? 'yellow' : 'gray', `${n(a.value)} ${unit}${ch ? `, ${ch > 0 ? '+' : ''}${n(ch)} since ${day(b.captured_on)}` : ', no change'}.${stale(a.captured_on)}`]; };
  const ys = two('YouTube subscribers', 'youtube_subscribers', 'subscribers');
  if (ys[1] === 'gray' && !series('youtube_subscribers').length && d.yt[0]?.subscribers != null) out.push(['YouTube subscribers', 'gray', `${n(d.yt[0].subscribers)} subscribers on ${day(d.yt[0].week_ending)} (weekly log).`]); else out.push(ys);
  out.push(two('LinkedIn', 'linkedin_impressions_7d', 'post impressions in 7 days'));
  const camp = d.camps[0];
  if (!camp) out.push(['Email campaigns', 'gray', 'No campaign email sent yet.']);
  else { const log = d.elog.filter(l => l.campaign_id === camp.id), c = (s) => log.filter(l => l.status === s).length, bad = c('bounced') + c('failed'), rate = log.length ? bad / log.length : 0;
    out.push(['Email campaigns', c('complained') || rate > 0.05 ? 'red' : bad ? 'yellow' : 'green', `"${camp.subject}" (${day(camp.sent_at)}): ${log.length || camp.sent_count || 0} sent, ${c('bounced')} bounced, ${c('failed')} failed, ${c('complained')} spam complaints.`]); }
  const views = (from, to) => d.site.filter(r => r.event === 'view' && r.day >= from && r.day < to).reduce((s, r) => s + r.n, 0);
  const v7 = views(addDays(t, -7), addDays(t, 1)), p7 = views(addDays(t, -14), addDays(t, -7));
  out.push(['Website activity', !d.site.length ? 'gray' : v7 > p7 ? 'green' : v7 < p7 * 0.7 ? 'yellow' : 'gray', d.site.length ? `${n(v7)} page visits in the last 7 days (${n(p7)} the 7 days before).` : 'Website counting has no data yet.']);
  const hot = d.leads.filter(l => l.status === 'new' && /speak|workshop|keynote|podcast|coach|bulk|2027|booking|book club/i.test(l.kind)), newBulk = d.bulk.filter(b => b.status === 'new' || daysAgo(b.created_at) <= 7);
  const replied = d.prospects.filter(p => ['replied', 'in_conversation'].includes(p.status) && daysAgo(p.updated_at) <= 7);
  out.push(['New professional opportunities', hot.length || newBulk.length || replied.length ? 'green' : 'gray', hot.length || newBulk.length || replied.length ? [hot.length ? `${hot.length} new website ${hot.length === 1 ? 'inquiry' : 'inquiries'} (${[...new Set(hot.map(l => l.kind))].join(', ')})` : '', newBulk.length ? `${newBulk.length} bulk order request${newBulk.length === 1 ? '' : 's'}` : '', replied.length ? `${replied.length} prospect${replied.length === 1 ? '' : 's'} responded this week` : ''].filter(Boolean).join('; ') + '.' : 'No new inquiries or prospect replies.']);
  const open = d.prospects.filter(p => !['won', 'completed', 'declined', 'no_response', 'do_not_contact'].includes(p.status));
  const over = open.filter(p => p.follow_up_on && p.follow_up_on < t), soon = open.filter(p => (p.follow_up_on && p.follow_up_on >= t && p.follow_up_on <= addDays(t, 3)) || (p.proposal_deadline && p.proposal_deadline >= t && p.proposal_deadline <= addDays(t, 10)));
  out.push(['Outstanding follow-ups', over.length ? 'red' : soon.length ? 'yellow' : 'gray', over.length || soon.length ? [over.length ? `${over.length} follow-ups past due (${over.slice(0, 3).map(p => p.organization).join(', ')})` : '', soon.length ? `${soon.length} follow-ups or proposal deadlines coming up (${soon.slice(0, 3).map(p => p.organization).join(', ')})` : ''].filter(Boolean).join('; ') + '.' : 'Nothing due.']);
  return out;
}

function draw() {
  const d = st.d, t = today(), sig = signals();
  const note = d.notes.find(x => x.kind === 'marketing_daily'), reds = sig.filter(s => s[1] === 'red').length;
  $('#mrDate').textContent = new Date().toLocaleDateString('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric' });
  $('#mrSummary').innerHTML = `<table><tbody>${sig.map(([a, c, x]) => `<tr><td style="white-space:nowrap;width:1%">${dot(c)}<strong>${a}</strong></td><td>${esc(x)}</td></tr>`).join('')}
    <tr><td style="white-space:nowrap">${dot(reds ? 'red' : 'gray')}<strong>Needs your attention</strong></td><td>${reds ? `${reds} item${reds > 1 ? 's' : ''} marked red above.` : 'Nothing marked red.'}</td></tr></tbody></table>
    <p class="muted" style="font-size:13px;margin:14px 0 0">${Object.entries(MEANS).map(([c, m]) => `${dot(c).replace('margin-right:10px', 'margin-right:6px')}${m}`).join(' &nbsp; ')}</p>`;
  $('#mrNote').innerHTML = note ? `<strong>Claude's note, ${day(note.report_date)}:</strong> ${esc(note.headline)}${note.body ? `<div style="white-space:pre-wrap;margin-top:8px">${esc(note.body)}</div>` : ''}` : 'No written daily note yet. The colored lines above always come straight from the logged numbers.';
  const alerts = d.notes.filter(x => x.kind === 'alert').slice(0, 6);
  $('#mrAlerts').innerHTML = alerts.length ? alerts.map(a => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><strong>${day(a.report_date)}:</strong> ${esc(a.headline)}${a.body ? ` <span class="muted">${esc(a.body)}</span>` : ''}</div>`).join('') : '<p class="muted" style="margin:0">No alerts yet. You are told only about real milestones: Top 100, Top 50 or Top 10 in a category, new reviews, a jump in sales or views, a subscriber milestone, an inquiry, a deadline, or a delivery problem.</p>';

  // Amazon (detail lives in the Amazon Book Marketing tab)
  const last = d.amz[d.amz.length - 1] || {}, base = d.amz[0] || {}, ap = d.stages.approval?.status, pub = d.stages.published?.status;
  $('#mrAmazon').innerHTML = [kpi(show(last.leadership_training, '#'), 'Leadership Training', base.leadership_training ? `Started at #${n(base.leadership_training)}. Goal: Top 100.` : ''), kpi(show(last.mentoring_coaching, '#'), 'Business Mentoring & Coaching'), kpi(show(last.leadership_motivation, '#'), 'Leadership & Motivation'), kpi(show(last.overall, '#'), 'All Books'),
    kpi(show(last.reviews), 'Customer reviews', last.rating ? `${last.rating} stars` : 'Star rating not logged'), kpi(show(last.paperback_units), 'Paperback sales (KDP)', last.orders != null ? `${n(last.orders)} processed orders in all` : ''), kpi(show(last.kindle_units), 'Kindle sales (KDP)'),
    kpi(last.royalties == null || last.royalties === '' ? '' : '$' + Number(last.royalties).toFixed(2), 'Estimated royalties (KDP figure)', 'Paperback: $8.99 a copy on Amazon US'),
    kpi(pub === 'done' ? 'Published' : ap === 'done' ? 'Approved' : ap === 'rejected' ? 'Needs changes' : 'In Amazon review', 'A+ Content'), kpi(last.listing || '', 'Product listing', last.on ? `Checked ${day(last.on)}` : '')].join('');

  // YouTube channel + videos by category
  const y = (k) => series(k)[0], yv = (k, post = '') => y(k) ? n(y(k).value) + post : '', ys = (k) => y(k) ? day(y(k).captured_on) : '';
  const subs = pair('youtube_subscribers'), w = d.yt[0];
  $('#mrYt').innerHTML = [kpi(subs[0] ? n(subs[0].value) : (w?.subscribers ?? ''), 'Subscribers', subs[0] && subs[1] ? `${subs[0].value - subs[1].value >= 0 ? '+' : ''}${n(subs[0].value - subs[1].value)} since ${day(subs[1].captured_on)}` : 'Started at 11 on Dec 19'),
    kpi(yv('youtube_views_28d'), 'Views, 28 days', ys('youtube_views_28d')), kpi(yv('youtube_watch_hours_28d'), 'Watch hours, 28 days'), kpi(y('youtube_avg_view_secs') ? `${Math.floor(y('youtube_avg_view_secs').value / 60)}:${String(Math.round(y('youtube_avg_view_secs').value % 60)).padStart(2, '0')}` : '', 'Average view duration'),
    kpi(yv('youtube_impressions_28d'), 'Impressions, 28 days'), kpi(yv('youtube_ctr_28d', '%'), 'Click-through rate'), kpi(yv('youtube_returning_viewers_28d') || (w?.returning_viewers ?? ''), 'Returning viewers'), kpi(w?.retention_pct != null ? w.retention_pct + '%' : '', 'Average percentage viewed', w ? `Week ending ${day(w.week_ending)}` : '')].join('');
  $('#mrYtSrc').innerHTML = w?.traffic_sources ? `<strong>Traffic sources (${day(w.week_ending)}):</strong> ${esc(w.traffic_sources)}` : 'Traffic sources are logged with the Monday YouTube comparison in Creator Engagement.';
  const latest = new Map(); d.videos.forEach(v => { const k = v.video_key + '|' + v.placement; if (!latest.has(k)) latest.set(k, { now: v, before: null }); else if (!latest.get(k).before) latest.get(k).before = v; });
  const rows = [...latest.values()];
  $('#mrVideos').innerHTML = rows.length ? Object.entries(CAT).filter(([c]) => rows.some(r => r.now.category === c)).map(([c, label]) => `<h3 style="margin:22px 0 8px">${label}</h3><div style="overflow-x:auto">${tbl(['Video', 'Where', 'Views', 'Avg. viewed', 'Impressions', 'CTR', 'Likes', 'Comments', 'Shares', 'Link clicks', 'As of'],
      rows.filter(r => r.now.category === c).sort((a, b) => (b.now.views || 0) - (a.now.views || 0)).map(({ now: v, before: b }) => `<tr><td><strong>${v.url ? `<a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.title)}</a>` : esc(v.title)}</strong>${v.top_source ? `<br><span class="muted" style="font-size:12px">${esc(v.top_source)}</span>` : ''}${v.note ? `<br><span class="muted" style="font-size:12px">${esc(v.note)}</span>` : ''}</td>
        <td>${esc(v.placement)}${v.spend_cents ? `<br><span class="muted" style="font-size:12px">${money(v.spend_cents)} spent</span>` : ''}</td><td style="white-space:nowrap">${show(v.views)}${b && v.views != null && b.views != null && v.views !== b.views ? ` <span style="font-size:12px;color:var(--success)">+${n(v.views - b.views)}</span>` : ''}</td>
        <td>${v.avg_view_pct != null ? v.avg_view_pct + '%' : none}</td><td>${show(v.impressions)}</td><td>${v.ctr_pct != null ? v.ctr_pct + '%' : none}</td><td>${show(v.likes)}</td><td>${show(v.comments)}</td><td>${show(v.shares)}</td><td>${show(v.link_clicks)}</td>
        <td style="white-space:nowrap">${day(v.captured_on)} <button class="btn small ghost" type="button" data-mrvid="${v.id}">Update</button></td></tr>`))}</div>`).join('')
    : '<p class="muted" style="margin:0">No video numbers logged yet. They are read from YouTube Studio and added here, video by video, so episodes, Shorts, the commercial and the book ad can be compared.</p>';

  // Paid advertising, on its own
  drawSpots();
  $('#mrPaid').innerHTML = d.promos.map((p, i) => { const place = p.placement || PAID, amzAd = p.kind === 'amazon', subAd = p.kind === 'subscribers', rows = p.video_key ? d.videos.filter(v => v.video_key === p.video_key && v.placement === place) : [], v = rows[0] || {}, spent = v.spend_cents;
    const inWin = d.amz.filter(a => a.on > p.starts_on), a0 = [...d.amz].reverse().find(a => a.on <= p.starts_on) || d.amz[0], a1 = inWin[inWin.length - 1], need = Math.ceil((spent != null ? spent / 100 : p.budget_dollars) / (p.royalty_dollars || 8.99));
    const moved = a0 && a1 && a1 !== a0, dOrders = moved && a1.orders != null && a0.orders != null ? a1.orders - a0.orders : null;
    return `<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between;align-items:baseline"><h3 style="margin:0">${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}</a>` : esc(p.name)}</h3><button class="btn small ghost" type="button" data-mrpromo="${i}">Edit</button></div>
      <p class="muted" style="margin:8px 0 14px"><span class="badge">${esc(p.status || 'Not started')}</span> &nbsp; ${day(p.starts_on)} to ${day(p.ends_on)} &middot; Budget ${p.budget_note ? esc(p.budget_note) : money(Math.round(p.budget_dollars * 100)) + ' in all'} &middot; Goal: ${esc(p.goal || '')}${p.bookkeeping_note ? ` &middot; Bookkeeping note: ${esc(p.bookkeeping_note)}` : ''}<br>Audience chosen: ${p.audience ? esc(p.audience) : '<span class="muted">not logged yet</span>'}</p>
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${[kpi(spent != null ? money(spent) : '', 'Actual spend', `of ${money(Math.round(p.budget_dollars * 100))}`), kpi(show(v.impressions), 'Impressions'), ...(amzAd ? [kpi(show(v.link_clicks), 'Clicks'), kpi(spent != null && v.link_clicks ? money(Math.round(spent / v.link_clicks)) : '', 'Cost per click')]
          : [kpi(show(v.views), 'Views'), kpi(show(v.subs_gained), 'Subscribers gained'), subAd ? kpi(spent != null && v.subs_gained ? money(Math.round(spent / v.subs_gained)) : '', 'Cost per subscriber') : kpi(show(v.link_clicks), 'Website clicks'),
            ...(subAd ? [] : [kpi(spent != null && v.link_clicks ? money(Math.round(spent / v.link_clicks)) : '', 'Cost per click')]), kpi(v.avg_view_pct != null ? v.avg_view_pct + '%' : '', 'Average viewed')])].join('')}</div>
      ${amzAd ? `<p style="margin:14px 0 0"><strong>Orders and sales Amazon credits to this ad:</strong> ${v.note ? esc(v.note) : '<span class="muted">not logged yet. Amazon Ads reports these itself, so they are entered as Amazon shows them, never worked out.</span>'}</p>` : ''}
      <p style="margin:14px 0 0"><strong>Audience reached:</strong> ${p.demographics ? esc(p.demographics) : `<span class="muted">not logged yet (${amzAd ? 'Amazon' : 'YouTube'} shows this once the ad has run)</span>`}${v.captured_on ? ` <span class="muted">Numbers as of ${day(v.captured_on)}.</span>` : ''}</p>
      ${subAd ? '' : `      <p style="margin:10px 0 0"><strong>Amazon during the promotion:</strong> ${moved ? `orders ${show(a0.orders)} on ${day(a0.on)} to ${show(a1.orders)} on ${day(a1.on)}${dOrders != null ? ` (${dOrders >= 0 ? '+' : ''}${dOrders})` : ''}; Leadership Training ${show(a0.leadership_training, '#')} to ${show(a1.leadership_training, '#')}.` : '<span class="muted">no Amazon reading since the promotion started.</span>'}
        About <strong>${need}</strong> extra paperback sales at ${money(Math.round((p.royalty_dollars || 8.99) * 100))} each would cover the ${spent != null ? 'spend' : 'budget'}. Sales in these days are <strong>not</strong> all from the ad: ${amzAd ? 'only the orders Amazon credits to the ad, above, count as its own' : 'Amazon does not report which click became a sale'}, and LinkedIn, email and organic YouTube were running too.</p>`}
      ${p.assessment ? `<p style="margin:10px 0 0;white-space:pre-wrap"><strong>Final assessment:</strong> ${esc(p.assessment)}</p>` : '<p class="muted" style="margin:10px 0 0">The final assessment is added when the ad ends. No budget increase and no new paid ad without your approval.</p>'}</div>`; }).join('') + `<button class="btn small ghost" type="button" data-mrpromo="${d.promos.length}">Add a paid ad</button>`;

  // LinkedIn
  const lk = (k, l, sub) => { const [a, b] = pair(k); return kpi(a ? n(a.value) : '', l, a ? (b ? `${a.value - b.value >= 0 ? '+' : ''}${n(a.value - b.value)} since ${day(b.captured_on)}` : day(a.captured_on)) : sub || ''); };
  $('#mrLi').innerHTML = [lk('linkedin_followers', 'Followers'), lk('linkedin_impressions_7d', 'Post impressions, 7 days'), lk('linkedin_reach_7d', 'Members reached, 7 days'), lk('linkedin_profile_views_90d', 'Profile views', 'LinkedIn shows 90 days'), lk('linkedin_engagements_7d', 'Reactions, comments, reposts'), lk('linkedin_link_clicks_7d', 'Link clicks, 7 days'), lk('linkedin_inquiries', 'Speaking, consulting and corporate messages')].join('');
  const lp = d.posts.filter(p => p.impressions != null).map(p => ({ ...p, eng: (p.reactions || 0) + (p.comments || 0) + (p.shares || 0), rate: p.impressions ? ((p.reactions || 0) + (p.comments || 0) + (p.shares || 0)) / p.impressions * 100 : 0 })).sort((a, b) => b.rate - a.rate);
  const pending = d.posts.filter(p => p.status === 'posted' && p.impressions == null);
  $('#mrLiPosts').innerHTML = (lp.length ? tbl(['Post', 'Topic', 'Impressions', 'Reactions', 'Comments', 'Reposts', 'Link clicks', 'Engagement rate', ''], lp.map(p => `<tr><td><strong>${p.post_url ? `<a href="${esc(p.post_url)}" target="_blank" rel="noopener">${esc(p.title || 'Post')}</a>` : esc(p.title || 'Post')}</strong><br><span class="muted" style="font-size:12px">${day(p.scheduled_for)}</span></td><td>${esc(p.topic || '')}</td><td>${n(p.impressions)}</td><td>${show(p.reactions)}</td><td>${show(p.comments)}</td><td>${show(p.shares)}</td><td>${show(p.link_clicks)}</td><td><strong>${p.rate.toFixed(1)}%</strong></td><td><button class="btn small ghost" type="button" data-mrpost="${p.id}">Update</button></td></tr>`)) : '<p class="muted" style="margin:0">No post numbers logged yet. Once posts have numbers, they are ranked here by engagement rate so the strongest leadership topics show first.</p>')
    + (pending.length ? `<p class="muted" style="font-size:13px;margin:12px 0 0">Posted, numbers not read yet: ${pending.slice(0, 8).map(p => `<button class="btn small ghost" type="button" data-mrpost="${p.id}">${esc(p.title || day(p.scheduled_for))}</button>`).join(' ')}</p>` : '');

  // Email
  const confirmed = d.subs.filter(s => s.status === 'subscribed').length, ev = (e) => d.sev.filter(x => x.event === e).length;
  const mailClicks = d.site.filter(r => r.event === 'click' && r.source === 'email'), mc = (re) => mailClicks.filter(r => re.test(r.target || '')).reduce((s, r) => s + r.n, 0), mailVisits = d.site.filter(r => r.event === 'view' && r.source === 'email').reduce((s, r) => s + r.n, 0);
  $('#mrEmailK').innerHTML = [kpi(confirmed, 'Confirmed subscribers', `${d.subs.filter(s => s.status === 'pending').length} pending consent (never emailed)`), kpi(ev('unsubscribed'), 'Unsubscribed since Dec 19'), kpi(n(mailVisits), 'Website visits from email, 28 days', 'From tagged links'), kpi(n(mc(/amazon|kindle/)), 'Amazon link clicks from email'), kpi(n(mc(/youtube|bookad|commercial|podcast/)), 'YouTube and video clicks from email')].join('');
  $('#mrEmail').innerHTML = d.camps.length ? tbl(['Campaign', 'Sent', 'Recipients', 'Delivered', 'Bounced', 'Failed', 'Bounce rate', 'Spam complaints'], d.camps.map(c => { const log = d.elog.filter(l => l.campaign_id === c.id), k = (s) => log.filter(l => l.status === s).length, tot = log.length || c.sent_count || 0;
    return `<tr><td><strong>${esc(c.subject)}</strong></td><td style="white-space:nowrap">${day(c.sent_at)}</td><td>${n(tot)}</td><td>${log.length ? n(k('sent')) : none}</td><td>${k('bounced')}</td><td>${k('failed')}</td><td>${tot ? ((k('bounced') + k('failed')) / tot * 100).toFixed(1) + '%' : ''}</td><td>${k('complained')}</td></tr>`; })) : '<p class="muted" style="margin:0">No campaign email has been sent yet.</p>';

  // Website
  const from7 = addDays(t, -6), S = (f) => d.site.filter(f).reduce((s, r) => s + r.n, 0), grp = (rows, key) => Object.entries(rows.reduce((m, r) => { const k = r[key] || 'direct'; m[k] = (m[k] || 0) + r.n; return m; }, {})).sort((a, b) => b[1] - a[1]);
  const vw = d.site.filter(r => r.event === 'view'), clicks = d.site.filter(r => r.event === 'click'), v28 = S(r => r.event === 'view'), formCount = d.leads.filter(l => l.created_at.slice(0, 10) >= addDays(t, -28)).length;
  const kinds = (re) => d.leads.filter(l => re.test(l.kind)).length;
  $('#mrSiteK').innerHTML = d.site.length ? [kpi(n(S(r => r.event === 'view' && r.day >= from7)), 'Page visits, 7 days', `${n(v28)} in 28 days`), kpi(n(S(r => r.event === 'view' && r.is_new === true)), 'New visits, 28 days'), kpi(n(S(r => r.event === 'view' && r.is_new === false)), 'Returning visits, 28 days'),
    kpi(n(S(r => r.event === 'click' && /amazon|kindle/.test(r.target || ''))), 'Amazon button clicks, 28 days'), kpi(n(S(r => r.event === 'click' && /youtube|bookad|commercial|podcast/.test(r.target || ''))), 'YouTube clicks, 28 days'), kpi(n(S(r => r.event === 'play')), 'Video plays on the site, 28 days'),
    kpi(v28 ? (formCount / v28 * 100).toFixed(1) + '%' : '', 'Forms sent per 100 visits', `${formCount} forms in 28 days`)].join('') : '<div class="card"><p class="muted" style="margin:0">Website counting starts the day this goes live. Until then only Google search clicks (monthly) are available.</p></div>';
  $('#mrSiteT').innerHTML = d.site.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
    <div class="card"><h3 style="margin-top:0">Where visits came from</h3>${tbl(['Source', 'Visits'], grp(vw, 'source').slice(0, 10).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${n(v)}</td></tr>`))}</div>
    <div class="card"><h3 style="margin-top:0">Most visited pages</h3>${tbl(['Page', 'Visits'], grp(vw, 'page').slice(0, 10).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${n(v)}</td></tr>`))}</div>
    <div class="card"><h3 style="margin-top:0">Buttons and links clicked</h3>${tbl(['Clicked', 'From', 'Clicks'], Object.entries(clicks.reduce((m, r) => { const k = (r.target || '') + '|' + (r.source || 'direct'); m[k] = (m[k] || 0) + r.n; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `<tr><td>${esc(k.split('|')[0])}</td><td>${esc(k.split('|')[1])}</td><td>${n(v)}</td></tr>`)) || '<p class="muted">No clicks yet.</p>'}</div></div>` : '';
  $('#mrForms').innerHTML = tbl(['Since Dec 19', 'Count'], [['Leadership Reset downloads', kinds(/Leadership Reset/i)], ['Email registrations (newsletter sign-ups)', kinds(/Newsletter/i) + d.leads.filter(l => l.newsletter && !/Newsletter/i.test(l.kind)).length], ['Corporate and campaign inquiries', kinds(/2027 Inquiry|Booking/i)], ['Bulk order requests', d.bulk.length], ['Speaking inquiries', kinds(/speak|keynote/i)], ['Workshop inquiries', kinds(/workshop/i)], ['Coaching inquiries', kinds(/coach/i)], ['Podcast guest requests', kinds(/podcast/i)]].map(([a, b]) => `<tr><td>${a}</td><td><strong>${b}</strong></td></tr>`));

  // Pipeline
  const P = d.prospects, sum = (rows, f) => rows.reduce((s, p) => s + (p[f] || 0), 0);
  $('#mrPipe').innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap">${STAGES.map(([k, l], i) => `<div class="card" style="flex:1 1 92px;padding:14px 10px;text-align:center;margin:0"><div style="font-size:26px;font-family:var(--font-display)">${P.filter(p => p.status === k).length}</div><div class="muted" style="font-size:12px">${i + 1}. ${l}</div></div>`).join('')}</div>`;
  const closed = P.filter(p => ['declined', 'no_response', 'do_not_contact'].includes(p.status)).length, contacted = P.filter(p => p.contacted_on || ['contacted', 'replied', 'in_conversation', 'proposal', 'won', 'completed', 'declined', 'no_response'].includes(p.status)).length, responded = P.filter(p => ['replied', 'in_conversation', 'proposal', 'won', 'completed', 'declined'].includes(p.status)).length;
  $('#mrPipeNote').innerHTML = `<strong>${P.length}</strong> prospects in all. <strong>${contacted}</strong> contacted, <strong>${responded}</strong> responses, <strong>${P.filter(p => ['replied', 'in_conversation', 'proposal', 'won', 'completed'].includes(p.status)).length}</strong> positive, <strong>${P.filter(p => p.meeting_on).length}</strong> meetings scheduled, <strong>${closed}</strong> closed without a yes.
    <br><strong>Potential revenue</strong> (open stages, only where a real quote supports it): ${money(sum(P.filter(p => !['won', 'completed', 'declined', 'no_response', 'do_not_contact'].includes(p.status)), 'est_value_cents'))}. <strong>Confirmed engagements:</strong> ${P.filter(p => ['won', 'completed'].includes(p.status)).length}, worth ${money(sum(P.filter(p => ['won', 'completed'].includes(p.status)), 'est_value_cents'))}. <strong>Actual revenue received:</strong> ${money(sum(P, 'revenue_cents'))}.`;
  $('#mrPipeOpp').innerHTML = tbl(['Opportunity', 'Open', 'In conversation or proposal', 'Confirmed'], Object.entries(OPP).filter(([k]) => P.some(p => p.opportunity === k)).map(([k, l]) => { const r = P.filter(p => p.opportunity === k); return `<tr><td>${l}</td><td>${r.filter(p => ['research', 'review', 'approved', 'contacted', 'replied'].includes(p.status)).length}</td><td>${r.filter(p => ['in_conversation', 'proposal'].includes(p.status)).length}</td><td><strong>${r.filter(p => ['won', 'completed'].includes(p.status)).length}</strong></td></tr>`; }));

  // Money since the baseline day
  const inc = (re) => d.income.filter(i => re.test(i.category)).reduce((s, i) => s + i.amount_cents, 0), exp = (f) => d.expenses.filter(f).reduce((s, e) => s + e.amount_cents, 0);
  const web = d.orders.reduce((s, o) => s + o.amount_total_cents, 0), ads = exp(e => /advertis|marketing/i.test(e.category) || /ctc2027|bookad/i.test(e.notes || '')), soft = exp(e => /software|subscription/i.test(e.category) && !/ctc2027|bookad/i.test(e.notes || ''));
  const lines = [['Book royalties (Amazon and other stores)', inc(/royalt/i)], ['Website store sales (books, tools and courses)', web], ['Corporate bulk book sales', inc(/bulk/i)], ['Speaking', inc(/speak/i)], ['Workshops and training', inc(/workshop/i)], ['Coaching and consulting', inc(/coach|consult/i)]], total = lines.reduce((s, l) => s + l[1], 0);
  $('#mrMoney').innerHTML = tbl(['Since December 19, 2026', 'Amount'], [...lines.map(([l, v]) => `<tr><td>${l}</td><td>${money(v)}</td></tr>`), `<tr><td><strong>Revenue received</strong></td><td><strong>${money(total)}</strong></td></tr>`, `<tr><td>Marketing and advertising expenses</td><td>${money(ads)}</td></tr>`, `<tr><td>Software and subscriptions</td><td>${money(soft)}</td></tr>`, `<tr><td><strong>Net revenue</strong></td><td><strong>${money(total - ads - soft)}</strong></td></tr>`,
    `<tr><td>Return on marketing spend</td><td>${ads ? ((total - ads) / ads * 100).toFixed(0) + '% (all revenue against all marketing spend)' : 'No marketing spend recorded'}</td></tr>`]);

  // Monday reports
  const wk = d.notes.filter(x => x.kind === 'marketing_weekly');
  $('#mrWeekly').innerHTML = wk.length ? wk.map((r, i) => `<details class="card" style="margin-bottom:10px"${i ? '' : ' open'}><summary style="cursor:pointer"><strong>${day(r.report_date)}:</strong> ${esc(r.headline)}</summary><div style="white-space:pre-wrap;margin-top:12px">${esc(r.body || '')}</div></details>`).join('') : '<div class="card"><p class="muted" style="margin:0">The first Monday report will appear here.</p></div>';
  $('#mrLinks').innerHTML = tbl(['Share this link', 'Where', 'What it counts'], [['?to=amazon&s=linkedin', 'LinkedIn posts and first comments', 'Amazon clicks from LinkedIn'], ['?to=amazon&s=youtube', 'YouTube descriptions and pinned comments', 'Amazon clicks from YouTube'], ['?to=amazon&s=email', 'Emails', 'Amazon clicks from email'], ['?to=bookad&s=email', 'Emails', 'Book ad video clicks'], ['?to=commercial&s=email&c=ctc2027', 'Campaign emails (from Dec 30)', 'Commercial clicks'], ['?to=subscribe&s=email', 'Emails and signature', 'YouTube channel clicks'], ['?to=reset&s=linkedin&c=ctc2027', 'LinkedIn', 'Leadership Reset visits and downloads']]
    .map(([u, w2, c]) => `<tr><td><code style="font-size:13px">cutthecrapleadership.com/go.html${u}</code></td><td>${w2}</td><td class="muted">${c}</td></tr>`));
}

/* ---- Community Business Spotlights ---- */
const fromRef = (src, ref) => { const a = String(src || '').toLowerCase(), b = String(ref || '').toLowerCase(); return !!b && (a === b || a.startsWith(b + '-')); };
function drawSpots() {
  const d = st.d;
  const rows = d.spots.map((s, i) => {
    const visits = d.spotSite.filter(e => e.event === 'view' && fromRef(e.source, s.ref)).reduce((t, e) => t + (e.n || 0), 0);
    const ords = d.spotOrders.filter(o => (s.code && String(o.discount_code || '').toUpperCase() === String(s.code).toUpperCase()) || fromRef(o.referral_source, s.ref));
    const paid = ords.filter(o => o.status !== 'refunded'), cents = paid.reduce((t, o) => t + (o.amount_total_cents || 0), 0);
    const books = paid.reduce((t, o) => t + (o.order_items || []).filter(it => /cut the crap leadership/i.test(it.title || '')).length, 0);
    const c = s.status === 'Published' ? 'green' : s.status === 'Accepted' ? 'green' : s.status === 'Declined' ? 'red' : s.status === 'No response' ? 'gray' : (daysAgo(s.sent_on) > 14 ? 'yellow' : 'gray');
    return `<tr><td>${dot(c)}<strong>${esc(s.community)}</strong><div class="muted" style="font-size:12px">${esc(s.contact || '')}</div></td><td>${esc(s.status)}</td><td>${day(s.sent_on)}</td><td>${s.response_on ? day(s.response_on) : '<span class="muted">waiting</span>'}</td><td>${s.published_on ? day(s.published_on) : '<span class="muted">not yet</span>'}</td>
      <td>${s.code ? `<code>${esc(s.code)}</code>` : ''}</td><td>${n(visits) || 0}</td><td>${n(paid.length) || 0}${books ? `<div class="muted" style="font-size:12px">${books} book${books === 1 ? '' : 's'}</div>` : ''}</td><td>${money(cents)}</td>
      <td>${s.notes ? `<span class="muted" style="font-size:13px">${esc(s.notes)}</span>` : ''}</td><td><button class="btn small ghost" type="button" data-mrspot="${i}">Update</button></td></tr>`; });
  const tot = d.spots.length, pub = d.spots.filter(s => s.status === 'Published').length, wait = d.spots.filter(s => s.status === 'Sent, awaiting response').length, drafted = d.spots.filter(s => s.status === 'Drafted, not sent yet').length;
  $('#mrSpotK').innerHTML = [kpi(n(tot - drafted) || '0', 'Spotlights submitted', drafted ? `${drafted} more drafted, not sent` : ''), kpi(n(wait) || '0', 'Awaiting response'), kpi(n(pub) || '0', 'Published')].join('');
  $('#mrSpots').innerHTML = tbl(['Community', 'Status', 'Sent', 'Response', 'Published', 'Code', 'Website visits', 'Website orders', 'Paid', 'Notes', ''], rows) || '<p class="muted" style="margin:0">No spotlights yet.</p>';
}

/* ---- One small form for the three kinds of manual entry ---- */
const FORMS = {
  num: { title: 'Log a number', fields: [['metric', 'Which number', 'select', NUMS], ['value', 'Value', 'number'], ['captured_on', 'Date', 'date'], ['note', 'Note (where it came from)', 'text']] },
  vid: { title: 'Video numbers', fields: [['title', 'Video title', 'text'], ['video_key', 'YouTube id or short name', 'text'], ['category', 'Type', 'select', Object.entries(CAT)], ['placement', 'Where', 'select', ['YouTube (organic)', 'YouTube (paid promotion)', 'Amazon Sponsored Products', 'LinkedIn', 'Email', 'Website'].map(x => [x, x])], ['url', 'Link', 'text'], ['captured_on', 'Date', 'date'],
    ['views', 'Views', 'number'], ['watch_hours', 'Watch hours', 'number'], ['avg_view_pct', 'Average % viewed', 'number'], ['avg_view_secs', 'Average view (seconds)', 'number'], ['impressions', 'Impressions', 'number'], ['ctr_pct', 'Click-through rate %', 'number'], ['likes', 'Likes', 'number'], ['comments', 'Comments', 'number'], ['shares', 'Shares', 'number'], ['subs_gained', 'Subscribers gained', 'number'], ['link_clicks', 'Link clicks (if reported)', 'number'], ['spend_dollars', 'Amount charged (paid only)', 'number'], ['top_source', 'Top traffic sources', 'text'], ['note', 'Note', 'text']] },
  promo: { title: 'Paid promotion', fields: [['name', 'Name', 'text'], ['status', 'Approval status', 'select', ['Planned', 'Scheduled', 'Pending review', 'Approved and running', 'Paused', 'Not approved', 'Ended'].map(x => [x, x])], ['kind', 'Type of ad', 'select', [['book', 'YouTube ad for the book'], ['subscribers', 'YouTube ad for subscribers'], ['amazon', 'Amazon ad']]], ['starts_on', 'Starts', 'date'], ['ends_on', 'Ends', 'date'], ['budget_dollars', 'Total budget in dollars', 'number'], ['budget_note', 'Budget in words (optional)', 'text'], ['bookkeeping_note', 'Bookkeeping note', 'text'], ['royalty_dollars', 'Royalty per paperback', 'number'], ['video_key', 'YouTube id, or the short name used in Add Video Numbers', 'text'], ['url', 'Link', 'text'], ['goal', 'Goal', 'text'], ['audience', 'Audience chosen', 'text'], ['demographics', 'Audience reached (age, gender, place)', 'text'], ['assessment', 'Final assessment', 'text']] },
  spot: { title: 'Community Business Spotlight', fields: [['community', 'Community', 'text'], ['contact', 'Contact', 'text'], ['status', 'Status', 'select', SPOT_STATUS.map(x => [x, x])], ['sent_on', 'Sent', 'date'], ['response_on', 'Response date', 'date'], ['published_on', 'Publication date', 'date'], ['code', 'Discount code', 'text'], ['ref', 'Link ref (from the QR code)', 'text'], ['notes', 'Notes', 'text']] },
  post: { title: 'LinkedIn post numbers', fields: [['topic', 'Leadership topic', 'text'], ['post_url', 'Link to the post', 'text'], ['impressions', 'Impressions', 'number'], ['reactions', 'Reactions', 'number'], ['comments', 'Comments', 'number'], ['shares', 'Reposts', 'number'], ['link_clicks', 'Link clicks', 'number'], ['stats_on', 'Date read', 'date']] },
};
function openForm(kind, row = {}) {
  const f = FORMS[kind]; st.dlg = { kind, id: row.id || null };
  $('#mrDlgTitle').textContent = f.title + (kind === 'post' && row.title ? ': ' + row.title : '');
  $('#mrDlgBody').innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0 16px">${f.fields.map(([k, l, type, opts]) => { const v = k === 'spend_dollars' ? (row.spend_cents ? row.spend_cents / 100 : '') : k.endsWith('_on') ? (kind === 'spot' ? (row[k] || '') : (row[k] || today())) : (row[k] ?? '');
    return `<div><label for="mrf_${k}">${l}</label>${type === 'select' ? `<select id="mrf_${k}">${opts.map(([a, b]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select>` : `<input id="mrf_${k}" type="${type}"${type === 'number' ? ' step="any" min="0"' : ''} value="${esc(v)}">`}</div>`; }).join('')}</div>`;
  $('#mrDlg').showModal();
}
async function saveForm() {
  const { kind, id } = st.dlg, row = {};
  FORMS[kind].fields.forEach(([k, , type]) => { const v = $('#mrf_' + k).value.trim(); row[k] = v === '' ? null : type === 'number' ? Number(v) : v; });
  let r;
  if (kind === 'num') { if (row.value == null) { st.flash('Add the value.', 'error'); return; } r = await sb.from('business_metrics').insert(row); }
  else if (kind === 'vid') { if (!row.title || !row.video_key) { st.flash('Add the title and the id.', 'error'); return; } row.spend_cents = row.spend_dollars == null ? null : Math.round(row.spend_dollars * 100); delete row.spend_dollars; r = await sb.from('video_stats').upsert(row, { onConflict: 'video_key,placement,captured_on' }); }
  else if (kind === 'spot') { if (!row.community) { st.flash('Add the community.', 'error'); return; } Object.keys(row).forEach(k => { if (row[k] == null) row[k] = ''; });
    if (id == null) st.d.spots.push(row); else st.d.spots[id] = { ...st.d.spots[id], ...row }; r = await sb.from('settings').upsert({ key: SPOT_KEY, value: { list: st.d.spots } }); }
  else if (kind === 'promo') { st.d.promos[id] = { ...st.d.promos[id], ...row }; st.d.promos[id].key ||= 'ad-' + Date.now(); r = await sb.from('settings').upsert({ key: PROMO_KEY, value: { list: st.d.promos } }); }
  else r = await sb.from('social_posts').update(row).eq('id', id);
  if (r.error) { st.flash(esc(r.error.message), 'error'); return; }
  $('#mrDlg').close(); st.flash('Saved.'); await load(); draw();
}

export function initMarketing({ flash }) {
  st.flash = flash;
  $('#mrLogNum').onclick = () => openForm('num');
  $('#mrAddVid').onclick = () => openForm('vid');
  $('#mrAddSpot').onclick = () => { openForm('spot', { status: SPOT_STATUS[1], sent_on: today() }); st.dlg.id = null; };
  $('#mrDlgSave').onclick = saveForm;
  $('#mrDlgCancel').onclick = () => $('#mrDlg').close();
  $('#marketing').addEventListener('click', (e) => {
    const v = e.target.closest('[data-mrvid]'); if (v) { const r = st.d.videos.find(x => x.id === v.dataset.mrvid); return openForm('vid', { ...r, id: null, captured_on: today() }); }
    const p = e.target.closest('[data-mrpost]'); if (p) return openForm('post', st.d.posts.find(x => x.id === p.dataset.mrpost));
    const pr = e.target.closest('[data-mrpromo]'); if (pr) { openForm('promo', st.d.promos[pr.dataset.mrpromo]); st.dlg.id = Number(pr.dataset.mrpromo); return; }
    const sp = e.target.closest('[data-mrspot]'); if (sp) { openForm('spot', st.d.spots[sp.dataset.mrspot]); st.dlg.id = Number(sp.dataset.mrspot); return; }
    const go = e.target.closest('[data-mrgo]'); if (go) document.querySelector(`[data-tab="${go.dataset.mrgo}"]`).click();
  });
  return async () => { await load(); draw(); };
}
