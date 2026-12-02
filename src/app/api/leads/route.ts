import { createHash } from "node:crypto";
import { after, NextResponse } from "next/server";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
import { leadSchema } from "@/lib/lead-schema";
import { saveLead } from "@/lib/server/store";
import { deliverLead, type AcceptedLead } from "@/lib/server/deliver";

export const runtime = "nodejs";

const MAX_BYTES = 32_000;
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

/** Per-instance limiter. Put a platform firewall rule in front for distributed abuse. */
function rateLimited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const fail = (status: number, code: string, message: string, fieldErrors?: Record<string, string>) =>
  NextResponse.json({ ok: false, code, message, fieldErrors }, { status });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {}
    if (originHost !== host) return fail(403, "forbidden", "This request could not be accepted.");
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return fail(429, "rate_limited", "Too many attempts. Please wait a few minutes and try again.");

  const raw = await req.text();
  if (Buffer.byteLength(raw) > MAX_BYTES) return fail(413, "too_large", "Your message is too long. Please shorten it and try again.");

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return fail(400, "invalid", "This request could not be read.");
  }

  const parsed = leadSchema.safeParse(json);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0] ?? "form")] ??= issue.message;
    return fail(422, "validation", "Please check the highlighted fields.", fieldErrors);
  }
  const lead = parsed.data;

  // Bots fill the hidden field. Answer as if accepted so they do not adapt.
  if (lead.companyFax) return NextResponse.json({ ok: true, duplicate: false, spam: undefined });
  if (lead.elapsedMs < 3000) return fail(429, "too_fast", "That was quicker than expected. Please try again in a moment.");

  const phone = parsePhoneNumberFromString(lead.phone, lead.phoneCountry as CountryCode);
  if (!phone?.isValid()) return fail(422, "validation", "Please check the highlighted fields.", { phone: "Please enter a valid phone number for the selected country." });

  const submittedAt = new Date().toISOString();
  const accepted: AcceptedLead = { ...lead, phoneE164: phone.number, submittedAt };

  // Same person sending the same answers on the same day counts as one lead.
  const dedupe_key = createHash("sha256")
    .update(JSON.stringify([lead.formType, lead.email.toLowerCase(), phone.number, lead.services, lead.formType === "contact" ? lead.message : lead.challenge, submittedAt.slice(0, 10)]))
    .digest("hex");

  const { first, last } = lead.attribution;
  try {
    const result = await saveLead({
      submission_id: lead.submissionId,
      dedupe_key,
      submitted_at: submittedAt,
      form_type: lead.formType,
      name: lead.name,
      email: lead.email,
      phone: phone.number,
      phone_country: lead.phoneCountry,
      company: lead.company || null,
      services: lead.services,
      consent: lead.consent,
      ...(lead.formType === "contact"
        ? { referral_source: lead.referral ?? null, message: lead.message || null }
        : { website: lead.website, challenge: lead.challenge, preferred_date: lead.preferredDate, preferred_time: lead.preferredTime }),
      utm_source: last.utm_source ?? null,
      utm_medium: last.utm_medium ?? null,
      utm_campaign: last.utm_campaign ?? null,
      utm_term: last.utm_term ?? null,
      utm_content: last.utm_content ?? null,
      landing_page: last.landing_page ?? null,
      page_url: lead.pageUrl ?? null,
      attribution: { first, last },
    });
    if (result === "saved") after(() => deliverLead(accepted, req.headers.get("user-agent") ?? ""));
    return NextResponse.json({ ok: true, duplicate: result === "duplicate" });
  } catch (e) {
    console.error("[leads] save failed:", e);
    return fail(503, "unavailable", "We could not save your request just now. Your answers are still here, so please try again.");
  }
}
