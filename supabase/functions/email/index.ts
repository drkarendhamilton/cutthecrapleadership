// In-house email for Cut the CRAP Leadership, sent through Amazon SES.
// One function, several actions (POST JSON { action, ... }):
//   notify       public  – emails Karen when a website form or bulk request arrives (each row once)
//   unsubscribe  public  – takes someone off the list (link in every newsletter)
//   preview      admin   – returns the branded HTML for a draft
//   test         admin   – sends a draft to Karen only
//   send         admin   – sends a newsletter to the list in batches (call until remaining = 0)
//   order        server  – "your course is ready" email, called by stripe-webhook
// Deploy with JWT verification OFF. Secrets: SES_SMTP_USER, SES_SMTP_PASS, SES_SMTP_HOST (optional)
import nodemailer from "npm:nodemailer@6.9.16";
import { createClient } from "npm:@supabase/supabase-js@2";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const SERVICE = (Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY"))!;
const SITE = Deno.env.get("SITE_URL") ?? "https://cutthecrapleadership.com";
const db = createClient(URL_, SERVICE);
const FN = `${URL_}/functions/v1/email`;
const BATCH = 25;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

// ---------- sending ----------
let transport: nodemailer.Transporter | null = null;
function mailer() {
  const user = Deno.env.get("SES_SMTP_USER"), pass = Deno.env.get("SES_SMTP_PASS");
  if (!user || !pass) throw new Error("Email is not connected yet (SES_SMTP_USER / SES_SMTP_PASS secrets missing).");
  transport ??= nodemailer.createTransport({
    host: Deno.env.get("SES_SMTP_HOST") ?? "email-smtp.us-east-2.amazonaws.com",
    port: 465, secure: true, auth: { user, pass }, pool: true, maxConnections: 1,
  });
  return transport;
}

type Cfg = { from_name: string; from_email: string; reply_to: string; alert_to: string; address: string; rate_per_sec?: number; auto_reply?: boolean };
async function cfg(): Promise<Cfg> {
  const { data } = await db.from("settings").select("value").eq("key", "email").maybeSingle();
  return { from_name: "Dr. Karen Hamilton", from_email: "info@cutthecrapleadership.com", reply_to: "info@cutthecrapleadership.com",
    alert_to: "info@cutthecrapleadership.com", address: "", ...(data?.value ?? {}) };
}

async function send(c: Cfg, o: { to: string; subject: string; html: string; text: string; kind: string;
  campaign_id?: string; headers?: Record<string, string>; replyTo?: string }) {
  try {
    const info = await mailer().sendMail({
      from: { name: c.from_name, address: c.from_email }, to: o.to, replyTo: o.replyTo ?? c.reply_to,
      subject: o.subject, html: o.html, text: o.text, headers: o.headers,
    });
    const id = String(info.response ?? "").match(/Ok\s+(\S+)/)?.[1] ?? info.messageId;
    await db.from("email_log").insert({ to_email: o.to, subject: o.subject, kind: o.kind, campaign_id: o.campaign_id ?? null, ses_message_id: id });
    return true;
  } catch (e) {
    await db.from("email_log").insert({ to_email: o.to, subject: o.subject, kind: o.kind, campaign_id: null, status: "failed", error: String((e as Error).message).slice(0, 500) });
    return false;
  }
}

// ---------- branded template ----------
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]!));
const C = { ivory: "#FBF7F1", satin: "#F4ECE0", line: "#EAD9C4", camel: "#A8703F", camelDark: "#8A5A31", text: "#3B302A", muted: "#7D6E62", head: "#2A211B" };
const SERIF = "'Cormorant Garamond', Georgia, 'Times New Roman', serif";
const SANS = "Jost, 'Helvetica Neue', Arial, sans-serif";

function inline(s: string) {
  return esc(s)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, `<a href="$2" style="color:${C.camelDark};text-decoration:underline">$1</a>`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
}
const P = `margin:0 0 18px;font-family:${SANS};font-size:16px;line-height:1.65;color:${C.text}`;
export function bodyToHtml(body: string) {
  return body.replace(/\r/g, "").split(/\n{2,}/).map((block) => {
    const b = block.trim(); if (!b) return "";
    const btn = b.match(/^\[\[(.+?)\|(https?:\/\/\S+?)\]\]$/);
    if (btn) return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="background:${C.camel}"><a href="${esc(btn[2])}" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#ffffff;text-decoration:none">${esc(btn[1])}</a></td></tr></table>`;
    if (b === "---") return `<hr style="border:0;border-top:1px solid ${C.line};margin:28px 0">`;
    if (b.startsWith("## ")) return `<h3 style="margin:26px 0 10px;font-family:${SERIF};font-size:22px;font-weight:600;color:${C.head}">${inline(b.slice(3))}</h3>`;
    if (b.startsWith("# ")) return `<h2 style="margin:0 0 14px;font-family:${SERIF};font-size:30px;font-weight:500;line-height:1.2;color:${C.head}">${inline(b.slice(2))}</h2>`;
    const lines = b.split("\n");
    if (lines.every((l) => /^[-•]\s/.test(l))) return `<ul style="margin:0 0 18px;padding-left:22px">${lines.map((l) => `<li style="${P};margin-bottom:6px">${inline(l.slice(2))}</li>`).join("")}</ul>`;
    return `<p style="${P}">${lines.map(inline).join("<br>")}</p>`;
  }).join("\n");
}
const SIGN_TXT = "\n\nCut the crap. Keep the care. Do the work.\n\nSincerely,\nDr. Karen Hamilton\nFounder, Cut the Crap Leadership";
export function bodyToText(body: string) {
  return body.replace(/\[\[(.+?)\|(\S+?)\]\]/g, "$1: $2").replace(/\[([^\]]+)\]\((\S+?)\)/g, "$1 ($2)").replace(/\*\*|^#+ /gm, "");
}

function layout(c: Cfg, inner: string, o: { preheader?: string; unsubscribeUrl?: string; closing?: boolean } = {}) {
  const foot = [
    `You are receiving this because you asked to hear from Dr. Karen Hamilton at cutthecrapleadership.com.`,
    c.address ? esc(c.address) : "",
    o.unsubscribeUrl ? `<a href="${esc(o.unsubscribeUrl)}" style="color:${C.muted};text-decoration:underline">Unsubscribe</a>` : "",
  ].filter(Boolean).join("<br>");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title></title></head>
<body style="margin:0;padding:0;background:${C.satin}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader ?? "")}&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.satin}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${C.ivory};border:1px solid ${C.line}">
<tr><td align="center" style="padding:30px 36px 18px;border-bottom:1px solid ${C.line}"><a href="${SITE}"><img src="${SITE}/email-logo.png" width="260" alt="Cut the CRAP Leadership" style="display:block;width:260px;max-width:80%;height:auto;border:0;background:#FBF7F1"></a></td></tr>
<tr><td style="padding:34px 40px 18px">${inner}</td></tr>
${o.closing === false ? "" : `<tr><td style="padding:0 40px 30px"><p style="margin:0 0 18px;font-family:${SERIF};font-size:20px;font-style:italic;color:${C.head}">Cut the crap. Keep the care. Do the work.</p>
<p style="${P};margin:0">Sincerely,</p>
<p style="margin:6px 0 0;font-family:${SERIF};font-size:22px;color:${C.head}">Dr. Karen Hamilton</p>
<p style="margin:2px 0 0;font-family:${SANS};font-size:13px;letter-spacing:.04em;color:${C.muted}">Founder, Cut the Crap Leadership&trade;</p></td></tr>`}
<tr><td style="padding:20px 40px 26px;background:${C.satin};border-top:1px solid ${C.line};font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted}">${foot}</td></tr>
</table></td></tr></table></body></html>`;
}

// ---------- auth helpers ----------
async function isAdmin(req: Request) {
  const jwt = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await db.auth.getUser(jwt);
  if (!data.user) return null;
  const { data: p } = await db.from("profiles").select("role, email").eq("id", data.user.id).maybeSingle();
  return p?.role === "admin" ? (p.email ?? data.user.email) : null;
}
const isServer = (req: Request) => req.headers.get("authorization") === `Bearer ${SERVICE}`;

// ---------- actions ----------
const LABELS: Record<string, string> = { name: "Name", first_name: "First name", email: "Email", phone: "Phone", organization: "Organization" };
function rows(obj: Record<string, unknown>) {
  return Object.entries(obj).filter(([, v]) => v !== null && v !== "" && v !== undefined).map(([k, v]) =>
    `<tr><td style="padding:6px 14px 6px 0;font-family:${SANS};font-size:13px;color:${C.muted};vertical-align:top;white-space:nowrap">${esc(LABELS[k] ?? k.replace(/_/g, " "))}</td><td style="padding:6px 0;font-family:${SANS};font-size:15px;color:${C.text}">${esc(v)}</td></tr>`).join("");
}

async function notify(type: string, id: string) {
  const table = type === "bulk" ? "bulk_requests" : "leads";
  const since = new Date(Date.now() - 3600_000).toISOString();
  // Claim the row first, so each submission is announced only once.
  const { data: row } = await db.from(table).update({ notified_at: new Date().toISOString() })
    .eq("id", id).is("notified_at", null).gte("created_at", since).select("*").maybeSingle();
  if (!row) return { ok: true, skipped: true };
  const c = await cfg();
  let subject: string, heading: string, details: Record<string, unknown>, link: string;
  if (type === "bulk") {
    subject = `New bulk order request: ${row.quantity} copies (${row.organization || row.name})`;
    heading = "New bulk book order request";
    details = { name: row.name, email: row.email, phone: row.phone, organization: row.organization, copies: row.quantity,
      ship_to: `${row.ship_name}, ${row.ship_line1}${row.ship_line2 ? " " + row.ship_line2 : ""}, ${row.ship_city}, ${row.ship_state} ${row.ship_zip}`,
      needed_by: row.needed_by, tax_exempt: row.tax_exempt ? "Yes" : "No", notes: row.notes };
    link = `${SITE}/academy/admin/quote.html?id=${row.id}`;
  } else {
    subject = `New ${row.kind}: ${row.name || row.email}${row.organization ? " (" + row.organization + ")" : ""}`;
    heading = `New ${row.kind}`;
    details = { name: row.name, email: row.email, organization: row.organization, ...row.details, newsletter: row.newsletter ? "Yes, added to list" : "No" };
    link = `${SITE}/academy/admin/index.html#leads`;
  }
  const inner = `<h2 style="margin:0 0 16px;font-family:${SERIF};font-size:28px;font-weight:500;color:${C.head}">${esc(heading)}</h2>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px">${rows(details)}</table>
${bodyToHtml(`[[Open in Business Portal|${link}]]`)}<p style="${P};font-size:13px;color:${C.muted}">Reply to this email to answer ${esc(row.name || "them")} directly.</p>`;
  await send(c, { to: c.alert_to, subject, kind: "alert", replyTo: row.email,
    html: layout(c, inner, { closing: false }), text: `${heading}\n\n${Object.entries(details).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${link}` });
  if (type === "lead") {
    await inquiryReply(c, row);
    if (/book club/i.test(row.kind)) await sendKit(c, "bookclub", row.email, row.name, true);
    if (/self-assessment/i.test(row.kind)) await sendKit(c, "selfassessment", row.email, row.name, true);
  }
  return { ok: true };
}

// Client downloads: private PDFs, emailed as signed links that expire.
type Kit = { name: string; subject: string; intro: string; auto?: boolean; files: { title: string; path: string }[]; after?: string };
async function sendKit(c: Cfg, key: string, to: string, name?: string | null, autoOnly = false) {
  const { data } = await db.from("settings").select("value").eq("key", "client_downloads").maybeSingle();
  const cfgv = data?.value; const kit: Kit | undefined = cfgv?.kits?.[key];
  if (!kit || (autoOnly && !kit.auto)) return { ok: false, error: "No such kit" };
  const days = Number(cfgv.link_days) || 14;
  const links: string[] = [];
  for (const f of kit.files) {
    const { data: sig } = await db.storage.from("client-downloads").createSignedUrl(f.path, days * 86400, { download: f.path });
    if (sig?.signedUrl) links.push(`[[${f.title}|${sig.signedUrl}]]`);
  }
  if (!links.length) return { ok: false, error: "The PDFs for this kit have not been uploaded yet." };
  const first = String(name ?? "").trim().split(/\s+/)[0] || "there";
  const body = [`# Hello, ${first}.`, kit.intro, "## Your downloads", ...links,
    `*These download links work for ${days} days. Save the files to your computer. Need a fresh link later? Just reply to this email.*`,
    kit.after || "", "Questions? Reply to this email and I'll get back to you within two business days."].filter(Boolean).join("\n\n");
  const ok = await send(c, { to, subject: kit.subject, kind: "kit", html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
  return ok ? { ok, to, sent: links.length } : { ok: false, error: "Amazon did not accept the email. See the send log." };
}

// Thank-you email with prices for speaking, workshop and coaching inquiries.
type Svc = { label: string; intro: string; items: [string, string, string][]; note?: string };
async function inquiryReply(c: Cfg, row: Record<string, any>) {
  const { data } = await db.from("settings").select("value").eq("key", "inquiry_replies").maybeSingle();
  const r = data?.value;
  if (!r?.enabled) return;
  const all = [row.kind, ...Object.values(row.details ?? {})].join(" ").toLowerCase();
  const keys: string[] = [];
  if (/speak|keynote/.test(all)) keys.push("speaking");
  if (/workshop|retreat|audit|30-day|series/.test(all)) keys.push("workshops");
  if (/coach/.test(all)) keys.push("coaching");
  const svcs = keys.map((k) => r[k] as Svc).filter(Boolean);
  if (!svcs.length) return;
  const first = String(row.name ?? "").trim().split(/\s+/)[0] || "there";
  const what = svcs.map((s) => s.label).join(" and ");
  const parts = [`# Thank you, ${first}.`,
    `Thank you for reaching out about ${what}. I read every inquiry personally, and I will follow up within two business days to learn more about your people and your goals.`];
  for (const s of svcs) {
    parts.push(`## ${s.label.charAt(0).toUpperCase() + s.label.slice(1)}: investment`, s.intro,
      s.items.map(([l, p, n]) => `- **${l}:** ${p}${n ? ` (${n})` : ""}`).join("\n"));
    if (s.note) parts.push(`*${s.note}*`);
  }
  if (r.footer_note) parts.push(r.footer_note);
  parts.push("## The next step", "The best place to start is a short discovery call. We'll talk about your goals and what's getting in the way, and I'll recommend the right fit.");
  if (r.booking_url) parts.push(`[[Book a Discovery Call|${r.booking_url}]]`);
  parts.push("Have a question before then? Just reply to this email.");
  const body = parts.join("\n\n");
  await send(c, { to: row.email, subject: `Thank you for your ${what} inquiry | Cut the Crap Leadership`, kind: "auto-reply",
    html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
}

async function campaignEmail(c: Cfg, camp: { subject: string; preheader?: string | null; body: string }, token?: string) {
  const unsub = token ? `${SITE}/unsubscribe.html?t=${token}` : `${SITE}/unsubscribe.html`;
  return {
    html: layout(c, bodyToHtml(camp.body), { preheader: camp.preheader ?? "", unsubscribeUrl: unsub }),
    text: `${bodyToText(camp.body)}\n\nCut the crap. Keep the care. Do the work.\n\nSincerely,\nDr. Karen Hamilton\nFounder, Cut the Crap Leadership\n\n--\n${c.address}\nUnsubscribe: ${unsub}`,
    headers: token ? { "List-Unsubscribe": `<${FN}?action=unsubscribe&t=${token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
  };
}

async function sendBatch(campaignId: string) {
  const { data: camp } = await db.from("campaigns").select("*").eq("id", campaignId).single();
  if (!camp) throw new Error("Newsletter not found.");
  if (camp.status === "sent") return { sent: 0, remaining: 0, done: true };
  if (!camp.subject?.trim() || !camp.body?.trim()) throw new Error("Add a subject and message first.");
  await db.from("campaigns").update({ status: "sending" }).eq("id", campaignId);
  const c = await cfg();
  const [{ data: subs }, { data: done }] = await Promise.all([
    db.from("subscribers").select("email, token").eq("status", "subscribed").order("created_at").limit(10000),
    db.from("email_log").select("to_email").eq("campaign_id", campaignId).eq("status", "sent").limit(10000)]);
  const already = new Set((done ?? []).map((d) => d.to_email));
  const todo = (subs ?? []).filter((s) => !already.has(s.email));
  const gap = 1000 / Math.max(1, c.rate_per_sec ?? 1);
  let sent = 0;
  for (const s of todo.slice(0, BATCH)) {
    const m = await campaignEmail(c, camp, s.token);
    if (await send(c, { to: s.email, subject: camp.subject, kind: "campaign", campaign_id: campaignId, ...m })) sent++;
    await new Promise((r) => setTimeout(r, gap));
  }
  const remaining = Math.max(0, todo.length - BATCH);
  await db.from("campaigns").update({ sent_count: already.size + sent, ...(remaining === 0 ? { status: "sent", sent_at: new Date().toISOString() } : {}) }).eq("id", campaignId);
  return { sent, remaining, done: remaining === 0 };
}

// Welcome series: emails new subscribers in order, each after its delay. Run hourly by a scheduled job.
async function welcomeEmail(c: Cfg, w: { subject: string; preheader?: string; body: string }, token?: string) {
  return campaignEmail(c, { subject: w.subject, preheader: w.preheader ?? "", body: w.body }, token);
}
async function drip() {
  const { data: st } = await db.from("settings").select("value").eq("key", "welcome_series").maybeSingle();
  if (!st?.value?.enabled || !st.value.started_at) return { ok: true, off: true };
  const { data: emails } = await db.from("welcome_emails").select("*").order("position");
  if (!emails?.length) return { ok: true, sent: 0 };
  const c = await cfg();
  const now = Date.now(); let sent = 0;
  const { data: subs } = await db.from("subscribers").select("id, email, token, created_at, welcome_step, welcome_last_at")
    .eq("status", "subscribed").gte("created_at", st.value.started_at).lt("welcome_step", emails.length).order("created_at").limit(200);
  for (const s of subs ?? []) {
    if (sent >= 40) break;
    const next = emails.find((e) => e.position > s.welcome_step);
    if (!next) continue;
    const prev = emails.filter((e) => e.position <= s.welcome_step).pop();
    // Delay counts from the day they joined; never two welcome emails within a day.
    const dueAt = new Date(s.created_at).getTime() + next.delay_days * 86400_000;
    const gapOk = !s.welcome_last_at || now - new Date(s.welcome_last_at).getTime() > 20 * 3600_000 || !prev;
    if (now < dueAt || !gapOk) continue;
    const m = await welcomeEmail(c, next, s.token);
    if (await send(c, { to: s.email, subject: next.subject, kind: "welcome", ...m })) {
      await db.from("subscribers").update({ welcome_step: next.position, welcome_last_at: new Date().toISOString() }).eq("id", s.id);
      sent++;
    } else break; // stop if Amazon refuses (e.g. account limits); the next hourly run retries
  }
  return { ok: true, sent };
}

async function orderEmail(orderId: string) {
  const { data: o } = await db.from("orders").select("email, amount_total_cents, order_items(title)").eq("id", orderId).single();
  if (!o) return { ok: false };
  const c = await cfg();
  const items = (o.order_items ?? []).map((i: { title: string }) => `- ${i.title}`).join("\n");
  const body = `# Thank you. You're in.\n\nYour order is confirmed and your access is ready. Here is what you now have:\n\n${items}\n\nYour courses and downloads (including any eBook) are waiting in My Academy, and you can download your files again any time.\n\n[[Go to My Academy|${SITE}/academy/dashboard.html]]\n\nIf this is your first purchase, you'll also get a separate email to set your password. Sign in with this same email address.\n\nQuestions? Just reply to this email.`;
  await send(c, { to: o.email, subject: "Your Cut the CRAP Leadership access is ready", kind: "order",
    html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
  return { ok: true };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url);
  try {
    // One-click unsubscribe from Gmail/Apple Mail (form-encoded POST to the link in the header)
    if (url.searchParams.get("action") === "unsubscribe") {
      const t = url.searchParams.get("t");
      if (t) await db.from("subscribers").update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() }).eq("token", t).eq("status", "subscribed");
      return json({ ok: true });
    }
    if (req.method !== "POST") return json({ error: "POST only" }, 405);
    const b = await req.json().catch(() => ({}));
    switch (b.action) {
      case "notify":
        if (!["lead", "bulk"].includes(b.type) || !/^[0-9a-f-]{36}$/i.test(b.id ?? "")) return json({ error: "bad request" }, 400);
        return json(await notify(b.type, b.id));
      case "unsubscribe": {
        if (!/^[0-9a-f-]{36}$/i.test(b.token ?? "")) return json({ error: "bad link" }, 400);
        const { data } = await db.from("subscribers").update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
          .eq("token", b.token).select("email").maybeSingle();
        return json({ ok: !!data });
      }
      case "order":
        if (!isServer(req)) return json({ error: "forbidden" }, 403);
        return json(await orderEmail(b.order_id));
      case "drip": {
        const { data: sec } = await db.from("private_config").select("value").eq("key", "drip_secret").maybeSingle();
        if (!sec?.value || req.headers.get("x-drip-secret") !== sec.value) return json({ error: "forbidden" }, 403);
        return json(await drip());
      }
    }
    const admin = await isAdmin(req);
    if (!admin) return json({ error: "Please sign in as the site owner." }, 403);
    const c = await cfg();
    switch (b.action) {
      case "preview": {
        const m = await campaignEmail(c, { subject: b.subject ?? "", preheader: b.preheader, body: b.body ?? "" });
        return json({ html: m.html });
      }
      case "test": {
        const { data: camp } = await db.from("campaigns").select("*").eq("id", b.campaign_id).single();
        if (!camp) return json({ error: "Save the newsletter first." }, 400);
        const to = b.to || c.alert_to;
        const m = await campaignEmail(c, camp);
        const ok = await send(c, { to, subject: "[TEST] " + camp.subject, kind: "test", ...m });
        return ok ? json({ ok, to }) : json({ error: "Amazon did not accept the email. See the send log." }, 502);
      }
      case "send":
        return json(await sendBatch(b.campaign_id));
      case "test_welcome": {
        const { data: w } = await db.from("welcome_emails").select("*").eq("position", b.position).single();
        if (!w) return json({ error: "Save the email first." }, 400);
        const to = b.to || c.alert_to;
        const ok = await send(c, { to, subject: "[TEST] " + w.subject, kind: "test", ...(await welcomeEmail(c, w)) });
        return ok ? json({ ok, to }) : json({ error: "Amazon did not accept the email. See the send log." }, 502);
      }
      case "preview_welcome": {
        const { data: w } = await db.from("welcome_emails").select("*").eq("position", b.position).single();
        if (!w) return json({ error: "Save the email first." }, 400);
        return json({ html: (await welcomeEmail(c, w)).html });
      }
      case "kit": {
        if (!/^\S+@\S+\.\S+$/.test(b.to ?? "")) return json({ error: "Enter a valid email address." }, 400);
        const r = await sendKit(c, b.kit, b.to, b.name);
        return r.ok ? json(r) : json(r, 400);
      }
      case "status":
        return json({ connected: !!(Deno.env.get("SES_SMTP_USER") && Deno.env.get("SES_SMTP_PASS")) });
    }
    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
