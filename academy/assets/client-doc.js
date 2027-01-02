/* Draws a proposal and its agreement. The Portal preview and the client's private page both use this,
   so what Karen checks is exactly what the client sees. */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = (c) => '$' + ((c || 0) / 100).toLocaleString('en-US', c % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
const day = (d) => d ? new Date(String(d).length === 10 ? d + 'T12:00' : d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
const inline = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
export function agreementHtml(md) {
  let out = '', list = false;
  for (const block of String(md || '').split(/\n/)) {
    const l = block.trim(), li = l.startsWith('- ');
    if (list && !li) { out += '</ul>'; list = false; }
    if (!l) continue;
    if (li) { if (!list) { out += '<ul>'; list = true; } out += `<li>${inline(l.slice(2))}</li>`; }
    else out += l.startsWith('## ') ? `<h3>${inline(l.slice(3))}</h3>` : `<p>${inline(l)}</p>`;
  }
  return out + (list ? '</ul>' : '');
}
export const docCss = `
  .pdoc { background: #fff; color: #3b302a; max-width: 820px; margin: 0 auto; padding: 56px 60px; box-shadow: 0 26px 50px rgba(74,48,26,.12); font: 300 16px/1.7 'Jost', system-ui, sans-serif; }
  .pdoc .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; border-bottom: 2px solid #c49a5e; padding-bottom: 22px; }
  .pdoc .top img { height: 60px; width: auto; } .pdoc .top div { text-align: right; font-size: 14px; }
  .pdoc h1, .pdoc h2, .pdoc h3 { font-family: 'Cormorant Garamond', Georgia, serif; font-weight: 500; color: #2a211b; line-height: 1.12; }
  .pdoc h1 { font-size: clamp(36px, 6vw, 52px); margin: 38px 0 6px; } .pdoc h2 { font-size: 32px; margin: 46px 0 12px; } .pdoc h3 { font-size: 22px; margin: 26px 0 6px; }
  .pdoc .eb { font: 500 12px 'Jost', sans-serif; letter-spacing: .24em; text-transform: uppercase; color: #8a5a31; }
  .pdoc p { margin: 0 0 12px; white-space: pre-line; } .pdoc ul { margin: 0 0 12px 20px; padding: 0; } .pdoc li { margin: 0 0 8px; }
  .pdoc strong { font-weight: 500; }
  .pdoc .item { display: flex; justify-content: space-between; gap: 20px; padding: 16px 0; border-bottom: 1px solid rgba(122,92,64,.18); } .pdoc .item b { font-weight: 500; display: block; color: #2a211b; }
  .pdoc .item small { font-size: 14px; color: #6b5d52; } .pdoc .item span:last-child { white-space: nowrap; }
  .pdoc .sum { margin: 16px 0 0 auto; max-width: 340px; } .pdoc .sum div { display: flex; justify-content: space-between; gap: 20px; padding: 5px 0; }
  .pdoc .sum .g { border-top: 2px solid #c49a5e; margin-top: 6px; padding-top: 10px; font: 500 28px 'Cormorant Garamond', serif; color: #2a211b; }
  .pdoc .box { background: #f9ebe8; border: 1px solid #efd3ce; padding: 20px 24px; margin: 26px 0 0; } .pdoc .box p:last-child { margin: 0; }
  .pdoc .terms { font-size: 15px; } .pdoc .sig { display: grid; grid-template-columns: 1fr 1fr; gap: 34px; margin-top: 34px; }
  .pdoc .sig > div { border-top: 1px solid #dcc3a6; padding-top: 10px; font-size: 14px; } .pdoc .sig .ink { height: 76px; display: flex; align-items: flex-end; margin: -86px 0 10px; }
  .pdoc .sig { padding-top: 70px; } .pdoc .sig .ink img { max-height: 72px; width: auto; } .pdoc .sig .ink span { font: italic 500 32px/1.1 'Cormorant Garamond', serif; color: #2a211b; }
  @media (max-width: 640px) { .pdoc { padding: 30px 22px; } .pdoc .top img { height: 44px; } .pdoc .top div { font-size: 13px; } .pdoc .sig { grid-template-columns: 1fr; row-gap: 104px; } }
  @media print { .pdoc { box-shadow: none; padding: 0; max-width: none; } .pdoc h3, .pdoc .item, .pdoc .sig { break-inside: avoid; } .pdoc h3 { break-after: avoid; } }`;
export function proposalHtml(d, root = '') {
  const full = d.deposit_cents >= d.total_cents;
  const sub = d.items.reduce((t, i) => t + Math.round(i.qty * i.unit_cents), 0);
  return `<div class="top"><img src="${root}logo-flat.png" alt="Cut the CRAP Leadership&trade;"><div>${day(d.sent_at || new Date().toISOString())}<br>Good through ${day(d.valid_until)}</div></div>
    <h1>Your proposal</h1>
    <p>Prepared for <strong>${esc(d.client_name)}</strong>${d.organization ? `, ${esc(d.organization)}` : ''}</p>
    ${d.intro ? `<p>${esc(d.intro)}</p>` : ''}
    <h2>What&rsquo;s included</h2>
    ${d.items.map((i) => `<div class="item"><span><b>${esc(i.label)}</b><small>${esc(i.note || '')}${i.qty !== 1 ? `${i.note ? '. ' : ''}${i.qty} at ${usd(i.unit_cents)} each` : ''}</small></span><span>${usd(Math.round(i.qty * i.unit_cents))}</span></div>`).join('')}
    <div class="sum">${d.discount_cents || d.travel_cents ? `<div><span>Services</span><span>${usd(sub)}</span></div>` : ''}${d.discount_cents ? `<div><span>Mission discount</span><span>&minus;${usd(d.discount_cents)}</span></div>` : ''}${d.travel_cents ? `<div><span>Travel</span><span>${usd(d.travel_cents)}</span></div>` : ''}
      <div class="g"><span>Total</span><span>${usd(d.total_cents)}</span></div></div>
    ${d.event_on || d.event_details ? `<h2>Date and details</h2><p>${d.event_on ? `<strong>${day(d.event_on)}</strong>\n` : ''}${esc(d.event_details || '')}</p>` : ''}
    <div class="box"><p class="eb">How to say yes</p><p>${full ? `Sign the agreement below, then pay ${usd(d.total_cents)} by card.` : `Sign the agreement below, then pay your ${usd(d.deposit_cents)} deposit by card to hold the date. The balance of ${usd(d.total_cents - d.deposit_cents)} is due on or before the day of your first session.`}</p></div>
    <h2 id="agreement">Client Services Agreement</h2><div class="terms">${agreementHtml(d.terms)}</div>
    <div class="sig"><div><div class="ink"><img src="${root}academy/assets/signature.png" alt="Signature of Dr. Karen Hamilton"></div>Dr. Karen Hamilton<br>Cut the Crap Leadership</div>
      <div><div class="ink">${d.signed_name ? `<span>${esc(d.signed_name)}</span>` : ''}</div>${d.signed_name ? `${esc(d.signed_name)}${d.signed_title ? ', ' + esc(d.signed_title) : ''}<br>Signed electronically ${new Date(d.signed_at).toLocaleString('en-US', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Chicago' })} Central` : `${esc(d.organization || d.client_name)}<br>Not signed yet`}</div></div>`;
}
export { esc, usd, day };
