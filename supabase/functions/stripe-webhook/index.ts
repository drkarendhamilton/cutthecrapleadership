// Receives Stripe events. Access is granted ONLY here, after Stripe's
// signature is verified, so no one can unlock a course by faking a page.
// Deploy: supabase functions deploy stripe-webhook --no-verify-jwt
// Secrets: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
// In Stripe > Developers > Webhooks, send: checkout.session.completed,
// charge.refunded, customer.subscription.deleted
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2025-02-24.acacia" });
const db = createClient(Deno.env.get("SUPABASE_URL")!, (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!);

async function userIdFor(email: string, name?: string | null): Promise<string> {
  const { data: prof } = await db.from("profiles").select("id").ilike("email", email).maybeSingle();
  if (prof) return prof.id;
  // Guest checkout: create the account and send a sign-in link.
  const { data, error } = await db.auth.admin.inviteUserByEmail(email, { data: { full_name: name ?? "" }, redirectTo: `${Deno.env.get("SITE_URL") ?? "https://cutthecrapleadership.com"}/academy/reset.html` });
  if (error || !data.user) throw new Error("Could not create account: " + error?.message);
  return data.user.id;
}

async function grantAll(userId: string, productIds: string[], orderId: string, source = "purchase") {
  const { data: grants } = await db.from("product_grants").select("granted_product_id").in("product_id", productIds);
  const all = new Set([...productIds, ...(grants ?? []).map((g) => g.granted_product_id)]);
  const rows = [...all].map((product_id) => ({ user_id: userId, product_id, source, order_id: orderId, active: true }));
  // A membership must never take over something the customer bought outright:
  // if they already own an item, the membership leaves that row alone, so
  // cancelling the membership can't remove a purchase.
  const { error } = await db.from("entitlements").upsert(rows,
    { onConflict: "user_id,product_id", ignoreDuplicates: source === "membership" });
  if (error) throw error;
  // Re-joining members: switch their earlier membership access back on.
  if (source === "membership") {
    const { error: re } = await db.from("entitlements").update({ active: true, order_id: orderId })
      .eq("user_id", userId).eq("source", "membership").in("product_id", [...all]);
    if (re) throw re;
  }
}

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(raw, sig!, Deno.env.get("STRIPE_WEBHOOK_SECRET")!);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  // Idempotency: Stripe may send the same event more than once.
  const { error: dup } = await db.from("stripe_events").insert({ id: event.id, type: event.type });
  if (dup) return new Response("Already processed", { status: 200 });

  try {
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      if (s.payment_status !== "paid") return new Response("Not paid yet", { status: 200 });
      const email = s.customer_details?.email ?? s.customer_email!;
      const userId = s.metadata?.user_id || await userIdFor(email, s.customer_details?.name);
      const productIds = (s.metadata?.product_ids ?? "").split(",").filter(Boolean);
      const items = await stripe.checkout.sessions.listLineItems(s.id, { limit: 20 });

      const { data: order, error } = await db.from("orders").insert({
        user_id: userId, email, status: "paid",
        amount_total_cents: s.amount_total ?? 0, currency: s.currency ?? "usd",
        stripe_session_id: s.id, stripe_payment_intent: (s.payment_intent as string) ?? null,
        discount_code: s.metadata?.discount_code || null, referral_source: s.metadata?.referral || null,
        livemode: event.livemode, paid_at: new Date().toISOString(),
      }).select("id").single();
      if (error) throw error;

      await db.from("order_items").insert(items.data.map((li, i) => ({
        order_id: order.id, product_id: productIds[i] ?? null,
        title: li.description ?? "Item", unit_cents: li.price?.unit_amount ?? 0, quantity: li.quantity ?? 1,
      })));
      await grantAll(userId, productIds, order.id, s.mode === "subscription" ? "membership" : "purchase");
      // Three-Course Bundle: unlock the three courses the buyer picked.
      const bundle = (s.metadata?.bundle_choices ?? "").split(",").filter(Boolean);
      if (bundle.length) await grantAll(userId, bundle, order.id, "bundle");

      if (s.metadata?.discount_code) {
        const { data: dc } = await db.from("discount_codes").select("id, times_used").ilike("code", s.metadata.discount_code).maybeSingle();
        if (dc) await db.from("discount_codes").update({ times_used: dc.times_used + 1 }).eq("id", dc.id);
      }
      await db.from("audit_log").insert({ action: "order.paid", detail: { order_id: order.id, email, livemode: event.livemode } });
      // Branded "your access is ready" email (never blocks the order if email is down).
      const key = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!;
      await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/email`, { method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "order", order_id: order.id }) }).catch((e) => console.error("order email", e));
    }

    if (event.type === "charge.refunded") {
      const c = event.data.object as Stripe.Charge;
      const full = c.amount_refunded >= c.amount;
      const { data: order } = await db.from("orders")
        .update({ status: full ? "refunded" : "partially_refunded" })
        .eq("stripe_payment_intent", c.payment_intent as string).select("id").maybeSingle();
      if (order && full) await db.from("entitlements").update({ active: false }).eq("order_id", order.id);
      await db.from("audit_log").insert({ action: "order.refunded", detail: { order_id: order?.id, full } });
    }

    if (event.type === "customer.subscription.deleted") {
      // Membership ended: switch off membership access for that customer.
      const sub = event.data.object as Stripe.Subscription;
      const cust = await stripe.customers.retrieve(sub.customer as string) as Stripe.Customer;
      if (cust.email) {
        const { data: prof } = await db.from("profiles").select("id").ilike("email", cust.email).maybeSingle();
        if (prof) await db.from("entitlements").update({ active: false }).eq("user_id", prof.id).eq("source", "membership");
      }
    }
  } catch (e) {
    // Let Stripe retry: remove the idempotency marker.
    await db.from("stripe_events").delete().eq("id", event.id);
    console.error(e);
    return new Response("Error", { status: 500 });
  }
  return new Response("ok", { status: 200 });
});
