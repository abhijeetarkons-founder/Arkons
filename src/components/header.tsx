"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { services } from "@/lib/content";
import { nav } from "@/lib/site";
import { ServiceIcon } from "./service-icon";

export function Header() {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const dropBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const focusFirst = useRef(false);

  useEffect(() => {
    setMenu(false);
    setDrop(false);
  }, [path]);

  // Keyboard opening moves focus into the menu once it has rendered
  useEffect(() => {
    if (drop && focusFirst.current) {
      focusFirst.current = false;
      panel.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    }
  }, [drop]);

  useEffect(() => {
    if (!menu) return;
    document.body.style.overflow = "hidden";
    const mq = window.matchMedia("(min-width: 1080px)");
    const close = () => setMenu(false);
    mq.addEventListener("change", close);
    return () => {
      document.body.style.overflow = "";
      mq.removeEventListener("change", close);
    };
  }, [menu]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (drop) {
        setDrop(false);
        dropBtn.current?.focus();
      } else if (menu) {
        setMenu(false);
        toggle.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (drop && !panel.current?.contains(e.target as Node) && !dropBtn.current?.contains(e.target as Node)) setDrop(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [drop, menu]);

  const current = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const items = () => [...(panel.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])];
  const hoverOpen = (open: boolean) => {
    if (!window.matchMedia("(hover: hover)").matches) return;
    clearTimeout(closeTimer.current);
    if (open) setDrop(true);
    else closeTimer.current = window.setTimeout(() => setDrop(false), 140);
  };
  const onButtonKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusFirst.current = true;
      if (drop) items()[0]?.focus();
      else setDrop(true);
    }
  };
  const onPanelKey = (e: KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLAnchorElement);
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (move) {
      e.preventDefault();
      list[(i + move + list.length) % list.length]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      list[e.key === "Home" ? 0 : list.length - 1]?.focus();
    }
  };

  const link = "rounded-full px-3.5 py-2 text-[0.9375rem] text-mist transition-colors hover:text-white aria-[current=page]:text-white";

  return (
    <header className="dark sticky top-0 z-50 border-b border-line-dark">
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label="Arkons home" className="shrink-0">
          <Image src="/brand/arkons-logo.webp" alt="Arkons: Strategy, Marketing, Growth" width={900} height={160} sizes="210px" priority className="h-auto w-[178px] sm:w-[204px]" />
        </Link>

        <nav aria-label="Main" className="hidden items-center min-[1080px]:flex">
          {nav.map((n) =>
            n.href === "/services" ? (
              <div key={n.href} className="relative" onPointerEnter={() => hoverOpen(true)} onPointerLeave={() => hoverOpen(false)}>
                <button
                  ref={dropBtn}
                  type="button"
                  aria-expanded={drop}
                  aria-controls="services-menu"
                  onClick={() => setDrop((d) => !d)}
                  onKeyDown={onButtonKey}
                  className={`${link} flex items-center gap-1.5 ${current("/services") ? "!text-white" : ""}`}
                >
                  Services <ChevronDown size={16} className={`transition-transform ${drop ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                <div
                  ref={panel}
                  id="services-menu"
                  hidden={!drop}
                  onKeyDown={onPanelKey}
                  className="fade-in absolute top-[calc(100%+14px)] left-1/2 w-[760px] -translate-x-[42%] rounded-2xl bg-white p-3 text-navy shadow-[0_24px_60px_-20px_rgb(10_15_28/0.45)] before:absolute before:inset-x-0 before:-top-4 before:h-4"
                >
                  <ul className="grid grid-cols-2">
                    {services.map((s) => (
                      <li key={s.slug}>
                        <Link href={`/services/${s.slug}`} className="group flex gap-4 rounded-xl p-4 transition-colors hover:bg-grey focus-visible:bg-grey">
                          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-tint text-deep transition-colors group-hover:bg-deep group-hover:text-white">
                            <ServiceIcon slug={s.slug} size={19} />
                          </span>
                          <span>
                            <span className="block font-medium">{s.name}</span>
                            <span className="small mt-0.5 block leading-snug text-muted">{s.short}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link href="/services" className="mt-2 flex items-center justify-between rounded-xl bg-grey px-4 py-3.5 font-medium hover:bg-silver">
                    Explore all services <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ) : (
              <Link key={n.href} href={n.href} aria-current={current(n.href) ? "page" : undefined} className={link}>
                {n.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/consultation" data-cta="header" className="btn btn-primary btn-sm max-[1079px]:!hidden">Book a Consultation</Link>
          <button
            ref={toggle}
            type="button"
            aria-expanded={menu}
            aria-controls="mobile-nav"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
            className="-mr-3 grid size-12 place-items-center min-[1080px]:hidden"
          >
            {menu ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      <div id="mobile-nav" hidden={!menu} className="min-[1080px]:hidden">
        <nav aria-label="Mobile" className="wrap flex h-[calc(100dvh-72px)] flex-col overflow-y-auto pt-2 pb-8">
          {nav.map((n) =>
            n.href === "/services" ? (
              <div key={n.href} className="border-b border-line-dark">
                <button type="button" aria-expanded={mobileServices} aria-controls="m-services" onClick={() => setMobileServices(!mobileServices)} className="flex w-full items-center justify-between py-4 text-left text-2xl font-medium">
                  Services <ChevronDown size={22} className={`transition-transform ${mobileServices ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                <ul id="m-services" hidden={!mobileServices} className="pb-4">
                  {services.map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="flex items-center gap-3 py-2.5 text-mist hover:text-white">
                        <ServiceIcon slug={s.slug} size={18} className="text-[#8cc2ff]" />
                        {s.name}
                      </Link>
                    </li>
                  ))}
                  <li><Link href="/services" className="link mt-2 inline-block py-2">All services</Link></li>
                </ul>
              </div>
            ) : (
              <Link key={n.href} href={n.href} aria-current={current(n.href) ? "page" : undefined} className="border-b border-line-dark py-4 text-2xl font-medium aria-[current=page]:text-[#8cc2ff]">
                {n.label}
              </Link>
            ),
          )}
          <Link href="/consultation" data-cta="mobile_menu" className="btn btn-primary mt-8 shrink-0">Book a Consultation</Link>
        </nav>
      </div>
    </header>
  );
}
