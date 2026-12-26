import { useEffect, useRef, useState } from "react";
import { Px } from "../home/Heading";
import { DAYS, FIRST_DAY, LEVELS } from "../data/github";
import { counts } from "../data/more";
import { useProgress } from "./useSeen";

// GitHub's contribution chart, rolled up. Scrolling bends the usual rectangle until its two ends meet,
// then every day slides into a place of its own and equal tiles fill the circle. The year runs clockwise.
const SHADES = ["#ebebeb", "#aecdff", "#6aa3ff", "#0062ff", "#003a99"];
const WEEKS = Math.ceil(DAYS.length / 7);
/** Two weeks of space where the year ends and begins. */
const SPAN = WEEKS + 2;
const T = Math.PI * 2;
const start = new Date(`${FIRST_DAY}T00:00:00Z`);
const dateOf = (i: number) => new Date(start.getTime() + i * 86_400_000);
const MONTHS = DAYS.flatMap((_, i) => {
  const d = dateOf(i);
  return d.getUTCDate() === 1 ? [{ day: i, week: Math.floor(i / 7), name: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }) }] : [];
});
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const total = counts.contributions.toLocaleString("en-US");

/** Tiles are one unit square and never change shape; rows sit PITCH apart. */
const PITCH = 1.14;
/** Closed, the year is stretched along its length until the innermost ring just fits its tiles. */
const STRETCH = PITCH * (1 + (3 * T) / SPAN);

/** Where a point of the flat chart lands once the chart is bent by k (0 flat, 1 closed), always fitted to the window. */
function bend(k: number, W: number, H: number) {
  const th = Math.max(0.0001, T * k);
  const step = PITCH + (STRETCH - PITCH) * k;
  const R = (SPAN * step) / th;
  const [c, s] = [Math.cos(Math.PI * k), Math.sin(Math.PI * k)];
  const unit = (week: number, row: number): [number, number] => {
    const phi = ((week - SPAN / 2) * step) / R;
    const d = (3.5 - row) * PITCH;
    const x = (R + d) * Math.sin(phi);
    // R - (R + d) cos(phi), written so it stays exact while R is huge.
    const y = 2 * R * Math.sin(phi / 2) ** 2 - d * Math.cos(phi);
    return [x * c - y * s, x * s + y * c];
  };
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let w = 0; w <= SPAN; w++) {
    for (const row of [0, 7]) {
      const [x, y] = unit(w, row);
      [x0, x1, y0, y1] = [Math.min(x0, x), Math.max(x1, x), Math.min(y0, y), Math.max(y1, y)];
    }
  }
  const edge = 26;
  const p = Math.min((W - edge * 2) / (x1 - x0), (H - edge * 2) / (y1 - y0));
  const at = (week: number, row: number): [number, number] => {
    const [x, y] = unit(week, row);
    return [W / 2 + (x - (x0 + x1) / 2) * p, H / 2 + (y - (y0 + y1) / 2) * p];
  };
  const turn = (week: number) => ((week - SPAN / 2) * step) / R + Math.PI * k;
  return { at, turn, p };
}

/** Rings of equal tiles, one tile apart, that hold every day exactly. Days take the places in order of angle. */
function pack(rings: number) {
  const inner = DAYS.length / (T * rings) - (rings - 1) / 2;
  const seats: { a: number; r: number }[] = [];
  let [want, used] = [0, 0];
  for (let k = 0; k < rings; k++) {
    want += T * (inner + k);
    const n = Math.round(want) - used;
    used += n;
    for (let j = 0; j < n; j++) seats.push({ a: ((j + 0.5) / n) * T, r: inner + k });
  }
  return { seats: seats.sort((x, y) => x.a - y.a || x.r - y.r), outer: inner + rings - 0.5 };
}
const PACKS = { wide: pack(8), phone: pack(7) };

export default function YearRing() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const goal = useRef(0);
  const wake = useRef<() => void>(() => {});
  const [hot, setHot] = useState(-1);
  const hotRef = useRef(-1);
  const [closed, setClosed] = useState(false);
  useProgress(root, (v) => { goal.current = v; wake.current(); });

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let [now, raf, W, H, dpr] = [still ? 1 : goal.current, 0, 0, 0, 1];

    const draw = () => {
      const fill = clamp(now / 0.24);
      const k = ease(clamp((now - 0.16) / 0.6));
      const { at, turn, p } = bend(k, W, H);
      const { seats, outer } = W < 600 ? PACKS.phone : PACKS.wide;
      const unit = (Math.min(W, H) / 2 - 28) / outer;
      const settle = ease(clamp((now - 0.56) / 0.36));
      g.clearRect(0, 0, W, H);
      for (let i = 0; i < DAYS.length; i++) {
        const [w, r] = [Math.floor(i / 7) + 1, i % 7];
        const lit = fill >= 1 || w / WEEKS <= fill;
        g.fillStyle = i === hotRef.current ? "#0b0b0b" : SHADES[lit ? Number(LEVELS[i]) : 0];
        const [bx, by] = at(w + 0.5, r + 0.5);
        const seat = seats[i];
        const x = bx + (W / 2 + Math.sin(seat.a) * seat.r * unit - bx) * settle;
        const y = by + (H / 2 - Math.cos(seat.a) * seat.r * unit - by) * settle;
        const a = turn(w + 0.5) * (1 - settle) + seat.a * settle;
        const s = p + (unit * 0.9 - p) * settle;
        g.setTransform(dpr * Math.cos(a), dpr * Math.sin(a), -dpr * Math.sin(a), dpr * Math.cos(a), dpr * x, dpr * y);
        g.fillRect(-s / 2, -s / 2, s, s);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "rgba(19,19,19,.64)";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.font = `${W < 600 ? 11 : 13}px Inter, sans-serif`;
      const far = 14 / p + 0.1;
      for (const m of MONTHS) {
        const [x, y] = at(m.week + 1.5, -far);
        const [a, r] = [seats[m.day].a, outer * unit + 15];
        g.fillText(m.name, x + (W / 2 + Math.sin(a) * r - x) * settle, y + (H / 2 - Math.cos(a) * r - y) * settle);
      }
      setClosed(settle > 0.9);
    };
    const tick = () => {
      raf = 0;
      const d = goal.current - now;
      now = Math.abs(d) < 0.0006 ? goal.current : now + d * 0.14;
      draw();
      if (now !== goal.current) raf = requestAnimationFrame(tick);
    };
    wake.current = () => { if (!still && !raf && W) raf = requestAnimationFrame(tick); };
    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      [W, H] = [cv.clientWidth, cv.clientHeight];
      cv.width = W * dpr;
      cv.height = H * dpr;
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    // Once it is closed, find the day under the pointer from the nearest seat.
    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      const { seats, outer } = W < 600 ? PACKS.phone : PACKS.wide;
      const unit = (Math.min(W, H) / 2 - 28) / outer;
      const [x, y] = [e.clientX - b.left - W / 2, e.clientY - b.top - H / 2];
      const i = now > 0.9 ? seats.findIndex((q) => Math.hypot(Math.sin(q.a) * q.r * unit - x, -Math.cos(q.a) * q.r * unit - y) < unit * 0.55) : -1;
      const next = i;
      if (next === hotRef.current) return;
      hotRef.current = next;
      setHot(next);
      draw();
    };
    const onLeave = () => { hotRef.current = -1; setHot(-1); draw(); };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", onMove);
    cv.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", onMove);
      cv.removeEventListener("pointerleave", onLeave);
      wake.current = () => {};
    };
  }, []);

  const day = hot >= 0 ? dateOf(hot).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }) : "";
  return (
    <section ref={root} className="year" aria-labelledby="year-h">
      <div className="year-pin">
        <h2 id="year-h">My year on <Px>GitHub.</Px></h2>
        <div className="year-wrap">
          <canvas ref={canvas} role="img" aria-label={`${total} GitHub contributions in the past year, drawn as a circle: one equal tile a day, running clockwise through the year.`} />
          <p className={`year-mid ${closed ? "is-on" : ""}`} aria-hidden="true">
            <strong>{hot >= 0 ? DAYS[hot] : total}</strong>
            <span>{hot >= 0 ? day : "contributions"}</span>
          </p>
        </div>
        <p className="year-note">One tile a day, private work included. Counted on 26 December 2026.</p>
      </div>
    </section>
  );
}
