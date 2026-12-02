"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { funnel } from "@/lib/content";

/**
 * Signature 01: the Arkons funnel.
 * Traffic enters on the left. Some of it leaks out at every stage; what survives is
 * measured (turns blue) and reaches the outcome. The stages cycle until the visitor picks one.
 */

const EDGES = [40, 234, 428, 622, 816, 1010];
const MID = 190;
const top = (x: number) => 40 + (x - 40) * 0.1134;
const bot = (x: number) => 340 - (x - 40) * 0.1134;
const STEP_MS = 4200;

const SURVIVORS = [62, 96, 128, 160, 190, 220, 252, 284, 318, 110, 270].map((y, i) => ({
  d: `M0 ${y}C420 ${y} 640 ${MID + (y - MID) * 0.3} 1010 ${MID}L1092 ${MID}`,
  begin: `-${((i * 0.64) % 7).toFixed(2)}s`,
}));

// Each one leaves the funnel at a stage boundary: [entry y, boundary index]
const LEAKS = [[52, 1], [326, 1], [84, 2], [300, 2], [118, 3], [268, 3], [150, 4], [236, 4], [60, 2], [310, 3]].map(([y, k], i) => {
  const x = EDGES[k];
  const ty = Math.min(Math.max(y + (MID - y) * (x / 1010) * 0.55, top(x) + 8), bot(x) - 8);
  const exitDown = y > MID;
  return {
    d: `M0 ${y}C${x * 0.5} ${y} ${x * 0.8} ${ty} ${x} ${ty}Q${x + 26} ${ty} ${x + 40} ${exitDown ? 420 : -40}`,
    dur: `${(1.6 + (x / 1010) * 5).toFixed(2)}s`,
    begin: `-${((i * 0.73) % 5).toFixed(2)}s`,
  };
});

export function Funnel() {
  const [active, setActive] = useState(0);
  const [picked, setPicked] = useState(false);
  const [hover, setHover] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => {
      mq.removeEventListener("change", sync);
      io.disconnect();
    };
  }, []);

  // SVG particle motion only runs while visible and when motion is allowed
  useEffect(() => {
    const s = svg.current;
    if (!s) return;
    if (inView && !reduced) s.unpauseAnimations();
    else s.pauseAnimations();
  }, [inView, reduced]);

  const autoplay = !picked && !reduced;
  const playing = autoplay && inView && !hover;
  const stage = funnel[active];
  const choose = (i: number) => {
    setPicked(true);
    setActive(i);
  };

  return (
    <div
      ref={root}
      className="rounded-[28px] bg-grey p-5 sm:p-8 lg:p-10"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setHover(false)}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="label text-deep">The Arkons funnel</p>
        <p className="small text-faint">{picked ? "Showing the stage you chose" : "Choose a stage, or let it play"}</p>
      </div>

      {/* Stage selector, aligned with the funnel segments on wider screens */}
      <div role="group" aria-label="Funnel stages" className="mt-6 grid grid-cols-5 gap-2 md:grid-cols-[3.333%_repeat(5,16.1667%)_1fr] md:gap-0">
        <span className="hidden md:block" />
        {funnel.map((f, i) => {
          const on = i === active;
          return (
            <button
              key={f.name}
              type="button"
              aria-pressed={on}
              onClick={() => choose(i)}
              className="group pr-2 text-left md:pr-4"
            >
              <span className="block h-[3px] overflow-hidden rounded-full bg-navy/10">
                <span
                  key={active}
                  className={`block h-full bg-blue ${on && autoplay ? "funnel-progress" : ""}`}
                  style={{
                    width: i < active || (on && !autoplay) ? "100%" : on ? undefined : "0%",
                    animationDuration: `${STEP_MS}ms`,
                    animationPlayState: playing ? "running" : "paused",
                  }}
                  onAnimationEnd={() => on && setActive((a) => (a + 1) % funnel.length)}
                />
              </span>
              <span className={`mt-3 block text-[0.8125rem] ${on ? "text-deep" : "text-faint"}`}>{`0${i + 1}`}</span>
              <span className={`hidden font-medium tracking-tight transition-colors md:block lg:text-lg ${on ? "text-navy" : "text-muted group-hover:text-navy"}`}>{f.name}</span>
            </button>
          );
        })}
      </div>

      <svg ref={svg} viewBox="0 0 1200 380" className="mt-6 w-full" aria-hidden="true">
        <defs>
          <linearGradient id="funnel-air" gradientUnits="userSpaceOnUse" x1="40" x2="1010" y1="0" y2="0">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#E8F1FF" />
          </linearGradient>
        </defs>
        {EDGES.slice(0, 5).map((a, i) => {
          const b = EDGES[i + 1];
          const fill = i === active ? "#C7DDFF" : i < active ? "#E3EDFF" : "url(#funnel-air)";
          return (
            <path
              key={a}
              d={`M${a} ${top(a)}L${b} ${top(b)}V${bot(b)}L${a} ${bot(a)}Z`}
              fill={fill}
              stroke="#F5F7FA"
              strokeWidth="4"
              style={{ transition: "fill .4s" }}
              onClick={() => choose(i)}
              className="cursor-pointer"
            />
          );
        })}
        <path d={`M40 ${top(40)}L1010 ${top(1010)}M40 ${bot(40)}L1010 ${bot(1010)}`} stroke="rgb(10 15 28 / .18)" strokeWidth="1.5" fill="none" />
        {/* Active stage marker */}
        <path
          d={`M${(EDGES[active] + EDGES[active + 1]) / 2 - 9} ${top((EDGES[active] + EDGES[active + 1]) / 2) - 22}h18l-9 12Z`}
          fill="#0047CC"
          style={{ transition: "d .4s" }}
        />

        {LEAKS.map((p, i) => (
          <circle key={`l${i}`} r="4.5" fill="#AAB4C7">
            <animateMotion path={p.d} dur={p.dur} begin={p.begin} repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.72;1" dur={p.dur} begin={p.begin} repeatCount="indefinite" />
          </circle>
        ))}
        {SURVIVORS.map((p, i) => (
          <circle key={`s${i}`} r="5.5" fill="#AAB4C7">
            <animateMotion path={p.d} dur="7s" begin={p.begin} repeatCount="indefinite" />
            <animate attributeName="fill" values="#AAB4C7;#AAB4C7;#007BFF;#007BFF" keyTimes="0;0.4;0.5;1" dur="7s" begin={p.begin} repeatCount="indefinite" />
          </circle>
        ))}

        <path d={`M1010 ${MID}H1088`} stroke="#0A0F1C" strokeWidth="2" />
        <path d={`M1094 ${MID}l-10-6v12Z`} fill="#0A0F1C" />
        <path d={`M1146 ${MID - 44}l38 64h-76Z`} fill="#007BFF" />
        <path d={`M1146 ${MID - 16}l16 27h-32Z`} fill="#fff" opacity=".25" />
        <text x="1146" y={MID + 50} textAnchor="middle" fontSize="16" fontWeight="500" fill="#0A0F1C">Customers</text>
        <text x="62" y="372" fontSize="14" fill="#6B7488" className="max-md:hidden">Traffic in</text>
        <text x="1010" y="372" fontSize="14" fill="#6B7488" textAnchor="end" className="max-md:hidden">Grey dots falling out are opportunities lost</text>
      </svg>

      <div key={active} aria-live="polite" className="fade-in mt-6 grid gap-6 border-t border-line pt-6 md:grid-cols-[1.2fr_1fr_1fr] md:gap-10">
        <div>
          <p className="text-[1.5rem] leading-tight font-medium tracking-tight">
            <span className="text-faint">{`0${active + 1} `}</span>
            {stage.name}
          </p>
          <p className="mt-2 text-muted">{stage.body}</p>
        </div>
        <div>
          <p className="label text-faint">Where opportunities are lost</p>
          <p className="mt-2 flex gap-2.5">
            <span aria-hidden="true" className="mt-2 size-2.5 shrink-0 rounded-full bg-[#AAB4C7]" />
            {stage.leak}
          </p>
        </div>
        <div>
          <p className="label text-faint">What we work with</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {stage.parts.map((p) => (
              <li key={p} className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[0.9375rem]">{p}</li>
            ))}
          </ul>
          {stage.logos.length > 0 && (
            <span className="mt-3 flex gap-2.5">{stage.logos.map((l) => <Image key={l} src={`/platforms/${l}.svg`} alt="" width={20} height={20} unoptimized />)}</span>
          )}
        </div>
      </div>
    </div>
  );
}
