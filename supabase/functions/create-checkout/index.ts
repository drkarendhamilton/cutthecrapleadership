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
    const found = await stripe.customers.list({ email, limit: 1 });
    if (!found.data.length) return json({ error: "We couldn't find a membership for this account." }, 404);
    const portal = await stripe.billingPortal.sessions.create({ customer: found.data[0].id, return_url: `${SITE}/academy/dashboard.html` });
    return json({ url: portal.url });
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
