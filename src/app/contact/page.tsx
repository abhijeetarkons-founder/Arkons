import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ContactForm } from "@/components/forms";
import { ContactDetails } from "@/components/footer";
import { JsonLd } from "@/components/json-ld";
import { faqs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact Us: Request a Call Back",
  description: "Tell Arkons about your business and marketing requirements and request a call back.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <section aria-labelledby="contact-h">
        <div className="wrap grid gap-x-20 gap-y-12 pt-16 pb-20 sm:pt-20 lg:grid-cols-12 lg:pt-24 lg:pb-28">
          <div className="lg:col-span-5">
            <p className="label text-deep">Contact us</p>
            <h1 id="contact-h" className="h1 mt-6">Let&apos;s start a conversation.</h1>
            <p className="lede mt-6 max-w-[42ch] text-muted">Tell us about your business and marketing requirements. We&apos;ll get in touch to understand how Arkons can help.</p>
            <div className="mt-12 border-t border-line pt-8">
              <h2 className="label mb-5 text-faint">Contact details</h2>
              <ContactDetails />
            </div>
            <div className="mt-10 rounded-3xl bg-grey p-6">
              <p className="font-medium">Want a structured session instead?</p>
              <p className="mt-1 text-muted">Share your challenge and a preferred time for a consultation.</p>
              <Link href="/consultation" className="link mt-3 inline-block">Book a Consultation</Link>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
      <section aria-labelledby="faq-h" className="section border-t border-line bg-grey">
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
        <div className="wrap grid gap-x-20 gap-y-10 lg:grid-cols-12">
          <h2 id="faq-h" className="h2 lg:col-span-4">Common questions</h2>
          <div className="lg:col-span-8">
            {faqs.map((f) => (
              <details key={f.q} className="border-t border-line last:border-b">
                <summary className="flex items-start justify-between gap-6 py-6 text-lg leading-snug font-medium tracking-tight hover:text-deep">
                  {f.q}
                  <Plus size={22} className="toggle mt-0.5 shrink-0 text-deep" aria-hidden="true" />
                </summary>
                <p className="max-w-[62ch] pb-7 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}