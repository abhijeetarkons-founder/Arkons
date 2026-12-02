import "server-only";
import { createHash, createHmac } from "node:crypto";
import type { Lead } from "../lead-schema";
import { recordDelivery } from "./store";

export type AcceptedLead = Lead & { phoneE164: string; submittedAt: string };
type Outcome = "sent" | "not_configured";

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ").slice(0, 120);

async function post(url: string, body: string, headers: Record<string, string>) {
  const res = await fetch(url, { method: "POST", body, headers: { "Content-Type": "application/json", ...headers }, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 200)}`);
}

async function sendEmail(kind: string, lead: AcceptedLead, message: { to: string; subject: string; html: string; reply_to?: string }): Promise<Outcome> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.LEADS_FROM_EMAIL;
  if (!key || !from || !message.to) return "not_configured";
  await post("https://api.resend.com/emails", JSON.stringify({ from, ...message }), {
    Authorization: `Bearer ${key}`,
    "Idempotency-Key": `${kind}-${lead.submissionId}`,
  });
  return "sent";
}

function teamEmail(lead: AcceptedLead) {
  const a = lead.attribution;
  const rows: [string, unknown][] = [
    ["Form", lead.formType === "consultation" ? "Consultation request" : "Contact form (call back)"],
    ["Name", lead.name],
    ["Email", lead.email],
    ["Phone", lead.phoneE164],
    ["Company", lead.company],
    ["Services", lead.services.join(", ")],
    ...(lead.formType === "contact"
      ? ([["How they heard about us", lead.referral], ["Message", lead.message]] as [string, unknown][])
      : ([["Website", lead.website], ["Challenge", lead.challenge], ["Preferred date", lead.preferredDate], ["Preferred time", lead.preferredTime]] as [string, unknown][])),
    ["Source / medium", `${a.last.utm_source ?? "none"} / ${a.last.utm_medium ?? "none"}`],
    ["Campaign", a.last.utm_campaign],
    ["Term", a.last.utm_term],
    ["Content", a.last.utm_content],
    ["Landing page", a.last.landing_page],
    ["First landing page", a.first.landing_page],
    ["Submitted", lead.submittedAt],
  ];
  return `<table cellpadding="8" style="font:15px/1.5 Arial,sans-serif;border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td style="color:#555;vertical-align:top;border-bottom:1px solid #ddd">${esc(k)}</td><td style="border-bottom:1px solid #ddd;white-space:pre-wrap">${esc(v) || "None"}</td></tr>`)
    .join("")}</table>`;
}

const prospectEmail = (lead: AcceptedLead) => `
<div style="background:#F5F7FA;padding:40px 24px;font:16px/1.6 Arial,sans-serif;color:#0A0F1C">
  <div style="max-width:520px;margin:auto">
    <h1 style="font-size:24px;margin:0 0 16px">Thank you for contacting Arkons.</h1>
    <p>Hello ${esc(lead.name)},</p>
    <p>${lead.formType === "consultation" ? `We have received your consultation request. We will contact you to confirm a time${lead.preferredDate ? ` close to ${esc(lead.preferredDate)}, ${esc(lead.preferredTime)}` : ""}.` : "We have received your message and will call you back."}</p>
    <p>If you would like to add anything, reply to this email.</p>
    <p style="color:#4A5468;border-top:1px solid #D9DEE7;padding-top:16px;margin-top:32px">Arkons<br>Strategy | Marketing | Growth</p>
  </div>
</div>`;

async function sendToCrm(lead: AcceptedLead): Promise<Outcome> {
  const url = process.env.CRM_WEBHOOK_URL;
  if (!url) return "not_configured";
  const { companyFax: _h, elapsedMs: _e, ...data } = lead;
  const body = JSON.stringify({ type: "lead.created", data });
  const ts = Math.floor(Date.now() / 1000).toString();
  const secret = process.env.CRM_WEBHOOK_SECRET;
  await post(url, body, {
    "Idempotency-Key": lead.submissionId,
    ...(secret && { "X-Arkons-Timestamp": ts, "X-Arkons-Signature": `sha256=${createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex")}` }),
  });
  return "sent";
}

const sha = (v: string) => createHash("sha256").update(v).digest("hex");

/** Server-side Lead event. Only runs when the visitor accepted marketing cookies. */
async function sendToMeta(lead: AcceptedLead, userAgent: string): Promise<Outcome> {
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!pixel || !token || !lead.trackingConsent) return "not_configured";
  const version = process.env.META_GRAPH_VERSION || "v24.0";
  await post(
    `https://graph.facebook.com/${version}/${pixel}/events`,
    JSON.stringify({
      data: [
        {
          event_name: "Lead",
          event_time: Math.floor(Date.parse(lead.submittedAt) / 1000),
          event_id: lead.submissionId,
          action_source: "website",
          event_source_url: lead.pageUrl,
          user_data: { em: [sha(lead.email.toLowerCase())], ph: [sha(lead.phoneE164.replace(/\D/g, ""))], client_user_agent: userAgent },
        },
      ],
    }),
    { Authorization: `Bearer ${token}` },
  );
  return "sent";
}

export async function deliverLead(lead: AcceptedLead, userAgent: string) {
  const jobs: Record<string, Promise<Outcome>> = {
    team_email: sendEmail("team", lead, {
      to: process.env.LEADS_NOTIFY_EMAIL ?? "",
      subject: oneLine(lead.formType === "consultation" ? `Consultation request: ${lead.company} (${lead.preferredDate})` : `Call back request: ${lead.name}${lead.company ? `, ${lead.company}` : ""}`),
      html: teamEmail(lead),
      reply_to: lead.email,
    }),
    prospect_email: sendEmail("prospect", lead, {
      to: lead.email,
      subject: "We have received your request | Arkons",
      html: prospectEmail(lead),
      reply_to: process.env.LEADS_NOTIFY_EMAIL,
    }),
    crm: sendToCrm(lead),
    meta_capi: sendToMeta(lead, userAgent),
  };
  const names = Object.keys(jobs);
  const results = await Promise.allSettled(Object.values(jobs));
  const delivery: Record<string, string> = {};
  results.forEach((r, i) => {
    delivery[names[i]] = r.status === "fulfilled" ? r.value : `failed: ${String(r.reason).slice(0, 200)}`;
    if (r.status === "rejected") console.error(`[leads] ${names[i]} failed for ${lead.submissionId}:`, r.reason);
  });
  await recordDelivery(lead.submissionId, delivery).catch((e) => console.error("[leads]", e));
}
