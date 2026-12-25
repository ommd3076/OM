import { useEffect, useRef } from "react";
import "./about.css";

// Original drawings. The rules (nested cusped shapes, one opening inside another) come from
// Mughal arches and carpet medallions; no outside artwork is used.
const RED = "#7a1420";
const DEEP = "#4a0a12";
const CREAM = "#f3e8d2";
const TURQ = "#1fa39a";
const BLUE = "#1d3a8f";

/** Adds is-open the first time the drawing is seen. */
function useOpen<T extends Element>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        el.classList.add("is-open");
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/** Cusped arch standing on y = 0, centred on x = 0. */
function arch(w: number, h: number) {
  const x = (v: number) => (v * w).toFixed(1);
  const y = (v: number) => (-v * h).toFixed(1);
  const r = (w * 0.17).toFixed(1);
  const a = (px: number, py: number) => `A${r} ${r} 0 0 1 ${x(px)} ${y(py)}`;
  return [
    `M${x(-0.5)} 0V${y(0.62)}`,
    a(-0.42, 0.75),
    a(-0.26, 0.855),
    `C${x(-0.14)} ${y(0.87)} ${x(-0.04)} ${y(0.92)} 0 ${y(1)}`,
    `C${x(0.04)} ${y(0.92)} ${x(0.14)} ${y(0.87)} ${x(0.26)} ${y(0.855)}`,
    a(0.42, 0.75),
    a(0.5, 0.62),
    "V0Z",
  ].join("");
}

const ARCHES = [
  { w: 640, h: 760, fill: BLUE },
  { w: 560, h: 684, fill: TURQ },
  { w: 536, h: 660, fill: DEEP },
  { w: 452, h: 578, fill: CREAM },
  { w: 432, h: 558, fill: RED },
  { w: 352, h: 478, fill: CREAM },
];
const INNER = arch(334, 460);

export function ArchPortrait({ src, alt }: { src: string; alt: string }) {
  const ref = useOpen<SVGSVGElement>();
  return (
    <svg ref={ref} className="arches" viewBox="-330 -780 660 780" role="img" aria-label={alt}>
      <defs>
        <clipPath id="arch-window">
          <path d={INNER} />
        </clipPath>
      </defs>
      {ARCHES.map((a, i) => (
        <path key={a.w} className="arch" d={arch(a.w, a.h)} fill={a.fill} style={{ transitionDelay: `${(ARCHES.length - 1 - i) * 130}ms` }} />
      ))}
      <image href={src} x="-190" y="-470" width="380" height="490" preserveAspectRatio="xMidYMin slice" clipPath="url(#arch-window)" style={{ imageRendering: "pixelated" }} />
    </svg>
  );
}

const at = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;

function lobes(n: number, r: number) {
  const s = (2 * Math.PI) / n;
  const k = (r * Math.sin(s / 2) * 1.08).toFixed(1);
  let d = `M${at(r, 0)}`;
  for (let i = 1; i <= n; i++) d += `A${k} ${k} 0 0 1 ${at(r, i * s)}`;
  return `${d}Z`;
}

function points(n: number, r: number, tip: number) {
  const s = (2 * Math.PI) / n;
  let d = `M${at(r, 0)}`;
  for (let i = 0; i < n; i++) {
    const m = (i + 0.5) * s;
    const top = r + (tip - r) * 0.62;
    d += `C${at(top, i * s + s * 0.02)} ${at(top, m - s * 0.12)} ${at(tip, m)}`;
    d += `C${at(top, m + s * 0.12)} ${at(top, (i + 1) * s - s * 0.02)} ${at(r, (i + 1) * s)}`;
  }
  return `${d}Z`;
}

const RINGS = [
  { d: points(16, 236, 298), fill: RED },
  { d: lobes(32, 232), fill: CREAM },
  { d: lobes(32, 218), fill: BLUE },
  { d: points(16, 158, 212), fill: TURQ },
  { d: lobes(16, 150), fill: DEEP },
  { d: points(8, 92, 146), fill: CREAM },
  { d: lobes(16, 88), fill: RED },
  { d: points(8, 40, 82), fill: TURQ },
  { d: lobes(8, 32), fill: CREAM },
];

export function Medallion() {
  const ref = useOpen<SVGSVGElement>();
  return (
    <svg ref={ref} className="medallion" viewBox="-300 -300 600 600" aria-hidden="true">
      {RINGS.map((r, i) => (
        <path key={i} className="ring" d={r.d} fill={r.fill} style={{ transitionDelay: `${(RINGS.length - 1 - i) * 110}ms` }} />
      ))}
    </svg>
  );
}

// One repeat of the border. Each letter is a square stitch.
const STITCH = [
  "cccccccccccccccc",
  "rrrrrrrccrrrrrrr",
  "rrrrrrcttcrrrrrr",
  "crrrrcttttcrrrrc",
  "bcrrcttccttcrrcb",
  "crrrrcttttcrrrrc",
  "rrrrrrcttcrrrrrr",
  "rrrrrrrccrrrrrrr",
  "cccccccccccccccc",
];
const THREAD: Record<string, string> = { c: CREAM, r: RED, t: TURQ, b: BLUE };

export function CarpetEdge() {
  const s = 7;
  const w = 16 * s;
  const h = STITCH.length * s;
  return (
    <svg className="carpet" width="100%" height={h} aria-hidden="true" shapeRendering="crispEdges">
      <defs>
        <pattern id="carpet-edge" width={w} height={h} patternUnits="userSpaceOnUse">
          {STITCH.flatMap((row, y) => [...row].map((c, x) => <rect key={`${x}-${y}`} x={x * s} y={y * s} width={s} height={s} fill={THREAD[c]} />))}
        </pattern>
      </defs>
      <rect width="100%" height={h} fill="url(#carpet-edge)" />
    </svg>
  );
}
