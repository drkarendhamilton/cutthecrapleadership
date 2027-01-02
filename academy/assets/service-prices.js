/* The one price list for speaking, workshops and coaching (settings key "service_prices").
   Change a price once in Portal > Sales > Prices: the automatic inquiry email, the Sales drafts,
   the team quote and every new proposal all read it from here. Prices never appear on the public site. */
import { sb } from './app.js?v=20261204';
export const GROUPS = { speaking: 'Speaking', workshops: 'Workshops and retreats', coaching: 'Coaching' };
export const usd = (c) => '$' + ((c || 0) / 100).toLocaleString('en-US', c % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {});
export async function loadPrices() {
  const { data, error } = await sb.from('settings').select('value').eq('key', 'service_prices').maybeSingle();
  if (error) throw error;
  return data?.value || { items: [], deposit_pct: 50, mission_pct: 15 };
}
/* Coaching is paid in full before it starts. Everything else is a deposit now and the balance later. */
export function totals(items, { mission = false, travel = 0, P = {} } = {}) {
  const sum = (xs) => xs.reduce((t, i) => t + Math.round((i.qty || 0) * (i.unit_cents || 0)), 0);
  const sub = sum(items), coach = sum(items.filter((i) => i.group === 'coaching'));
  const off = (c) => mission ? Math.round(c * (P.mission_pct ?? 15) / 100) : 0;
  const discount = off(sub), total = sub - discount + travel, coachNet = coach - off(coach);
  return { subtotal: sub, discount, total, deposit: Math.min(total, coachNet + Math.round((total - coachNet) * (P.deposit_pct ?? 50) / 100)) };
}
