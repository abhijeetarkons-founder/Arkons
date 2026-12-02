import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { services } from "@/lib/content";
import { site } from "@/lib/site";

const pages = [["Home", "/"], ["Who We Are", "/who-we-are"], ["About Us", "/about"], ["Services", "/services"], ["Contact Us", "/contact"], ["Consultation", "/consultation"]];
const serviceLinks = services.map((s) => [s.name, `/services/${s.slug}`]);
const socialPaths = {
  linkedin: ["LinkedIn", "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.56V9h3.56v11.45Z"],
  instagram: ["Instagram", "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16Zm0 4.6a5.24 5.24 0 1 0 0 10.48 5.24 5.24 0 0 0 0-10.48Zm0 8.64a3.4 3.4 0 1 1 0-6.8 3.4 3.4 0 0 1 0 6.8Zm5.45-9.97a1.22 1.22 0 1 0 0 2.45 1.22 1.22 0 0 0 0-2.45Z"],
  facebook: ["Facebook", "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z"],
  youtube: ["YouTube", "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z"],
} as const;

export function ContactDetails({ dark = false }: { dark?: boolean }) {
  const c = site.contact;
  const row = `flex items-start gap-3 ${dark ? "text-mist" : "text-muted"}`;
  const icon = `mt-1 shrink-0 ${dark ? "text-[#8cc2ff]" : "text-deep"}`;
  return (
    <address className="grid gap-3 not-italic">
      <span className={row}><Mail size={17} className={icon} aria-hidden="true" />{c.email ? <a className="hover:underline" href={`mailto:${c.email}`}>{c.email}</a> : "[Business email]"}</span>
      <span className={row}>
        <Phone size={17} className={icon} aria-hidden="true" />
        {c.phones.length ? (
          <span className="grid">
            {c.phones.map((p) => <a key={p} className="hover:underline" href={`tel:${p.replace(/[^+\d]/g, "")}`}>{p}</a>)}
          </span>
        ) : "[Phone number]"}
      </span>
      <span className={row}><MapPin size={17} className={icon} aria-hidden="true" />{c.address ?? "[Business address]"}</span>
    </address>
  );
}

export function Footer() {
  const link = "inline-block py-1.5 text-mist transition-colors hover:text-white";
  const head = "label text-white";
  return (
    <footer className="dark text-[0.9375rem]">
      <div className="wrap grid gap-12 pt-16 pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.2fr_1.1fr]">
        <div>
          <Image src="/brand/arkons-logo.webp" alt="Arkons logo" width={900} height={160} sizes="270px" className="h-auto w-[264px]" />
          <p className="label mt-6 text-white">{site.tagline}</p>
          <p className="mt-3 max-w-sm text-mist">{site.footer}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className={head}>Company</h2>
          <ul className="mt-3">{pages.map(([l, h]) => <li key={h}><Link className={link} href={h}>{l}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Services">
          <h2 className={head}>Services</h2>
          <ul className="mt-3">{serviceLinks.map(([l, h]) => <li key={l}><Link className={link} href={h}>{l}</Link></li>)}</ul>
        </nav>
        <div>
          <h2 className={`${head} mb-4`}>Contact</h2>
          <ContactDetails dark />
          <ul className="mt-6 flex gap-2">
            {(Object.keys(socialPaths) as (keyof typeof socialPaths)[]).map((k) => {
              const [name, d] = socialPaths[k];
              const url = site.social[k];
              const svg = <svg viewBox="0 0 24 24" className="size-[18px]" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
              const box = "grid size-11 place-items-center rounded-full border border-line-dark";
              return (
                <li key={k}>
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Arkons on ${name}`} className={`${box} text-white hover:border-white`}>{svg}</a>
                  ) : (
                    <span role="img" aria-label={`${name} profile link to be added`} title={`${name} profile link to be added`} className={`${box} text-mist/60`}>{svg}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="wrap"><div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line-dark py-7 text-mist">
        <p>© 2026 Arkons. All Rights Reserved.</p>
        <div className="flex gap-6">
          <Link className={link} href="/privacy-policy">Privacy Policy</Link>
          <Link className={link} href="/terms-and-conditions">Terms &amp; Conditions</Link>
        </div>
      </div></div>
    </footer>
  );
}