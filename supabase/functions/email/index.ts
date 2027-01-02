// In-house email for Cut the CRAP Leadership, sent through Amazon SES.
// One function, several actions (POST JSON { action, ... }):
//   notify       public  – emails Karen when a website form or bulk request arrives (each row once)
//   unsubscribe  public  – takes someone off the list (link in every newsletter)
//   preview      admin   – returns the branded HTML for a draft
//   test         admin   – sends a draft to Karen only
//   send         admin   – sends a newsletter to the list in batches (call until remaining = 0)
//   order        server  – "your course is ready" email (with set-password link for new buyers), called by stripe-webhook;
//                          book buyers get Karen's personal thank-you letter instead (same email carries their access)
//   deal_email   server  – client pages: the proposal link, the signed copy and the payment receipt (client and stripe-webhook functions)
//   order_problem server – alerts Karen when a paid order fails or its email can't send
//   mission_decision admin – approve (emails a 15% code) or decline a mission discount request
//   course_reminders cron  - daily 'come back' reminders (settings course_reminders); reminders_off public (token link)
//   preview_reminder / test_reminder admin - Portal > Email Marketing > Course reminders
//   org_welcome  admin   – welcome email to an organization leader or team manager (Portal > Learning Reports)
//   seat_info / confirm_seat / save_prefs  public (token link) – "Yes, Save Me a Seat!" and preferences pages
//   import_contacts / send_invites / preview_invite / test_invite  admin – pending-consent contacts and their one invitation
//   preview_last_call / test_last_call / send_last_call  admin – the one "last call" to invited contacts who never answered
//   test_book_thanks admin – sends Karen a sample of the book buyer thank-you letter
//   preview_pilot / pilot_welcome  admin – welcome letters for a free pilot team: creates the accounts, the team and the seats
//   pilot_setup  public (signed link, 14 days, first sign-in only) – a new pilot learner chooses a password
//   gift         admin   – thank-you gift: creates the account if needed, grants products, emails how to sign in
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
const transports: Record<string, nodemailer.Transporter> = {};
// Provider switch (Karen, Dec 18 2026): the "provider" value in the email settings chooses the service, "ses" (Amazon) or "resend".
// With no value set, mail goes through Resend when the RESEND_API_KEY secret exists, otherwise Amazon SES.
// Both sets of secrets stay in place, so switching back is one settings change and nothing is retyped.
type Provider = "ses" | "resend";
function mailer(want?: Provider) {
  const key = Deno.env.get("RESEND_API_KEY"), sesUser = Deno.env.get("SES_SMTP_USER"), sesPass = Deno.env.get("SES_SMTP_PASS");
  const provider: Provider = want === "ses" && sesUser && sesPass ? "ses" : want === "resend" && key ? "resend" : key ? "resend" : "ses";
  const user = provider === "resend" ? "resend" : sesUser, pass = provider === "resend" ? key : sesPass;
  if (!user || !pass) throw new Error("Email is not connected yet (RESEND_API_KEY, or SES_SMTP_USER / SES_SMTP_PASS secrets missing).");
  transports[provider] ??= nodemailer.createTransport({
    host: provider === "resend" ? "smtp.resend.com" : (Deno.env.get("SES_SMTP_HOST") ?? "email-smtp.us-east-2.amazonaws.com"),
    port: 465, secure: true, auth: { user, pass }, pool: true, maxConnections: 1,
  });
  return transports[provider];
}

type Cfg = { from_name: string; from_email: string; reply_to: string; alert_to: string; address: string; rate_per_sec?: number; auto_reply?: boolean; provider?: Provider };
async function cfg(): Promise<Cfg> {
  const { data } = await db.from("settings").select("value").eq("key", "email").maybeSingle();
  return { from_name: "Dr. Karen Hamilton", from_email: "info@cutthecrapleadership.com", reply_to: "info@cutthecrapleadership.com",
    alert_to: "info@cutthecrapleadership.com", address: "", ...(data?.value ?? {}) };
}

async function send(c: Cfg, o: { to: string; subject: string; html: string; text: string; kind: string;
  campaign_id?: string; headers?: Record<string, string>; replyTo?: string }) {
  // Never email an address that hard-bounced or marked us as spam (filled in by the ses-events function).
  const { data: blocked } = await db.from("email_suppressions").select("reason").eq("email", o.to.trim().toLowerCase()).maybeSingle();
  if (blocked) {
    await db.from("email_log").insert({ to_email: o.to, subject: o.subject, kind: o.kind, campaign_id: null, status: "suppressed", error: `Not sent: address is on the suppression list (${blocked.reason}).` });
    return false;
  }
  try {
    const info = await mailer(c.provider).sendMail({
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
const YOUTUBE = "https://www.youtube.com/channel/UC2I4Iaj7enA2HZBRs8jnZ7A?sub_confirmation=1";
const LINKEDIN = "https://www.linkedin.com/in/dr-karen-hamilton-dsl-07b77133/";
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
    // YouTube link with the YouTube logo beside it: [[YouTube: Watch the podcast|https://...]]
    const yt = b.match(/^\[\[YouTube:\s*(.+?)\|(https?:\/\/\S+?)\]\]$/);
    if (yt) return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 22px"><tr><td style="padding-right:10px;vertical-align:middle"><a href="${esc(yt[2])}"><img src="${SITE}/youtube-icon-email.png" width="34" height="24" alt="YouTube" style="display:block;border:0"></a></td><td style="vertical-align:middle;font-family:${SANS};font-size:16px;line-height:1.4"><a href="${esc(yt[2])}" style="color:${C.camelDark};text-decoration:underline;font-weight:600">${inline(yt[1])}</a></td></tr></table>`;
    const btn = b.match(/^\[\[(.+?)\|(https?:\/\/\S+?)\]\]$/);
    if (btn) return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="background:${C.camel}"><a href="${esc(btn[2])}" style="display:inline-block;padding:14px 28px;font-family:${SANS};font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#ffffff;text-decoration:none">${esc(btn[1])}</a></td></tr></table>`;
    // Picture on its own line: ![description](image address){link address}. The link part is optional.
    const img = b.match(/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)(?:\{(https?:\/\/[^}\s]+)\})?$/);
    if (img) {
      const tag = `<img src="${esc(img[2])}" width="320" alt="${esc(img[1])}" style="display:block;width:320px;max-width:100%;height:auto;border:0">`;
      return `<p style="margin:6px 0 22px">${img[3] ? `<a href="${esc(img[3])}">${tag}</a>` : tag}</p>`;
    }
    if (b === "---") return `<hr style="border:0;border-top:1px solid ${C.line};margin:28px 0">`;
    if (b.startsWith("## ")) return `<h3 style="margin:26px 0 10px;font-family:${SERIF};font-size:22px;font-weight:600;color:${C.head}">${inline(b.slice(3))}</h3>`;
    if (b.startsWith("# ")) return `<h2 style="margin:0 0 14px;font-family:${SERIF};font-size:30px;font-weight:500;line-height:1.2;color:${C.head}">${inline(b.slice(2))}</h2>`;
    const lines = b.split("\n");
    if (lines.every((l) => /^[-•]\s/.test(l))) return `<ul style="margin:0 0 18px;padding-left:22px">${lines.map((l) => `<li style="${P};margin-bottom:6px">${inline(l.slice(2))}</li>`).join("")}</ul>`;
    return `<p style="${P}">${lines.map(inline).join("<br>")}</p>`;
  }).join("\n");
}
const SIGN_TXT = "\n\nCut the CRAP. Keep the care. Do the work.\n\nSincerely,\nDr. Karen Hamilton\nFounder, Cut the CRAP Leadership\nPodcast: " + SITE + "/cappuccinos\nYouTube: " + YOUTUBE + "\nLinkedIn: " + LINKEDIN;
export function bodyToText(body: string) {
  return body.replace(/^!\[([^\]]*)\]\(\S+?\)(?:\{(\S+?)\})?$/gm, (_m, alt, link) => link ? `${alt}: ${link}` : alt).replace(/\[\[(.+?)\|(\S+?)\]\]/g, "$1: $2").replace(/\[([^\]]+)\]\((\S+?)\)/g, "$1 ($2)").replace(/\*\*|^#+ /gm, "");
}

// The same picture, YouTube logo and podcast link in every email Dr. K sends to readers and customers (Karen, Dec 17 2026).
// Left out of the alerts she receives herself, of order receipts (kept plain so they look official), and of an email whose body already shows the photo or the show cover.
const BLUSH = "#f9ebe8", BLUSH_LINE = "#efd3ce";   // soft pink, matched to her pink podcast outfit
const PODCAST_BLOCK = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;background:${BLUSH};border:1px solid ${BLUSH_LINE}"><tr><td style="padding:20px 22px 2px"><p style="margin:0 0 12px"><a href="${SITE}/cappuccinos"><img src="${SITE}/dr-k-pink-sofa-email.jpg" width="320" alt="Dr. K on the Cappuccinos &amp; Cuts sofa" style="display:block;width:320px;max-width:100%;height:auto;border:0"></a></p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 18px"><tr><td style="padding-right:10px;vertical-align:middle"><a href="${SITE}/cappuccinos"><img src="${SITE}/youtube-icon-email.png" width="34" height="24" alt="YouTube" style="display:block;border:0"></a></td><td style="vertical-align:middle;font-family:${SANS};font-size:16px;line-height:1.4"><a href="${SITE}/cappuccinos" style="color:${C.camelDark};text-decoration:underline;font-weight:600">Watch Cappuccinos &amp; Cuts on YouTube</a></td></tr></table></td></tr></table>`;
// Closing Dr. K wrote for the welcome email and the "Shall I save you a seat?" invitation (Dec 17 2026).
const AMAZON_PAPERBACK = "https://a.co/d/0bR4w1VQ";
const SEAT_SIGN = `<tr><td style="padding:0 40px 30px"><p style="${P};margin:0 0 6px">Until next time, keep leading with courage, clarity, and integrity.</p>
<p style="margin:0;font-family:${SERIF};font-size:22px;font-style:italic;color:${C.head}">Dr. K</p>
<img src="${SITE}/academy/assets/signature-email.png" width="300" alt="Dr. Karen Hamilton" style="display:block;width:300px;max-width:85%;height:auto;border:0;margin:8px 0 4px">
<p style="margin:2px 0 0;font-family:${SANS};font-size:15px;font-weight:600;color:${C.head}">Dr. Karen Hamilton</p>
<p style="margin:2px 0 0;font-family:${SANS};font-size:13px;letter-spacing:.04em;color:${C.muted}">Author &nbsp;|&nbsp; Leadership Strategist &nbsp;|&nbsp; Educator</p>
<p style="margin:2px 0 0;font-family:${SANS};font-size:13px;letter-spacing:.04em;color:${C.muted}">Cut the CRAP Leadership&trade;</p>
<p style="margin:14px 0 0;font-family:${SERIF};font-size:19px;font-style:italic;color:${C.head}">Brew the coffee. Sip the truth. Cut the CRAP.</p>
<p style="margin:14px 0 0;font-family:${SANS};font-size:13px;line-height:1.9;color:${C.muted}">${[["Website", SITE], ["Podcast", SITE + "/cappuccinos"], ["YouTube", YOUTUBE], ["LinkedIn", LINKEDIN], ["Paperback on Amazon", AMAZON_PAPERBACK]].map(([l, u]) => `<a href="${u}" style="color:${C.camelDark};text-decoration:underline">${l}</a>`).join(" &nbsp;&middot;&nbsp; ")}</p></td></tr>`;
const SEAT_SIGN_TXT = "\n\nUntil next time, keep leading with courage, clarity, and integrity.\n\nDr. K\nDr. Karen Hamilton\nAuthor | Leadership Strategist | Educator\nCut the CRAP Leadership\nBrew the coffee. Sip the truth. Cut the CRAP.\n\nWebsite: " + SITE + "\nPodcast: " + SITE + "/cappuccinos\nYouTube: " + YOUTUBE + "\nLinkedIn: " + LINKEDIN + "\nPaperback on Amazon: " + AMAZON_PAPERBACK;
function layout(c: Cfg, inner: string, o: { preheader?: string; unsubscribeUrl?: string; closing?: boolean; reason?: string; unsubscribeLabel?: string; plain?: boolean; sign?: "seat"; prefsUrl?: string } = {}) {
  const foot = [
    esc(o.reason ?? `You are receiving this because you asked to hear from Dr. Karen Hamilton at cutthecrapleadership.com.`),
    c.address ? esc(c.address) : "",
    [o.prefsUrl ? `<a href="${esc(o.prefsUrl)}" style="color:${C.muted};text-decoration:underline">Manage preferences</a>` : "",
      o.unsubscribeUrl ? `<a href="${esc(o.unsubscribeUrl)}" style="color:${C.muted};text-decoration:underline">${esc(o.unsubscribeLabel ?? "Unsubscribe")}</a>` : ""].filter(Boolean).join(" &nbsp;&middot;&nbsp; "),
  ].filter(Boolean).join("<br>");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title></title></head>
<body style="margin:0;padding:0;background:${C.satin}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(o.preheader ?? "")}&#8204;&nbsp;&#8204;&nbsp;&#8204;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.satin}"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${C.ivory};border:1px solid ${C.line}">
<tr><td style="height:8px;background:${BLUSH};font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td align="center" style="padding:28px 36px 18px"><a href="${SITE}"><img src="${SITE}/email-logo.png" width="260" alt="Cut the CRAP Leadership" style="display:block;width:260px;max-width:80%;height:auto;border:0;background:#FBF7F1"></a></td></tr>
<tr><td align="center" style="padding:11px 20px;background:${BLUSH};border-top:1px solid ${BLUSH_LINE};border-bottom:1px solid ${BLUSH_LINE};font-family:${SANS};font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:${C.camelDark}">Then lead with clarity</td></tr>
<tr><td style="padding:34px 40px 18px">${inner}</td></tr>
${o.closing === false || o.plain || /dr-k-pink-sofa-email\.jpg|dr-k-navy-email\.jpg|cappuccinos-cuts-cover-email\.jpg/.test(inner) ? "" : `<tr><td style="padding:0 40px 8px">${PODCAST_BLOCK}</td></tr>`}
${o.closing === false ? "" : o.sign === "seat" ? SEAT_SIGN : `<tr><td style="padding:0 40px 30px"><p style="margin:0 0 18px;font-family:${SERIF};font-size:20px;font-style:italic;color:${C.head}">Cut the CRAP. Keep the care. Do the work.</p>
<p style="${P};margin:0">Sincerely,</p>
<img src="${SITE}/academy/assets/signature-email.png" width="300" alt="Dr. Karen Hamilton" style="display:block;width:300px;max-width:85%;height:auto;border:0;margin:8px 0 2px">
<p style="margin:2px 0 0;font-family:${SANS};font-size:13px;letter-spacing:.04em;color:${C.muted}">Founder, Cut the CRAP Leadership&trade;</p>
<p style="margin:14px 0 0;font-family:${SANS};font-size:13px;color:${C.muted}"><a href="${SITE}/cappuccinos" style="color:${C.camelDark};text-decoration:underline">Watch the podcast</a> &nbsp;&middot;&nbsp; <a href="${YOUTUBE}" style="color:${C.camelDark};text-decoration:underline">Watch on YouTube</a> &nbsp;&middot;&nbsp; <a href="${LINKEDIN}" style="color:${C.camelDark};text-decoration:underline">Connect on LinkedIn</a></p></td></tr>`}
<tr><td style="padding:20px 40px 26px;background:${C.satin};border-top:1px solid ${C.line};font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted}">${foot}</td></tr>
</table></td></tr></table></body></html>`;
}

// ---------- unsubscribe confirmation ----------
// One short confirmation, sent once at the moment someone leaves the list. Not a newsletter: no unsubscribe link, nothing follows it.
export function unsubscribedAt(d: Date) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "long", month: "long", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit" }).format(d).replace(/,? (?:at )?(\d{1,2}:\d{2})/, " at $1") + " Central";
}
export function unsubscribeBody(email: string, name: string | null | undefined, when: Date, token?: string | null) {
  const first = String(name ?? "").trim().split(/\s+/)[0].replace(/[^\p{L}'-]/gu, "");
  return `# You're unsubscribed.

${first ? `${first}, this` : "This"} confirms that ${email} was removed from my newsletter list on ${unsubscribedAt(when)}. You won't get any more newsletters from me.

Thank you kindly for the time you gave me in your inbox. The door's always open and the coffee's always on, so you're welcome back anytime.

[[Come Back Anytime|${token ? `${SITE}/unsubscribe.html?t=${token}&back=1` : `${SITE}/#notes`}]]

![Cappuccinos & Cuts with Dr. K](${SITE}/cappuccinos-cuts-cover-email.jpg){${SITE}/cappuccinos}

And if you'd like leadership talk without the email, pull up a chair at Cappuccinos & Cuts with Dr. K, my podcast.

[[YouTube: Watch Cappuccinos & Cuts on YouTube|${SITE}/cappuccinos]]`;
}
async function confirmUnsubscribe(row: { email: string; name?: string | null; token?: string | null } | null | undefined, when: Date) {
  if (!row?.email) return;
  try {
    const c = await cfg(), body = unsubscribeBody(row.email, row.name, when, row.token);
    await send(c, { to: row.email, subject: "You're unsubscribed (and welcome back anytime)", kind: "unsubscribe_confirm",
      html: layout(c, bodyToHtml(body), { preheader: "This confirms you were removed from the list.",
        reason: "This is a one-time confirmation that you unsubscribed. You will not receive any more newsletters from Dr. Karen Hamilton." }),
      text: bodyToText(body) + SIGN_TXT });
  } catch (_) { /* the unsubscribe itself already succeeded; never fail it because the confirmation could not be sent */ }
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
  const table = type === "bulk" ? "bulk_requests" : type === "mission" ? "mission_verifications" : "leads";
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
  } else if (type === "mission") {
    subject = `Mission discount proof to review: ${row.organization} (${row.org_type})`;
    heading = "New mission discount request";
    details = { name: row.name, email: row.email, organization: row.organization, type: row.org_type, ein: row.ein,
      website: row.website, document: row.file_name, notes: row.notes };
    link = `${SITE}/academy/admin/index.html#leads`;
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
  if (type === "mission") {
    const first = String(row.name ?? "").trim().split(/\s+/)[0] || "there";
    const body = [`# Thank you, ${first}.`,
      `We received the proof for **${row.organization}**. We'll review it within two business days and email your 15% discount code to this address.`,
      "Questions in the meantime? Just reply to this email."].join("\n\n");
    await send(c, { to: row.email, subject: "We received your mission discount request | Cut the CRAP Leadership", kind: "auto-reply",
      html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
  }
  if (type === "lead") {
    await inquiryReply(c, row);
    if (/book club/i.test(row.kind)) await sendKit(c, "bookclub", row.email, row.name, true);
    if (/self-assessment/i.test(row.kind)) await sendKit(c, "selfassessment", row.email, row.name, true, assessResults(row.details));
  }
  return { ok: true };
}


// Free Self-Assessment: turn the saved answers (C1..P3) into a personal results section for the email.
const AS_L: Record<string, string> = { C: "Complacency", R: "Red Tape", A: "Assumptions", P: "Politics" };
const AS_DEF: Record<string, string> = { C: "Comfort has replaced an honest look at results.", R: "Steps use up energy without adding needed protection or value.", A: "Unchecked beliefs shape decisions about people or work.", P: "Image, access or favoritism gets in the way of honest work." };
const AS_LOOK: Record<string, string> = { C: "delayed improvements, recurring complaints, outdated services and missed milestones", R: "repeated handoffs, duplicate data entry, unclear ownership and avoidable waiting", A: "misunderstood needs, repeated rework, overlooked talent and preventable conflict", P: "inconsistent exceptions, unexplained decisions, silence in meetings and selective information" };
const AS_ASK: Record<string, string> = { C: "What are we protecting simply because it used to work?", R: "What does this step protect, and who owns it?", A: "What belief are we acting on that no one has verified?", P: "Can people tell the truth here without being punished for raising it?" };
const AS_MOVE: Record<string, string> = {
  C: "Choose one program, habit or service whose reputation may be stronger than its current results. Ask: Is it doing what we promised? What evidence would convince someone who wasn't in the room? Would we design it the same way if we started tomorrow? Honor the history, then review the present.",
  R: "Put one frustrating process on a single page. For every form, approval and wait, ask: What does this step protect? Who owns it? Keep every legal, safety, financial and ethical safeguard. Question the steps nobody can explain.",
  A: "Write down one belief you hold about a person or situation. Underneath, write only what you directly observed. Then ask one fair, open question before you decide: \"What am I missing about this from your position?\"",
  P: "Pick one upcoming decision. Write the criteria before you think about names. Then try the swap test: if this involved someone less connected, or someone I don't like, would the standard change? If yes, stop and review." };
const AS_STMT: Record<string, string> = { C1: "We keep doing work because it is familiar even when its results are unclear.", C2: "Problems are allowed to repeat because no one wants to challenge the current approach.", C3: "Our leaders celebrate prior achievements more often than they review present outcomes.", R1: "Decisions or services stall in approval steps whose purpose is unclear.", R2: "People complete the same forms or provide the same information more than once.", R3: "We cannot clearly distinguish required safeguards from inherited habits.", A1: "Decisions are made about employees or customers without checking their perspective.", A2: "We treat titles, age, tenure or first impressions as substitutes for evidence.", A3: "Team members are reluctant to ask, \"How do we know?\" before acting.", P1: "People avoid raising concerns because they fear the reaction.", P2: "Decisions depend more on relationships or appearances than on published criteria.", P3: "Bad news is softened, hidden or delayed before it reaches decision-makers." };
function asBand(x: number | null) { return x === null ? "Not enough answers to judge" : x < 2 ? "Low observed obstruction" : x < 3 ? "Emerging concern" : x < 4 ? "Needs attention" : "Urgent review"; }
function asMean(l: string, x: number | null) {
  const n = AS_L[l];
  if (x === null) return "You marked most of these N/O, so there isn't enough to judge. Watch for it over the next few weeks, then take the assessment again.";
  if (x < 2) return `You rarely see ${n} on your team right now. That's a strength. Protect it by keeping the question below in your regular conversations.`;
  if (x < 3) return `${n} shows up now and then. It's early, which is the best time to deal with it, before it becomes "just how we do things here."`;
  if (x < 4) return `${n} is showing up regularly and is likely costing your team time, trust or results. Make it a priority in the next 30 days.`;
  return `${n} is a consistent pattern on your team. It is very likely slowing your people down and wearing out your best performers. Start here.`;
}
export function assessResults(d: Record<string, unknown> | null | undefined): string | null {
  if (!d || !("C1" in d)) return null;
  const v = (k: string) => { const x = Number(d[k]); return x >= 1 && x <= 5 ? x : null; };
  const s: Record<string, number | null> = {};
  for (const l of Object.keys(AS_L)) { const xs = [1, 2, 3].map((i) => v(l + i)).filter((x): x is number => x !== null); s[l] = xs.length >= 2 ? xs.reduce((a, c) => a + c, 0) / xs.length : null; }
  const have = Object.keys(s).filter((l) => s[l] !== null);
  if (!have.length) return null;
  const mx = Math.max(...have.map((l) => s[l] as number));
  const hi = have.filter((l) => s[l] === mx);
  const order = Object.keys(s).sort((a, b) => (s[b] ?? -1) - (s[a] ?? -1));
  const f = (x: number | null) => x === null ? "n/a" : x.toFixed(1);
  const parts = ["## Your results",
    `Your highest score is **${hi.map((l) => AS_L[l]).join(" and ")}** (${mx.toFixed(1)}, ${asBand(mx).toLowerCase()}). That's where to focus first.`,
    Object.keys(AS_L).map((l) => `- **${l} · ${AS_L[l]}:** ${f(s[l])} (${asBand(s[l])})`).join("\n"),
    "*How to read your scores: each letter is the average of its three statements, from 1 (rarely seen) to 5 (seen consistently). 1.0 to 1.9 is low, 2.0 to 2.9 an emerging concern, 3.0 to 3.9 needs attention and 4.0 to 5.0 calls for an urgent review.*",
    "## What each score means"];
  for (const l of order) {
    const strong = [1, 2, 3].map((i) => l + i).filter((k) => (v(k) ?? 0) >= 4);
    parts.push(`**${AS_L[l]}: ${f(s[l])}${hi.includes(l) ? " · Start here" : ""}**\n${AS_DEF[l]}`, asMean(l, s[l]));
    if (strong.length) parts.push("What stood out in your answers:", strong.map((k) => `- ${AS_STMT[k]} *(you scored it ${v(k)})*`).join("\n"));
    parts.push(`**What it can look like:** ${AS_LOOK[l]}.\n**The question to ask:** *${AS_ASK[l]}*`);
  }
  for (const l of hi) parts.push(`## Your first move: ${AS_L[l]}`, AS_MOVE[l]);
  parts.push("## The four questions to keep asking", "- What are we tolerating?\n- What is it costing the people we serve?\n- What must we stop, repair or protect?\n- Who will own the change and report back?",
    "**The leader goes first.** Before you ask your team to change, name one thing you have done that made their work harder, and what you will do about it.",
    "*These are practical discussion bands, not research cutoffs. A single serious concern about ethics, safety, money or retaliation deserves prompt attention through the proper channel, whatever the average says. This is a self-reflection tool for leadership education. It is not a psychological test or a diagnosis, it is not professional advice, and it should not be used to make decisions about any individual's job. Read our [Disclaimer](https://cutthecrapleadership.com/disclaimer.html).*",
    "---");
  return parts.join("\n\n");
}

// Client downloads: private PDFs, emailed as signed links that expire.
type Kit = { name: string; subject: string; intro: string; auto?: boolean; files: { title: string; path: string }[]; after?: string };
async function sendKit(c: Cfg, key: string, to: string, name?: string | null, autoOnly = false, extra?: string | null) {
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
  const body = [`# Hello, ${first}.`, extra ? "Thank you for taking the CRAP Leadership Self-Assessment. Here are your results, what each score means, and your first move. Your printable copy is below." : kit.intro, extra || "", "## Your downloads", ...links,
    `*These download links work for ${days} days. Save the files to your computer. Need a fresh link later? Just reply to this email.*`,
    kit.after || "", "Questions? Reply to this email and I'll get back to you within two business days."].filter(Boolean).join("\n\n");
  const ok = await send(c, { to, subject: extra ? "Your CRAP Leadership Self-Assessment results" : kit.subject, kind: "kit", html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
  return ok ? { ok, to, sent: links.length } : { ok: false, error: "Amazon did not accept the email. See the send log." };
}

// Thank-you email with prices for speaking, workshop and coaching inquiries.
type Svc = { label: string; intro: string; items: [string, string, string][]; note?: string; includes?: string[]; prices_heading?: string };

// Academy courses for a team: what the organization gets, list prices per person (live from Products & Pricing),
// and the team discount for their size.
async function academyTeamsSection(s: Svc, row: Record<string, any>) {
  const out = [`## What your organization gets`, s.intro];
  if (s.includes?.length) out.push(s.includes.map((x) => `- ${x}`).join("\n"));
  const { data: prods } = await db.from("products").select("title, price_cents, kind, status, sort_order")
    .in("kind", ["course", "program", "bundle"]).neq("status", "archived").order("sort_order");
  const list = (prods ?? []).filter((p) => p.price_cents > 0 && !/ebook|book/i.test(p.title));
  if (list.length) out.push(`## ${s.prices_heading || "Course prices per person"}`,
    list.map((p) => `- **${p.title}:** $${(p.price_cents / 100).toFixed(p.price_cents % 100 ? 2 : 0)}`).join("\n"));
  out.push("## Team pricing", "The larger your team, the lower the price per person.",
    s.items.map(([l, p, n]) => `- **${l}:** ${p}${n ? ` (${n})` : ""}`).join("\n"));
  const size = parseInt(String(row.details?.team_size ?? ""), 10);
  if (size > 0) {
    const tier = size >= 100 ? "a custom quote, built around your organization" : size >= 50 ? "25% off every course" : size >= 25 ? "20% off every course"
      : size >= 10 ? "15% off every course" : size >= 5 ? "10% off every course" : null;
    out.push(tier ? `For a team of ${size}, that means **${tier}**.`
      : `Team pricing starts at 5 people. For a smaller group, each person can enroll at the list price in the Academy store.`);
  }
  if (s.note) out.push(`*${s.note}*`);
  return out;
}
const usd = (cents: number) => "$" + (cents / 100).toLocaleString("en-US", cents % 100 ? { minimumFractionDigits: 2 } : {});
// deno-lint-ignore no-explicit-any
export function priceLines(v: any, group: string): [string, string, string][] {
  // deno-lint-ignore no-explicit-any
  return (v?.items ?? []).filter((i: any) => i.group === group && i.active !== false && i.price_cents > 0)
    // deno-lint-ignore no-explicit-any
    .map((i: any) => [i.label, `${i.starting_at ? "Starting at " : ""}${usd(i.price_cents)}${i.per ? " " + i.per : ""}`, i.note ?? ""]);
}
// Emails for the private client pages: the link (Karen presses Send), the signed copy, and the payment receipt.
async function dealEmail(id: string, type: string, amount?: number) {
  const { data: d } = await db.from("client_deals").select("*").eq("id", id).maybeSingle();
  if (!d) return { ok: false };
  const c = await cfg(), url = `${SITE}/client.html?t=${d.token}`, first = String(d.client_name).trim().split(/\s+/)[0], who = d.organization || d.client_name;
  const day = (x: string) => new Date(x + "T12:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const what = d.items.map((i: { label: string }) => `- ${i.label}`).join("\n");
  const left = d.total_cents - d.paid_cents;
  let subject: string, body: string;
  if (type === "sent") {
    subject = `Your proposal from Dr. Karen Hamilton`;
    body = [`# Hello, ${first}.`, "Your proposal is ready. Here is what it covers:", what,
      `You can read it, sign the agreement and pay by card, all on one private page. It's good through **${day(d.valid_until)}**.`, `[[Open My Proposal|${url}]]`,
      "Please keep this link to yourself, because anyone who has it can see your proposal.", "Questions first? Just reply to this email."].join("\n\n");
  } else if (type === "signed") {
    subject = "Your signed agreement | Cut the CRAP Leadership";
    body = [`# Thank you, ${first}.`, `Your agreement is signed. You can open, print or save your copy any time.`, `[[View My Agreement|${url}]]`,
      `The next step is your ${d.deposit_cents < d.total_cents ? "deposit" : "payment"} of **${usd(d.deposit_cents)}**, which holds your date. You can pay it on the same page.`].join("\n\n");
  } else {
    subject = "Payment received | Cut the CRAP Leadership";
    body = [`# Thank you, ${first}.`, `We received your payment of **${usd(amount ?? 0)}** on ${day(new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }))}.`, what,
      left > 0 ? `Your balance is **${usd(left)}**, due on or before the day of your first session. You can pay it on the same page.` : "You're paid in full.",
      `[[View My Agreement and Payments|${url}]]`, "I'll be in touch within two business days to plan the details with you."].join("\n\n");
  }
  const ok = await send(c, { to: d.client_email, subject, kind: "client_" + type,
    html: layout(c, bodyToHtml(body), { plain: true, reason: "You are receiving this because you are working with Dr. Karen Hamilton." }), text: bodyToText(body) + SIGN_TXT });
  if (type !== "sent") {
    const head = type === "signed" ? `${who} signed the agreement` : `${who} paid ${usd(amount ?? 0)}`;
    const inner = `<h2 style="margin:0 0 16px;font-family:${SERIF};font-size:28px;font-weight:500;color:${C.head}">${esc(head)}</h2><table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px">${rows({ name: d.client_name, email: d.client_email, organization: d.organization, services: d.items.map((i: { label: string }) => i.label).join(", "), total: usd(d.total_cents), paid_so_far: usd(d.paid_cents), date: d.event_on })}</table>${bodyToHtml(`[[Open in Business Portal|${SITE}/academy/admin/proposal.html?id=${d.id}]]`)}`;
    await send(c, { to: c.alert_to, subject: head, kind: "alert", replyTo: d.client_email, html: layout(c, inner, { closing: false }), text: head });
  }
  return { ok };
}
async function inquiryReply(c: Cfg, row: Record<string, any>) {
  const { data } = await db.from("settings").select("value").eq("key", "inquiry_replies").maybeSingle();
  const r = data?.value;
  if (!r?.enabled) return;
  // Podcast guest requests never get the priced reply, whatever words the topic idea uses.
  if (/podcast guest/i.test(String(row.kind ?? ""))) return;
  // Forms save answers under their labels ("Format", "Team size"); read them as format, team_size.
  row = { ...row, details: Object.fromEntries(Object.entries(row.details ?? {}).map(([k, v]) => [k.trim().toLowerCase().replace(/\s+/g, "_"), v])) };
  // Free pilot requests never get prices or a discovery call: the page says nothing is for sale.
  if (/pilot/i.test(`${row.kind ?? ""} ${row.details.format ?? ""}`)) return;
  const all = [row.kind, ...Object.values(row.details ?? {})].join(" ").toLowerCase();
  const fmt = String(row.details?.format ?? "").toLowerCase();
  const keys: string[] = [];
  if (/academy|professional development|courses for our team/.test(fmt)) {
    // Team training through the Academy. "Workshop + Academy courses" gets both sections.
    if (/workshop/.test(fmt)) keys.push("workshops");
    keys.push("academy_teams");
  } else {
    if (/speak|keynote/.test(all)) keys.push("speaking");
    if (/workshop|retreat|audit|30-day|series/.test(all)) keys.push("workshops");
    if (/coach/.test(all)) keys.push("coaching");
  }
  // Prices come from the one price list (Portal > Sales > Prices), so this email always matches the proposals.
  const { data: pl } = await db.from("settings").select("value").eq("key", "service_prices").maybeSingle();
  for (const k of ["speaking", "workshops", "coaching"]) {
    const list = priceLines(pl?.value, k);
    if (r[k] && list.length) r[k] = { ...r[k], items: list };
  }
  const svcs = keys.map((k) => r[k] as Svc).filter(Boolean);
  if (!svcs.length) return;
  const first = String(row.name ?? "").trim().split(/\s+/)[0] || "there";
  const what = svcs.map((s) => s.label).join(" and ");
  const parts = [`# Thank you, ${first}.`,
    `Thank you for reaching out about ${what}. I read every inquiry personally, and I will follow up within two business days to learn more about your people and your goals.`];
  for (const s of svcs) {
    if (s === r.academy_teams) { parts.push(...(await academyTeamsSection(s, row))); continue; }
    parts.push(`## ${s.label.charAt(0).toUpperCase() + s.label.slice(1)}: investment`, s.intro,
      s.items.map(([l, p, n]) => `- **${l}:** ${p}${n ? ` (${n})` : ""}`).join("\n"));
    if (s.note) parts.push(`*${s.note}*`);
  }
  if (r.footer_note) parts.push(r.footer_note);
  parts.push("## The next step", "The best place to start is a short discovery call. We'll talk about your goals and what's getting in the way, and I'll recommend the right fit.");
  if (r.booking_url) parts.push(`[[Book a Discovery Call|${r.booking_url}]]`);
  parts.push("Have a question before then? Just reply to this email.");
  const body = parts.join("\n\n");
  await send(c, { to: row.email, subject: `Thank you for your ${what} inquiry | Cut the CRAP Leadership`, kind: "auto-reply",
    html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
}

// Welcome email for an organization leader or team manager, sent from Portal > Learning Reports.
// Text lives in settings key "org_welcome" (editable); {first}, {org}, {team} and {site} are filled in.
async function orgWelcome(c: Cfg, userId: string, orgId: string, teamId?: string | null) {
  const [{ data: p }, { data: org }, { data: team }, { data: tpl }] = await Promise.all([
    db.from("profiles").select("email, full_name").eq("id", userId).maybeSingle(),
    db.from("organizations").select("name").eq("id", orgId).maybeSingle(),
    teamId ? db.from("teams").select("name").eq("id", teamId).maybeSingle() : Promise.resolve({ data: null }),
    db.from("settings").select("value").eq("key", "org_welcome").maybeSingle()]);
  if (!p?.email || !org) return { ok: false, error: "Leader or organization not found." };
  const t = tpl?.value; if (!t?.body) return { ok: false, error: "The organization welcome email has not been set up." };
  const fill = (x: string) => x.replace(/\{first\}/g, String(p.full_name ?? "").trim().split(/\s+/)[0] || "there")
    .replace(/\{org\}/g, org.name).replace(/\{team\}/g, team?.name ?? org.name).replace(/\{site\}/g, SITE);
  const body = fill(teamId && t.manager_body ? t.manager_body : t.body);
  const subject = fill(teamId && t.manager_subject ? t.manager_subject : t.subject);
  const ok = await send(c, { to: p.email, subject, kind: "org-welcome", html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
  return ok ? { ok, to: p.email } : { ok: false, error: "The email did not send. See the send log." };
}

// Mission discount: approve (creates a 15% code tied to the Stripe coupon in settings) or decline, and email the organization.
async function missionDecision(c: Cfg, id: string, approve: boolean, reason?: string) {
  const { data: v } = await db.from("mission_verifications").select("*").eq("id", id).maybeSingle();
  if (!v) return { ok: false, error: "Request not found." };
  if (v.status !== "pending") return { ok: false, error: `This request was already ${v.status}.` };
  const first = String(v.name ?? "").trim().split(/\s+/)[0] || "there";
  let body: string, subject: string, code: string | null = null;
  if (approve) {
    const { data: s } = await db.from("settings").select("value").eq("key", "mission_discount").maybeSingle();
    const m = s?.value ?? {};
    if (!m.stripe_coupon_id) return { ok: false, error: "Add the Stripe coupon ID for the mission discount in Settings first." };
    const pct = Number(m.percent) || 15, months = Number(m.months) || 12;
    const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", rnd = crypto.getRandomValues(new Uint8Array(6));
    code = "MISSION-" + Array.from(rnd, (x) => abc[x % abc.length]).join("");
    const expires = new Date(); expires.setMonth(expires.getMonth() + months);
    const { error } = await db.from("discount_codes").insert({ code, percent_off: pct, expires_at: expires.toISOString(), stripe_coupon_id: m.stripe_coupon_id });
    if (error) return { ok: false, error: error.message };
    subject = "Your mission discount code | Cut the CRAP Leadership";
    body = [`# Welcome, ${first}.`,
      `Thank you for the work **${v.organization}** does. Your organization is verified for **${pct}% off** Academy courses, programs and team purchases.`,
      `## Your code: ${code}`,
      `Enter it at checkout in the Academy. It's good until ${expires.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. For a team of 5 or more people, reply to this email and we'll apply it to your quote, on top of team pricing.`,
      `[[Visit the Academy|${SITE}/academy/store.html]]`,
      "Please keep this code within your organization. Questions? Just reply to this email."].join("\n\n");
  } else {
    subject = "About your mission discount request | Cut the CRAP Leadership";
    body = [`# Thank you, ${first}.`,
      `Thank you for sending the information for **${v.organization}**. We weren't able to verify it for the mission discount yet.`,
      reason ? `**What we need:** ${reason}` : "",
      `You can send a new document anytime at [the mission discount page](${SITE}/academy/mission-discount.html), or just reply to this email with questions.`].filter(Boolean).join("\n\n");
  }
  const sent = await send(c, { to: v.email, subject, kind: "mission", html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
  await db.from("mission_verifications").update({ status: approve ? "approved" : "declined", discount_code: code,
    decided_at: new Date().toISOString(), review_notes: [v.review_notes, reason ? "Reason sent: " + reason : ""].filter(Boolean).join("\n") || null }).eq("id", id);
  return { ok: true, code, emailed: sent, to: v.email };
}

async function campaignEmail(c: Cfg, camp: { subject: string; preheader?: string | null; body: string }, token?: string, sign?: "seat") {
  const unsub = token ? `${SITE}/unsubscribe.html?t=${token}` : `${SITE}/unsubscribe.html`;
  const prefs = token ? `${SITE}/preferences.html?t=${token}` : `${SITE}/preferences.html`;
  const body = camp.body.replaceAll("{preferences}", prefs);   // a "Customize My Preferences" button or link in the message
  return {
    html: layout(c, bodyToHtml(body), { preheader: camp.preheader ?? "", unsubscribeUrl: unsub, prefsUrl: prefs, sign }),
    text: `${bodyToText(body)}${sign === "seat" ? SEAT_SIGN_TXT : `\n\nCut the CRAP. Keep the care. Do the work.\n\nSincerely,\nDr. Karen Hamilton\nFounder, Cut the CRAP Leadership\nPodcast: ${SITE}/cappuccinos\nYouTube: ${YOUTUBE}\nLinkedIn: ${LINKEDIN}`}\n\n--\n${c.address}\nManage preferences: ${prefs}\nUnsubscribe: ${unsub}`,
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
    db.from("subscribers").select("email, token, prefs").eq("status", "subscribed").order("created_at").limit(10000),
    db.from("email_log").select("to_email").eq("campaign_id", campaignId).eq("status", "sent").limit(10000)]);
  const already = new Set((done ?? []).map((d) => d.to_email));
  // Only confirmed subscribers (never "pending"), and only those who still want this kind of email.
  const todo = (subs ?? []).filter((s) => !already.has(s.email) && s.prefs?.[camp.topic ?? "notes"] !== false);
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
async function welcomeEmail(c: Cfg, w: { subject: string; preheader?: string; body: string; position?: number }, token?: string) {
  return campaignEmail(c, { subject: w.subject, preheader: w.preheader ?? "", body: w.body }, token, w.position === 1 ? "seat" : undefined);
}

// ---------- consent: "Shall I save you a seat?" ----------
// Imported contacts start as "pending". They get ONE invitation and nothing else unless they press "Yes, Save Me a Seat!".
// The invitation uses the welcome email (position 1) and swaps its "## Your seat is saved" section for the question and three buttons,
// and adds the "we may have crossed paths" note, so the two versions never drift apart.
const TOKEN = /^[0-9a-f-]{36}$/i;
const PREF_KEYS = ["notes", "updates", "podcast"] as const;
const INVITE_NOTE = `One quick thing first. You and I may have crossed paths through business, academia, leadership, or somewhere along life's journey. I'm reconnecting with some wonderful people as I embark on this exciting new chapter.

I'd love to keep you connected, but I also respect your time and your inbox. You get to decide whether you'd like to stay. No pressure and no hard feelings. Bless our hearts, we all get enough emails as it is!

Now, let me share a little about what I believe.`;
const INVITE_SEAT = `## Shall I save you a seat?

I'd love for you to be part of this journey. Whether you're here for leadership insights, a good conversation over cappuccino, or practical tools to grow professionally, there's a seat at the table for you.

{seat-buttons}`;
function seatButtons(token?: string, prefs = true) {
  const q = token ? `?t=${token}` : "";
  const cell = (label: string, href: string, fill: boolean) => `<tr><td style="padding:0 0 10px"><table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td align="center" style="background:${fill ? C.camel : C.ivory};border:1px solid ${fill ? C.camel : C.camel}"><a href="${href}" style="display:block;padding:14px 20px;font-family:${SANS};font-size:13px;letter-spacing:2px;text-transform:uppercase;color:${fill ? "#ffffff" : C.camelDark};text-decoration:none">${label}</a></td></tr></table></td></tr>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin:8px 0 14px;max-width:340px">${cell("Yes, Save Me a Seat!", `${SITE}/seat.html${q}`, true)}${prefs ? cell("Customize My Preferences", `${SITE}/preferences.html${q}`, false) : ""}${cell("No, Thank You", `${SITE}/unsubscribe.html${q}${q ? "&" : "?"}no=1`, false)}</table>`;
}
export function inviteBody(welcomeBody: string) {
  const parts = welcomeBody.replace(/\r/g, "").split(/\n{2,}/);
  const i = parts.findIndex((b) => /^## Your seat is saved/i.test(b.trim()));
  let j = i < 0 ? -1 : parts.findIndex((b, k) => k > i && /^#{1,2} /.test(b.trim()));
  if (i >= 0) { if (j < 0) j = parts.length; parts.splice(i, j - i, INVITE_SEAT); } else parts.push(INVITE_SEAT);
  const k = parts.findIndex((b) => /^Here is what I believe\./.test(b.trim()));
  if (k >= 0) parts[k] = parts[k].trim().replace(/^Here is what I believe\.\s*/, INVITE_NOTE + " "); else parts.splice(2, 0, INVITE_NOTE);
  return parts.join("\n\n");
}
async function inviteEmail(c: Cfg, token?: string) {
  const { data: w } = await db.from("welcome_emails").select("*").eq("position", 1).single();
  if (!w) throw new Error("Save welcome email 1 first.");
  const q = token ? `?t=${token}` : "";
  const unsub = `${SITE}/unsubscribe.html${q}${q ? "&" : "?"}no=1`, prefs = `${SITE}/preferences.html${q}`;
  const body = inviteBody(w.body).replaceAll("{preferences}", prefs);
  const reason = "You are receiving this one-time invitation because you and Dr. Karen Hamilton have crossed paths professionally. You will not receive her newsletters unless you choose \"Yes, Save Me a Seat!\"";
  return {
    subject: w.subject as string,
    html: layout(c, bodyToHtml(body).replace(/<p[^>]*>\{seat-buttons\}<\/p>/, seatButtons(token)), { preheader: w.preheader ?? "", unsubscribeUrl: unsub, prefsUrl: prefs, sign: "seat", reason }),
    text: `${bodyToText(body).replace("{seat-buttons}", `Yes, Save Me a Seat!: ${SITE}/seat.html${q}\nCustomize My Preferences: ${prefs}\nNo, Thank You: ${unsub}`)}${SEAT_SIGN_TXT}\n\n--\n${reason}\n${c.address}\nUnsubscribe: ${unsub}`,
    headers: token ? { "List-Unsubscribe": `<${FN}?action=unsubscribe&t=${token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
  };
}
async function logEvent(row: { id?: string; email?: string } | null | undefined, event: string, detail: Record<string, unknown> = {}) {
  if (!row?.email) return;
  try { await db.from("subscriber_events").insert({ subscriber_id: row.id ?? null, email: row.email, event, detail }); } catch (_) { /* the record is extra; never fail the action */ }
}
function cleanPrefs(p: unknown) {
  const o = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
  return Object.fromEntries(PREF_KEYS.map((k) => [k, o[k] !== false]));
}
// Leaves the list from any state that could still get mail. Returns the row and whether they had been a confirmed subscriber.
async function leaveList(token: string, when: Date, how: string) {
  const { data } = await db.from("subscribers").update({ status: "unsubscribed", unsubscribed_at: when.toISOString() })
    .eq("token", token).eq("status", "subscribed").select("id, email, name, token").maybeSingle();
  if (data) { await logEvent(data, "unsubscribed", { how }); return { row: data, wasSubscribed: true }; }
  const { data: p } = await db.from("subscribers").update({ status: "unsubscribed", unsubscribed_at: when.toISOString(), declined_at: when.toISOString() })
    .eq("token", token).eq("status", "pending").select("id, email, name, token").maybeSingle();
  if (p) await logEvent(p, "declined", { how });
  return { row: p, wasSubscribed: false };
}
// Sends the one invitation to pending contacts who have not had it yet. 25 per call; the Portal calls again until none remain.
async function sendInvites(limit = BATCH) {
  const c = await cfg();
  const { data: subs } = await db.from("subscribers").select("id, email, token").eq("status", "pending").is("invited_at", null).order("created_at").limit(limit);
  const gap = 1000 / Math.max(1, c.rate_per_sec ?? 1); let sent = 0;
  for (const s of subs ?? []) {
    const m = await inviteEmail(c, s.token);
    // Marked as invited first, so a failure can never lead to a second invitation.
    await db.from("subscribers").update({ invited_at: new Date().toISOString() }).eq("id", s.id);
    if (await send(c, { to: s.email, kind: "consent_invite", ...m })) { sent++; await logEvent(s, "invited"); }
    await new Promise((r) => setTimeout(r, gap));
  }
  const { count } = await db.from("subscribers").select("id", { count: "exact", head: true }).eq("status", "pending").is("invited_at", null);
  return { ok: true, sent, remaining: count ?? 0 };
}
// The one "last call" (Karen, Dec 19 2026): a short second note to contacts who were invited and never answered.
// Nobody is subscribed by it and nobody is removed by silence; they simply stay pending.
const LAST_CALL = {
  subject: "Last call: shall I save you a seat?",
  preheader: "One more knock on the door.",
  body: `Hello, friend,

A couple of weeks ago I sent you a note about my book, Cut the CRAP Leadership, and my podcast, Cappuccinos & Cuts with Dr. K.

I know how crowded an inbox gets in December, so I am knocking one more time.

If you would like one short, honest leadership note from me each month, press the button and I will save you a seat.

{seat-buttons}

If it is not for you, you do not have to do a thing, and there are no hard feelings at all.

## One thing to do today

Decide. Yes or no, either one is a good answer.`,
};
function lastCallEmail(c: Cfg, token?: string) {
  const q = token ? `?t=${token}` : "";
  const unsub = `${SITE}/unsubscribe.html${q}${q ? "&" : "?"}no=1`, prefs = `${SITE}/preferences.html${q}`;
  const reason = "You are receiving this note because you and Dr. Karen Hamilton have crossed paths professionally. You will not receive her newsletters unless you choose \"Yes, Save Me a Seat!\"";
  return {
    subject: LAST_CALL.subject,
    html: layout(c, bodyToHtml(LAST_CALL.body).replace(/<p[^>]*>\{seat-buttons\}<\/p>/, seatButtons(token, false)), { preheader: LAST_CALL.preheader, unsubscribeUrl: unsub, prefsUrl: prefs, sign: "seat", reason }),
    text: `${bodyToText(LAST_CALL.body).replace("{seat-buttons}", `Yes, Save Me a Seat!: ${SITE}/seat.html${q}\nNo, Thank You: ${unsub}`)}${SEAT_SIGN_TXT}\n\n--\n${reason}\n${c.address}\nUnsubscribe: ${unsub}`,
    headers: token ? { "List-Unsubscribe": `<${FN}?action=unsubscribe&t=${token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
  };
}
// Sends the last call once to each pending contact invited before `before`. The "last_call" record is written first,
// so a failure can never lead to a second copy. 25 per call; call again until none remain.
async function sendLastCall(before: string, limit = BATCH) {
  const c = await cfg();
  const { data: done } = await db.from("subscriber_events").select("subscriber_id").eq("event", "last_call");
  const had = new Set((done ?? []).map((d) => d.subscriber_id));
  const { data: subs } = await db.from("subscribers").select("id, email, token").eq("status", "pending").lt("invited_at", before).order("invited_at");
  const todo = (subs ?? []).filter((s) => !had.has(s.id));
  const gap = 1000 / Math.max(1, c.rate_per_sec ?? 1); let sent = 0;
  for (const s of todo.slice(0, limit)) {
    const { error } = await db.from("subscriber_events").insert({ subscriber_id: s.id, email: s.email, event: "last_call", detail: {} });
    if (error) continue;
    if (await send(c, { to: s.email, kind: "consent_last_call", ...lastCallEmail(c, s.token) })) sent++;
    await new Promise((r) => setTimeout(r, gap));
  }
  return { ok: true, sent, remaining: Math.max(0, todo.length - limit) };
}
// Adds contacts as "pending". Anyone already in the table (subscribed, unsubscribed, bounced, pending) is left untouched.
async function importContacts(list: { email?: string; name?: string; contact_type?: string; context?: string; source?: string }[]) {
  const seen = new Set<string>(); let added = 0, skipped = 0;
  for (const r of list ?? []) {
    const email = String(r.email ?? "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || seen.has(email)) { skipped++; continue; }
    seen.add(email);
    const [{ data: has }, { data: blocked }] = await Promise.all([
      db.from("subscribers").select("id").eq("email", email).maybeSingle(),
      db.from("email_suppressions").select("email").eq("email", email).maybeSingle()]);
    if (has || blocked) { skipped++; continue; }
    const { error } = await db.from("subscribers").insert({ email, name: String(r.name ?? "").trim() || null, status: "pending",
      contact_type: r.contact_type === "podcast_guest" ? "podcast_guest" : "professional", context: r.context ?? null, source: r.source ?? "Imported contact" });
    error ? skipped++ : added++;
  }
  return { ok: true, added, skipped };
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

// Course reminders ("come back" emails): students away from an unfinished course get up to three
// reminders (days set in settings course_reminders), then nothing until they come back. Run daily.
type Reminder = { days: number; subject: string; preheader?: string; body: string };
type Cand = { user_id: string; email: string; full_name: string | null; course_title: string; course_slug: string;
  lessons_done: number; lessons_total: number; next_lesson: string; next_minutes: number | null; last_active: string | null;
  days_away: number; reminder_step: number; reminder_last_at: string | null; token: string };
// First name for a greeting, keeping a title like "Dr." (same rule as My Dashboard).
function firstName(full: string | null | undefined) {
  const parts = String(full ?? "").trim().split(/\s+/).filter(Boolean), lead: string[] = [];
  const titles = /^(dr|mr|mrs|ms|miss|mx|rev|prof|pastor|bishop|apostle|elder|minister|sir|dame)\.?$/i;
  while (parts.length > 1 && titles.test(parts[0])) lead.push(parts.shift()!);
  return parts[0] ? [...lead, parts[0]].join(" ") : "there";
}
const fillReminder = (t: string, k: Partial<Cand>) => t
  .replace(/\{first\}/g, firstName(k.full_name))
  .replace(/\{course\}/g, k.course_title ?? "").replace(/\{done\}/g, String(k.lessons_done ?? 0))
  .replace(/\{total\}/g, String(k.lessons_total ?? 0)).replace(/\{next\}/g, k.next_lesson ?? "your next lesson")
  .replace(/\{minutes\}/g, String(k.next_minutes || 10))
  .replace(/\{link\}/g, `${SITE}/academy/course.html?c=${encodeURIComponent(k.course_slug ?? "")}`);
function reminderEmail(c: Cfg, r: Reminder, k: Partial<Cand>) {
  const off = `${SITE}/academy/reminders.html?t=${k.token ?? ""}`;
  const body = fillReminder(r.body, k), pre = fillReminder(r.preheader ?? "", k);
  return {
    subject: fillReminder(r.subject, k),
    html: layout(c, bodyToHtml(body), { preheader: pre, unsubscribeUrl: off, unsubscribeLabel: "Turn off course reminders",
      reason: "You are receiving this because you're enrolled in a Cut the CRAP Leadership Academy course. Receipts and certificates still arrive if you turn reminders off." }),
    text: `${bodyToText(body)}${SIGN_TXT}\n\n--\n${c.address}\nTurn off course reminders: ${off}`,
    headers: k.token ? { "List-Unsubscribe": `<${FN}?action=reminders_off&t=${k.token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined,
  };
}
const SAMPLE: Partial<Cand> = { full_name: "Jordan Lee", course_title: "Cut the CRAP Essentials: The Job Is Subtraction", course_slug: "cut-the-crap-essentials",
  lessons_done: 6, lessons_total: 27, next_lesson: "Module 1 Quiz", next_minutes: 6, token: "" };
async function reminderSettings() {
  const { data } = await db.from("settings").select("value").eq("key", "course_reminders").maybeSingle();
  return (data?.value ?? { enabled: false, emails: [] }) as { enabled: boolean; daily_max?: number; emails: Reminder[] };
}
async function courseReminders() {
  const st = await reminderSettings();
  if (!st.enabled) return { ok: true, off: true };
  const emails = [...(st.emails ?? [])].sort((a, b) => a.days - b.days);
  if (!emails.length) return { ok: true, sent: 0 };
  const max = Math.min(Math.max(1, st.daily_max ?? 20), 60);
  const { data: rows, error } = await db.rpc("course_reminder_candidates");
  if (error) throw error;
  const c = await cfg(); const now = Date.now(); let sent = 0, reset = 0;
  for (const k of (rows ?? []) as Cand[]) {
    let step = k.reminder_step;
    // They came back since the last reminder: start over, so if they drift away again they get the first one again.
    if (step > 0 && k.reminder_last_at && k.last_active && new Date(k.last_active) > new Date(k.reminder_last_at)) {
      await db.from("profiles").update({ reminder_step: 0 }).eq("id", k.user_id); step = 0; reset++;
    }
    const next = emails[step];
    if (!next || k.days_away < next.days) continue;
    // Keep the same spacing as the schedule (e.g. 5 -> 14 days = at least 9 days apart), so someone who
    // was already away a long time when reminders were turned on never gets them on back-to-back days.
    const gapDays = step > 0 ? Math.max(1, next.days - emails[step - 1].days) : 1;
    if (k.reminder_last_at && now - new Date(k.reminder_last_at).getTime() < gapDays * 86400_000 - 4 * 3600_000) continue;
    if (sent >= max) break;
    const m = reminderEmail(c, next, k);
    if (await send(c, { to: k.email, subject: m.subject, html: m.html, text: m.text, headers: m.headers, kind: "course_reminder" })) {
      await db.from("profiles").update({ reminder_step: step + 1, reminder_last_at: new Date().toISOString() }).eq("id", k.user_id);
      sent++;
    } else break; // provider refused (e.g. daily limit): try again tomorrow
  }
  return { ok: true, sent, reset };
}

// Team progress report: one email per manager, a section per team. The manager picks
// how often on My Team (1, 7 or 14 days); until then every_days in settings team_reports applies. Runs daily.
// Progress and time only. Never answers, check-ins or reflections.
type Digest = { full_name: string | null; email: string; course_title: string | null; lessons_done: number; lessons_total: number;
  active_minutes: number; last_activity: string | null; completed_at: string | null };
const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Chicago" }) : "";
const fmtTime = (m: number) => m >= 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m} min`;
function teamTable(rows: Digest[]) {
  const now = Date.now();
  const status = (r: Digest) => r.completed_at ? `Finished ${fmtDate(r.completed_at)}` : !r.course_title ? "No course yet"
    : r.lessons_done === 0 ? "Not started" : r.last_activity && now - new Date(r.last_activity).getTime() > 14 * 86400_000
    ? `In progress, away ${Math.floor((now - new Date(r.last_activity).getTime()) / 86400_000)} days` : "In progress";
  const td = `padding:9px 8px;border-bottom:1px solid ${C.line};font-family:${SANS};font-size:13px;line-height:1.45;color:${C.text};vertical-align:top`;
  const th = `padding:8px;border-bottom:2px solid ${C.camel};font-family:${SANS};font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${C.muted};text-align:left`;
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 22px"><tr><th style="${th}">Person</th><th style="${th}">Course</th><th style="${th}">Progress</th><th style="${th}">Time</th><th style="${th}">Status</th></tr>${
    rows.map((r) => `<tr><td style="${td}"><strong>${esc(r.full_name || r.email)}</strong></td><td style="${td}">${esc(r.course_title ?? "")}</td><td style="${td}">${r.lessons_total ? `${r.lessons_done} of ${r.lessons_total} (${Math.round(100 * r.lessons_done / r.lessons_total)}%)` : ""}</td><td style="${td}">${r.course_title ? fmtTime(r.active_minutes) : ""}</td><td style="${td}">${esc(status(r))}</td></tr>`).join("")}</table>`;
  const text = rows.map((r) => `- ${r.full_name || r.email}: ${r.course_title ?? "no course yet"}${r.lessons_total ? `, ${r.lessons_done} of ${r.lessons_total} lessons` : ""}${r.course_title ? `, ${fmtTime(r.active_minutes)}` : ""}, ${status(r)}`).join("\n");
  const people = new Set(rows.map((r) => r.email)).size, done = rows.filter((r) => r.completed_at).length;
  const active = new Set(rows.filter((r) => r.last_activity && now - new Date(r.last_activity).getTime() < 14 * 86400_000).map((r) => r.email)).size;
  return { html, text, summary: `${people} ${people === 1 ? "person" : "people"} · ${active} active in the last two weeks · ${done} course${done === 1 ? "" : "s"} finished` };
}
async function teamReportEmail(c: Cfg, st: Record<string, any>, mgr: { full_name: string | null; token: string },
  teams: { team_name: string; org_name: string; rows: Digest[] }[]) {
  const off = `${SITE}/academy/reminders.html?kind=team&t=${mgr.token}`;
  const parts = teams.map((t) => ({ t, x: teamTable(t.rows) }));
  const inner = `<h2 style="margin:0 0 14px;font-family:${SERIF};font-size:30px;font-weight:500;line-height:1.2;color:${C.head}">Your team's progress</h2>
<p style="${P}">Hi ${esc(firstName(mgr.full_name))},</p>${bodyToHtml(String(st.intro ?? ""))}
${parts.map(({ t, x }) => `<h3 style="margin:26px 0 4px;font-family:${SERIF};font-size:22px;font-weight:600;color:${C.head}">${esc(t.team_name)} &middot; ${esc(t.org_name)}</h3><p style="margin:0 0 10px;font-family:${SANS};font-size:13px;color:${C.muted}">${esc(x.summary)}</p>${x.html}`).join("")}
${bodyToHtml(`[[See My Team|${SITE}/academy/login.html?for=manager]]`)}<p style="margin:0 0 18px;font-family:${SANS};font-size:13px;color:${C.muted}">You can choose daily, weekly or every two weeks on My Team.</p>${bodyToHtml(String(st.closing ?? ""))}`;
  const text = `Your team's progress\n\nHi ${firstName(mgr.full_name)},\n\n${bodyToText(String(st.intro ?? ""))}\n\n${parts.map(({ t, x }) => `${t.team_name} (${t.org_name})\n${x.summary}\n${x.text}`).join("\n\n")}\n\nSee My Team: ${SITE}/academy/team.html\n\n${bodyToText(String(st.closing ?? ""))}${SIGN_TXT}\n\n--\n${c.address}\nChange how often you get this: ${SITE}/academy/login.html?for=manager\nStop these reports: ${off}`;
  return {
    subject: teams.length === 1 ? `Team progress: ${teams[0].team_name}` : "Your teams' progress",
    html: layout(c, inner, { preheader: parts.map(({ t, x }) => `${t.team_name}: ${x.summary}`).join(" | "), unsubscribeUrl: off, unsubscribeLabel: "Stop these team reports",
      reason: "You are receiving this because you manage a team enrolled in the Cut the CRAP Leadership Academy." }),
    text,
    headers: { "List-Unsubscribe": `<${FN}?action=team_report_off&t=${mgr.token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}
async function teamSettings() {
  const { data } = await db.from("settings").select("value").eq("key", "team_reports").maybeSingle();
  return (data?.value ?? { enabled: false, every_days: 14 }) as Record<string, any>;
}
async function teamReports(force = false) {
  const st = await teamSettings();
  if (!st.enabled && !force) return { ok: true, off: true };
  const { data: rec, error } = await db.rpc("team_report_recipients");
  if (error) throw error;
  const usual = Math.max(1, Number(st.every_days) || 14), now = Date.now(); const c = await cfg();
  const monday = new Date().toLocaleDateString("en-US", { weekday: "short", timeZone: "America/Chicago" }) === "Mon";
  const byMgr = new Map<string, any[]>();
  for (const r of rec ?? []) byMgr.set(r.user_id, [...(byMgr.get(r.user_id) ?? []), r]);
  let sent = 0;
  for (const [uid, list] of byMgr) {
    const m0 = list[0], every = Number(m0.every_days) || usual;
    if (every > 1 && !monday && !force) continue;   // only daily reports go out on other days
    if (m0.last_at && now - new Date(m0.last_at).getTime() < every * 86400_000 - 12 * 3600_000) continue;
    if (sent >= 40) break;
    const teams = [];
    for (const t of list) {
      const { data: rows, error: e2 } = await db.rpc("team_progress_digest", { p_team: t.team_id });
      if (e2) throw e2;
      if (rows?.length) teams.push({ team_name: t.team_name, org_name: t.org_name, rows: rows as Digest[] });
    }
    if (!teams.length) continue;
    const m = await teamReportEmail(c, st, { full_name: m0.full_name, token: m0.token }, teams);
    if (await send(c, { to: m0.email, subject: m.subject, html: m.html, text: m.text, headers: m.headers, kind: "team_report" })) {
      await db.from("profiles").update({ team_report_last_at: new Date().toISOString() }).eq("id", uid);
      sent++;
    } else break;
  }
  return { ok: true, sent };
}
const SAMPLE_TEAM: Digest[] = [
  { full_name: "Jordan Lee", email: "j@example.com", course_title: "Cut the CRAP Essentials: The Job Is Subtraction", lessons_done: 27, lessons_total: 27, active_minutes: 171, last_activity: new Date(Date.now() - 3 * 86400_000).toISOString(), completed_at: new Date(Date.now() - 3 * 86400_000).toISOString() },
  { full_name: "Sam Rivera", email: "s@example.com", course_title: "Cut the CRAP Essentials: The Job Is Subtraction", lessons_done: 11, lessons_total: 27, active_minutes: 64, last_activity: new Date(Date.now() - 2 * 86400_000).toISOString(), completed_at: null },
  { full_name: "Taylor Brooks", email: "t@example.com", course_title: "Cut the CRAP Essentials: The Job Is Subtraction", lessons_done: 4, lessons_total: 27, active_minutes: 22, last_activity: new Date(Date.now() - 19 * 86400_000).toISOString(), completed_at: null },
  { full_name: "Morgan Chen", email: "m@example.com", course_title: "Cut the CRAP Essentials: The Job Is Subtraction", lessons_done: 0, lessons_total: 27, active_minutes: 0, last_activity: null, completed_at: null },
];

// ---------- thank-you letter for book buyers ----------
// Sent automatically when someone buys the book on the website store (eBook, book + workbook bundle, signed paperback).
// It is a thank-you, not a review request: reviews are asked for separately.
export const BOOK_THANKS_SUBJECT = "Thank you for buying my book";
// deno-lint-ignore no-explicit-any
export function isBookOrder(orderItems: any[]) {
  return orderItems.some((i) => (Array.isArray(i.products) ? i.products[0] : i.products)?.kind === "book" ||
    /cut the crap leadership.*\(ebook\)|book \+ workbook|signed paperback/i.test(i.title ?? ""));
}
const BOOK_THANKS_NOTE = `You had a lot of places to spend your money and your time. You chose this book. I don't take that lightly.

I wrote *Cut the CRAP Leadership* for leaders who love their people and are tired of what gets in the way of good work: the complacency, the red tape, the assumptions and the politics. My hope is that you see your own team in these pages, and that you close the book believing you can lead with more clarity than when you opened it.`;
const BOOK_THANKS_DO = `## One thing to do

Don't wait until you finish the book. As you read, pick one thing to cut. One cut, this week.

If something in these pages stays with you, reply and tell me. I would love to hear it.`;
export function bookThanksBody(o: { name?: string | null; items: string; setup?: string; shipTo?: string[] }) {
  const first = firstName(o.name);
  const head = `# Thank you${first !== "there" ? `, ${first}` : ""}.\n\n${BOOK_THANKS_NOTE}`;
  if (o.shipTo) return `${head}\n\n---\n\nYour order is confirmed:\n\n${o.items}\n\nI'll sign your copy myself and mail it to:\n\n${o.shipTo.join("\n")}\n\nShipping is free by USPS Media Mail. Please allow 1 to 1½ weeks for it to arrive. If anything in that address is wrong, just reply to this email.\n\n${BOOK_THANKS_DO}`;
  return `${head}\n\n---\n\nYour order is confirmed. Here is what you now have:\n\n${o.items}${o.setup ?? ""}\n\nYour book, and anything else in your order, is waiting in My Academy. You can download it again any time.\n\n[[Go to My Academy|${SITE}/academy/dashboard.html]]\n\nSign in with this same email address.\n\n${BOOK_THANKS_DO}`;
}

// The letter as HTML, with a small picture of the book beside the opening lines.
export function bookThanksHtml(letter: string) {
  const blocks = letter.split(/\n{2,}/);
  const cover = `<a href="${SITE}"><img src="${SITE}/book-cover-email.jpg" width="112" alt="Cut the CRAP Leadership, the book" style="display:block;width:112px;height:auto;border:1px solid ${BLUSH_LINE}"></a>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 4px"><tr><td width="112" style="width:112px;padding:4px 22px 18px 0;vertical-align:top">${cover}</td><td style="vertical-align:middle">${bodyToHtml(blocks.slice(0, 2).join("\n\n"))}</td></tr></table>${bodyToHtml(blocks.slice(2).join("\n\n"))}`;
}

async function orderEmail(orderId: string) {
  const { data: o } = await db.from("orders").select("email, user_id, amount_total_cents, shipping, order_items(title, products(kind))").eq("id", orderId).single();
  if (!o) return { ok: false };
  const c = await cfg();
  if (o.shipping) return shipEmails(c, orderId, o);
  const items = (o.order_items ?? []).map((i: { title: string }) => `- ${i.title}`).join("\n");
  const book = isBookOrder(o.order_items ?? []);
  // New customers (never signed in) get a set-your-password button in this same email.
  let setup = "";
  const { data: u } = o.user_id ? await db.auth.admin.getUserById(o.user_id) : { data: null };
  if (u?.user && !u.user.last_sign_in_at) {
    const { data: link } = await db.auth.admin.generateLink({ type: "recovery", email: o.email, options: { redirectTo: `${SITE}/academy/reset.html` } });
    if (link?.properties?.action_link) setup = `\n\nFirst, set your password so you can sign in:\n\n[[Set My Password|${link.properties.action_link}]]`;
  }
  if (book) {
    // Book buyers get Karen's personal thank-you letter, with their download details inside it (one email, not two).
    const { data: prof } = o.user_id ? await db.from("profiles").select("full_name").eq("id", o.user_id).maybeSingle() : { data: null };
    const letter = bookThanksBody({ name: prof?.full_name, items, setup });
    const sent = await send(c, { to: o.email, subject: BOOK_THANKS_SUBJECT, kind: "order",
      html: layout(c, bookThanksHtml(letter), { plain: true, preheader: "A personal note from Dr. Karen Hamilton, and how to get your book." }), text: bodyToText(letter) + SIGN_TXT });
    if (!sent) await orderProblem({ problem: "Order saved and access given, but the customer's email did not send. They may not know how to sign in.", email: o.email, order_id: orderId, amount_cents: o.amount_total_cents });
    return { ok: sent };
  }
  const body = `# Thank you. You're in.\n\nYour order is confirmed and your access is ready. Here is what you now have:\n\n${items}${setup}\n\nYour courses and downloads (including any eBook) are waiting in My Academy, and you can download your files again any time.\n\n[[Go to My Academy|${SITE}/academy/dashboard.html]]\n\nSign in with this same email address. Questions? Just reply to this email.`;
  const ok = await send(c, { to: o.email, subject: "Your Cut the CRAP Leadership access is ready", kind: "order",
    html: layout(c, bodyToHtml(body), { plain: true }), text: bodyToText(body) + SIGN_TXT });   // receipts stay plain: logo and signature only
  // The order is saved either way; if the customer's email failed, tell Karen so she can reach them.
  if (!ok) await orderProblem({ problem: "Order saved and access given, but the customer's email did not send. They may not know how to sign in.", email: o.email, order_id: orderId, amount_cents: o.amount_total_cents });
  return { ok };
}

// Signed paperback: thank the buyer, and send Karen the mailing label details.
// deno-lint-ignore no-explicit-any
async function shipEmails(c: Cfg, orderId: string, o: any) {
  const a = o.shipping;
  const addr = [a.name, a.line1, a.line2, `${a.city}, ${a.state} ${a.postal_code}`].filter(Boolean);
  const items = (o.order_items ?? []).map((i: { title: string }) => `- ${i.title}`).join("\n");
  const body = bookThanksBody({ name: a.name, items, shipTo: addr });
  const ok = await send(c, { to: o.email, subject: BOOK_THANKS_SUBJECT + " (your signed copy)", kind: "order",
    html: layout(c, bookThanksHtml(body), { plain: true }), text: bodyToText(body) + SIGN_TXT });   // receipts stay plain: logo and signature only
  const inner = `<h2 style="margin:0 0 16px;font-family:${SERIF};font-size:28px;font-weight:500;color:${C.head}">Sign and mail: ${esc((o.order_items ?? []).map((i: { title: string }) => i.title).join(", "))}</h2>
<p style="${P}">Mail to:<br><strong>${addr.map(esc).join("<br>")}</strong></p>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px">${rows({ buyer_email: o.email, paid: `$${(o.amount_total_cents / 100).toFixed(2)}`, customer_email_sent: ok ? "Yes" : "NO, it failed. Please email them." })}</table>
${bodyToHtml(`[[Open Orders in Business Portal|${SITE}/academy/admin/index.html]]`)}`;
  await send(c, { to: c.alert_to, subject: `New signed paperback order: ${a.name || o.email}`, kind: "alert", replyTo: o.email,
    html: layout(c, inner, { closing: false }), text: `Sign and mail to:\n${addr.join("\n")}\n\nBuyer: ${o.email}` });
  return { ok };
}

async function orderProblem(d: Record<string, unknown>) {
  const c = await cfg();
  if (d.order_id) await db.from("audit_log").insert({ action: "order.email_failed", detail: d });
  const inner = `<h2 style="margin:0 0 16px;font-family:${SERIF};font-size:28px;font-weight:500;color:${C.head}">A paid order needs your attention</h2>
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px">${rows(d)}</table>
${bodyToHtml(`[[Open Business Portal|${SITE}/academy/admin/index.html]]`)}`;
  return send(c, { to: c.alert_to, subject: `ACTION NEEDED: order problem (${d.email ?? "unknown buyer"})`, kind: "alert",
    html: layout(c, inner, { closing: false }), text: Object.entries(d).map(([k, v]) => `${k}: ${v}`).join("\n") });
}

// Thank-you gift from Karen: free access to products, with a sign-in email. Never a prize or contest.
async function giftEmail(c: Cfg, to: string, name: string | null, slugs: string[], preview = false) {
  const { data: prods } = await db.from("products").select("id, slug, title").in("slug", slugs);
  const items = slugs.map((s) => prods?.find((p) => p.slug === s)).filter(Boolean) as { id: string; slug: string; title: string }[];
  if (!items.length || items.length !== slugs.length) return { ok: false, error: "Product not found." };
  const first = String(name ?? "").trim().split(/\s+/)[0];
  let setup = "";
  if (preview) setup = `\n\nFirst, set your password so you can sign in:\n\n[[Set My Password|${SITE}/academy/login.html]]`;
  else {
    const { data: prof } = await db.from("profiles").select("id").ilike("email", to).maybeSingle();
    let uid: string | undefined = prof?.id;
    if (!uid) {
      const { data, error } = await db.auth.admin.createUser({ email: to, email_confirm: true, user_metadata: { full_name: name ?? "" } });
      if (!data?.user) return { ok: false, error: "Could not create the account: " + (error?.message ?? "") };
      uid = data.user.id;
    }
    // ignoreDuplicates: a gift never replaces something the person already bought.
    const { error: ge } = await db.from("entitlements").upsert(
      items.map((p) => ({ user_id: uid, product_id: p.id, source: "admin_grant", active: true })),
      { onConflict: "user_id,product_id", ignoreDuplicates: true });
    if (ge) return { ok: false, error: ge.message };
    await db.from("audit_log").insert({ action: "gift.granted", detail: { email: to, products: slugs } }).then(() => {}, () => {});
    const { data: u } = await db.auth.admin.getUserById(uid);
    if (u?.user && !u.user.last_sign_in_at) {
      const { data: link } = await db.auth.admin.generateLink({ type: "recovery", email: to, options: { redirectTo: `${SITE}/academy/reset.html` } });
      if (link?.properties?.action_link) setup = `\n\nFirst, set your password so you can sign in:\n\n[[Set My Password|${link.properties.action_link}]]`;
    }
  }
  const body = `# A thank-you gift for you${first ? ", " + first : ""}.\n\nYou were one of the very first people to sign up to hear from me. I noticed. And I'm grateful.\n\nSo here is a gift, with my thanks. No catch. Nothing to buy.\n\n${items.map((p) => `- ${p.title}`).join("\n")}\n\nYour gift is already waiting for you in My Academy.${setup}\n\n[[Go to My Academy|${SITE}/academy/dashboard.html]]\n\nSign in with this same email address. If the password button has expired, tap "Forgot password?" on the sign-in page and a fresh link will come to you. Questions? Just reply to this email.\n\nOne more thing. I share short leadership lessons on YouTube, and I'd love to have you there.\n\nNow, one thing to do this week: open the first lesson. Just one. That's how the work starts.`;
  const m = { subject: "A thank-you gift from Dr. K", html: layout(c, bodyToHtml(body), { preheader: "A free course and my book, with my thanks." }), text: bodyToText(body) + SIGN_TXT };
  if (preview) return { ok: true, ...m };
  const ok = await send(c, { to, kind: "gift", ...m });
  return ok ? { ok, to, granted: items.map((p) => p.title) } : { ok: false, error: "Access was given, but the email did not send. See the send log." };
}

// ---------- free 90-Day Team Program pilot: one step signs up a whole team and sends each person their welcome letter ----------
const PILOT_PRODUCT = "90-day-transformation-program", SETUP_DAYS = 14;
// "Dr. Jane Lee" is greeted as Dr. Lee, "Jane Lee" as Jane.
export function greetName(full: string) {
  const w = full.trim().split(/\s+/).filter(Boolean);
  return /^(dr|rev|prof|pastor|bishop|elder|minister)\.?$/i.test(w[0] ?? "") && w.length > 1 ? `${w[0]} ${w[w.length - 1]}` : w[0] || "there";
}
const longDay = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" });
const addDays = (d: string, n: number) => new Date(Date.parse(d + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export function pilotLetter(o: { name: string; email: string; org: string; start: string; manager: boolean; learner: boolean; managerName: string; setup?: string }) {
  const org = o.org.replace(/[*[\]]/g, ""), who = o.managerName.replace(/[*[\]]/g, "");
  const signIn = `${SITE}/academy/login.html${o.manager ? "?for=manager" : ""}`, page = o.manager ? "My Team" : "My Dashboard";
  const steps = o.setup
    ? `- **Step 1.** Press the button below and choose a password of at least 10 characters. The button works for ${SETUP_DAYS} days.\n- **Step 2.** You will land on ${page}${o.manager ? ", where you can follow everyone's progress" : ". Read and accept the Academy Terms of Use"}.\n- **Step 3.** ${o.learner ? `${o.manager ? "Choose My Dashboard in the menu, then open" : "Open"} The 90-Day Transformation Program and start with the first lesson.` : "Choose how often you want progress emails: daily, weekly, every two weeks or none."}\n\n[[Set My Password|${o.setup}]]\n\nAfter today, [sign in here](${signIn}) with this email address: ${o.email}. If the button has expired, go to that page, type your email and choose "Forgot password?"`
    : `You already have an Academy account with this email address: ${o.email}. Sign in the way you always do.${o.learner ? " The 90-Day Transformation Program is waiting in My Dashboard." : ""}\n\n[[Sign In|${signIn}]]\n\nCan't remember your password? Choose "Forgot password?" on the sign-in page.`;
  const body = [`# Welcome, ${greetName(o.name).replace(/[*[\]]/g, "")}.`, `![Dr. Karen Hamilton](${SITE}/dr-k-navy-email.jpg)`,
    o.manager ? `I'm so glad ${org} said yes. You are the manager for your team, so this letter shows you how to sign in and how to follow your team's progress.`
      : `I'm so glad you're here. ${org} chose you for the 90-Day Team Program, and your seat is ready. It's free, and there is nothing to buy.`,
    `**Your team's Day 1 is ${longDay(o.start)}. Day 90 is ${longDay(addDays(o.start, 89))}.** You can sign in today and look around.`,
    "## How to sign in", steps,
    o.manager ? "## What you can do as the manager" : "",
    o.manager ? "- **See your team's progress.** My Team shows lessons, hours, quizzes passed and completion for each person.\n- **Choose your emails.** On My Team, pick daily, weekly, every two weeks or none.\n- **See the group results.** Organization Health shows where complacency, red tape, assumptions and politics slow your team down, and how every number was worked out. Scores appear once at least five people have answered.\n- **Use what you learn.** Decide what to fix first, choose your next staff training topic, and show your board what changed." : "",
    o.learner ? "## What to expect" : "",
    o.learner ? "- **About 8 hours over 90 days,** at your own pace, on a computer, tablet or phone.\n- **Short video lessons, practical activities and quizzes.** You can retake a quiz as often as you like.\n- **A starting score and a Day 90 score,** so you can see what changed.\n- **A certificate of completion** when you finish." : "",
    "## Your answers stay private", `${o.manager ? "You" : who ? `Your manager, ${who},` : "Your manager"} can see progress, hours, quizzes passed and completion. Nobody at ${org} can see ${o.manager ? "another person's" : "your"} self-assessment answers or written reflections. They count only in group results, and only when at least five people have answered.`,
    "## Questions?", `The [Welcome Guide](${SITE}/pilot-guide.html) has every step and the answers people ask for most. Emily, our automated website helper, can answer questions there any time. To reach a person, just reply to this email.`,
    "## One thing to do this week", o.learner ? `Set aside 30 minutes on your calendar for Day 1.${o.manager ? " Then finish the first module before you ask your team to. The leader goes first." : " One honest half hour is how the work starts."}`
      : "Tell your team why you said yes, and give them time on the calendar to do it well."].filter(Boolean).join("\n\n");
  return { subject: o.manager ? `Your team is ready: how to sign in and follow ${org}` : `Your seat is ready: the 90-Day Team Program with ${org}`, body };
}
const pilotEmail = (c: Cfg, m: { subject: string; body: string }, org: string) => ({ subject: m.subject, text: bodyToText(m.body) + SIGN_TXT,
  html: layout(c, bodyToHtml(m.body), { preheader: "Your sign-in steps, what to expect and where to ask questions.", reason: `You are receiving this because ${org} signed you up for the 90-Day Team Program in the Cut the CRAP Leadership Academy.` }) });

// The password button in a welcome letter. It is signed, lasts 14 days, and stops working once the person has signed in.
async function setupSig(uid: string, exp: number) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("pilot-setup:" + SERVICE), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return Array.from(new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${uid}.${exp}`))), (x) => x.toString(16).padStart(2, "0")).join("");
}
async function pilotSetup(token: string, password: string) {
  const gone = { ok: false, error: "expired" };
  const m = token.match(/^([0-9a-f-]{36})\.(\d{10})\.([0-9a-f]{64})$/); if (!m) return gone;
  const want = await setupSig(m[1], Number(m[2])); let diff = 0;
  for (let i = 0; i < 64; i++) diff |= want.charCodeAt(i) ^ m[3].charCodeAt(i);
  if (diff || Number(m[2]) * 1000 < Date.now()) return gone;
  const { data: u } = await db.auth.admin.getUserById(m[1]);
  if (!u?.user?.email || u.user.last_sign_in_at) return gone;
  if (password.length < 10 || password.length > 72) return { ok: false, error: "Passwords need 10 to 72 characters." };
  const { error } = await db.auth.admin.updateUserById(m[1], { password });
  return error ? { ok: false, error: error.message } : { ok: true, email: u.user.email };
}

// deno-lint-ignore no-explicit-any
async function pilotWelcome(c: Cfg, b: any) {
  const clean = (x: unknown) => String(x ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  const { data: p } = await db.from("pilots").select("*").eq("id", b.pilot_id).maybeSingle();
  if (!p) return { ok: false, error: "Save this organization in the tracker first." };
  if (["declined", "finished"].includes(p.status)) return { ok: false, error: "This organization isn't starting the program. Check its status." };
  if (!p.listing_ok_on) return { ok: false, error: "Add the date they said yes in writing to using their name and logo first." };
  if (!p.start_on) return { ok: false, error: "Add the start date first." };
  const mgr = { name: clean(b.manager?.name), email: clean(b.manager?.email).toLowerCase(), manager: true, learner: b.manager?.learner !== false };
  // deno-lint-ignore no-explicit-any
  const rest = (Array.isArray(b.leaders) ? b.leaders : []).map((x: any) => ({ name: clean(x?.name), email: clean(x?.email).toLowerCase(), manager: false, learner: true })).filter((x: { email: string }) => x.email !== mgr.email);
  const people = [mgr, ...rest].filter((x, i, a) => a.findIndex((y) => y.email === x.email) === i);
  if (people.some((x) => !x.name || !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(x.email))) return { ok: false, error: "Every person needs a name and a valid email address." };
  const seats = people.filter((x) => x.learner).length;
  if (seats < 5 || seats > 10) return { ok: false, error: `The pilot is for 5 to 10 leaders. This list has ${seats}.` };

  const { data: main } = await db.from("products").select("id").eq("slug", PILOT_PRODUCT).maybeSingle();
  if (!main) return { ok: false, error: "The 90-Day program was not found in Products." };
  const { data: grants } = await db.from("product_grants").select("granted_product_id").eq("product_id", main.id);
  const products = [main.id, ...(grants ?? []).map((g) => g.granted_product_id)];

  let orgId = p.org_id as string | null;
  if (!orgId) {
    const { data: o, error } = await db.from("organizations").insert({ name: p.organization, contact: p.contact_email }).select("id").single();
    if (error) return { ok: false, error: error.message };
    orgId = o.id;
    const { error: le } = await db.from("pilots").update({ org_id: orgId }).eq("id", p.id);
    if (le) return { ok: false, error: le.message };
  }
  let { data: team } = await db.from("teams").select("id").eq("org_id", orgId).order("created_at").limit(1).maybeSingle();
  if (!team) {
    const { data: t, error } = await db.from("teams").insert({ org_id: orgId, name: "Leadership Team" }).select("id").single();
    if (error) return { ok: false, error: error.message };
    team = t;
  }
  const { data: on } = await db.from("team_members").select("user_id").eq("team_id", team!.id);
  const already = new Set((on ?? []).map((x) => x.user_id));
  const results: { name: string; email: string; status: string; detail?: string }[] = [];
  for (const x of people) {
    const say = (status: string, detail?: string) => results.push({ name: x.name, email: x.email, status, detail });
    const { data: prof } = await db.from("profiles").select("id").eq("email", x.email).maybeSingle();
    let uid = prof?.id as string | undefined;
    if (!uid) {
      const { data, error } = await db.auth.admin.createUser({ email: x.email, email_confirm: true, user_metadata: { full_name: x.name } });
      if (!data?.user) { say("failed", "The account could not be created: " + (error?.message ?? "")); continue; }
      uid = data.user.id;
    }
    if (already.has(uid) && !b.resend) { say("skipped", "Already on the team"); continue; }
    if (x.learner) {
      const { error: e1 } = await db.from("entitlements").upsert(products.map((product_id) => ({ user_id: uid, product_id, source: "admin_grant", active: true })), { onConflict: "user_id,product_id", ignoreDuplicates: true });
      const { error: e2 } = await db.from("entitlements").update({ active: true, source: "admin_grant" }).eq("user_id", uid).eq("active", false).in("product_id", products);
      if (e1 || e2) { say("failed", (e1 ?? e2)!.message); continue; }
    }
    const { data: u } = await db.auth.admin.getUserById(uid!);
    let setup: string | undefined;
    if (u?.user && !u.user.last_sign_in_at) {
      const exp = Math.floor(Date.now() / 1000) + SETUP_DAYS * 86400;
      setup = `${SITE}/academy/reset.html#welcome=${uid}.${exp}.${await setupSig(uid!, exp)}${x.manager ? "&for=manager" : ""}`;
    }
    const m = pilotEmail(c, pilotLetter({ ...x, org: p.organization, start: p.start_on, managerName: mgr.name, setup }), p.organization);
    // On the team last, and only once the letter went out, so pressing the button again retries anyone it missed.
    if (!await send(c, { to: x.email, kind: "pilot-welcome", ...m })) { say("failed", "The letter did not send. See the send log."); continue; }
    const { error: te } = await db.from("team_members").upsert({ team_id: team!.id, user_id: uid, role: x.manager ? "manager" : "member" });
    say(te ? "failed" : "sent", te ? "The letter was sent, but adding them to the team failed: " + te.message : undefined);
  }
  const sent = results.filter((r) => r.status === "sent").length;
  if (sent) await db.from("pilots").update({ leaders: seats, welcomed_on: new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }), updated_at: new Date().toISOString(),
    ...(["invited", "interested"].includes(p.status) ? { status: "accepted" } : {}) }).eq("id", p.id);
  await db.from("audit_log").insert({ action: "pilot.welcome", detail: { pilot: p.id, sent, failed: results.filter((r) => r.status === "failed").length } }).then(() => {}, () => {});
  return { ok: true, results };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const url = new URL(req.url);
  try {
    // One-click unsubscribe from Gmail/Apple Mail (form-encoded POST to the link in the header)
    if (url.searchParams.get("action") === "unsubscribe") {
      const t = url.searchParams.get("t");
      if (t && /^[0-9a-f-]{36}$/i.test(t)) {
        const when = new Date();
        const { row, wasSubscribed } = await leaveList(t, when, "one-click");
        if (wasSubscribed) await confirmUnsubscribe(row, when);   // only when they were subscribed a moment ago, so it is sent once
      }
      return json({ ok: true });
    }
    if (url.searchParams.get("action") === "team_report_off") {
      const t = url.searchParams.get("t");
      if (t && /^[0-9a-f-]{36}$/i.test(t)) await db.from("profiles").update({ team_report_off: true }).eq("reminder_token", t);
      return json({ ok: true });
    }
    if (url.searchParams.get("action") === "reminders_off") {
      const t = url.searchParams.get("t");
      if (t && /^[0-9a-f-]{36}$/i.test(t)) await db.from("profiles").update({ reminders_off: true, reminders_off_at: new Date().toISOString() }).eq("reminder_token", t);
      return json({ ok: true });
    }
    if (req.method !== "POST") return json({ error: "POST only" }, 405);
    const b = await req.json().catch(() => ({}));
    switch (b.action) {
      case "notify":
        if (!["lead", "bulk", "mission"].includes(b.type) || !/^[0-9a-f-]{36}$/i.test(b.id ?? "")) return json({ error: "bad request" }, 400);
        return json(await notify(b.type, b.id));
      case "unsubscribe": {
        if (!/^[0-9a-f-]{36}$/i.test(b.token ?? "")) return json({ error: "bad link" }, 400);
        const when = new Date();
        // A confirmed subscriber gets the one confirmation email. A pending contact pressing "No, Thank You" is simply removed: no further email.
        const { row, wasSubscribed } = await leaveList(b.token, when, b.how === "no-thanks" ? "no-thanks" : "link");
        if (wasSubscribed) await confirmUnsubscribe(row, when);   // sent once: a second click finds nobody still subscribed
        if (row) return json({ ok: true });
        const { data: already } = await db.from("subscribers").select("id").eq("token", b.token).maybeSingle();
        return json({ ok: !!already });
      }
      case "resubscribe": {
        // "Come Back Anytime" in the unsubscribe confirmation: only the person holding the link can rejoin, and only by pressing the button.
        if (!/^[0-9a-f-]{36}$/i.test(b.token ?? "")) return json({ error: "bad link" }, 400);
        const { data } = await db.from("subscribers").update({ status: "subscribed", unsubscribed_at: null, consent_at: new Date().toISOString() })
          .eq("token", b.token).in("status", ["unsubscribed", "subscribed"]).select("id, email").maybeSingle();
        await logEvent(data, "resubscribed");
        return json({ ok: !!data });
      }
      case "pilot_setup":
        return json(await pilotSetup(String(b.token ?? ""), String(b.password ?? "")));
      case "seat_info": {
        // What the confirmation and preferences pages show. Only the person holding the link from their own email can read it.
        if (!TOKEN.test(b.token ?? "")) return json({ error: "bad link" }, 400);
        const { data } = await db.from("subscribers").select("name, status, prefs").eq("token", b.token).maybeSingle();
        if (!data) return json({ ok: false });
        return json({ ok: true, first: firstName(data.name), status: data.status, prefs: cleanPrefs(data.prefs) });
      }
      case "confirm_seat":
      case "save_prefs": {
        // "Yes, Save Me a Seat!" and "Save My Preferences": the person presses the button on the page, which is their recorded consent.
        if (!TOKEN.test(b.token ?? "")) return json({ error: "bad link" }, 400);
        const now = new Date().toISOString();
        const { data: cur } = await db.from("subscribers").select("id, email, status, prefs, consent_at, welcome_step").eq("token", b.token).maybeSingle();
        if (!cur || ["bounced", "complained"].includes(cur.status)) return json({ ok: false });
        const prefs = b.action === "save_prefs" ? cleanPrefs(b.prefs) : cleanPrefs(cur.prefs);
        if (b.action === "save_prefs" && !PREF_KEYS.some((k) => prefs[k])) return json({ ok: false, error: "none" });   // page offers "No, Thank You" instead
        const joining = cur.status !== "subscribed";
        const { error } = await db.from("subscribers").update({ prefs, status: "subscribed", unsubscribed_at: null,
          ...(joining ? { consent_at: now, welcome_step: Math.max(1, cur.welcome_step ?? 0) } : {}) }).eq("id", cur.id);
        if (error) return json({ ok: false });
        if (joining) await logEvent(cur, "confirmed", { from: cur.status, via: b.action === "save_prefs" ? "preferences" : "seat" });
        if (b.action === "save_prefs") await logEvent(cur, "preferences", prefs);
        return json({ ok: true, prefs });
      }
      case "reminders_off": {
        if (!/^[0-9a-f-]{36}$/i.test(b.token ?? "")) return json({ error: "bad link" }, 400);
        const on = b.on === true;
        const patch = b.kind === "team" ? { team_report_off: !on } : { reminders_off: !on, reminders_off_at: on ? null : new Date().toISOString() };
        const { data } = await db.from("profiles").update(patch).eq("reminder_token", b.token).select("id").maybeSingle();
        return json({ ok: !!data, on });
      }
      case "team_reports": {
        const { data: sec } = await db.from("private_config").select("value").eq("key", "drip_secret").maybeSingle();
        if (!sec?.value || req.headers.get("x-drip-secret") !== sec.value) return json({ error: "forbidden" }, 403);
        return json(await teamReports());
      }
      case "course_reminders": {
        const { data: sec } = await db.from("private_config").select("value").eq("key", "drip_secret").maybeSingle();
        if (!sec?.value || req.headers.get("x-drip-secret") !== sec.value) return json({ error: "forbidden" }, 403);
        return json(await courseReminders());
      }
      case "order":
        if (!isServer(req)) return json({ error: "forbidden" }, 403);
        return json(await orderEmail(b.order_id));
      case "deal_email":
        if (!isServer(req)) return json({ error: "forbidden" }, 403);
        if (!["sent", "signed", "paid"].includes(b.type)) return json({ error: "bad request" }, 400);
        return json(await dealEmail(b.deal_id, b.type, b.amount_cents));
      case "order_problem":
        if (!isServer(req)) return json({ error: "forbidden" }, 403);
        return json({ ok: await orderProblem(b.detail ?? {}) });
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
      case "test_book_thanks": {
        // Sends Karen (only) a sample of the book buyer thank-you letter, exactly as a buyer gets it. signed: true = signed paperback version.
        const items = b.signed ? "- Signed Paperback: Cut the Crap Leadership™" : "- Cut the Crap Leadership™: Then Lead with Clarity (eBook)";
        const letter = bookThanksBody(b.signed
          ? { name: "Karen", items, shipTo: ["Sample Reader", "123 Sample Street", "Sampletown, TN 37000"] }
          : { name: "Karen", items, setup: `\n\nFirst, set your password so you can sign in:\n\n[[Set My Password|${SITE}/academy/login.html]]` });
        const ok = await send(c, { to: c.alert_to, subject: "[TEST] " + BOOK_THANKS_SUBJECT + (b.signed ? " (your signed copy)" : ""), kind: "test",
          html: layout(c, bookThanksHtml(letter), { plain: true, preheader: "A personal note from Dr. Karen Hamilton, and how to get your book." }), text: bodyToText(letter) + SIGN_TXT });
        return ok ? json({ ok, to: c.alert_to }) : json({ error: "The test email did not send. See the send log." }, 502);
      }
      case "test_provider": {
        // Sends one plain test through the named service without changing which one the site uses. Proves the Amazon login works before switching.
        const want: Provider = b.provider === "ses" ? "ses" : "resend";
        if (want === "ses" && !(Deno.env.get("SES_SMTP_USER") && Deno.env.get("SES_SMTP_PASS"))) return json({ error: "The Amazon SES login is not saved." }, 400);
        const to = b.to || c.alert_to, body = `# Test through ${want === "ses" ? "Amazon SES" : "Resend"}\n\nThis is a test of your website email. If you are reading it, this service is working.`;
        const ok = await send({ ...c, provider: want }, { to, subject: `[TEST] Website email through ${want === "ses" ? "Amazon SES" : "Resend"}`, kind: "test", html: layout(c, bodyToHtml(body)), text: bodyToText(body) + SIGN_TXT });
        return ok ? json({ ok, to, provider: want }) : json({ error: "The email was not accepted. See the send log." }, 502);
      }
      case "preview_invite":
        return json({ html: (await inviteEmail(c)).html });
      case "test_invite": {
        const to = b.to || c.alert_to, m = await inviteEmail(c);
        const ok = await send(c, { to, kind: "test", ...m, subject: "[TEST] " + m.subject });
        return ok ? json({ ok, to }) : json({ error: "The email was not accepted. See the send log." }, 502);
      }
      case "preview_last_call":
        return json({ html: lastCallEmail(c).html });
      case "test_last_call": {
        const to = b.to || c.alert_to, m = lastCallEmail(c);
        const ok = await send(c, { to, kind: "test", ...m, subject: "[TEST] " + m.subject });
        return ok ? json({ ok, to }) : json({ error: "The email was not accepted. See the send log." }, 502);
      }
      case "send_last_call":
        if (b.confirm !== "last-call") return json({ error: "Confirmation missing." }, 400);
        return json(await sendLastCall(b.before || new Date(Date.now() - 7 * 864e5).toISOString()));
      case "admin_confirm": {
        // Karen subscribes a pending contact who told her yes directly. Same result as pressing "Yes, Save Me a Seat!":
        // consent recorded, welcome 1 skipped (the invitation was that email), welcome 2 onward follows.
        const { data: cur } = await db.from("subscribers").select("id, email, status, welcome_step").eq("id", b.id).maybeSingle();
        if (!cur || cur.status !== "pending") return json({ error: "Only a pending contact can be subscribed this way." }, 400);
        const { error } = await db.from("subscribers").update({ status: "subscribed", consent_at: new Date().toISOString(), welcome_step: Math.max(1, cur.welcome_step ?? 0) }).eq("id", cur.id).eq("status", "pending");
        if (error) return json({ error: error.message }, 500);
        await logEvent(cur, "confirmed", { by: "Karen", how: "told her directly", note: String(b.note ?? "").slice(0, 300) });
        return json({ ok: true });
      }
      case "import_contacts":
        return json(await importContacts(b.contacts));
      case "send_invites":
        return json(await sendInvites());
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
      case "preview_team_report":
      case "test_team_report": {
        const st = { ...(await teamSettings()), ...(b.settings ?? {}) };
        const m = await teamReportEmail(c, st, { full_name: "Alex Morgan", token: "" }, [{ team_name: "Operations Leadership Team", org_name: "Sample Organization", rows: SAMPLE_TEAM }]);
        if (b.action === "preview_team_report") return json({ html: m.html, subject: m.subject });
        const to = b.to || c.alert_to;
        const ok = await send(c, { to, subject: "[TEST] " + m.subject, html: m.html, text: m.text, kind: "test" });
        return ok ? json({ ok, to }) : json({ error: "The email didn't go out. See the send log." }, 502);
      }
      case "preview_reminder":
      case "test_reminder": {
        const st = await reminderSettings();
        const r: Reminder | undefined = b.email ?? [...(st.emails ?? [])].sort((x, y) => x.days - y.days)[b.n ?? 0];
        if (!r?.subject || !r?.body) return json({ error: "Add a subject and a message first." }, 400);
        const m = reminderEmail(c, r, SAMPLE);
        if (b.action === "preview_reminder") return json({ html: m.html, subject: m.subject });
        const to = b.to || c.alert_to;
        const ok = await send(c, { to, subject: "[TEST] " + m.subject, html: m.html, text: m.text, kind: "test" });
        return ok ? json({ ok, to }) : json({ error: "The email didn't go out. See the send log." }, 502);
      }
      case "kit": {
        if (!/^\S+@\S+\.\S+$/.test(b.to ?? "")) return json({ error: "Enter a valid email address." }, 400);
        const r = await sendKit(c, b.kit, b.to, b.name);
        return r.ok ? json(r) : json(r, 400);
      }
      case "assessment_catchup": {
        // Emails results to everyone who took the online assessment but never got a successful results email.
        const { data: leads } = await db.from("leads").select("email,name,details,created_at").ilike("kind", "%self-assessment%").order("created_at");
        const { data: sent } = await db.from("email_log").select("to_email").eq("kind", "kit").eq("status", "sent").eq("subject", "Your CRAP Leadership Self-Assessment results");
        const done = new Set((sent ?? []).map((r) => String(r.to_email).toLowerCase()));
        let ok = 0, failed = 0;
        for (const l of leads ?? []) {
          const em = String(l.email).toLowerCase(); const extra = assessResults(l.details);
          if (!extra || done.has(em)) continue;
          const r = await sendKit(c, "selfassessment", l.email, l.name, false, extra);
          if (r.ok) { ok++; done.add(em); } else failed++;
        }
        return json({ ok: true, sent: ok, failed });
      }
      case "org_welcome": {
        if (!/^[0-9a-f-]{36}$/i.test(b.user_id ?? "") || !/^[0-9a-f-]{36}$/i.test(b.org_id ?? "")) return json({ error: "bad request" }, 400);
        const r = await orgWelcome(c, b.user_id, b.org_id, b.team_id);
        return r.ok ? json(r) : json(r, 400);
      }
      case "preview_org_welcome": {
        const { data: t } = await db.from("settings").select("value").eq("key", "org_welcome").maybeSingle();
        const body = String((b.manager ? t?.value?.manager_body : t?.value?.body) ?? "").replace(/\{first\}/g, "Jordan")
          .replace(/\{org\}/g, "Sample Organization").replace(/\{team\}/g, "Leadership Team").replace(/\{site\}/g, SITE);
        return json({ html: layout(c, bodyToHtml(body)) });
      }
      case "mission_decision": {
        if (!/^[0-9a-f-]{36}$/i.test(b.id ?? "")) return json({ error: "bad request" }, 400);
        const r = await missionDecision(c, b.id, b.decision === "approve", b.reason ? String(b.reason).slice(0, 600) : undefined);
        return r.ok ? json(r) : json(r, 400);
      }
      case "preview_pilot": {
        const org = String(b.org || "Sample Organization").slice(0, 120), start = /^\d{4}-\d{2}-\d{2}$/.test(b.start ?? "") ? b.start : "2027-01-25";
        const m = pilotEmail(c, pilotLetter({ name: b.manager ? "Jordan Lee" : "Alex Morgan", email: "name@example.com", org, start, manager: !!b.manager, learner: true, managerName: String(b.manager_name || "Jordan Lee"), setup: `${SITE}/academy/login.html` }), org);
        return json({ html: m.html, subject: m.subject });
      }
      case "pilot_welcome": {
        if (!/^[0-9a-f-]{36}$/i.test(b.pilot_id ?? "")) return json({ error: "bad request" }, 400);
        const r = await pilotWelcome(c, b);
        return r.ok ? json(r) : json(r, 400);
      }
      case "gift": {
        const slugs = Array.isArray(b.products) ? b.products.map(String).slice(0, 6) : [];
        if (!b.preview && !/^\S+@\S+\.\S+$/.test(b.to ?? "")) return json({ error: "Enter a valid email address." }, 400);
        const r = await giftEmail(c, String(b.to ?? "").trim().toLowerCase(), b.name ?? null, slugs, b.preview === true);
        return r.ok ? json(r) : json(r, 400);
      }
      case "status":
        return json({ connected: !!(Deno.env.get("RESEND_API_KEY") || (Deno.env.get("SES_SMTP_USER") && Deno.env.get("SES_SMTP_PASS"))), provider: c.provider === "ses" && Deno.env.get("SES_SMTP_USER") && Deno.env.get("SES_SMTP_PASS") ? "ses" : Deno.env.get("RESEND_API_KEY") ? "resend" : "ses",
          ses_ready: !!(Deno.env.get("SES_SMTP_USER") && Deno.env.get("SES_SMTP_PASS")), resend_ready: !!Deno.env.get("RESEND_API_KEY") });
    }
    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: (e as Error).message }, 500);
  }
});
