import Image from "next/image";
import { comparison, pillars, work, type ServiceVisual } from "@/lib/content";

/* Shared drawing constants. Thin navy lines, Primary Blue for the path that matters. */
const NAVY = "#0A0F1C";
const BLUE = "#007BFF";
const DEEP = "#0047CC";
const LINE = "rgb(10 15 28 / .22)";
const MUTED = "#4A5468";
const FAINT = "#6B7488";
const TINT = "#E8F1FF";
const GREY = "#F5F7FA";

const Arrow = ({ d, flow = true }: { d: string; flow?: boolean }) => (
  <g fill="none">
    <path d={d} stroke={LINE} strokeWidth="1.5" />
    {flow && <path d={d} stroke={BLUE} strokeWidth="2.5" strokeLinecap="round" className="flow" />}
  </g>
);
const Box = ({ x, y, w, h, fill = "#fff", stroke = LINE, r = 12 }: { x: number; y: number; w: number; h: number; fill?: string; stroke?: string; r?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth="1.5" />
);
const Tri = ({ x, y, s, fill = BLUE }: { x: number; y: number; s: number; fill?: string }) => <path d={`M${x} ${y - s * 0.62}l${s / 2} ${s}h-${s}Z`} fill={fill} />;

/* ---------------------------------------------------------------- Who we are: three pillars */

export function PillarTriangle() {
  const A = [260, 52];
  const B = [40, 432];
  const C = [480, 432];
  const pts = [A, B, C];
  return (
    <svg viewBox="0 0 520 480" className="w-full" role="img" aria-label="Strategy, Performance and Intelligence as the three sides of one system">
      <path d={`M${A}L${B}L${C}Z`} fill="none" stroke={LINE} strokeWidth="1.5" />
      <path d={`M${A}L${B}L${C}Z`} fill="none" stroke={BLUE} strokeWidth="3" className="orbit" />
      <path d="M260 196 344 342H176Z" fill={TINT} />
      <path d="M260 250 313 342H207Z" fill={DEEP} />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="9" fill={i === 0 ? BLUE : "#fff"} stroke={i === 0 ? BLUE : NAVY} strokeWidth="2" />
          <text x={i === 1 ? x - 6 : i === 2 ? x + 6 : x} y={i === 0 ? y - 22 : y + 32} textAnchor={i === 1 ? "start" : i === 2 ? "end" : "middle"} fontSize="18" fontWeight="500" fill={NAVY}>{pillars[i].name}</text>
        </g>
      ))}
      <text x="260" y="384" textAnchor="middle" fontSize="15" fill={MUTED}>Growth</text>
    </svg>
  );
}

export const pillarList = pillars;

/* ---------------------------------------------------------------- The marketing problem */

export function Comparison() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-3xl bg-grey p-7 sm:p-10">
        <h3 className="h3">Disconnected marketing</h3>
        <ol className="mt-8">
          {comparison.disconnected.map((t, i) => (
            <li key={t} className="relative flex gap-5 pb-7 last:pb-0">
              {i < 4 && (
                <span aria-hidden="true" className="absolute top-7 bottom-1 left-[11px] w-0 border-l-2 border-dashed border-[#B9C1CF]">
                  <span className="absolute top-1/2 -left-[7px] h-[2px] w-3 rotate-45 bg-[#B9C1CF]" />
                </span>
              )}
              <span aria-hidden="true" className="relative mt-0.5 size-6 shrink-0 rounded-[4px] border-2 border-[#B9C1CF] bg-grey" />
              <span className="text-muted">{t}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="dark rounded-3xl p-7 sm:p-10">
        <h3 className="h3">Connected marketing</h3>
        <ol className="mt-8">
          {comparison.connected.map((t, i) => (
            <li key={t} className="relative flex gap-5 pb-7 last:pb-0">
              {i < 4 && <span aria-hidden="true" className="absolute top-7 bottom-1 left-[11px] w-[2px] bg-blue" />}
              <svg viewBox="0 0 24 24" className="relative mt-0.5 size-6 shrink-0" aria-hidden="true"><path d="M12 3 22 21H2Z" fill={BLUE} /></svg>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Signature 03 and service visuals */

const T = ({ x, y, s = 15, w = 400, fill = NAVY, a = "start" as "start" | "middle" | "end", children }: { x: number; y: number; s?: number; w?: number; fill?: string; a?: "start" | "middle" | "end"; children: React.ReactNode }) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={fill} textAnchor={a}>{children}</text>
);
const Logo = ({ name, x, y, s = 24 }: { name: string; x: number; y: number; s?: number }) => <image href={`/platforms/${name}.svg`} x={x} y={y} width={s} height={s} />;
const Illustrative = ({ x = 460, y = 308 }: { x?: number; y?: number }) => <T x={x} y={y} s={12} fill={FAINT} a="end">Illustrative</T>;

const visuals: Record<ServiceVisual, React.ReactNode> = {
  search: (
    <>
      <rect x="20" y="20" width="440" height="48" rx="24" fill="#fff" stroke={LINE} strokeWidth="1.5" />
      <circle cx="47" cy="42" r="8" fill="none" stroke={NAVY} strokeWidth="2" />
      <path d="m53 48 7 7" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
      <T x={72} y={50} fill={MUTED}>accounting software for small business</T>
      <Arrow d="M85 68V104" />
      <Box x={20} y={108} w={130} h={176} />
      <T x={34} y={134} s={12} fill={FAINT}>Sponsored</T>
      <rect x="34" y="146" width="100" height="10" rx="2" fill={BLUE} />
      <rect x="34" y="166" width="90" height="7" rx="2" fill="#D3D8E0" />
      <rect x="34" y="180" width="98" height="7" rx="2" fill="#D3D8E0" />
      <T x={34} y={268} w={500}>Ad</T>
      <Arrow d="M150 196H175" />
      <Box x={175} y={108} w={130} h={176} />
      <rect x="189" y="122" width="102" height="8" rx="2" fill={NAVY} />
      <rect x="189" y="138" width="80" height="6" rx="2" fill="#D3D8E0" />
      <rect x="189" y="160" width="102" height="16" rx="4" fill="none" stroke={LINE} strokeWidth="1.5" />
      <rect x="189" y="182" width="102" height="16" rx="4" fill="none" stroke={LINE} strokeWidth="1.5" />
      <rect x="189" y="206" width="56" height="16" rx="8" fill={DEEP} />
      <T x={189} y={268} w={500}>Landing page</T>
      <Arrow d="M305 196H330" />
      <Box x={330} y={108} w={130} h={176} fill={NAVY} stroke={NAVY} />
      <Tri x={395} y={170} s={44} />
      <T x={346} y={244} fill="#fff" w={500}>Conversion</T>
      <T x={346} y={266} s={13} fill="#AAB4C7">tracked, verified</T>
    </>
  ),
  audience: (
    <>
      {[["Cold", 20, 6, 5, 4, "#C9D2E0"], ["Engaged", 170, 4, 4, 5, "#7DB3FF"], ["Retargeted", 320, 2, 3, 7, DEEP]].map(([label, x0, cols, rows, r, fill]) => (
        <g key={label as string}>
          <T x={x0 as number} y={36} s={14} w={500}>{label as string}</T>
          {Array.from({ length: (cols as number) * (rows as number) }, (_, k) => (
            <circle key={k} cx={(x0 as number) + 10 + (k % (cols as number)) * 22} cy={66 + Math.floor(k / (cols as number)) * 24} r={r as number} fill={fill as string} />
          ))}
        </g>
      ))}
      <Arrow d="M146 110H166" />
      <Arrow d="M276 110H316" />
      <Arrow d="M354 186V214H120V236" />
      <Box x={20} y={236} w={200} h={64} />
      <Logo name="meta" x={36} y={256} />
      <T x={70} y={274} w={500}>Lead form</T>
      <Arrow d="M220 268H260" />
      <Box x={260} y={236} w={200} h={64} fill={NAVY} stroke={NAVY} />
      <Tri x={286} y={274} s={22} />
      <T x={306} y={274} fill="#fff" w={500}>Conversion</T>
    </>
  ),
  events: (
    <>
      <Box x={20} y={20} w={150} h={280} />
      <T x={36} y={50} w={500}>Website</T>
      {["form_submit", "click_to_call", "page_view", "scroll_depth"].map((e, i) => (
        <g key={e}>
          <rect x="36" y={70 + i * 52} width="118" height="32" rx="16" fill={GREY} />
          <T x={50} y={91 + i * 52} s={13} fill={MUTED}>{e}</T>
        </g>
      ))}
      {[86, 138, 190, 242].map((y) => <Arrow key={y} d={`M154 ${y}C178 ${y} 180 160 200 160`} flow={y === 86} />)}
      <Box x={200} y={110} w={100} h={100} fill={TINT} stroke={DEEP} />
      <Logo name="google-tag-manager" x={238} y={126} />
      <T x={250} y={176} a="middle" w={500}>GTM</T>
      <T x={250} y={194} a="middle" s={12} fill={MUTED}>Tag Manager</T>
      {[["GA4", 40, "google-analytics-4"], ["Clarity", 132, null], ["Ads conversions", 224, "google-ads"]].map(([label, y, logo]) => (
        <g key={label as string}>
          <Arrow d={`M300 160C318 160 312 ${(y as number) + 28} 330 ${(y as number) + 28}`} />
          <Box x={330} y={y as number} w={130} h={56} />
          {logo ? <Logo name={logo as string} x={344} y={(y as number) + 16} /> : <rect x="346" y={(y as number) + 18} width="20" height="20" rx="4" fill="none" stroke={DEEP} strokeWidth="2" />}
          <T x={376} y={(y as number) + 33} s={label === "Ads conversions" ? 13 : 15} w={500}>{label as string}</T>
        </g>
      ))}
    </>
  ),
  diagnostic: (
    <>
      <T x={20} y={30} s={12} fill={FAINT}>AUDIT AREA</T>
      <T x={210} y={30} s={12} fill={FAINT}>FINDINGS</T>
      {[["Ad platforms", 0.55, true], ["Pixels", 0.85, false], ["Tags", 0.35, true], ["Events", 0.7, false], ["Campaign performance", 0.45, true]].map(([label, v, ok], i) => {
        const y = 62 + i * 48;
        return (
          <g key={label as string}>
            <path d={`M20 ${y + 22}H460`} stroke={LINE} />
            <T x={20} y={y + 4}>{label as string}</T>
            <rect x="210" y={y - 6} width="190" height="8" rx="4" fill={GREY} />
            <rect x="210" y={y - 6} width={190 * (v as number)} height="8" rx="4" fill={ok ? "#9CC4FF" : DEEP} />
            {ok ? <Tri x={440} y={y + 4} s={18} fill="#9CC4FF" /> : <path d={`M440 ${y - 7}l9 15h-18Z`} fill="none" stroke={DEEP} strokeWidth="2" />}
          </g>
        );
      })}
      <Illustrative />
    </>
  ),
  dashboard: (
    <>
      <Box x={0} y={0} w={480} h={320} r={16} />
      <T x={20} y={36} w={500}>Performance overview</T>
      <rect x="352" y="18" width="110" height="26" rx="13" fill={TINT} />
      <T x={407} y={36} s={12} fill={DEEP} a="middle" w={500}>Illustrative data</T>
      {[["Leads", "412"], ["Cost per lead", "₹486"], ["Qualified", "38%"]].map(([k, v], i) => (
        <g key={k}>
          <rect x={20 + i * 150} y="58" width="140" height="70" rx="10" fill={GREY} />
          <T x={34 + i * 150} y={82} s={12} fill={MUTED}>{k}</T>
          <T x={34 + i * 150} y={112} s={24} w={500}>{v}</T>
        </g>
      ))}
      <path d="M20 296H300" stroke={LINE} />
      <path d="M20 270 60 262 100 266 140 240 180 246 220 218 260 210 300 186V296H20Z" fill={TINT} />
      <path d="M20 270 60 262 100 266 140 240 180 246 220 218 260 210 300 186" fill="none" stroke={DEEP} strokeWidth="2.5" />
      <T x={20} y={160} s={12} fill={MUTED}>Leads by week</T>
      <T x={320} y={160} s={12} fill={MUTED}>By channel</T>
      <Logo name="google-ads" x={320} y={182} s={18} />
      <rect x="346" y="186" width="96" height="10" rx="5" fill={BLUE} />
      <Logo name="meta" x={320} y={222} s={18} />
      <rect x="346" y="226" width="68" height="10" rx="5" fill={DEEP} />
      <T x={320} y={278} s={12} fill={MUTED}>Refreshes automatically</T>
    </>
  ),
  dataflow: (
    <>
      <Box x={20} y={40} w={120} h={72} />
      <Logo name="google-ads" x={36} y={56} s={20} />
      <Logo name="meta" x={62} y={56} s={20} />
      <T x={36} y={98} w={500}>Ad</T>
      <Arrow d="M140 76H180" />
      <Box x={180} y={40} w={120} h={72} />
      <rect x="196" y="56" width="88" height="8" rx="2" fill="#D3D8E0" />
      <rect x="196" y="70" width="60" height="8" rx="2" fill="#D3D8E0" />
      <T x={196} y={98} w={500}>Form</T>
      <Arrow d="M300 76H340" />
      <Box x={340} y={40} w={120} h={72} fill={TINT} stroke={DEEP} />
      <T x={356} y={70} w={500}>Webhook</T>
      <T x={356} y={94} s={13} fill={MUTED}>or API</T>
      <Arrow d="M400 112V208" />
      <T x={390} y={166} s={12} fill={FAINT} a="end">source attached</T>
      <Box x={340} y={208} w={120} h={72} fill={NAVY} stroke={NAVY} />
      <T x={356} y={250} fill="#fff" w={500}>CRM</T>
      <Arrow d="M340 244H300" />
      <Box x={180} y={208} w={120} h={72} />
      <T x={196} y={250} w={500}>Sales</T>
      <Arrow d="M180 244H140" />
      <Box x={20} y={208} w={120} h={72} />
      <Tri x={46} y={250} s={20} />
      <T x={64} y={250} s={14} w={500}>Outcome</T>
      <T x={20} y={308} s={12} fill={FAINT}>Lead status returns to reporting</T>
    </>
  ),
  social: (
    <>
      {[[60, 46, "linkedin", "LinkedIn"], [380, 46, "instagram", "Instagram"], [60, 238, "youtube", "YouTube"], [380, 238, "facebook", "Facebook"]].map(([x, y, logo, label]) => (
        <g key={logo as string}>
          <path d={`M240 160L${(x as number) + 20} ${(y as number) + 18}`} stroke={LINE} strokeWidth="1.5" strokeDasharray="4 5" />
          <rect x={(x as number) - 16} y={(y as number) - 14} width="112" height="68" rx="12" fill="#fff" stroke={LINE} strokeWidth="1.5" />
          <Logo name={logo as string} x={x as number} y={y as number} s={24} />
          <T x={(x as number) + 32} y={(y as number) + 17} s={13} w={500}>{label as string}</T>
          <rect x={x as number} y={(y as number) + 34} width="80" height="5" rx="2.5" fill={GREY} />
          <rect x={x as number} y={(y as number) + 34} width={label === "Instagram" || label === "LinkedIn" ? 56 : 34} height="5" rx="2.5" fill={BLUE} />
        </g>
      ))}
      <circle cx="240" cy="160" r="54" fill={NAVY} />
      <circle cx="240" cy="146" r="13" fill="#fff" />
      <path d="M216 186c4-14 14-20 24-20s20 6 24 20" fill="#fff" />
      <T x={240} y={238} a="middle" s={14} w={500}>Your brand</T>
    </>
  ),
  board: (
    <>
      {["Educate", "Prove", "Convert"].map((h, c) => {
        const x = 20 + c * 153;
        const cards = [["Angle", ["Common mistakes", "Before and after", "Limited seats"][c]], ["Hook", ["Why it fails", "In 30 days", "Last chance"][c]], ["Format", ["Carousel", "Short video", "Lead form"][c]]];
        return (
          <g key={h}>
            <rect x={x} y="20" width="134" height="38" rx="10" fill={NAVY} />
            <T x={x + 16} y={45} fill="#fff" s={14} w={500}>{h}</T>
            {cards.map(([tag, label], r) => (
              <g key={tag}>
                <rect x={x} y={70 + r * 78} width="134" height="66" rx="10" fill={c === 1 && r === 1 ? TINT : GREY} stroke={c === 1 && r === 1 ? DEEP : "none"} strokeWidth="1.5" />
                <T x={x + 14} y={92 + r * 78} s={11} fill={FAINT}>{tag.toUpperCase()}</T>
                <T x={x + 14} y={116 + r * 78} s={14} w={500}>{label}</T>
              </g>
            ))}
          </g>
        );
      })}
      <Illustrative y={310} />
    </>
  ),
};

export function ServiceDiagram({ type, title, className = "" }: { type: ServiceVisual; title: string; className?: string }) {
  return (
    <svg viewBox="0 0 480 320" className={`w-full ${className}`} role="img" aria-label={title} fontFamily="inherit">
      {visuals[type]}
    </svg>
  );
}

/* ---------------------------------------------------------------- Signature 05: work evidence */

export function Screenshot({ shot, priority = false, sizes = "(min-width: 1024px) 1200px, 100vw" }: { shot: (typeof work.shots)[number]; priority?: boolean; sizes?: string }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex items-center gap-2 border-b border-line bg-grey px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-[#D3D8E0]" />
          <span className="size-2.5 rounded-full bg-[#D3D8E0]" />
          <span className="small ml-2 text-muted">{shot.source}</span>
        </div>
        <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} priority={priority} className="h-auto w-full" />
      </div>
      <figcaption className="mt-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 font-medium">{shot.facts.map((f) => <li key={f}>{f}</li>)}</ul>
        <p className="small mt-1 text-faint">{shot.note}</p>
      </figcaption>
    </figure>
  );
}
