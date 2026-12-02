"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { ecosystem, getService } from "@/lib/content";

/** Signature 02: five stages around Arkons, joined in a loop. */
const CX = 380;
const CY = 340;
const R = 210;
const pos = (i: number, r = R) => {
  const a = ((-90 + i * 72) * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};

export function Ecosystem() {
  const [active, setActive] = useState(0);
  const stage = ecosystem[active];
  const svc = getService(stage.service)!;

  return (
    <div>
      {/* Desktop: interactive diagram and detail panel */}
      <div className="hidden items-center gap-12 lg:grid lg:grid-cols-[1.25fr_1fr]">
        <svg viewBox="0 70 760 590" className="w-full" role="group" aria-label="Arkons growth ecosystem. Choose a stage to see what it covers.">
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgb(237 239 244 / .18)" strokeWidth="1.5" />
          <circle cx={CX} cy={CY} r={R} fill="none" stroke="#007BFF" strokeWidth="3" className="orbit" />
          {ecosystem.map((s, i) => {
            const [x, y] = pos(i);
            return <line key={`sp-${s.name}`} x1={CX} y1={CY} x2={x} y2={y} stroke={i === active ? "#007BFF" : "rgb(237 239 244 / .14)"} strokeWidth={i === active ? 2 : 1.5} style={{ transition: "stroke .25s" }} />;
          })}
          {/* centre */}
          <circle cx={CX} cy={CY} r="70" fill="#0A0F1C" stroke="rgb(237 239 244 / .3)" strokeWidth="1.5" />
          <path d={`M${CX} ${CY - 34}l24 40h-48Z`} fill="#007BFF" />
          <path d={`M${CX} ${CY - 12}l11 18h-22Z`} fill="#0A0F1C" />
          <text x={CX} y={CY + 34} textAnchor="middle" fill="#fff" fontSize="16" fontWeight="500" letterSpacing="1.5">ARKONS</text>

          {ecosystem.map((s, i) => {
            const [x, y] = pos(i);
            const on = i === active;
            const select = () => setActive(i);
            return (
              <g
                key={s.name}
                role="button"
                tabIndex={0}
                aria-pressed={on}
                aria-label={`${s.name}: ${s.body}`}
                onClick={select}
                onFocus={select}
                onPointerEnter={select}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    select();
                  }
                }}
                className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-[#8cc2ff] [&:focus-visible>rect]:[stroke-width:3]"
              >
                <rect x={x - 74} y={y - 26} width="148" height="52" rx="26" fill={on ? "#0047CC" : "#0A0F1C"} stroke={on ? "#007BFF" : "rgb(237 239 244 / .35)"} strokeWidth="1.5" style={{ transition: "fill .25s, stroke .25s" }} />
                <text x={x} y={y + 6} textAnchor="middle" fill="#fff" fontSize="17" fontWeight="500">{s.name}</text>
                {s.parts.map((p, k) => {
                  // Labels sit beside side nodes and above or below the top and bottom ones
                  const side = Math.cos(((-90 + i * 72) * Math.PI) / 180);
                  const beside = Math.abs(side) > 0.5;
                  const px = beside ? x + Math.sign(side) * 92 : x;
                  const py = beside ? y + (k - (s.parts.length - 1) / 2) * 20 + 5 : y + (y < CY ? -44 - (s.parts.length - 1 - k) * 20 : 52 + k * 20);
                  return (
                    <text key={p} x={px} y={py} textAnchor={beside ? (side > 0 ? "start" : "end") : "middle"} fontSize="14" fill={on ? "#8cc2ff" : "#AAB4C7"} style={{ transition: "fill .25s" }}>
                      {p}
                    </text>
                  );
                })}
              </g>
            );
          })}
        </svg>

        <div aria-live="polite">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Stages">
            {ecosystem.map((s, i) => (
              <button key={s.name} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className={`rounded-full border px-4 py-2 text-[0.9375rem] transition-colors ${i === active ? "border-blue bg-blue text-white" : "border-line-dark text-mist hover:text-white"}`}>
                {s.name}
              </button>
            ))}
          </div>
          <div key={active} className="fade-in mt-10">
            <p className="label text-[#8cc2ff]">{`Stage 0${active + 1} of 05`}</p>
            <h3 className="mt-3 text-[2.25rem] leading-tight">{stage.name}</h3>
            <p className="lede mt-4 text-mist">{stage.body}</p>
            <p className="mt-6 text-mist">Connects to: {stage.parts.join(", ")}</p>
            <Link href={`/services/${svc.slug}`} className="arrow-link mt-8 !text-[#8cc2ff]">
              Related service: {svc.name} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile and tablet: vertical progression */}
      <ol className="lg:hidden">
        {ecosystem.map((s, i) => (
          <li key={s.name} className="relative flex gap-5 pb-9 last:pb-0">
            {i < ecosystem.length - 1 && <span aria-hidden="true" className="absolute top-9 bottom-0 left-[17px] w-[2px] bg-blue/60" />}
            <span className="relative grid size-9 shrink-0 place-items-center rounded-full border border-blue text-[0.875rem]">{`0${i + 1}`}</span>
            <div>
              <h3 className="text-xl">{s.name}</h3>
              <p className="mt-1 text-mist">{s.body}</p>
              <p className="small mt-2 text-[#8cc2ff]">{s.parts.join(" · ")}</p>
            </div>
          </li>
        ))}
        <li className="mt-8 border-t border-line-dark pt-6 text-mist">Optimisation feeds the next round of strategy, so the system keeps improving.</li>
      </ol>
    </div>
  );
}
