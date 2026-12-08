import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContactDetails } from "./footer";
import { Chevrons } from "./sections";

type Props = {
  label: string;
  title: string;
  body: string;
  steps: [string, string][];
};

/** Shared layout for the pages people land on after a successful form submission. */
export function ThankYou({ label, title, body, steps }: Props) {
  return (
    <section aria-labelledby="thanks-h" className="relative overflow-hidden">
      <div className="wrap grid gap-x-20 gap-y-14 pt-16 pb-20 sm:pt-20 lg:grid-cols-12 lg:pt-24 lg:pb-28">
        <div className="lg:col-span-7">
          <svg viewBox="0 0 40 36" className="w-11" aria-hidden="true"><path d="M20 0 40 36H0Z" fill="#007BFF" /></svg>
          <p className="label mt-8 text-deep">{label}</p>
          <h1 id="thanks-h" className="h1 mt-5 max-w-[16ch]">{title}</h1>
          <p className="lede mt-6 max-w-[50ch] text-muted">{body}</p>

          <h2 className="label mt-14 text-faint">What happens next</h2>
          <ol className="mt-6 grid gap-7">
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

          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="btn btn-primary">Back to Homepage <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/services" className="btn btn-line">Explore Our Services</Link>
          </div>
        </div>

        <aside className="lg:col-span-5 lg:pt-24">
          <div className="rounded-3xl bg-grey p-7 sm:p-9">
            <h2 className="text-xl font-medium tracking-tight">Need to reach us sooner?</h2>
            <p className="mt-2 mb-6 text-muted">Call or email us directly.</p>
            <ContactDetails />
          </div>
          <div className="mt-6 rounded-3xl border border-line p-7 sm:p-9">
            <h2 className="text-xl font-medium tracking-tight">While you wait</h2>
            <ul className="mt-4 grid gap-3">
              <li><Link href="/who-we-are" className="arrow-link">How we think about marketing <ArrowRight size={17} aria-hidden="true" /></Link></li>
              <li><Link href="/about" className="arrow-link">Meet the founder <ArrowRight size={17} aria-hidden="true" /></Link></li>
              <li><Link href="/#work" className="arrow-link">See our work <ArrowRight size={17} aria-hidden="true" /></Link></li>
            </ul>
          </div>
        </aside>
      </div>
      <Chevrons count={4} className="pointer-events-none absolute -right-10 bottom-0 hidden w-72 opacity-60 xl:block" />
    </section>
  );
}
