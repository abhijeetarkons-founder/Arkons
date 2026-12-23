import { z } from "zod";

export const SERVICES = [
  "Google Ads",
  "Meta Ads",
  "Tracking & Analytics",
  "Complete Marketing Audit",
  "Reporting & Analytics",
  "CRM Integrations",
  "Social Media Audit",
  "Ad Creative Strategy & Copywriting",
] as const;
export type ServiceName = (typeof SERVICES)[number];

export const REFERRALS = ["Google Search", "Instagram", "Facebook", "LinkedIn", "YouTube", "Referral", "Existing Client", "Other"] as const;
export const TIME_SLOTS = ["Morning (10am – 12pm IST)", "Afternoon (12pm – 4pm IST)", "Evening (4pm – 7pm IST)"] as const;

export const CONSENT_TEXT =
  "By clicking the button below, you consent for Arkons to use automated technology, including pre-recorded messages, cell phones and texts, and email to contact you at the number and email address provided. This includes if the number is currently on any Do Not Call Lists. This consent is not required to make a purchase.";

const text = (label: string, min: number, max: number) =>
  z.string().trim().min(min, `Please enter ${label}.`).max(max, `Please keep this under ${max} characters.`);
const optionalText = (max: number) => z.string().trim().max(max, `Please keep this under ${max} characters.`).optional();

const website = z
  .string()
  .trim()
  .min(1, "Please enter your website.")
  .max(300, "Please keep this under 300 characters.")
  .transform((v) => (/^[a-z][a-z0-9+.-]*:/i.test(v) && !/^[^/:]+\.[^/:]+:\d/.test(v) ? v : `https://${v}`))
  .refine((v) => {
    try {
      const u = new URL(v);
      return /^https?:$/.test(u.protocol) && /^([a-z0-9-]+\.)+[a-z][a-z0-9-]+$/i.test(u.hostname) && !u.username;
    } catch {
      return false;
    }
  }, "Please enter a valid website, such as yourcompany.com.");

const isoDate = (offsetDays: number) => {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return d.toISOString().slice(0, 10);
};

/** Fields shared by both forms. */
const person = {
  name: text("your name", 2, 100),
  email: z.string().trim().min(1, "Please enter your email.").max(200).pipe(z.email("Please enter a valid email, such as name@company.com.")),
  phoneCountry: z.string().regex(/^[A-Z]{2}$/, "Please choose a country code."),
  phone: z.string().trim().min(1, "Please enter your phone number.").max(30, "Please enter a valid phone number."),
  consent: z.literal(true, "Please tick the box to agree to be contacted."),
};

export const contactFields = z.object({
  ...person,
  company: optionalText(150),
  services: z.array(z.enum(SERVICES)).max(SERVICES.length).default([]),
  referral: z.enum(REFERRALS).optional(),
  message: optionalText(2000),
});

export const consultationFields = z.object({
  ...person,
  email: z.string().trim().min(1, "Please enter your business email.").max(200).pipe(z.email("Please enter a valid email, such as name@company.com.")),
  company: text("your company name", 2, 150),
  website,
  services: z.array(z.enum(SERVICES)).min(1, "Please choose at least one service.").max(SERVICES.length),
  challenge: text("a sentence or two about your challenge", 10, 2000),
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a preferred date.")
    .refine((d) => d >= isoDate(0) && d <= isoDate(120), "Please choose a date in the next four months."),
  preferredTime: z.enum(TIME_SLOTS, "Please choose a preferred time."),
});

const utm = z.string().max(300).optional();
const touch = z.object({
  utm_source: utm,
  utm_medium: utm,
  utm_campaign: utm,
  utm_term: utm,
  utm_content: utm,
  gclid: utm,
  gbraid: utm,
  fbclid: utm,
  landing_page: z.string().max(2000).optional(),
  referrer: z.string().max(2000).optional(),
  captured_at: z.string().max(40).optional(),
});
export type Touch = z.infer<typeof touch>;

const meta = {
  submissionId: z.uuid(),
  attribution: z.object({ first: touch, last: touch }),
  pageUrl: z.string().max(2000).optional(),
  trackingConsent: z.boolean().default(false),
  elapsedMs: z.number().nonnegative(),
  companyFax: z.string().max(200).optional(), // honeypot
};

export const leadSchema = z.discriminatedUnion("formType", [
  contactFields.extend({ formType: z.literal("contact"), ...meta }),
  consultationFields.extend({ formType: z.literal("consultation"), ...meta }),
]);
export type Lead = z.infer<typeof leadSchema>;
