import { useEffect, useRef, useState } from "react";
import { prefersReduced } from "../home/gl";
import { HORN } from "./horn";

// A trishul as tall as the whole greeting. Its two horns run down either side of the portrait and
// meet below it. At the top of the page it is only a faint line; scrolling inks it in.
type P = [number, number];

/** A smooth curve through the given stops that never overshoots (Fritsch and Carlson). */
function curve(xs: number[], ys: number[]) {
  const h = xs.slice(1).map((x, i) => x - xs[i]);
  const s = h.map((v, i) => (ys[i + 1] - ys[i]) / v);
  const m = xs.map((_, i) => (i === 0 ? s[0] : i === s.length ? s[i - 1] : s[i - 1] * s[i] <= 0 ? 0 : (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i])));
  return (x: number) => {
    let i = 0;
    while (i < h.length - 1 && x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i];
    return ys[i] * (1 + 2 * t) * (1 - t) ** 2 + h[i] * m[i] * t * (1 - t) ** 2 + ys[i + 1] * t * t * (3 - 2 * t) + h[i] * m[i + 1] * t * t * (t - 1);
  };
}

/** Points joined by smooth curves (Catmull and Rom), without the leading M. */
const line = (pts: P[]) => pts.map((p, i) => {
  const f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  if (!i) return f(...p);
  const [a, o, n] = [pts[i - 1], pts[Math.max(0, i - 2)], pts[Math.min(pts.length - 1, i + 1)]];
  return `C${f(a[0] + (p[0] - o[0]) / 6, a[1] + (p[1] - o[1]) / 6)} ${f(p[0] - (n[0] - a[0]) / 6, p[1] - (n[1] - a[1]) / 6)} ${f(...p)}`;
}).join("");

interface Shape { w: number; h: number; horn: string; vein: string; thin: number; gem: string; blade: string; dot: [number, number, number] }

function build(w: number, h: number, pillTop: number, pillH: number, margin: number): Shape {
  const phone = w < 700;
  const belly = phone ? margin * 0.46 : Math.min(margin * 0.44, 74);
  const k = phone ? 0.3 : Math.min(1.15, w / 1320);            // size of the curl at the top
  const thick = (phone ? margin * 0.72 : Math.min(margin * 0.56, 84)) / 80;
  const top = phone ? 26 : 44;
  const cusp = h - 6;
  const sweep = phone ? 54 : 96;                               // how far the bottom rises to either side
  const X = curve([50, 75, 135.8, 300, 450], [belly - 25 * k, belly, belly + 61 * k, w * 0.27, w / 2]);
  const Y = curve([137, 206, 533, 740, 813], [top, top + 69 * k, pillTop + pillH * 0.56, cusp - sweep, cusp]);
  const mid: P[] = HORN.map(([x, y]) => [X(x), Y(y)]);
  // Near the curl the horn keeps the curl's own scale, so the hook never closes on itself.
  const wide = (y: number) => { const t = Math.min(1, Math.max(0, (y - 206) / 250)); return Math.min(k, thick) * (1 - t) + thick * t; };
  const left: P[] = [];
  const right: P[] = [];
  mid.forEach(([x, y], i) => {
    const [a, b] = [mid[Math.max(0, i - 1)], mid[Math.min(mid.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    const s = wide(HORN[i][1]) * (phone ? 1 + 0.5 * Math.max(0, (i - 44) / 28) : 1);
    left.push([x + nx * HORN[i][2] * s, y + ny * HORN[i][2] * s]);
    right.push([x - nx * HORN[i][3] * s, y - ny * HORN[i][3] * s]);
  });
  const [gx, gy, gs] = [X(56.5), Y(195) + 27 * k, 17 * k];
  const b = phone ? 0.62 : 1.08;
  const [cx, by] = [w / 2, cusp - 34 * b];
  return {
    w, h,
    horn: `M${line(left)}L${line(right.reverse())}Z`,
    vein: `M${line(mid)}`,
    thin: phone ? 1.3 : 4 * thick,
    gem: `M${gx} ${gy - gs}Q${gx + gs * 0.3} ${gy - gs * 0.3} ${gx + gs} ${gy}Q${gx + gs * 0.3} ${gy + gs * 0.3} ${gx} ${gy + gs}Q${gx - gs * 0.3} ${gy + gs * 0.3} ${gx - gs} ${gy}Q${gx - gs * 0.3} ${gy - gs * 0.3} ${gx} ${gy - gs}Z`,
    blade: `M${cx} ${by - 200 * b}C${cx + 9 * b} ${by - 168 * b} ${cx + 14 * b} ${by - 132 * b} ${cx + 13.5 * b} ${by - 100 * b}Q${cx + 13 * b} ${by - 84 * b} ${cx + 5.5 * b} ${by - 80 * b}V${by}H${cx - 5.5 * b}V${by - 80 * b}Q${cx - 13 * b} ${by - 84 * b} ${cx - 13.5 * b} ${by - 100 * b}C${cx - 14 * b} ${by - 132 * b} ${cx - 9 * b} ${by - 168 * b} ${cx} ${by - 200 * b}Z`,
    dot: [cx, by - 219 * b, 8 * b],
  };
}

function Drawing({ s, ghost }: { s: Shape; ghost?: boolean }) {
  const half = (
    <>
      <path d={s.horn} className="kt-ink" />
      {!ghost && <path d={s.vein} className="kt-vein" strokeWidth={s.thin} />}
      <path d={s.gem} className="kt-ink" />
    </>
  );
  return (
    <svg width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`}>
      <g>{half}</g>
      <g transform={`matrix(-1 0 0 1 ${s.w} 0)`}>{half}</g>
      <path d={s.blade} className="kt-ink" />
      <circle cx={s.dot[0]} cy={s.dot[1]} r={s.dot[2]} className="kt-ink" />
    </svg>
  );
}

export default function KolamTrishul() {
  const root = useRef<HTMLDivElement>(null);
  const [shape, setShape] = useState<Shape | null>(null);

  useEffect(() => {
    const el = root.current!;
    const host = el.parentElement!;
    const measure = () => {
      const pill = host.querySelector<HTMLElement>(".ab-pill");
      if (!pill) return;
      const [w, h] = [host.clientWidth, host.clientHeight];
      const inner = Math.min(pill.clientWidth - (w < 700 ? 24 : 96), 1240);
      setShape(build(w, h, pill.offsetTop, pill.clientHeight, (w - inner) / 2));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  // The ink follows the reader down the page. Two boxes slide against each other, so nothing is repainted.
  useEffect(() => {
    if (!shape) return;
    const el = root.current!;
    const [box, art] = [el.querySelector<HTMLElement>(".kt-wipe")!, el.querySelector<HTMLElement>(".kt-wipe > div")!];
    if (prefersReduced()) { box.style.transform = art.style.transform = "none"; return; }
    let [now, want, raf] = [-1, 0, 0];
    const target = () => {
      const top = -el.getBoundingClientRect().top;
      const end = Math.max(1, shape.h - window.innerHeight * 0.86);
      return Math.min(1, Math.max(0, (top - 24) / (end - 24)));
    };
    const place = () => {
      const y = (1 - now) * shape.h;
      box.style.transform = `translate3d(0,${-y}px,0)`;
      art.style.transform = `translate3d(0,${y}px,0)`;
    };
    const step = () => {
      now += (want - now) * 0.14;
      if (Math.abs(want - now) < 0.0004) now = want;
      place();
      raf = now === want ? 0 : requestAnimationFrame(step);
    };
    const read = () => { want = target(); if (!raf && want !== now) raf = requestAnimationFrame(step); };
    now = want = target();
    place();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [shape]);

  return (
    <div ref={root} className="kt" aria-hidden="true">
      {shape && (
        <>
          <div className="kt-ghost"><Drawing s={shape} ghost /></div>
          <div className="kt-wipe"><div><Drawing s={shape} /></div></div>
        </>
      )}
    </div>
  );
}
