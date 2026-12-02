import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FinalCta, FounderPortrait } from "@/components/sections";
import { founderName, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us: A Founder-Led Growth Consultancy",
  description: "Arkons is a founder-led marketing and growth consultancy. Why it was started, its vision, mission and how it works with clients.",
  alternates: { canonical: "/about" },
};

const howWeWork = [
  ["Founder-led", "Arkons is led by its founder, who sets the strategy for every engagement."],
  ["Diagnosis first", "Work starts by understanding the business and auditing what already exists."],
  ["Plain reporting", "You see the same numbers we do, in a dashboard you can open at any time."],
  ["Regular reviews", "Bi-weekly strategy meetings keep decisions tied to results."],
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-line">
        <div className="wrap grid items-center gap-x-20 gap-y-14 pt-16 pb-16 sm:pt-20 lg:grid-cols-12 lg:pt-24 lg:pb-24">
          <div className="lg:col-span-7">
            <p className="label text-deep">About us</p>
            <h1 className="h1 mt-6 max-w-[16ch]">A founder-led consultancy for the whole funnel.</h1>
            <div className="mt-10 border-l-2 border-blue pl-6">
              <p className="text-xl font-medium">{founderName}</p>
              <p className="text-muted">{site.founder.designation}</p>
            </div>
          </div>
          <FounderPortrait className="mx-auto w-full max-w-[460px] lg:col-span-5" />
        </div>
      </section>

      <section aria-labelledby="story-h" className="section">
        <div className="wrap grid gap-x-20 gap-y-10 lg:grid-cols-12">
          <p className="label text-deep lg:col-span-3 lg:pt-3">The founder&apos;s story</p>
          <div className="lg:col-span-9">
            <h2 id="story-h" className="h2 max-w-[22ch]">Why Arkons was established.</h2>
            <div className="mt-8 grid max-w-[62ch] gap-5 text-[1.25rem] leading-[1.55] tracking-tight">
              <p>Arkons was founded on a simple observation: businesses often invest heavily in customer acquisition without understanding the systems behind their marketing performance.</p>
              <p>I believe sustainable growth requires more than generating traffic and leads. It requires understanding the entire funnel, measuring what matters and identifying where opportunities are being lost.</p>
              <p>That belief is the foundation of Arkons.</p>
            </div>
            <p className="small mt-6 text-faint">{founderName}, {site.founder.designation}</p>
          </div>
        </div>
      </section>

      <section aria-label="Vision and mission" className="dark section cut-top">
        <div className="wrap grid gap-16 lg:grid-cols-2">
          <div>
            <p className="label text-[#8cc2ff]">Vision</p>
            <p className="mt-5 text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight tracking-tight">Every business able to see what its marketing produces, from the first click to the final sale.</p>
          </div>
          <div>
            <p className="label text-[#8cc2ff]">Mission</p>
            <p className="mt-5 text-[clamp(1.5rem,2.4vw,2.125rem)] leading-tight tracking-tight">To help businesses understand their entire funnel, find the bottlenecks and build connected growth systems that make marketing more measurable, efficient and scalable.</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="phil-h" className="section">
        <div className="wrap grid gap-x-20 gap-y-10 lg:grid-cols-12">
          <p className="label text-deep lg:col-span-3 lg:pt-3">Marketing philosophy</p>
          <div className="lg:col-span-9">
            <h2 id="phil-h" className="h2 max-w-[22ch]">Arkons is a complete marketing ecosystem partner, not simply an advertising agency.</h2>
            <p className="lede mt-6 max-w-[56ch] text-muted">Advertising is one part of the system. Strategy, measurement, reporting and lead management decide whether it pays off, so we work on all of them.</p>
            <Link href="/who-we-are" className="arrow-link mt-8">How we think about marketing <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="work-with-h" className="section bg-grey">
        <div className="wrap">
          <h2 id="work-with-h" className="h2">How we work with clients</h2>
          <dl className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {howWeWork.map(([t, b]) => (
              <div key={t} className="border-t-2 border-navy pt-5">
                <dt className="text-xl font-medium tracking-tight">{t}</dt>
                <dd className="mt-2 text-muted">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <FinalCta />
    </>
  );
}