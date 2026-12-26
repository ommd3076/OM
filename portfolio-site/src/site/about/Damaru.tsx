import { useEffect, useRef } from "react";
import { prefersReduced } from "../home/gl";
import { kolam } from "./kolam";

// The damaru inside its infinity. The drum lies on its side, two solid cones meeting at a tied waist, and one
// endless line swells around both ends and thins where it crosses. Two beads, the drum's strikers, run along
// that line in opposite directions, one clockwise and one anticlockwise. They strike the two heads together,
// the beat travels out through the kolam, and they pass each other at the waist.
const S = 76;
const DROP = 62;
// The grid hangs from the waist: one dot, then a full row under both loops, narrowing to a point.
const CELLS: [number, number][] = [[0, 1]];
for (let r = 2; r <= 5; r++) for (let c = r - 6; c <= 6 - r; c++) CELLS.push([c, r]);
const LINES = kolam(CELLS, S);
const [A, TALL] = [340, 1.2];
/** The infinity, counted from the waist: right loop first, then left. */
const curve = (t: number): [number, number] => {
  const a = t * Math.PI * 2 - Math.PI / 2;
  const k = A / (1 + Math.sin(a) ** 2);
  return [Math.cos(a) * k, Math.sin(a) * Math.cos(a) * k * TALL];
};
const N = 480;
const POINTS = Array.from({ length: N + 1 }, (_, i) => curve(i / N));
const path = (p: number[][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
const LOOP = path(POINTS);
/** The same line with a body: broad round the ends, thin at the waist. */
const edge = (side: number) => POINTS.map(([x, y], i) => {
  const [a, b] = [POINTS[(i + N - 1) % N], POINTS[(i + 1) % N]];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const w = (side * (3.5 + 9 * Math.min(1, Math.abs(x) / A) ** 1.4)) / Math.hypot(dx, dy);
  return [x - dy * w, y + dx * w];
});
const RIBBON = `${path(edge(1))}Z${path(edge(-1).reverse())}Z`;
const VEINS = [0, N / 2].map((n) => path(POINTS.slice(n + 50, n + N / 2 - 49))).join("");
// Distance along the line, so a bead keeps one steady speed.
const ALONG = POINTS.reduce<number[]>((l, [x, y], i) => [...l, i ? l[i - 1] + Math.hypot(x - POINTS[i - 1][0], y - POINTS[i - 1][1]) : 0], []);
const at = (t: number) => {
  const d = (((t % 1) + 1) % 1) * ALONG[N];
  let [lo, hi] = [0, N];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ALONG[m] <= d) lo = m; else hi = m; }
  const f = (d - ALONG[lo]) / (ALONG[hi] - ALONG[lo]);
  return [POINTS[lo][0] + (POINTS[hi][0] - POINTS[lo][0]) * f, POINTS[lo][1] + (POINTS[hi][1] - POINTS[lo][1]) * f];
};
const HEAD = 226;
const CONE = `M20 -15Q128 -30 ${HEAD} -86L${HEAD} 86Q128 30 20 15Z`;
const CORDS = [-58, -29, 0, 29, 58].map((y) => `M36 ${y * 0.17}Q128 ${y * 0.36} ${HEAD - 18} ${y}`).join("");
const TAIL = [13, 9, 6.5, 4.5];   // a bead and the smaller ones trailing it
const DOTS = [
  ...CELLS.map(([c, r]) => ({ x: c * S, y: r * S + DROP, r: 5 })),
  // Larger dots in the open corners down both edges, and a few falling away beside the drum.
  ...[2, 3, 4, 5].flatMap((r) => [-1, 1].map((d) => ({ x: d * (6.62 - r) * S, y: (r - 0.38) * S + DROP + (r === 2 ? 12 : 0), r: r % 2 ? 12 : 9 }))),
  ...[-1, 1].flatMap((d) => [{ x: d * 388, y: 0, r: 12 }, { x: d * 424, y: 0, r: 7 }, { x: d * 450, y: 0, r: 4 }]),
];
const PETAL = "M0 -12C7 -26 7 -36 0 -56C-7 -36 -7 -26 0 -12Z";
const TURN = 8; // seconds for a bead to go all the way round

export default function Damaru() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current!;
    const still = prefersReduced();
    const beads = svg.querySelectorAll<SVGElement>(".dm-bead");
    const dots = svg.querySelectorAll<SVGCircleElement>(".dm-dots circle");
    const knot = svg.querySelector<SVGElement>(".dm-knot g")!;
    const heads = svg.querySelectorAll<SVGElement>(".dm-head");
    const paint = (t: number) => {
      // The second bead is the first one's mirror image, so the two always turn opposite ways.
      beads.forEach((b, i) => {
        const [x, y] = at(t / TURN - (i % TAIL.length) * 0.019);
        b.setAttribute("transform", `translate(${(i < TAIL.length ? x : -x).toFixed(1)} ${y.toFixed(1)})`);
      });
      // Both reach the far ends at a quarter and at three quarters of a turn, and meet at the waist in between.
      const beat = TURN / 2;
      const ago = (t + beat / 2) % beat;
      const hit = Math.exp(-ago * 4.5);
      const meet = Math.exp(-(((t + beat / 2) % beat - beat / 2) ** 2) * 14);
      knot.setAttribute("transform", `scale(${(1 + 0.16 * meet).toFixed(3)})`);
      heads.forEach((h, i) => h.setAttribute("transform", `translate(${((i ? 1 : -1) * 9 * hit * Math.cos(ago * 22)).toFixed(2)} 0)`));
      dots.forEach((d, i) => {
        const o = DOTS[i];
        const far = Math.min(Math.hypot(o.x - 226, o.y), Math.hypot(o.x + 226, o.y));
        const w = (far - ago * 190) / 46;
        d.setAttribute("r", (o.r * (1 + 0.95 * Math.exp(-w * w) * Math.exp(-ago * 0.6))).toFixed(2));
      });
    };
    let [raf, start] = [0, 0];
    const tick = (t: number) => { start ||= t; paint((t - start) / 1000); raf = requestAnimationFrame(tick); };
    paint(TURN * 0.17);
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
    <svg ref={ref} className="damaru" viewBox="-462 -172 924 816" role="img" aria-label="A damaru drawn as an infinity, inside a kolam">
      <g className="dm-lines" transform={`translate(0 ${DROP})`}>{LINES.map((d, i) => <path key={i} d={d} pathLength={1} style={{ transitionDelay: `${500 + i * 160}ms` }} />)}</g>
      <g className="dm-dots">{DOTS.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} style={{ transitionDelay: `${600 + Math.hypot(d.x, d.y) * 2.4}ms` }} />)}</g>
      <path className="dm-loop" d={LOOP} pathLength={1} />
      <path className="dm-ribbon" fillRule="evenodd" d={RIBBON} />
      <path className="dm-vein" d={VEINS} />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`} className="dm-side">
          <path d={CONE} />
          <path className="dm-cord" d={CORDS} />
        </g>
      ))}
      {[-1, 1].map((side) => (
        <g key={side} className="dm-head"><ellipse className="dm-skin" cx={side * HEAD} rx={23} ry={98} /><ellipse className="dm-cord" cx={side * HEAD} rx={12} ry={78} /></g>
      ))}
      {[...TAIL, ...TAIL].map((r, i) => <circle key={i} className="dm-bead" r={r} />)}
      <g className="dm-knot"><g><circle className="dm-gap" r={35} /><circle className="dm-ring" r={29} /><circle r={21} /><circle className="dm-gap" r={5} /></g></g>
      <g transform="translate(0 572)">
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
