import { useEffect, useRef } from "react";
import "./about.css";

// Original drawings. The rules (nested cusped shapes, one opening inside another) come from
// carpet medallions; no outside artwork is used.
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

/** A trishul in as few strokes as it needs: a staff, two curved prongs and the leaf blade between them. */
export function Trishul() {
  const ref = useOpen<SVGSVGElement>();
  return (
    <svg ref={ref} className="trishul" viewBox="0 0 120 300" role="img" aria-label="Trishul">
      <path className="tri-staff" pathLength={1} d="M60 300V84" />
      <path className="tri-prong" pathLength={1} d="M60 104C28 104 12 84 14 58C15 42 22 32 20 16" />
      <path className="tri-prong" pathLength={1} d="M60 104C92 104 108 84 106 58C105 42 98 32 100 16" />
      <path className="tri-blade" d="M60 0C66 20 74 34 74 50C74 66 64 74 60 88C56 74 46 66 46 50C46 34 54 20 60 0Z" />
      <path className="tri-bar" pathLength={1} d="M46 120H74" />
    </svg>
  );
}
