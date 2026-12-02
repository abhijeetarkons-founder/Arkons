import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServiceDiagram } from "@/components/graphics";
import { FinalCta, PageHero } from "@/components/sections";
import { ServiceIcon } from "@/components/service-icon";
import { services } from "@/lib/content";

export const metadata: Metadata = {
  title: "Marketing Services: Google Ads, Meta Ads, Tracking, Reporting & CRM",
  description: "Eight connected services from Arkons: Google Ads, Meta Ads, tracking and analytics, marketing audits, Looker Studio reporting, CRM integrations, social media audits and ad creative strategy.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero label="Services" title="Specialised expertise. Connected solutions.">
        <p>Each service solves one part of the funnel. Together they show you what your marketing produces, from the first click to the closed lead.</p>
      </PageHero>
      <section aria-label="All services">
        <ol className="wrap">
          {services.map((s, i) => (
            <li key={s.slug} id={s.slug} className="grid items-center gap-x-20 gap-y-10 border-b border-line py-16 last:border-b-0 lg:grid-cols-2 lg:py-24">
              <div className={i % 2 ? "lg:order-2" : ""}>
                <div className="flex items-center gap-4">
                  <span className="grid size-12 place-items-center rounded-full bg-tint text-deep"><ServiceIcon slug={s.slug} size={21} /></span>
                  <span className="label text-faint">{`0${i + 1} / 08`}</span>
                </div>
                <h2 className="h2 mt-6">{s.name}</h2>
                <p className="mt-3 text-[1.375rem] leading-snug tracking-tight">{s.headline}</p>
                <p className="mt-4 max-w-[52ch] text-muted">{s.intro}</p>
                <p className="small mt-6 text-muted"><span className="font-medium text-navy">{s.platformsLabel}:</span> {s.platforms.join(", ")}</p>
                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <Link href={`/services/${s.slug}`} className="btn btn-line" aria-label={`View ${s.name}`}>View service <ArrowRight size={18} aria-hidden="true" /></Link>
                  {s.logos.length > 0 && <span className="flex gap-3">{s.logos.map((l) => <Image key={l} src={`/platforms/${l}.svg`} alt="" width={22} height={22} unoptimized />)}</span>}
                </div>
              </div>
              <div className="rounded-3xl bg-grey p-6 sm:p-10">
                <div className="rounded-2xl bg-white p-5">
                  <ServiceDiagram type={s.visual} title={s.visualCaption} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <FinalCta title="Not sure where to start?" body="Most engagements begin with an audit or a consultation. Tell us what you are seeing and we will suggest the first step." primary={{ href: "/consultation", label: "Book a Consultation" }} />
    </>
  );
}