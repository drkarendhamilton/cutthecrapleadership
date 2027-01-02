// Private client pages (cutthecrapleadership.com/client.html?t=token): read the proposal, sign, pay by card.
//   get   public (token) – what the client may see
//   sign  public (token) – typed signature on the exact version shown (rev must match)
//   pay   public (token) – Stripe Checkout for the deposit, then the balance. Amounts always come from the database.
//   send  admin          – emails the client their private link (Karen presses Send in the Portal)
// Payments are recorded by stripe-webhook. Deploy with JWT verification OFF.
// Secrets: STRIPE_SECRET_KEY, SITE_URL
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2025-02-24.acacia" });
const SITE = Deno.env.get("SITE_URL") ?? "https://cutthecrapleadership.com";
const SERVICE = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!;
const db = createClient(Deno.env.get("SUPABASE_URL")!, SERVICE);
const cors = {
  "Access-Control-Allow-Origin": SITE,
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

// deno-lint-ignore no-explicit-any
type Deal = Record<string, any>;
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" });
const dueNow = (d: Deal) => d.paid_cents >= d.total_cents ? 0 : d.paid_cents > 0 ? d.total_cents - d.paid_cents : d.deposit_cents;
// Only what the client needs. Never the lead, the IP address or the Stripe session.
const view = (d: Deal) => ({
  rev: d.rev, client_name: d.client_name, client_email: d.client_email, organization: d.organization, client_address: d.client_address,
  intro: d.intro, event_on: d.event_on, event_details: d.event_details, items: d.items, discount_cents: d.discount_cents, mission: d.mission,
  travel_cents: d.travel_cents, total_cents: d.total_cents, deposit_cents: d.deposit_cents, valid_until: d.valid_until, terms: d.terms,
  status: d.status, sent_at: d.sent_at, signed_name: d.signed_name, signed_title: d.signed_title, signed_at: d.signed_at,
  paid_cents: d.paid_cents, due_cents: dueNow(d), expired: d.status === "sent" && d.valid_until < today(),
});
async function mail(deal_id: string, type: string) {
  const r = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/email`, { method: "POST",
    headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" }, body: JSON.stringify({ action: "deal_email", deal_id, type }) });
  const j = await r.json().catch(() => ({}));
  return r.ok && j.ok === true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const b = await req.json().catch(() => ({}));

    if (b.action === "send") {
      const { data: u } = await db.auth.getUser(req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "");
      const { data: p } = u?.user ? await db.from("profiles").select("role").eq("id", u.user.id).maybeSingle() : { data: null };
      if (p?.role !== "admin") return json({ error: "forbidden" }, 403);
      const { data: d } = await db.from("client_deals").select("*").eq("id", String(b.id ?? "")).maybeSingle();
      if (!d) return json({ error: "Proposal not found." }, 404);
      if (!["draft", "sent"].includes(d.status)) return json({ error: "This one is already signed or cancelled." }, 400);
      if (d.valid_until < today()) return json({ error: "The 'good until' date has passed. Change it and save first." }, 400);
      if (!d.items?.length || d.total_cents < 50) return json({ error: "Add at least one service with a price first." }, 400);
      if (/\[[^\]]+\]/.test(d.intro ?? "")) return json({ error: "Your note still has a [blank] to fill in." }, 400);
      await db.from("client_deals").update({ status: "sent", sent_at: new Date().toISOString() }).eq("id", d.id);
      if (!(await mail(d.id, "sent"))) {
        await db.from("client_deals").update({ status: d.status, sent_at: d.sent_at }).eq("id", d.id);
        return json({ error: "The email could not be sent, so nothing changed. Try again in a minute." }, 502);
      }
      if (d.lead_id) await db.from("leads").update({ status: "proposal", proposal_on: today(), followups: 0, last_followup_on: null }).eq("id", d.lead_id).in("status", ["new", "contacted", "proposal"]);
      return json({ ok: true });
    }

    if (!/^[0-9a-f]{32}$/.test(String(b.token ?? ""))) return json({ error: "This link isn't complete. Please use the link in your email." }, 404);
    const { data: d } = await db.from("client_deals").select("*").eq("token", b.token).maybeSingle();
    if (!d || d.status === "draft" || d.status === "cancelled") return json({ error: "This page isn't available. Please reply to our email and we'll help you." }, 404);

    if (b.action === "get") return json(view(d));

    if (b.action === "sign") {
      const name = String(b.name ?? "").trim().slice(0, 120), title = String(b.title ?? "").trim().slice(0, 120);
      if (d.signed_at) return json(view(d));
      if (d.valid_until < today()) return json({ error: "This proposal has expired. Reply to our email and we'll send a fresh one." }, 400);
      if (name.length < 3 || b.agree !== true) return json({ error: "Please type your full name and check the box to sign." }, 400);
      const { data: done } = await db.from("client_deals").update({ status: "signed", signed_name: name, signed_title: title || null, signed_at: new Date().toISOString(),
        signed_ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim().slice(0, 60) || null })
        .eq("id", d.id).eq("status", "sent").eq("rev", Number(b.rev)).is("signed_at", null).select("*").maybeSingle();
      if (!done) return json({ error: "This proposal was just updated. Please refresh the page and read it again before you sign." }, 409);
      if (d.lead_id) await db.from("leads").update({ status: "booked", ...(d.event_on ? { event_on: d.event_on } : {}) }).eq("id", d.lead_id);
      await mail(d.id, "signed").catch(() => false);
      return json(view(done));
    }

    if (b.action === "pay") {
      if (!d.signed_at) return json({ error: "Please sign first, then pay." }, 400);
      const due = dueNow(d);
      if (due < 50) return json({ error: "There is nothing left to pay. Thank you!" }, 400);
      // Only one open checkout at a time, so two open tabs can't pay twice.
      if (d.checkout_session) {
        const old = await stripe.checkout.sessions.retrieve(d.checkout_session).catch(() => null);
        if (old?.status === "complete") {
          const { data: seen } = await db.from("client_payments").select("session_id").eq("session_id", old.id).maybeSingle();
          if (!seen) return json({ error: "Your last payment is still being recorded. Please refresh in a minute." }, 409);
        }
        if (old?.status === "open") await stripe.checkout.sessions.expire(old.id);
      }
      const what = d.items.map((i: Deal) => i.label).join(", ").slice(0, 200);
      const part = d.paid_cents > 0 ? "Balance" : due < d.total_cents ? "Deposit" : "Payment in full";
      const s = await stripe.checkout.sessions.create({
        mode: "payment", customer_email: d.client_email, payment_method_types: ["card"], billing_address_collection: "required",
        line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: due, product_data: { name: `${part}: ${what}`.slice(0, 250) } } }],
        metadata: { deal_id: d.id, part }, payment_intent_data: { description: `${part}: ${d.organization || d.client_name}`.slice(0, 250), metadata: { deal_id: d.id } },
        success_url: `${SITE}/client.html?t=${d.token}&paid=1`, cancel_url: `${SITE}/client.html?t=${d.token}`,
      });
      // If another tab got here first, close this one.
      let q = db.from("client_deals").update({ checkout_session: s.id }).eq("id", d.id).eq("paid_cents", d.paid_cents);
      q = d.checkout_session ? q.eq("checkout_session", d.checkout_session) : q.is("checkout_session", null);
      const { data: won } = await q.select("id").maybeSingle();
      if (!won) { await stripe.checkout.sessions.expire(s.id).catch(() => {}); return json({ error: "A payment page is already open. Please refresh and try again." }, 409); }
      return json({ url: s.url });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Please try again, or reply to our email." }, 500);
  }
});
