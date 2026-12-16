/* Shared Academy helpers: connection, sign-in guard, theme, formatting.
   Loads supabase-js from jsDelivr. If the database isn't connected yet,
   pages show an honest "not connected" notice instead of sample data. */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const cfg = window.ACADEMY_CONFIG || {};
export const connected = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
export const sb = connected ? createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
export const fnUrl = (name) => `${cfg.supabaseUrl}/functions/v1/${name}`;

export const money = (cents, cur = 'usd') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: cur.toUpperCase() }).format((cents || 0) / 100);
export const date = (d) => d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, el = document) => el.querySelector(sel);

export function notConnected(target) {
  target.innerHTML = `<div class="notice">The Academy database isn't connected yet. Once the Supabase project is
  created and its address is added to <code>academy/config.js</code>, this page will show live information.
  No sample or made-up data is shown in the meantime.</div>`;
}

/* Require a signed-in user (and optionally the admin role). Returns {user, profile}. */
export async function requireUser({ admin = false } = {}) {
  if (!connected) return null;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) { location.href = (admin ? '../' : '') + 'login.html?next=' + encodeURIComponent(location.pathname); return null; }
  const { data: profile } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  if (admin && profile?.role !== 'admin') { location.href = (admin ? '../' : '') + 'dashboard.html'; return null; }
  return { user: session.user, profile };
}

export async function signOut() { if (sb) await sb.auth.signOut(); location.href = location.pathname.includes('/admin/') ? '../login.html' : 'login.html'; }

/* Light / dark theme, remembered per browser. */
export function initTheme(btn) {
  let t = 'light';
  try { t = localStorage.getItem('ctc-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch {}
  document.documentElement.dataset.theme = t;
  btn?.addEventListener('click', () => {
    t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('ctc-theme', t); } catch {}
  });
}

/* Collapsible sidebar (desktop) / slide-out (mobile). */
export function initShell() {
  const shell = $('.shell'); if (!shell) return;
  const side = shell.querySelector('.side');
  // Phones and narrow windows: the menu slides over the page. Tap outside it, the X, a link or Escape to close.
  const scrim = document.createElement('div'); scrim.className = 'side-scrim'; shell.appendChild(scrim);
  const close = () => shell.classList.remove('mobile-open');
  if (side && !side.querySelector('.side-close')) {
    side.insertAdjacentHTML('afterbegin', '<button class="side-close" type="button" aria-label="Close menu">&times;</button>');
    side.querySelector('.side-close').addEventListener('click', close);
  }
  scrim.addEventListener('click', close);
  side?.addEventListener('click', (e) => { if (e.target.closest('a, button.navlink')) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $('#toggleSide')?.addEventListener('click', () => {
    if (matchMedia('(max-width: 820px)').matches) shell.classList.toggle('mobile-open');
    else shell.classList.toggle('collapsed');
  });
}

/* ---------- Academy protection: Terms of Use + one device at a time ----------
   Call academyGuard(me) on Academy pages after requireUser(). Admins are never limited.
   1. Students agree to the Academy Terms of Use once (kept on their profile).
   2. Each account holds one "seat": the newest sign-in that opened the Academy. When the
      account is opened on another device, this page pauses its videos and signs out here. */
export const TERMS_VERSION = '2026-12-16';
const deviceLabel = () => {
  const ua = navigator.userAgent;
  const os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux' : 'Other';
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  return `${br} on ${os}`;
};
function blocker(html) {
  document.querySelectorAll('video').forEach(v => { try { v.pause(); v.removeAttribute('src'); v.load(); } catch {} });
  document.getElementById('ctcGuard')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div id="ctcGuard" role="dialog" aria-modal="true" style="position:fixed;inset:0;z-index:1000;background:rgba(42,33,27,.55);display:grid;place-items:center;padding:20px"><div class="card" style="max-width:560px;width:100%;max-height:90vh;overflow:auto">${html}</div></div>`);
  return document.getElementById('ctcGuard');
}
async function bumped() {
  const box = blocker(`<p class="eyebrow">Signed in somewhere else</p><h3 style="margin-top:4px">Your account was just opened on another device.</h3>
    <p>Academy accounts are for one person, on one device at a time, so we signed you out here. If that was you, sign in again to keep going on this device. If it wasn't you, sign in and change your password right away.</p>
    <a class="btn" href="${location.pathname.includes('/admin/') ? '../' : ''}login.html?bumped=1&next=${encodeURIComponent(location.pathname + location.search)}">Sign In Again</a>`);
  box.querySelector('a').focus();
  try { await sb.auth.signOut({ scope: 'local' }); } catch {}
}
function askTerms() {
  return new Promise((resolve) => {
    const box = blocker(`<p class="eyebrow">Before you begin</p><h3 style="margin-top:4px">The Academy Terms of Use</h3>
      <p>Your Academy access is for you. Please read the <a href="terms.html" target="_blank" rel="noopener">Terms of Use</a>. In short:</p>
      <ul style="margin:0 0 14px 18px;line-height:1.6"><li>Your login is yours alone. Don't share your password or account.</li><li>Your account works on one device at a time.</li><li>Lesson videos and materials are for your own learning. Don't download, record, copy or share them.</li><li>Your certificate shows your own name and the date you finished, and can't be edited.</li><li>Courses are leadership education, not professional advice or a diagnosis, and results aren't guaranteed.</li></ul>
      <label style="display:flex;gap:10px;align-items:flex-start;text-transform:none;letter-spacing:0;font-size:15px;cursor:pointer"><input type="checkbox" id="ctcAgree" style="width:auto;margin-top:4px"> <span>I have read and agree to the Academy Terms of Use.</span></label>
      <button class="btn" id="ctcAgreeBtn" style="margin-top:16px" disabled>Agree and Continue</button>`);
    const cb = box.querySelector('#ctcAgree'), btn = box.querySelector('#ctcAgreeBtn');
    cb.onchange = () => btn.disabled = !cb.checked;
    btn.onclick = async () => { btn.disabled = true; await sb.rpc('accept_academy_terms', { p_version: TERMS_VERSION }); box.remove(); resolve(); };
    cb.focus();
  });
}
export async function academyGuard(me) {
  if (!connected || !me || me.profile?.role === 'admin') return;
  const { data: r } = await sb.rpc('claim_academy_seat', { p_device: deviceLabel() });
  if (r === 'replaced') { await bumped(); return new Promise(() => {}); }
  if (me.profile?.academy_terms_version !== TERMS_VERSION) {
    if (me.user.user_metadata?.academy_terms === TERMS_VERSION) await sb.rpc('accept_academy_terms', { p_version: TERMS_VERSION });
    else await askTerms();
  }
  let busy = false;
  const check = async () => {
    if (busy || document.getElementById('ctcGuard')) return; busy = true;
    const { data: ok, error } = await sb.rpc('academy_seat_ok'); busy = false;
    if (!error && ok === false) bumped();
  };
  setInterval(check, 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
}
