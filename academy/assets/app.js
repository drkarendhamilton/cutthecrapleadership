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
