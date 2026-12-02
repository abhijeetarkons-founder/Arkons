"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { services } from "@/lib/content";
import { ServiceIcon } from "./service-icon";

/** Homepage services: an index on the left, a live preview of the focused service on the right. */
export function ServiceIndex({ visuals }: { visuals: ReactNode[] }) {
  const [active, setActive] = useState(0);
  const s = services[active];

  return (
    <div className="grid gap-x-16 lg:grid-cols-[1fr_1.1fr]">
      <ol className="border-t border-line">
        {services.map((svc, i) => (
          <li key={svc.slug} className="border-b border-line">
            <Link
              href={`/services/${svc.slug}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group grid grid-cols-[44px_1fr_auto] items-center gap-x-4 py-5 lg:py-[1.1rem]"
            >
              <span className={`grid size-11 place-items-center rounded-full transition-colors ${i === active ? "lg:bg-deep lg:text-white" : ""} bg-tint text-deep`}>
                <ServiceIcon slug={svc.slug} size={19} />
              </span>
              <span>
                <span className={`block text-[1.1875rem] leading-snug font-medium tracking-tight transition-colors ${i === active ? "lg:text-deep" : ""}`}>{svc.name}</span>
                <span className="small block text-muted">{svc.short}</span>
              </span>
              <ArrowRight size={20} className={`text-deep transition-all lg:-translate-x-2 lg:opacity-0 ${i === active ? "lg:translate-x-0 lg:opacity-100" : ""}`} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>

      <div className="hidden lg:block" aria-hidden="true">
        <div className="sticky top-28 rounded-3xl bg-grey p-8">
          <div key={active} className="fade-in">
            <div className="rounded-2xl bg-white p-6">{visuals[active]}</div>
            <div className="mt-6 flex items-start justify-between gap-6">
              <p className="text-[1.25rem] leading-snug font-medium tracking-tight">{s.headline}</p>
              {s.logos.length > 0 && (
                <span className="flex shrink-0 gap-2.5 pt-1">
                  {s.logos.map((l) => <Image key={l} src={`/platforms/${l}.svg`} alt="" width={22} height={22} unoptimized />)}
                </span>
              )}
            </div>
            <p className="small mt-3 text-muted">{s.deliverables.join(" · ")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
