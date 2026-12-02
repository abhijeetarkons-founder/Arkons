import type { Metadata } from "next";
import { ConsultationForm } from "@/components/forms";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Book a Consultation",
  description: "Request a consultation with Arkons. Share your business challenge, the services you need and a preferred time.",
  alternates: { canonical: "/consultation" },
};

const steps = [
  ["Share your challenge", "Tell us what is happening in your marketing and what you want to change."],
  ["We confirm a time", "We contact you to confirm a slot close to your preferred date and time."],
  ["We talk it through", "A focused conversation about your funnel, your data and the right next step."],
];

export default function ConsultationPage() {
  return (
    <section aria-labelledby="consult-h">
      <div className="wrap grid gap-x-20 gap-y-12 pt-16 pb-20 sm:pt-20 lg:grid-cols-12 lg:pt-24 lg:pb-28">
        <div className="lg:col-span-5">
          <p className="label text-deep">Consultation</p>
          <h1 id="consult-h" className="h1 mt-6">Let&apos;s understand your growth challenges.</h1>
          <ol className="mt-12 grid gap-8">
            {steps.map(([t, b], i) => (
              <li key={t} className="grid grid-cols-[46px_1fr] gap-4">
                <span className="grid size-[46px] place-items-center rounded-full border-2 border-blue text-[0.9375rem] font-medium">{`0${i + 1}`}</span>
                <span>
                  <span className="block text-lg font-medium tracking-tight">{t}</span>
                  <span className="text-muted">{b}</span>
                </span>
              </li>
            ))}
          </ol>
          {site.bookingUrl && (
            <div className="mt-10 rounded-3xl bg-grey p-6">
              <p className="font-medium">Prefer to pick a slot yourself?</p>
              <a href={site.bookingUrl} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block">Open our booking calendar</a>
            </div>
          )}
        </div>
        <div className="lg:col-span-7">
          <ConsultationForm />
        </div>
      </div>
    </section>
  );
}