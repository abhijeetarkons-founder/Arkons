import type { Metadata } from "next";
import { Funnel } from "@/components/funnel";
import { Comparison, ServiceDiagram } from "@/components/graphics";
import { Approach, FinalCta, PageHero, SectionHead } from "@/components/sections";

export const metadata: Metadata = {
  title: "Who We Are: Marketing as One Connected System",
  description: "Why acquisition alone is not enough, and how Arkons connects strategy, paid media, measurement, reporting and CRM into one marketing system.",
  alternates: { canonical: "/who-we-are" },
};

const principles = [
  ["Diagnose before prescribing", "We look at the whole funnel before recommending a channel, a budget or a campaign."],
  ["Measure what matters", "A lead counts when it is real, recorded once and visible to sales. Clicks are not the goal."],
  ["Connect the systems", "Ads, website, analytics, CRM and reporting are one chain. A weak link anywhere costs money everywhere."],
  ["Improve continuously", "Every report should lead to a decision, and every decision should be checked in the next report."],
];

export default function WhoWeArePage() {
  return (
    <>
      <PageHero label="Who we are" title="Marketing should work as one system.">
        <p>Most marketing problems are not channel problems. They are connection problems: between the ad and the website, the website and the data, the data and the sales team.</p>
      </PageHero>

      <section aria-labelledby="disc-h" className="section">
        <div className="wrap">
          <SectionHead id="disc-h" label="The problem" title="Disconnected activity produces disconnected results.">
            <p>Each team can be doing its job well and the business can still not know what its marketing produced.</p>
          </SectionHead>
          <div className="mt-14"><Comparison /></div>
        </div>
      </section>

      <section aria-labelledby="acq-h" className="section border-t border-line">
        <div className="wrap">
          <SectionHead id="acq-h" label="Beyond acquisition" title="Traffic is where the funnel starts, not where it ends.">
            <p>Paid campaigns bring people in. Whether that spend becomes revenue depends on what happens next: what is measured, where leads go and how quickly someone acts on them.</p>
          </SectionHead>
          <div className="mt-16"><Funnel /></div>
        </div>
      </section>

      <section aria-labelledby="meas-h" className="section bg-grey">
        <div className="wrap grid items-center gap-x-20 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="label text-deep">Measurement and reporting</p>
            <h2 id="meas-h" className="h2 mt-5">If it is not measured, it cannot be improved.</h2>
            <p className="lede mt-6 text-muted">Reliable tracking turns opinions about marketing into evidence. A shared dashboard means everyone works from the same numbers.</p>
          </div>
          <figure className="lg:col-span-7">
            <div className="rounded-3xl bg-white p-6 sm:p-10"><ServiceDiagram type="dashboard" title="Reporting dashboard with illustrative data" /></div>
            <figcaption className="small mt-3 text-faint">Illustrative data. Not client results.</figcaption>
          </figure>
        </div>
      </section>

      <section aria-labelledby="phil-h" className="section">
        <div className="wrap">
          <SectionHead id="phil-h" label="Our philosophy" title="An integrated way to grow." />
          <ol className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map(([t, b], i) => (
              <li key={t}>
                <svg viewBox="0 0 48 36" className="w-12" aria-hidden="true">
                  {Array.from({ length: i + 1 }, (_, k) => <path key={k} d={`M${6 + k * 4} 34 24 ${4 + k * 7} ${42 - k * 4} 34`} fill="none" stroke={k === i ? "#007BFF" : "rgb(10 15 28 / .25)"} strokeWidth="2" />)}
                </svg>
                <h3 className="mt-5 text-xl">{t}</h3>
                <p className="mt-2 text-muted">{b}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Approach />
      <FinalCta />
    </>
  );
}