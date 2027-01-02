/* Counts page visits, button clicks and video plays for the Business Portal's Marketing Results tab.
   No cookies, no visitor id, no names or emails. It records the page, what was clicked, and where the
   visit came from (for example LinkedIn, YouTube, email or Google). Browsers that ask not to be tracked are skipped. */
(function () {
  var a = window.ACADEMY_CONFIG || {};
  if (!a.supabaseUrl || !a.supabaseAnonKey || !window.fetch) return;
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl || /bot|crawl|spider|headless|preview/i.test(navigator.userAgent)) return;
  var clean = function (s, n) { return String(s || '').toLowerCase().replace(/[^a-z0-9_.\/-]+/g, '-').slice(0, n) || null; };
  var q = new URLSearchParams(location.search), src = q.get('utm_source') || q.get('s') || q.get('ref'), camp = q.get('utm_campaign') || q.get('c');
  if (!src) {
    var h = ''; try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (h && h !== location.hostname) src = /linkedin|lnkd/.test(h) ? 'linkedin' : /youtube|youtu\.be/.test(h) ? 'youtube' : /google\./.test(h) ? 'google' : /bing\./.test(h) ? 'bing' : /duckduckgo/.test(h) ? 'duckduckgo' : /facebook|fb\./.test(h) ? 'facebook' : /instagram/.test(h) ? 'instagram' : /mail\.|outlook|gmail/.test(h) ? 'email' : /amazon\./.test(h) ? 'amazon' : h.replace(/^www\./, '');
  }
  var isNew = null;
  try {
    if (src) { sessionStorage.setItem('ctc_src', src); if (camp) sessionStorage.setItem('ctc_camp', camp); }
    else { src = sessionStorage.getItem('ctc_src'); camp = camp || sessionStorage.getItem('ctc_camp'); }
    isNew = !localStorage.getItem('ctc_first'); if (isNew) localStorage.setItem('ctc_first', new Date().toISOString().slice(0, 10));
  } catch (e) {}
  var page = clean(location.pathname.replace(/index\.html$/, ''), 120) || '/';
  function send(event, target) {
    try {
      fetch(a.supabaseUrl + '/rest/v1/site_events', { method: 'POST', keepalive: true,
        headers: { apikey: a.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ event: event, page: page, target: target ? clean(target, 60) : null, source: clean(src || 'direct', 40), campaign: clean(camp, 40), is_new: isNew }) }).catch(function () {});
    } catch (e) {}
  }
  window.ctcTrack = send;
  if (!/\/go\.html$/.test(location.pathname)) send('view');
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href]'); if (!l) return;
    var u = l.href, t = null;
    if (/amazon\.com\/dp\/B0HV61H2VM/i.test(u) || l.dataset.key === 'kindle') t = 'kindle';
    else if (/amazon\.|a\.co\//i.test(u)) t = /author|\/stores\//i.test(u) ? 'amazon_author_page' : 'amazon_paperback';
    else if (/youtube\.com|youtu\.be/i.test(u)) t = 'youtube';
    else if (/linkedin\.com/i.test(u)) t = 'linkedin';
    else if (/\/academy\/store/i.test(u)) t = 'store';
    else if (/fourthwall\.com/i.test(u)) t = 'shop_' + (l.dataset.shop || 'merch');
    else if (/\/downloads\//i.test(u)) t = 'download_' + u.split('/').pop().split(/[?#]/)[0];
    else if (/barnesandnoble|bookshop\.org|play\.google|books\.apple|books2read/i.test(u)) t = 'other_bookstore';
    if (t) send('click', t);
  }, true);
  document.addEventListener('play', function (e) {
    var v = e.target; if (!v || v.tagName !== 'VIDEO' || v.dataset.ctcPlayed) return;
    v.dataset.ctcPlayed = '1'; send('play', (v.currentSrc || v.src || 'video').split('/').pop().split(/[?#]/)[0]);
  }, true);
})();
