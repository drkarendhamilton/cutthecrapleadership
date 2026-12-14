// Resend bounce and complaint webhooks (used while email goes through Resend instead of Amazon SES).
// Resend > Webhooks > Add endpoint: https://<project>.supabase.co/functions/v1/resend-events
//   events: email.bounced, email.complained.  Copy its signing secret (whsec_...) into the
//   Supabase secret RESEND_WEBHOOK_SECRET.
// Every request's Svix signature is checked, so nobody else can post here.
// Hard bounce or complaint -> suppress_email(): address on email_suppressions, subscriber marked,
// and the email function never sends to it again. Resend also keeps its own suppression list.
// Deploy with JWT verification OFF.
import { createClient } from "npm:@supabase/supabase-js@2";

const SECRET = Deno.env.get("RESEND_WEBHOOK_SECRET") ?? "";
const ok = (b: unknown = { ok: true }, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
// Svix scheme: HMAC-SHA256 over "id.timestamp.body" with the base64 secret after "whsec_".
export async function verifySvix(secret: string, id: string, ts: string, sigHeader: string, body: string, now = Date.now()) {
  if (!secret || !id || !ts || !sigHeader) return false;
  if (Math.abs(now / 1000 - Number(ts)) > 300) return false; // older than 5 minutes: replay
  const key = await crypto.subtle.importKey("raw", b64(secret.replace(/^whsec_/, "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${ts}.${body}`)));
  const want = btoa(String.fromCharCode(...mac));
  return sigHeader.split(" ").some((p) => { const [v, s] = p.split(","); return v === "v1" && !!s && same(s, want); });
}

type Hit = { email: string; reason: "bounce" | "complaint"; detail: Record<string, unknown> };
export function parseResend(ev: any): { hits: Hit[]; soft: string[]; id: string | null } {
  const d = ev?.data ?? {};
  const to: string[] = (Array.isArray(d.to) ? d.to : [d.to]).filter((x: unknown) => typeof x === "string" && x.includes("@"));
  const hits: Hit[] = [], soft: string[] = [];
  if (ev?.type === "email.bounced") {
    const t = String(d.bounce?.type ?? "");
    if (/transient|temporary|soft/i.test(t)) soft.push(...to);
    else for (const e of to) hits.push({ email: e, reason: "bounce", detail: { provider: "resend", bounce_type: t || null, sub_type: d.bounce?.subType ?? null, diagnostic: String(d.bounce?.message ?? "").slice(0, 300) } });
  } else if (ev?.type === "email.complained") {
    for (const e of to) hits.push({ email: e, reason: "complaint", detail: { provider: "resend" } });
  }
  return { hits, soft, id: d.email_id ?? null };
}

const db = createClient(Deno.env.get("SUPABASE_URL")!,
  (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!);
Deno.serve(async (req) => {
  if (req.method !== "POST") return ok({ error: "POST only" }, 405);
  const body = await req.text();
  const h = (k: string) => req.headers.get(k) ?? "";
  if (!(await verifySvix(SECRET, h("svix-id"), h("svix-timestamp"), h("svix-signature"), body))) return ok({ error: "bad signature" }, 401);
  let ev: any; try { ev = JSON.parse(body); } catch { return ok({ error: "bad body" }, 400); }
  const { hits, soft, id } = parseResend(ev);
  for (const x of hits) {
    const { error } = await db.rpc("suppress_email", { p_email: x.email, p_reason: x.reason, p_message_id: id, p_detail: x.detail });
    if (error) { console.error(error); return ok({ error: "db" }, 500); } // Resend retries on 5xx
  }
  if (soft.length) await db.from("audit_log").insert({ action: "email.soft_bounce", detail: { emails: soft, provider: "resend", id } });
  return ok({ ok: true, type: ev?.type ?? null, suppressed: hits.length, soft: soft.length });
});
