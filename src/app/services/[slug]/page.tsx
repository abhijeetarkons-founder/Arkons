import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { Screenshot, ServiceDiagram } from "@/components/graphics";
import { FinalCta } from "@/components/sections";
import { ServiceIcon } from "@/components/service-icon";
import { getService, services, work, type Service } from "@/lib/content";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  return { title: s.seoTitle, description: s.seoDescription, alternates: { canonical: `/services/${s.slug}` } };
}

const Logos = ({ s, size = 26 }: { s: Service; size?: number }) =>
  s.logos.length ? <span className="flex gap-3">{s.logos.map((l) => <Image key={l} src={`/platforms/${l}.svg`} alt="" width={size} height={size} unoptimized />)}</span> : null;

function Diagram({ s }: { s: Service }) {
  return (
    <figure className="rounded-3xl bg-grey p-5 sm:p-8">
      <div className="rounded-2xl bg-white p-5"><ServiceDiagram type={s.visual} title={s.visualCaption} /></div>
      <figcaption className="small mt-4 text-faint">{s.visualCaption}</figcaption>
    </figure>
  );
}

function Problems({ s }: { s: Service }) {
  return (
    <div>
      <h2 className="h3">What this solves</h2>
      <ol className="mt-6">
        {s.problems.map((p, i) => (
          <li key={p} className="grid grid-cols-[48px_1fr] border-t border-line py-5 text-[1.1875rem] leading-snug tracking-tight last:border-b">
            <span className="text-faint">{`0${i + 1}`}</span>
            {p}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Scope({ s }: { s: Service }) {
  return (
    <div className="grid gap-12 sm:grid-cols-2">
      <div>
        <h2 className="h3">Deliverables</h2>
        <ul className="mt-6 grid gap-3">
          {s.deliverables.map((d) => (
            <li key={d} className="flex gap-3">
              <svg viewBox="0 0 12 10" className="mt-2 w-3 shrink-0" aria-hidden="true"><path d="M6 0 12 10H0Z" fill="#007BFF" /></svg>
              {d}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="h3">{s.platformsLabel}</h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {s.platforms.map((p) => <li key={p} className="rounded-full border border-line px-4 py-2 text-[0.9375rem]">{p}</li>)}
        </ul>
        <div className="mt-6"><Logos s={s} size={24} /></div>
      </div>
    </div>
  );
}

function HowWeWork({ s }: { s: Service }) {
  return (
    <section aria-labelledby="how-h" className="section border-t border-line">
      <div className="wrap">
        <h2 id="how-h" className="h2">How we approach it</h2>
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {s.approach.map((a, i) => (
            <li key={a} className="border-t-2 border-blue pt-5">
              <span className="label text-faint">{`Step 0${i + 1}`}</span>
              <p className="mt-3 text-lg leading-snug tracking-tight">{a}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Related({ s }: { s: Service }) {
  return (
    <section aria-labelledby="related-h" className="section border-t border-line">
      <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-12">
        <h2 id="related-h" className="h3 lg:col-span-4">Related services</h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {s.related.map((slug) => {
            const r = getService(slug)!;
            return (
              <li key={slug}>
                <Link href={`/services/${r.slug}`} className="group flex h-full gap-5 rounded-3xl bg-grey p-6 transition-colors hover:bg-tint">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-deep"><ServiceIcon slug={r.slug} size={19} /></span>
                  <span>
                    <span className="flex items-center gap-2 text-lg font-medium">{r.name} <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                    <span className="mt-1 block text-muted">{r.short}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export default async function ServicePage({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const n = services.indexOf(s) + 1;
  const url = `${siteUrl}/services/${s.slug}`;
  const shot = s.screenshot ? work.shots.find((x) => x.src.includes(s.screenshot!)) : undefined;
  const cta = `/consultation?service=${s.slug}`;

  const hero = (
    <div>
      <nav aria-label="Breadcrumb" className="small text-muted">
        <Link href="/services" className="hover:text-navy hover:underline">Services</Link>
        <span aria-hidden="true" className="mx-2.5 text-blue">/</span>
        <span aria-current="page">{s.name}</span>
      </nav>
      <div className="mt-8 flex items-center gap-4">
        <span className="grid size-12 place-items-center rounded-full bg-tint text-deep"><ServiceIcon slug={s.slug} size={22} /></span>
        <span className="label text-faint">{`Service 0${n}`}</span>
      </div>
      <h1 className="h1 mt-6 max-w-[16ch]">{s.headline}</h1>
      <p className="lede mt-6 max-w-[50ch] text-muted">{s.intro}</p>
      <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
        <Link href={cta} data-cta={`service_${s.slug}`} className="btn btn-primary">Book a Consultation <ArrowRight size={18} aria-hidden="true" /></Link>
        <Logos s={s} />
      </div>
    </div>
  );

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.intro, url, provider: { "@id": `${siteUrl}/#organization` } }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Services", item: `${siteUrl}/services` }, { "@type": "ListItem", position: 2, name: s.name, item: url }] }} />

      {s.layout === "band" ? (
        <>
          <section className="wrap pt-14 pb-14 sm:pt-20 lg:pt-24">{hero}</section>
          <section aria-label={s.visualCaption} className="bg-grey py-12 lg:py-20">
            <div className="wrap">
              <div className="mx-auto max-w-[920px] rounded-3xl bg-white p-6 sm:p-12"><ServiceDiagram type={s.visual} title={s.visualCaption} /></div>
              <p className="small mt-4 text-center text-faint">{s.visualCaption}</p>
            </div>
          </section>
          <section className="section">
            <div className="wrap grid gap-x-20 gap-y-16 lg:grid-cols-12">
              <div className="lg:col-span-5"><Problems s={s} /></div>
              <div className="lg:col-span-7"><Scope s={s} /></div>
            </div>
          </section>
          {shot && (
            <section className="section border-t border-line pt-0 lg:pt-0">
              <div className="wrap pt-16 lg:pt-24">
                <h2 className="h3 mb-8">Reporting from a live account</h2>
                <Screenshot shot={shot} />
              </div>
            </section>
          )}
        </>
      ) : (
        <>
          <section className="wrap grid items-center gap-x-16 gap-y-12 pt-14 pb-16 sm:pt-20 lg:grid-cols-12 lg:pt-24 lg:pb-24">
            <div className="lg:col-span-6">{hero}</div>
            <div className="lg:col-span-6"><Diagram s={s} /></div>
          </section>
          {s.layout === "evidence" && shot && (
            <section aria-labelledby="evidence-h" className="dark section cut-top">
              <div className="wrap">
                <div className="grid gap-x-16 gap-y-4 lg:grid-cols-12">
                  <p className="label text-[#8cc2ff] lg:col-span-3 lg:pt-2">From a live account</p>
                  <h2 id="evidence-h" className="h2 lg:col-span-9">What this looks like in practice.</h2>
                </div>
                <div className="mt-12 [&_figcaption_p]:!text-mist">
                  <Screenshot shot={shot} />
                </div>
                <p className="small mt-6 text-mist">{`${work.industry}. Client anonymised.`} <Link href="/#work" className="link">See the full project</Link></p>
              </div>
            </section>
          )}
          <section className="section">
            <div className="wrap grid gap-x-20 gap-y-16 lg:grid-cols-12">
              <div className="lg:col-span-5"><Problems s={s} /></div>
              <div className="lg:col-span-7"><Scope s={s} /></div>
            </div>
          </section>
          {s.layout === "split" && shot && (
            <section className="bg-grey py-16 lg:py-24">
              <div className="wrap grid items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <h2 className="h3">Where verified data ends up</h2>
                  <p className="mt-3 text-muted">Once events are tracked correctly, reports like this one can be trusted. Snapshot from a client account, shown as the platform reports it.</p>
                </div>
                <div className="lg:col-span-8"><Screenshot shot={shot} sizes="(min-width: 1024px) 860px, 100vw" /></div>
              </div>
            </section>
          )}
        </>
      )}
      <HowWeWork s={s} />
      <Related s={s} />
      <FinalCta title={`Talk to us about ${s.name}.`} body="Book a consultation and tell us what you are seeing. We will tell you what we would look at first." primary={{ href: cta, label: "Book a Consultation" }} />
    </>
  );
}