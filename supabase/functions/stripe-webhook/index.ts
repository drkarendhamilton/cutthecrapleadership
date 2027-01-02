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
  // Guest checkout: create the account WITHOUT sending any email, so a paid
  // order can never be lost because email is down. The "access is ready" email
  // (sent afterwards by the email function) carries the set-your-password link.
  const { data, error } = await db.auth.admin.createUser({ email, email_confirm: true, user_metadata: { full_name: name ?? "" } });
  if (data?.user) return data.user.id;
  // Already has a sign-in but no profile row: find it.
  for (let page = 1; page <= 20; page++) {
    const { data: list } = await db.auth.admin.listUsers({ page, perPage: 200 });
    const u = list?.users?.find((x) => (x.email ?? "").toLowerCase() === email.toLowerCase());
    if (u) return u.id;
    if (!list || list.users.length < 200) break;
  }
  throw new Error("Could not create account: " + error?.message);
}

// Tell Karen right away when a paid order could not be finished.
async function alertKaren(detail: Record<string, unknown>) {
  // Stripe retries for days: alert once per checkout, not on every retry.
  const { data: seen } = await db.from("audit_log").select("id").eq("action", "order.failed")
    .eq("detail->>stripe_session_id", String(detail.stripe_session_id)).limit(1);
  if (seen?.length) return;
  await db.from("audit_log").insert({ action: "order.failed", detail }).then(() => {}, () => {});
  const key = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!;
  await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/email`, { method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "order_problem", detail }) }).catch((e) => console.error("alert", e));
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

async function recordClientPayment(s: Stripe.Checkout.Session, email: string, livemode: boolean) {
  const dealId = s.metadata!.deal_id, amount = s.amount_total ?? 0, addr = s.customer_details?.address;
  // Every step can run again safely if Stripe sends this twice.
  const { error } = await db.from("client_payments").upsert({ session_id: s.id, deal_id: dealId, amount_cents: amount, livemode }, { onConflict: "session_id", ignoreDuplicates: true });
  if (error) throw error;
  const { data: pays, error: pe } = await db.from("client_payments").select("amount_cents").eq("deal_id", dealId);
  const { data: deal, error: de } = await db.from("client_deals").select("total_cents").eq("id", dealId).single();
  if (pe || de) throw pe ?? de;
  const paid = pays!.reduce((t, x) => t + x.amount_cents, 0);
  const { error: ue } = await db.from("client_deals").update({ paid_cents: paid, status: paid >= deal!.total_cents ? "paid" : "deposit_paid" }).eq("id", dealId);
  if (ue) throw ue;
  const { data: had } = await db.from("orders").select("id").eq("stripe_session_id", s.id).maybeSingle();
  if (!had) {
    const { data: order, error: oe } = await db.from("orders").insert({ user_id: null, email, status: "paid", amount_total_cents: amount, currency: s.currency ?? "usd",
      stripe_session_id: s.id, stripe_payment_intent: (s.payment_intent as string) ?? null, referral_source: "client_page", livemode, paid_at: new Date().toISOString(),
      tax_cents: 0, buyer_state: addr?.country === "US" ? (addr.state ?? null) : addr?.country ? "XX" : null, buyer_postal: addr?.postal_code ?? null }).select("id").single();
    if (oe) throw oe;
    const items = await stripe.checkout.sessions.listLineItems(s.id, { limit: 5 });
    await db.from("order_items").insert({ order_id: order.id, product_id: null, title: items.data[0]?.description ?? "Client payment", unit_cents: amount, quantity: 1 });
    const key = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!;
    await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/email`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ action: "deal_email", deal_id: dealId, type: "paid", amount_cents: amount }) }).catch((e) => console.error("client payment email", e));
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
      // Client pages (workshops, speaking, coaching): record the payment. No Academy account or course access.
      if (s.metadata?.deal_id) { await recordClientPayment(s, email, event.livemode); return new Response("ok", { status: 200 }); }
      const productIds = (s.metadata?.product_ids ?? "").split(",").filter(Boolean);
      // Signed paperback orders are mailed; they need no Academy account.
      const { data: shipProds } = await db.from("products").select("id").in("id", productIds).eq("ships", true);
      const shipOnly = productIds.length > 0 && (shipProds?.length ?? 0) === productIds.length;
      const userId = s.metadata?.user_id || (shipOnly ? null : await userIdFor(email, s.customer_details?.name));
      // deno-lint-ignore no-explicit-any
      const sd = (s as any).shipping_details ?? (s as any).collected_information?.shipping_details;
      const shipping = sd?.address ? { name: sd.name ?? s.customer_details?.name ?? "", ...sd.address } : null;
      // Sales tax: what Stripe Tax added (0 when it's off) and where the buyer is, for the Portal's TN tax tracker.
      const addr = s.customer_details?.address ?? sd?.address;
      const buyerState = (addr?.country ?? "US") === "US" && addr?.state ? String(addr.state).toUpperCase().slice(0, 2) : (addr?.country && addr.country !== "US" ? "XX" : null);
      const items = await stripe.checkout.sessions.listLineItems(s.id, { limit: 20 });

      const { data: order, error } = await db.from("orders").insert({
        user_id: userId, email, status: "paid",
        amount_total_cents: s.amount_total ?? 0, currency: s.currency ?? "usd",
        stripe_session_id: s.id, stripe_payment_intent: (s.payment_intent as string) ?? null,
        discount_code: s.metadata?.discount_code || null, referral_source: s.metadata?.referral || null,
        livemode: event.livemode, paid_at: new Date().toISOString(), shipping,
        tax_cents: s.total_details?.amount_tax ?? 0, buyer_state: buyerState, buyer_postal: addr?.postal_code ?? null,
      }).select("id").single();
      if (error) throw error;

      await db.from("order_items").insert(items.data.map((li, i) => ({
        order_id: order.id, product_id: productIds[i] ?? null,
        title: li.description ?? "Item", unit_cents: li.price?.unit_amount ?? 0, quantity: li.quantity ?? 1,
      })));
      const digital = productIds.filter((id) => !(shipProds ?? []).some((p) => p.id === id));
      if (userId && digital.length) await grantAll(userId, digital, order.id, s.mode === "subscription" ? "membership" : "purchase");
      // Three-Course Bundle: unlock the three courses the buyer picked.
      const bundle = (s.metadata?.bundle_choices ?? "").split(",").filter(Boolean);
      if (userId && bundle.length) await grantAll(userId, bundle, order.id, "bundle");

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
        .eq("stripe_payment_intent", c.payment_intent as string).select("id, stripe_session_id, referral_source").maybeSingle();
      // A full refund to a workshop, speaking or coaching client closes their page, so it can't ask them to pay again.
      if (order?.referral_source === "client_page" && full) {
        const { data: pay } = await db.from("client_payments").select("deal_id").eq("session_id", order.stripe_session_id).maybeSingle();
        if (pay) await db.from("client_deals").update({ status: "cancelled" }).eq("id", pay.deal_id);
      }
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
    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      await alertKaren({ problem: String((e as Error)?.message ?? e).slice(0, 300), email: s.customer_details?.email ?? s.customer_email,
        amount_cents: s.amount_total, stripe_session_id: s.id, stripe_payment_intent: s.payment_intent, livemode: event.livemode });
    }
    return new Response("Error", { status: 500 });
  }
  return new Response("ok", { status: 200 });
});
