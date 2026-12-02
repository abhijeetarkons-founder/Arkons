import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { getService, pillars, services, stages, work } from "@/lib/content";
import { founderName, site } from "@/lib/site";
import { Ecosystem } from "./ecosystem";
import { Funnel } from "./funnel";
import { Comparison, PillarTriangle, Screenshot, ServiceDiagram } from "./graphics";
import { ServiceIndex } from "./service-index";

/** Signature 04: nested chevrons at the angle of the logo's blades. */
export function Chevrons({ className = "", count = 5, tone = "light" }: { className?: string; count?: number; tone?: "light" | "dark" }) {
  return (
    <svg viewBox="0 0 400 300" fill="none" className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const inset = i * 34;
        return (
          <path
            key={i}
            d={`M${inset} 300 200 ${18 + i * 50} ${400 - inset} 300`}
            stroke={i === count - 1 ? "#007BFF" : tone === "dark" ? "rgb(237 239 244 / .22)" : "rgb(10 15 28 / .14)"}
            strokeWidth={i === count - 1 ? 3 : 1.5}
          />
        );
      })}
    </svg>
  );
}

export function SectionHead({ label, title, children, id, className = "" }: { label: string; title: ReactNode; children?: ReactNode; id: string; className?: string }) {
  return (
    <div className={`grid gap-x-16 gap-y-5 lg:grid-cols-12 ${className}`}>
      <p className="label text-deep lg:col-span-3 lg:pt-3 [.dark_&]:text-[#8cc2ff]">{label}</p>
      <div className="lg:col-span-9">
        <h2 id={id} className="h2 max-w-[22ch]">{title}</h2>
        {children && <div className="lede mt-5 max-w-[56ch] text-muted [.dark_&]:text-mist">{children}</div>}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-h" className="overflow-hidden">
      <div className="wrap pt-14 pb-16 sm:pt-20 lg:pt-24 lg:pb-24">
        <p className="label text-deep">{site.tagline}</p>
        <h1 id="hero-h" className="display mt-6 max-w-[14ch]">Beyond acquisition. Into measurable growth.</h1>
        <div className="mt-10 grid gap-8 lg:mt-12 lg:grid-cols-12 lg:items-end">
          <p className="lede max-w-[46ch] text-muted lg:col-span-6">Arkons connects marketing strategy, paid acquisition, analytics and lead management into one integrated growth ecosystem.</p>
          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end">
            <Link href="/consultation" data-cta="hero" className="btn btn-primary">Book a Consultation <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/#approach" className="btn btn-line">Explore Our Approach</Link>
          </div>
        </div>
        <div className="mt-16 lg:mt-24">
          <Funnel />
        </div>
      </div>
    </section>
  );
}

export function WhoWeAre() {
  return (
    <section aria-labelledby="who-h" className="section border-t border-line">
      <div className="wrap grid items-center gap-x-16 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="label text-deep">Who we are</p>
          <h2 id="who-h" className="h2 mt-5">Marketing works better when everything works together.</h2>
          <p className="lede mt-6 max-w-[44ch] text-muted">Arkons is a founder-led marketing and growth consultancy focused on understanding the complete customer acquisition ecosystem.</p>
          <ol className="mt-10 grid gap-6">
            {pillars.map((p, i) => (
              <li key={p.name} className="grid grid-cols-[44px_1fr] gap-4">
                <span className="grid size-11 place-items-center rounded-full border border-navy/80 text-[0.9375rem] font-medium">{`0${i + 1}`}</span>
                <span>
                  <span className="block text-lg font-medium tracking-tight">{p.name}</span>
                  <span className="text-muted">{p.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <Link href="/who-we-are" className="arrow-link mt-10">Discover Who We Are <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="mx-auto w-full max-w-[520px] lg:col-span-6">
          <PillarTriangle />
        </div>
      </div>
    </section>
  );
}

export function Problem() {
  return (
    <section aria-labelledby="problem-h" className="section bg-grey">
      <div className="wrap">
        <SectionHead id="problem-h" label="The marketing problem" title="You're spending on acquisition. But do you know what's happening beyond the click?" />
        <div className="mt-14 [&_.bg-grey]:bg-white">
          <Comparison />
        </div>
        <p className="mx-auto mt-16 max-w-[24ch] text-center text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-medium tracking-tight">
          Arkons connects the dots between marketing activity and business outcomes.
        </p>
      </div>
    </section>
  );
}

export function EcosystemSection() {
  return (
    <section id="ecosystem" aria-labelledby="eco-h" className="dark section cut-top">
      <div className="wrap">
        <SectionHead id="eco-h" label="The Arkons growth ecosystem" title="One marketing ecosystem. Connected from end to end.">
          <p>Five stages, each feeding the next. Choose a stage to see what it covers.</p>
        </SectionHead>
        <div className="mt-14 lg:mt-6">
          <Ecosystem />
        </div>
      </div>
    </section>
  );
}

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-h" className="section">
      <div className="wrap">
        <SectionHead id="services-h" label="Our services" title="Specialised expertise. Connected solutions.">
          <p>Eight services, each useful alone and stronger together.</p>
        </SectionHead>
        <div className="mt-14">
          <ServiceIndex visuals={services.map((s) => <ServiceDiagram key={s.slug} type={s.visual} title={s.visualCaption} />)} />
        </div>
        <Link href="/services" className="btn btn-line mt-12">Explore All Services <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

export function Approach({ withHead = true }: { withHead?: boolean }) {
  return (
    <section id="approach" aria-labelledby="approach-h" className="section border-t border-line">
      <div className="wrap">
        {withHead && <SectionHead id="approach-h" label="Our approach" title="Understand first. Execute with purpose." />}
        <ol className="relative mt-16 grid gap-10 lg:grid-cols-5 lg:gap-8">
          <span aria-hidden="true" className="absolute top-[22px] right-0 left-0 hidden h-[2px] bg-line lg:block" />
          <span aria-hidden="true" className="draw-x absolute top-[22px] right-0 left-0 hidden h-[2px] bg-blue lg:block" />
          {stages.map((s, i) => (
            <li key={s.name} className="relative grid grid-cols-[46px_1fr] gap-5 lg:block">
              {i < stages.length - 1 && <span aria-hidden="true" className="absolute top-12 bottom-[-40px] left-[22px] w-[2px] bg-line lg:hidden" />}
              <span className="relative grid size-[46px] place-items-center rounded-full border-2 border-blue bg-white text-[0.9375rem] font-medium">{`0${i + 1}`}</span>
              <div className="lg:mt-7">
                <h3 className="text-xl">{s.name}</h3>
                <p className="mt-2 text-muted">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function WorkDetails() {
  const rows: [string, ReactNode][] = [
    ["Industry", work.industry],
    ...(work.challenge ? ([["Business challenge", work.challenge]] as [string, ReactNode][]) : []),
    ["Objective", work.objective],
    ["Approach", work.approach],
    [
      "Services",
      work.services.map((slug, i) => (
        <span key={slug}>
          {i > 0 && ", "}
          <Link href={`/services/${slug}`} className="link !font-normal">{getService(slug)!.name}</Link>
        </span>
      )),
    ],
  ];
  return (
    <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
      {rows.map(([k, val]) => (
        <div key={k} className={k === "Approach" ? "sm:col-span-2" : ""}>
          <dt className="label text-faint">{k}</dt>
          <dd className="mt-2">{val}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SelectedWork() {
  const [meta, google, ga4] = work.shots;
  return (
    <section id="work" aria-labelledby="work-h" className="section bg-grey">
      <div className="wrap">
        <SectionHead id="work-h" label="Selected work" title="Work that reflects how we think.">
          <p>Screenshots from the live accounts, with the client anonymised. Figures are exactly as the platforms report them.</p>
        </SectionHead>
        <div className="mt-14 rounded-3xl bg-white p-6 sm:p-10">
          <WorkDetails />
        </div>
        <div className="mt-10">
          <Screenshot shot={meta} />
        </div>
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-8">
          <Screenshot shot={google} sizes="(min-width: 1024px) 640px, 100vw" />
          <Screenshot shot={ga4} sizes="(min-width: 1024px) 640px, 100vw" />
        </div>
      </div>
    </section>
  );
}

export function FounderPortrait({ className = "" }: { className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <Image src="/work/founder.webp" alt={site.founder.photoAlt} width={900} height={1125} sizes="(min-width: 1024px) 540px, 100vw" className="h-auto w-full rounded-3xl" />
      <Chevrons count={3} className="absolute right-0 -bottom-8 w-28 translate-x-1/4 max-lg:hidden" />
    </div>
  );
}

export function FounderSection() {
  return (
    <section id="founder" aria-labelledby="founder-h" className="section">
      <div className="wrap grid items-center gap-x-20 gap-y-14 lg:grid-cols-12">
        <FounderPortrait className="mx-auto w-full max-w-[520px] lg:col-span-5" />
        <div className="lg:col-span-7">
          <p className="label text-deep">Founder-led</p>
          <h2 id="founder-h" className="h2 mt-5">Built around a different way of thinking about marketing.</h2>
          <div className="lede mt-8 grid max-w-[56ch] gap-5 text-muted">
            <p>Arkons was founded on a simple observation: businesses often invest heavily in customer acquisition without understanding the systems behind their marketing performance.</p>
            <p>I believe sustainable growth requires more than generating traffic and leads. It requires understanding the entire funnel, measuring what matters and identifying where opportunities are being lost.</p>
            <p className="text-navy">That belief is the foundation of Arkons.</p>
          </div>
          <div className="mt-8 border-t border-line pt-6">
            <p className="text-lg font-medium">{founderName}</p>
            <p className="text-muted">{site.founder.designation}</p>
          </div>
          <Link href="/about" className="arrow-link mt-8">Meet the Founder <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}

export function FinalCta({
  title = "Let's make your marketing work smarter.",
  body = "Tell us where your business is today and where you want to take it. Let's identify the right next steps.",
  primary = { href: "/contact#contact-form", label: "Request a Call Back" },
}: {
  title?: string;
  body?: string;
  primary?: { href: string; label: string };
}) {
  return (
    <section aria-labelledby="final-h" className="border-t border-line bg-grey">
      <div className="wrap grid items-end gap-12 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-8">
          <h2 id="final-h" className="h1 max-w-[16ch]">{title}</h2>
          <p className="lede mt-6 max-w-[48ch] text-muted">{body}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href={primary.href} data-cta="final_cta" className="btn btn-primary">{primary.label} <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/services" className="btn btn-line">Explore Our Services</Link>
          </div>
        </div>
        <Chevrons className="hidden w-full max-w-[380px] justify-self-end lg:col-span-4 lg:block" />
      </div>
    </section>
  );
}

export function PageHero({ label, title, children, aside }: { label: string; title: ReactNode; children?: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-b border-line">
      <div className={`wrap grid items-end gap-x-16 gap-y-12 pt-16 pb-16 sm:pt-20 lg:pt-24 lg:pb-24 ${aside ? "lg:grid-cols-12" : ""}`}>
        <div className={aside ? "lg:col-span-7" : ""}>
          <p className="label text-deep">{label}</p>
          <h1 className="h1 mt-6 max-w-[18ch]">{title}</h1>
          {children && <div className="lede mt-7 max-w-[54ch] text-muted">{children}</div>}
        </div>
        {aside && <div className="lg:col-span-5">{aside}</div>}
      </div>
    </section>
  );
}
