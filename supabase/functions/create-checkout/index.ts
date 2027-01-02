// Creates a Stripe Checkout session for one or more published products.
// Prices always come from the database, never from the browser.
// Deploy: supabase functions deploy create-checkout
// Secrets: STRIPE_SECRET_KEY, SITE_URL (e.g. https://cutthecrapleadership.com)
import Stripe from "npm:stripe@17";
import { createClient } from "npm:@supabase/supabase-js@2";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2025-02-24.acacia" });
const SITE = Deno.env.get("SITE_URL") ?? "https://cutthecrapleadership.com";
const cors = {
  "Access-Control-Allow-Origin": SITE,
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Executive Membership minimum (Karen, Jan 2027): three monthly payments, then month to month.
// Keep the same as MIN_MONTHS in academy/store.html. The number is stored on each subscription when
// it starts, so anyone who joined before this rule (no number stored) keeps the old terms.
const MIN_MONTHS = 3;
const LIVE = ["active", "trialing", "past_due", "unpaid"];

// Same day of the month, n months later (Jan 31 + 1 month = Feb 28), which is how Stripe bills.
function addMonths(unix: number, n: number): number {
  const d = new Date(unix * 1000), day = d.getUTCDate();
  const x = new Date(d); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n);
  x.setUTCDate(Math.min(day, new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate()));
  return Math.floor(x.getTime() / 1000);
}
// When the minimum ends, or null if this subscription has none.
function minimumEnds(sub: Stripe.Subscription): number | null {
  const n = parseInt(sub.metadata?.min_months ?? "", 10);
  return n > 0 ? addMonths(sub.start_date, n) : null;
}
async function findMembership(email: string) {
  const people = await stripe.customers.list({ email, limit: 20 });
  for (const c of people.data) {
    const subs = await stripe.subscriptions.list({ customer: c.id, status: "all", limit: 20 });
    const sub = subs.data.find((s) => LIVE.includes(s.status));
    if (sub) return { customer: c.id, sub };
  }
  return { customer: people.data[0]?.id ?? null, sub: null };
}
// Ends the membership exactly when the last month of the minimum ends. A schedule is used because a plain
// future cancel date makes Stripe prorate the final month; this way each month bills in full and month four never bills.
async function endAtMinimum(sub: Stripe.Subscription, min: number) {
  const sched = await stripe.subscriptionSchedules.create({ from_subscription: sub.id });
  try {
    const now = sched.phases[0];
    await stripe.subscriptionSchedules.update(sched.id, {
      end_behavior: "cancel", proration_behavior: "none",
      phases: [{
        start_date: now.start_date, end_date: min, proration_behavior: "none",
        items: now.items.map((i) => ({ price: typeof i.price === "string" ? i.price : i.price.id, quantity: i.quantity ?? 1 })),
        ...(now.automatic_tax?.enabled ? { automatic_tax: { enabled: true } } : {}),
        ...(now.discounts?.length ? { discounts: now.discounts.map((d) => (d.discount ? { discount: String(d.discount) } : { coupon: String(d.coupon) })) } : {}),
      }],
    });
  } catch (e) {
    await stripe.subscriptionSchedules.release(sched.id).catch(() => {}); // never leave a half-made schedule behind
    throw e;
  }
}
// During the minimum the billing page can update a card and show invoices; cancelling happens in the dashboard,
// so the end date is right. One saved Stripe setup is made the first time and reused.
async function billingOnlyPortal(): Promise<string> {
  const list = await stripe.billingPortal.configurations.list({ active: true, limit: 100 });
  const found = list.data.find((c) => c.metadata?.ctc === "billing_only");
  if (found) return found.id;
  const made = await stripe.billingPortal.configurations.create({
    business_profile: { headline: "Cut the CRAP Leadership Academy" },
    features: { invoice_history: { enabled: true }, payment_method_update: { enabled: true }, subscription_cancel: { enabled: false } },
    metadata: { ctc: "billing_only" },
  });
  return made.id;
}
const view = (sub: Stripe.Subscription) => {
  const min = minimumEnds(sub), now = Date.now() / 1000;
  return {
    found: true,
    renews_at: sub.current_period_end,
    minimum_ends: min && min > now ? min : null,
    ends_at: sub.cancel_at ?? (sub.cancel_at_period_end ? sub.current_period_end : sub.schedule ? min : null),
  };
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!);

  // Who is buying (optional: guests may buy; the webhook links the purchase by email).
  let userId: string | null = null, email: string | undefined;
  const auth = req.headers.get("Authorization")?.replace("Bearer ", "");
  if (auth) {
    const { data } = await admin.auth.getUser(auth);
    if (data.user) { userId = data.user.id; email = data.user.email ?? undefined; }
  }

  const body = await req.json().catch(() => ({}));
  const { slugs, discountCode, referral, bundleChoices } = body;

  // Members manage or cancel their subscription in Stripe's customer portal.
  if (body.action === "portal") {
    if (!email) return json({ error: "Please sign in first.", signIn: true }, 401);
    const { customer, sub } = await findMembership(email);
    if (!customer) return json({ error: "We couldn't find a membership for this account." }, 404);
    const min = sub ? minimumEnds(sub) : null;
    const portal = await stripe.billingPortal.sessions.create({ customer, return_url: `${SITE}/academy/dashboard.html`,
      ...(min && min > Date.now() / 1000 ? { configuration: await billingOnlyPortal() } : {}) });
    return json({ url: portal.url });
  }
  // Dashboard > My membership: show the dates, cancel online, or change your mind.
  if (["membership", "membership_cancel", "membership_keep"].includes(body.action)) {
    if (!email) return json({ error: "Please sign in first.", signIn: true }, 401);
    const { sub } = await findMembership(email);
    if (!sub) return json({ found: false });
    if (body.action === "membership") return json(view(sub));
    if (body.action === "membership_keep") {
      if (sub.schedule) await stripe.subscriptionSchedules.release(String(sub.schedule), { preserve_cancel_date: false });
      else if (sub.cancel_at_period_end) await stripe.subscriptions.update(sub.id, { cancel_at_period_end: false });
    } else if (!sub.schedule && !sub.cancel_at && !sub.cancel_at_period_end) { // not already set to end
      const min = minimumEnds(sub);
      if (min && min - 3600 > sub.current_period_end) await endAtMinimum(sub, min); // later months of the minimum still to come
      else await stripe.subscriptions.update(sub.id, { cancel_at_period_end: true }); // ends when the paid month ends
    }
    return json(view(await stripe.subscriptions.retrieve(sub.id)));
  }
  if (!Array.isArray(slugs) || slugs.length === 0 || slugs.length > 10) return json({ error: "Choose 1 to 10 products." }, 400);

  // Test purchases: an admin may check out closed or coming-soon items, but ONLY while Stripe is in test mode.
  let tester = false;
  if (userId && (Deno.env.get("STRIPE_SECRET_KEY") ?? "").startsWith("sk_test_")) {
    const { data: prof } = await admin.from("profiles").select("role").eq("id", userId).single();
    tester = prof?.role === "admin";
  }

  const { data: open } = await admin.from("settings").select("value").eq("key", "store_open").single();
  if (open?.value !== true && !tester) return json({ error: "The store is not open yet." }, 403);

  const { data: products, error } = await admin.from("products")
    .select("id, slug, kind, title, price_cents, currency, billing, ships").in("slug", slugs)
    .in("status", tester ? ["published", "coming_soon"] : ["published"]);
  if (error || !products?.length || products.length !== new Set(slugs).size) return json({ error: "Product not available." }, 400);

  // Three-Course Bundle: the buyer picks exactly three published courses.
  let bundleIds: string[] = [];
  if (products.some((p) => p.slug === "three-course-bundle")) {
    const picks = [...new Set(Array.isArray(bundleChoices) ? bundleChoices.map(String) : [])];
    if (picks.length !== 3) return json({ error: "Please choose exactly three courses for your bundle." }, 400);
    const { data: chosen } = await admin.from("products").select("id, slug").in("slug", picks).eq("kind", "course")
      .in("status", tester ? ["published", "coming_soon"] : ["published"]);
    if (!chosen || chosen.length !== 3) return json({ error: "One of those courses isn't available. Please choose again." }, 400);
    bundleIds = chosen.map((c) => c.id);
  }

  // Free items: no payment needed, just a signed-in account.
  if (products.every((p) => p.price_cents === 0)) {
    if (!userId) return json({ error: "Please sign in or create a free account first.", signIn: true }, 401);
    const { error: gErr } = await admin.from("entitlements").upsert(
      products.map((p) => ({ user_id: userId, product_id: p.id, source: "free", active: true })),
      { onConflict: "user_id,product_id", ignoreDuplicates: true });
    if (gErr) return json({ error: "Could not add that item." }, 500);
    return json({ url: `${SITE}/academy/dashboard.html?added=1` });
  }
  if (products.some((p) => p.price_cents > 0 && p.price_cents < 50)) return json({ error: "Price is below the card minimum." }, 400);

  // Signed paperback: mailed by Dr. K, so collect a U.S. shipping address. Bought on its own.
  const ships = products.some((p) => p.ships);
  if (ships && products.length > 1) return json({ error: "Please buy the signed paperback on its own." }, 400);

  const subscription = products.some((p) => p.billing !== "one_time");
  if (subscription && products.length > 1) return json({ error: "Memberships are purchased on their own." }, 400);

  // The three-month minimum has to be agreed to on the store page before checkout opens.
  const minimum = subscription && products[0].billing === "monthly";
  if (minimum && body.minimumAccepted !== true)
    return json({ error: "Please refresh the page and agree to the three-month minimum before you join." }, 400);

  let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
  if (discountCode) {
    const { data: dc } = await admin.from("discount_codes").select("*")
      .ilike("code", String(discountCode)).eq("active", true).maybeSingle();
    const valid = dc && dc.stripe_coupon_id && (!dc.expires_at || new Date(dc.expires_at) > new Date())
      && (dc.max_uses == null || dc.times_used < dc.max_uses);
    if (!valid) return json({ error: "That discount code is not valid." }, 400);
    // A code can be limited to certain products (e.g. NEIGHBOR15 = the ebook only).
    const only: string[] | null = Array.isArray(dc.only_slugs) && dc.only_slugs.length ? dc.only_slugs : null;
    if (only && products.some((p) => !only.includes(p.slug)))
      return json({ error: "That code is for the ebook only. Remove the other items, or check out without the code." }, 400);
    discounts = [{ coupon: dc.stripe_coupon_id }];
  }

  // Sales tax: once Tennessee registration is done and the Portal switch is on, Stripe Tax adds tax on top of the price.
  const { data: taxSetting } = await admin.from("settings").select("value").eq("key", "sales_tax").maybeSingle();
  const collectTax = taxSetting?.value?.collect_at_checkout === true;
  // Stripe product tax codes, so Stripe Tax charges the right rate for each kind of item.
  // (The account's preset code is "Educational Services", which Tennessee treats as exempt.)
  const taxCode = (p: { kind?: string | null; ships?: boolean | null }): string | undefined => {
    if (p.ships) return "txcd_35010000";                     // Books (printed, mailed)
    switch (p.kind) {
      case "book": return "txcd_10302000";                   // Digital Books - downloaded, permanent rights
      case "digital": return "txcd_10503000";                // Digital documents - downloadable, permanent rights
      case "course": case "program": case "bundle": case "membership":
        return "txcd_20060158";                              // On demand online courses (streamed video)
      default: return undefined;                             // services etc. use the account preset
    }
  };

  const session = await stripe.checkout.sessions.create({
    mode: subscription ? "subscription" : "payment",
    customer_email: email,
    line_items: products.map((p) => ({
      quantity: 1,
      price_data: {
        currency: p.currency,
        unit_amount: p.price_cents,
        ...(collectTax ? { tax_behavior: "exclusive" as const } : {}),
        product_data: { name: p.title, metadata: { product_id: p.id }, ...(collectTax && taxCode(p) ? { tax_code: taxCode(p) } : {}) },
        ...(p.billing !== "one_time" ? { recurring: { interval: p.billing === "yearly" ? "year" : "month" } } : {}),
      },
    })),
    discounts,
    // Billing address tells us (and Stripe Tax) the buyer's state.
    billing_address_collection: "required",
    ...(collectTax ? { automatic_tax: { enabled: true } } : {}),
    ...(ships ? {
      shipping_address_collection: { allowed_countries: ["US"] },
      shipping_options: [{ shipping_rate_data: { type: "fixed_amount", display_name: "Free shipping (USPS Media Mail)",
        fixed_amount: { amount: 0, currency: "usd" },
        delivery_estimate: { minimum: { unit: "business_day", value: 5 }, maximum: { unit: "business_day", value: 8 } } } }],
    } : {}),
    allow_promotion_codes: discounts ? undefined : false,
    ...(minimum ? {
      subscription_data: { metadata: { min_months: String(MIN_MONTHS), minimum_accepted_at: new Date().toISOString() } },
      custom_text: { submit: { message: `Three-month minimum, billed monthly. After that, your membership renews each month until you cancel. You can cancel online at any time from your Academy dashboard; if you cancel in the first three months, it ends after the third month.` } },
    } : {}),
    metadata: {
      user_id: userId ?? "",
      product_ids: products.map((p) => p.id).join(","),
      bundle_choices: bundleIds.join(","),
      discount_code: discountCode ?? "",
      referral: String(referral ?? "").slice(0, 120),
    },
    success_url: `${SITE}/academy/thank-you.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE}/academy/store.html?cancelled=1`,
  });

  return json({ url: session.url });
});
