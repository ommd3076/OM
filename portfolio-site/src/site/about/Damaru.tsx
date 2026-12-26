import { useEffect, useRef } from "react";
import { prefersReduced } from "../home/gl";
import { kolam } from "./kolam";

// The damaru as an infinity. One endless line is the drum's body: it pinches at the waist and opens to a
// head at each end, with the lacing strung between. Two beads, the drum's strikers, run along it for ever,
// and each time they meet a head the beat travels out through the kolam.
const S = 76;
const DROP = 18;
// The grid hangs from the waist: one dot, then a full row under both loops, narrowing to a point.
const CELLS: [number, number][] = [[0, 1]];
for (let r = 2; r <= 5; r++) for (let c = r - 6; c <= 6 - r; c++) CELLS.push([c, r]);
const LINES = kolam(CELLS, S);
const LOOP = "M0 0C62 -80 122 -118 194 -118C268 -118 308 -62 308 0C308 62 268 118 194 118C122 118 62 80 0 0C-62 -80 -122 -118 -194 -118C-268 -118 -308 -62 -308 0C-308 62 -268 118 -194 118C-122 118 -62 80 0 0Z";
const LACES = [-84, -56, -28, 0, 28, 56, 84];
// The skin of a drum seen from its side: a tall, thin lens.
const SKIN = "M262 -92C284 -52 284 52 262 92C240 52 240 -52 262 -92Z";
const DOTS = [
  ...CELLS.map(([c, r]) => ({ x: c * S, y: r * S + DROP, r: 5 })),
  // Larger dots in the open corners down both edges, and a few falling away beside the drum.
  ...[2, 3, 4, 5].flatMap((r) => [-1, 1].map((d) => ({ x: d * (6.62 - r) * S, y: (r - 0.38) * S + DROP + (r === 2 ? 10 : 0), r: r % 2 ? 12 : 9 }))),
  ...[-1, 1].flatMap((d) => [{ x: d * 352, y: 0, r: 12 }, { x: d * 390, y: 0, r: 7 }, { x: d * 418, y: 0, r: 4 }]),
];
const PETAL = "M0 -12C7 -26 7 -36 0 -56C-7 -36 -7 -26 0 -12Z";
const TURN = 7; // seconds for a bead to go all the way round

export default function Damaru() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current!;
    const still = prefersReduced();
    const loop = svg.querySelector<SVGPathElement>(".dm-loop")!;
    const beads = svg.querySelectorAll<SVGElement>(".dm-bead");
    const dots = svg.querySelectorAll<SVGCircleElement>(".dm-dots circle");
    const heads = svg.querySelectorAll<SVGElement>(".dm-head");
    const total = loop.getTotalLength();
    const track = Array.from({ length: 401 }, (_, i) => loop.getPointAtLength((i / 400) * total));
    const at = (t: number) => {
      const f = (((t % 1) + 1) % 1) * 400;
      const i = Math.min(399, Math.floor(f));
      const [a, b] = [track[i], track[i + 1]];
      return [a.x + (b.x - a.x) * (f - i), a.y + (b.y - a.y) * (f - i)];
    };
    const paint = (t: number) => {
      beads.forEach((b, i) => { const [x, y] = at(t / TURN + i / 2); b.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`); });
      // A bead passes the far end of each head at a quarter and at three quarters of its turn.
      const beat = TURN / 2;
      const ago = (t + beat / 2) % beat;
      const hit = Math.exp(-ago * 4.5);
      heads.forEach((h, i) => h.setAttribute("transform", `translate(${((i ? 1 : -1) * 9 * hit * Math.cos(ago * 22)).toFixed(2)} 0)`));
      dots.forEach((d, i) => {
        const o = DOTS[i];
        const far = Math.min(Math.hypot(o.x - 250, o.y), Math.hypot(o.x + 250, o.y));
        const w = (far - ago * 190) / 46;
        d.setAttribute("r", (o.r * (1 + 0.95 * Math.exp(-w * w) * Math.exp(-ago * 0.6))).toFixed(2));
      });
    };
    let [raf, start] = [0, 0];
    const tick = (t: number) => { start ||= t; paint((t - start) / 1000); raf = requestAnimationFrame(tick); };
    paint(TURN * 0.06);
    if (still) { svg.classList.add("is-drawn"); return; }
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      svg.classList.toggle("is-live", e.isIntersecting);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
      if (e.intersectionRatio > 0.22) svg.classList.add("is-drawn");
    }, { threshold: [0, 0.24] });
    io.observe(svg);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  return (
    <svg ref={ref} className="damaru" viewBox="-440 -140 880 740" role="img" aria-label="A damaru drawn as an infinity, inside a kolam">
      <g className="dm-lines" transform={`translate(0 ${DROP})`}>{LINES.map((d, i) => <path key={i} d={d} pathLength={1} style={{ transitionDelay: `${500 + i * 160}ms` }} />)}</g>
      <g className="dm-dots">{DOTS.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} style={{ transitionDelay: `${600 + Math.hypot(d.x, d.y) * 2.4}ms` }} />)}</g>
      <path className="dm-loop" d={LOOP} pathLength={1} />
      <path className="dm-rope" d={LOOP} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`} className="dm-side">
          {LACES.map((y) => <path key={y} className="dm-lace" d={`M30 ${y * 0.1}Q150 ${y * 0.62} ${262 - Math.abs(y) * 0.02} ${y}`} />)}
        </g>
      ))}
      {[-1, 1].map((side) => (
        <g key={side} className="dm-head"><path d={SKIN} transform={`scale(${side} 1)`} /></g>
      ))}
      <circle className="dm-knot" r={17} />
      {[0, 1].map((i) => <circle key={i} className="dm-bead" r={13} />)}
      <g transform="translate(0 526)">
        <g className="dm-flower">{Array.from({ length: 8 }, (_, i) => <path key={i} d={PETAL} transform={`rotate(${i * 45})`} />)}</g>
      </g>
    </svg>
  );
}

const ROW = kolam(Array.from({ length: 61 }, (_, i) => [i - 30, 0] as [number, number]), 44);

/** The wavy line that closes the dark band: one kolam line weaving through a row of dots. */
export function KolamLine() {
  return (
    <svg className="kolam-line" viewBox="-1320 -24 2640 48" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {ROW.map((d, i) => <path key={i} d={d} />)}
      {Array.from({ length: 61 }, (_, i) => <circle key={i} cx={(i - 30) * 44} cy={0} r={3.6} />)}
    </svg>
  );
}
