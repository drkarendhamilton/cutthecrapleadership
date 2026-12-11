// Amazon SES bounce and complaint notifications, delivered by Amazon SNS.
// SES (Identities > cutthecrapleadership.com > Notifications) -> SNS topic -> HTTPS subscription to:
//   https://<project>.supabase.co/functions/v1/ses-events
// - Every message's SNS signature is checked against Amazon's own certificate, so nobody else can post here.
// - Confirms the SNS subscription automatically (only for real sns.*.amazonaws.com links).
// - Hard bounce or complaint: the address goes on email_suppressions, the subscriber is marked
//   bounced/complained, the send log row is marked, and the email function never sends to it again.
// - Soft (transient) bounces are only logged.
// Deploy with JWT verification OFF. Setting: SES_TOPIC_ARN (recommended: only that topic is accepted).
import { createClient } from "npm:@supabase/supabase-js@2";
import { createVerify } from "node:crypto";

const db = createClient(Deno.env.get("SUPABASE_URL")!,
  (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!);
const TOPIC = Deno.env.get("SES_TOPIC_ARN") ?? "";
const ok = (b: unknown = { ok: true }, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { "Content-Type": "application/json" } });

export const isSnsUrl = (u: string) => {
  try { const x = new URL(u); return x.protocol === "https:" && /^sns\.[a-z0-9-]+\.amazonaws\.com$/.test(x.hostname); }
  catch { return false; }
};

// SNS message signature check (https://docs.aws.amazon.com/sns/latest/dg/sns-verify-signature-of-message.html)
export function stringToSign(m: any) {
  const keys = m.Type === "Notification"
    ? ["Message", "MessageId", "Subject", "Timestamp", "TopicArn", "Type"]
    : ["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"];
  return keys.filter((k) => m[k] !== undefined && m[k] !== null).map((k) => `${k}\n${m[k]}\n`).join("");
}
const certs = new Map<string, string>();
export async function verifySns(m: any, getCert: (u: string) => Promise<string> = async (u) => (await fetch(u)).text()) {
  const url = m?.SigningCertURL ?? m?.SigningCertUrl;
  if (!url || !isSnsUrl(url) || !new URL(url).pathname.endsWith(".pem") || !m.Signature) return false;
  const alg = m.SignatureVersion === "2" ? "RSA-SHA256" : m.SignatureVersion === "1" ? "RSA-SHA1" : null;
  if (!alg) return false;
  let pem = certs.get(url);
  if (!pem) { pem = await getCert(url); if (!pem.includes("BEGIN CERTIFICATE")) return false; certs.set(url, pem); }
  try { return createVerify(alg).update(stringToSign(m), "utf8").verify(pem, m.Signature, "base64"); }
  catch { return false; }
}

type Hit = { email: string; reason: "bounce" | "complaint"; detail: Record<string, unknown> };
// Works with both SES identity notifications (notificationType) and configuration-set events (eventType).
export function parseSes(msg: any): { hits: Hit[]; soft: string[]; messageId: string | null; type: string } {
  const type = String(msg?.notificationType ?? msg?.eventType ?? "");
  const messageId = msg?.mail?.messageId ?? null;
  const hits: Hit[] = [], soft: string[] = [];
  if (type === "Bounce") {
    const b = msg.bounce ?? {};
    for (const r of b.bouncedRecipients ?? []) {
      if (!r?.emailAddress) continue;
      if (b.bounceType === "Permanent") hits.push({ email: r.emailAddress, reason: "bounce",
        detail: { bounce_type: b.bounceType, sub_type: b.bounceSubType, diagnostic: String(r.diagnosticCode ?? "").slice(0, 300) } });
      else soft.push(r.emailAddress);
    }
  } else if (type === "Complaint") {
    const c = msg.complaint ?? {};
    for (const r of c.complainedRecipients ?? []) {
      if (r?.emailAddress) hits.push({ email: r.emailAddress, reason: "complaint", detail: { feedback: c.complaintFeedbackType ?? null } });
    }
  }
  return { hits, soft, messageId, type };
}

if (import.meta.main) Deno.serve(async (req) => {
  if (req.method !== "POST") return ok({ error: "POST only" }, 405);
  let env: any;
  try { env = JSON.parse(await req.text()); } catch { return ok({ error: "bad body" }, 400); }
  if (TOPIC && env.TopicArn !== TOPIC) return ok({ error: "wrong topic" }, 403);
  if (!(await verifySns(env))) return ok({ error: "bad signature" }, 403);

  if (env.Type === "SubscriptionConfirmation") {
    if (!isSnsUrl(env.SubscribeURL)) return ok({ error: "bad subscribe url" }, 400);
    const r = await fetch(env.SubscribeURL);
    await db.from("audit_log").insert({ action: "email.sns_subscribed", detail: { topic: env.TopicArn, status: r.status } });
    return ok({ ok: r.ok });
  }
  if (env.Type !== "Notification") return ok({ ok: true, ignored: env.Type ?? null });

  let msg: any;
  try { msg = typeof env.Message === "string" ? JSON.parse(env.Message) : env.Message; } catch { return ok({ ok: true, ignored: "not json" }); }
  const { hits, soft, messageId, type } = parseSes(msg);
  for (const h of hits) {
    const { error } = await db.rpc("suppress_email", { p_email: h.email, p_reason: h.reason, p_message_id: messageId, p_detail: h.detail });
    if (error) { console.error(error); return ok({ error: "db" }, 500); } // SNS retries on 5xx
  }
  if (soft.length) await db.from("audit_log").insert({ action: "email.soft_bounce", detail: { emails: soft, ses_message_id: messageId } });
  return ok({ ok: true, type, suppressed: hits.length, soft: soft.length });
});
