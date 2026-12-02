"use client";

import Link from "next/link";
import { LoaderCircle, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";
import { COUNTRIES } from "@/lib/countries";
import { getAttribution, getConsent, track, trackLead } from "@/lib/client";
import { CONSENT_TEXT, REFERRALS, SERVICES, TIME_SLOTS, consultationFields, contactFields } from "@/lib/lead-schema";
import { services as serviceContent } from "@/lib/content";

type FormType = "contact" | "consultation";
type Values = Record<string, string | string[] | boolean>;
type Errors = Partial<Record<string, string>>;

const SCHEMAS = { contact: contactFields, consultation: consultationFields } as const;
const EMPTY: Record<FormType, Values> = {
  contact: { name: "", email: "", phoneCountry: "IN", phone: "", company: "", services: [], referral: "", message: "", consent: false },
  consultation: { name: "", email: "", phoneCountry: "IN", phone: "", company: "", website: "", services: [], challenge: "", preferredDate: "", preferredTime: "", consent: false },
};

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 15) | 64;
  b[8] = (b[8] & 63) | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** Shared state, validation and submission for both lead forms. */
function useLeadForm(type: FormType) {
  const [v, setV] = useState<Values>(EMPTY[type]);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [formError, setFormError] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const submissionId = useRef("");
  const startedAt = useRef(0);
  const started = useRef(false);
  const sending = useRef(false);
  const retrying = useRef(false);

  useEffect(() => {
    submissionId.current = newId();
    startedAt.current = Date.now();
    // Preselect a service passed as ?service=slug from a service page
    const slug = new URLSearchParams(location.search).get("service");
    const name = serviceContent.find((s) => s.slug === slug)?.name;
    if (name) setV((cur) => ({ ...cur, services: [name] }));
  }, []);

  const set = (k: string, value: Values[string]) => {
    if (!started.current) {
      started.current = true;
      track("form_start", { form: type });
    }
    setV((cur) => ({ ...cur, [k]: value }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };

  // Blank optional fields are omitted; blank required ones stay so they get a clear message
  const OPTIONAL = new Set(["company", "referral", "message"].filter(() => type === "contact"));
  const clean = () => Object.fromEntries(Object.entries(v).filter(([k, x]) => !(x === "" && OPTIONAL.has(k))));

  async function validate(): Promise<Errors> {
    const out: Errors = {};
    const r = (SCHEMAS[type] as z.ZodType).safeParse(clean());
    if (!r.success) for (const issue of r.error.issues) out[String(issue.path[0])] ??= issue.message;
    if (!out.phone) {
      try {
        const { isValidPhoneNumber } = await import("libphonenumber-js/min");
        if (!isValidPhoneNumber(String(v.phone), v.phoneCountry as "IN")) out.phone = "Please enter a valid phone number for the selected country.";
      } catch {
        /* the server validates as well */
      }
    }
    return out;
  }

  async function validateField(k: string) {
    if (!v[k]) return;
    const e = await validate();
    setErrors((cur) => ({ ...cur, [k]: e[k] }));
  }

  const focusFirstError = () => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-invalid='true'] input")?.focus());

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setFormError("");
    try {
      const errs = await validate();
      setErrors(errs);
      if (Object.values(errs).some(Boolean)) {
        track("form_error", { form: type, fields: Object.keys(errs).join(",") });
        focusFirstError();
        return;
      }
      setStatus("sending");
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...clean(),
          formType: type,
          companyFax: honeypot || undefined,
          submissionId: submissionId.current,
          attribution: getAttribution(),
          pageUrl: location.href.slice(0, 2000),
          trackingConsent: getConsent() === "granted",
          elapsedMs: Date.now() - startedAt.current,
        }),
        signal: AbortSignal.timeout(25_000),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("idle");
        track("form_error", { form: type, code: data.code });
        if (data.fieldErrors) {
          setErrors(data.fieldErrors);
          focusFirstError();
        }
        setFormError(data.message ?? "Something went wrong. Please try again.");
        return;
      }
      if (!data.duplicate || retrying.current) trackLead(submissionId.current, { form: type, services: (v.services as string[]).join(",") });
      setStatus("done");
      requestAnimationFrame(() => {
        root.current?.querySelector<HTMLElement>("h2, h3")?.focus({ preventScroll: true });
        root.current?.scrollIntoView({ block: "start" });
      });
    } catch {
      setStatus("idle");
      retrying.current = true;
      track("form_error", { form: type, code: "network" });
      setFormError("We could not reach the server. Check your connection and try again. Your answers are still here.");
    } finally {
      sending.current = false;
    }
  }

  const aria = (k: string) => ({ id: `${type}-${k}`, name: k, "aria-invalid": errors[k] ? (true as const) : undefined, "aria-describedby": errors[k] ? `${type}-e-${k}` : undefined });
  return { v, set, errors, status, formError, root, onSubmit, aria, validateField, honeypot, setHoneypot, type };
}

type F = ReturnType<typeof useLeadForm>;

function ErrorText({ f, k }: { f: F; k: string }) {
  return f.errors[k] ? <p id={`${f.type}-e-${k}`} className="small mt-2 text-danger">{f.errors[k]}</p> : null;
}

function Field({ f, k, label, required, children, hint }: { f: F; k: string; label: string; required?: boolean; children: ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={`${f.type}-${k}`} className="mb-2 block font-medium">
        {label} {required ? <span className="text-danger" aria-hidden="true">*</span> : <span className="small font-normal text-faint">(optional)</span>}
      </label>
      {hint && <p className="small -mt-1 mb-2 text-faint">{hint}</p>}
      {children}
      <ErrorText f={f} k={k} />
    </div>
  );
}

function TextInput({ f, k, label, required, ...rest }: { f: F; k: string; label: string; required?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field f={f} k={k} label={label} required={required}>
      <input {...f.aria(k)} {...rest} required={required} className="field" value={String(f.v[k] ?? "")} onChange={(e) => f.set(k, e.target.value)} onBlur={() => f.validateField(k)} />
    </Field>
  );
}

function PhoneField({ f }: { f: F }) {
  const country = COUNTRIES.find((c) => c[0] === f.v.phoneCountry) ?? COUNTRIES[0];
  return (
    <Field f={f} k="phone" label="Phone number" required>
      <div className="flex gap-2">
        <div className="relative w-[112px] shrink-0">
          <select aria-label="Country code" name="phoneCountry" autoComplete="country" className="peer field absolute inset-0 opacity-0" value={String(f.v.phoneCountry)} onChange={(e) => f.set("phoneCountry", e.target.value)}>
            {COUNTRIES.map(([iso, name, dial]) => <option key={iso} value={iso}>{`${name} (+${dial})`}</option>)}
          </select>
          <span aria-hidden="true" className="field pointer-events-none flex items-center justify-between !px-3.5 peer-focus-visible:outline-2 peer-focus-visible:outline-deep">
            <span>{country[0]} <span className="text-muted">+{country[2]}</span></span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#4a5468" strokeWidth="1.8"><path d="m2 4 4 4 4-4" /></svg>
          </span>
        </div>
        <input {...f.aria("phone")} type="tel" inputMode="tel" autoComplete="tel-national" required className="field min-w-0" value={String(f.v.phone)} onChange={(e) => f.set("phone", e.target.value)} onBlur={() => f.validateField("phone")} />
      </div>
    </Field>
  );
}

function ServiceChecks({ f, label, required }: { f: F; label: string; required?: boolean }) {
  const chosen = f.v.services as string[];
  return (
    <fieldset data-invalid={f.errors.services ? "true" : undefined} aria-describedby={f.errors.services ? `${f.type}-e-services` : undefined}>
      <legend className="font-medium">
        {label} {required ? <span className="text-danger" aria-hidden="true">*</span> : <span className="small font-normal text-faint">(optional)</span>}
      </legend>
      <p className="small text-faint">Choose all that apply.</p>
      <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
        {SERVICES.map((s) => (
          <label key={s} className="check">
            <input type="checkbox" checked={chosen.includes(s)} onChange={() => f.set("services", chosen.includes(s) ? chosen.filter((x) => x !== s) : [...chosen, s])} />
            {s}
          </label>
        ))}
      </div>
      <ErrorText f={f} k="services" />
    </fieldset>
  );
}

function Consent({ f }: { f: F }) {
  return (
    <div className="rounded-2xl bg-grey p-5">
      <label className="flex gap-3.5 text-[0.9375rem] leading-relaxed text-muted">
        <input {...f.aria("consent")} type="checkbox" required className="mt-1 size-5 shrink-0 accent-deep" checked={Boolean(f.v.consent)} onChange={(e) => f.set("consent", e.target.checked)} />
        <span>{CONSENT_TEXT}</span>
      </label>
      <ErrorText f={f} k="consent" />
      <p className="small mt-3 pl-[34px] text-faint">
        See our <Link href="/privacy-policy" target="_blank" className="link !font-normal">Privacy Policy</Link>.
      </p>
    </div>
  );
}

function Footer({ f, label }: { f: F; label: string }) {
  return (
    <>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Company fax<input tabIndex={-1} autoComplete="off" name="companyFax" value={f.honeypot} onChange={(e) => f.setHoneypot(e.target.value)} /></label>
      </div>
      <div aria-live="assertive">
        {f.formError && (
          <p className="flex gap-3 rounded-xl border border-danger/40 bg-[#fdecec] p-4 text-[0.9375rem]">
            <TriangleAlert size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
            {f.formError}
          </p>
        )}
      </div>
      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={f.status === "sending"}>
        {f.status === "sending" ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Sending</> : label}
      </button>
    </>
  );
}

function Done({ f, title, body }: { f: F; title: string; body: string }) {
  return (
    <div ref={f.root} className="rounded-3xl bg-grey p-8 sm:p-12">
      <svg viewBox="0 0 40 36" className="w-10" aria-hidden="true"><path d="M20 0 40 36H0Z" fill="#007BFF" /></svg>
      <h2 tabIndex={-1} className="h2 mt-6 outline-none">{title}</h2>
      <p className="lede mt-4 max-w-[48ch] text-muted">{body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className="btn btn-line">Back to Homepage</Link>
        <Link href="/services" className="btn btn-line">Explore Our Services</Link>
      </div>
    </div>
  );
}

export function ContactForm() {
  const f = useLeadForm("contact");
  if (f.status === "done") return <Done f={f} title="Thank you. We'll be in touch." body="Your details have reached us. We will call you back to understand your business and how Arkons can help." />;
  return (
    <div ref={f.root} id="contact-form">
      <form noValidate onSubmit={f.onSubmit} className="grid gap-6">
        <p className="small text-faint">Fields marked <span className="text-danger">*</span> are required.</p>
        <TextInput f={f} k="name" label="Name" required autoComplete="name" />
        <div className="grid gap-6 sm:grid-cols-2">
          <TextInput f={f} k="email" label="Email" required type="email" inputMode="email" autoComplete="email" placeholder="name@company.com" />
          <PhoneField f={f} />
        </div>
        <TextInput f={f} k="company" label="Company name" autoComplete="organization" />
        <ServiceChecks f={f} label="Services you're interested in" />
        <Field f={f} k="referral" label="How did you hear about us?">
          <select {...f.aria("referral")} className="field" value={String(f.v.referral)} onChange={(e) => f.set("referral", e.target.value)}>
            <option value="">Select an option</option>
            {REFERRALS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </Field>
        <Field f={f} k="message" label="Message">
          <textarea {...f.aria("message")} rows={5} maxLength={2000} className="field" placeholder="Tell us a little about your business and what you need" value={String(f.v.message)} onChange={(e) => f.set("message", e.target.value)} />
        </Field>
        <Consent f={f} />
        <Footer f={f} label="Request a Call Back" />
      </form>
    </div>
  );
}

export function ConsultationForm() {
  const f = useLeadForm("consultation");
  const [min, setMin] = useState("");
  useEffect(() => setMin(new Date().toISOString().slice(0, 10)), []);
  if (f.status === "done")
    return <Done f={f} title="Consultation requested." body="We have your request and preferred time. We will contact you to confirm the slot. Nothing is booked until we confirm it with you." />;
  return (
    <div ref={f.root} id="consultation-form">
      <form noValidate onSubmit={f.onSubmit} className="grid gap-6">
        <p className="small text-faint">Fields marked <span className="text-danger">*</span> are required.</p>
        <div className="grid gap-6 sm:grid-cols-2">
          <TextInput f={f} k="name" label="Name" required autoComplete="name" />
          <TextInput f={f} k="email" label="Business email" required type="email" inputMode="email" autoComplete="email" placeholder="name@company.com" />
          <PhoneField f={f} />
          <TextInput f={f} k="company" label="Company name" required autoComplete="organization" />
        </div>
        <TextInput f={f} k="website" label="Website" required type="url" inputMode="url" autoComplete="url" placeholder="yourcompany.com" />
        <ServiceChecks f={f} label="Services required" required />
        <Field f={f} k="challenge" label="Your business challenge" required>
          <textarea {...f.aria("challenge")} required rows={5} maxLength={2000} className="field" placeholder="What is working, what is not, and what you want to change" value={String(f.v.challenge)} onChange={(e) => f.set("challenge", e.target.value)} onBlur={() => f.validateField("challenge")} />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field f={f} k="preferredDate" label="Preferred date" required>
            <input {...f.aria("preferredDate")} type="date" required min={min} className="field" value={String(f.v.preferredDate)} onChange={(e) => f.set("preferredDate", e.target.value)} />
          </Field>
          <Field f={f} k="preferredTime" label="Preferred time" required>
            <select {...f.aria("preferredTime")} required className="field" value={String(f.v.preferredTime)} onChange={(e) => f.set("preferredTime", e.target.value)}>
              <option value="" disabled>Select a time</option>
              {TIME_SLOTS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>
        <p className="small -mt-2 text-faint">This is a request, not a confirmed booking. We will confirm the time with you.</p>
        <Consent f={f} />
        <Footer f={f} label="Request a Consultation" />
      </form>
    </div>
  );
}
