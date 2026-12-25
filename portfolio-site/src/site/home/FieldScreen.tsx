import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { featured as projects, profile } from "../data/portfolio";
import { fit, prefersReduced } from "./gl";
import { makeShape, type Shape } from "./shapes";

// The screen that arrives after the hero cards. A field of dots takes a new 3D shape for each
// project; the pointer turns it and pushes the dots. Frame and streams follow the owner's
// reference, North Code by Cohere.
const GRID = 4;
const MORPH_MS = 1500;
const STREAMS = 70;
const PALE = ["rgba(253,252,252,0.28)", "rgba(253,252,252,0.55)", "rgba(253,252,252,0.92)"];

/** Constellation Lab's blue is too dark to read on black. */
const glow = (hex: string) => (hex === "#1400ff" ? "#5b6cff" : hex);

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function FieldScreen() {
  const [active, setActive] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const go = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const still = prefersReduced();
    const n = cv.clientWidth < 700 ? 1500 : 3000;
    const cache = new Map<number, Shape>();
    const shape = (i: number) => {
      if (!cache.has(i)) cache.set(i, makeShape(projects[i].slug, n));
      return cache.get(i)!;
    };
    const lag = Float32Array.from({ length: n }, () => Math.random());

    let from = shape(0);
    let to = from;
    let color = glow(projects[0].color);
    let t0 = -MORPH_MS;
    let raf = 0;
    let seen = false;
    let last = 0;
    let spin = 0;
    let burst = 0;
    // Pointer: target and eased values, in CSS px. `on` fades the push in and out.
    const m = { tx: 0, ty: 0, x: 0, y: 0, ton: 0, on: 0 };
    const streams = Array.from({ length: STREAMS }, () => ({ x: Math.random(), y: Math.random(), v: 0.5 + Math.random(), l: 8 + Math.random() * 18 }));

    const draw = (now: number) => {
      const [w, h, dpr] = fit(cv);
      if (!w || !h) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const q = 1 - Math.pow(0.001, dt);
      m.x += (m.tx - m.x) * q;
      m.y += (m.ty - m.y) * q;
      m.on += (m.ton - m.on) * q;
      spin += dt * 0.32;
      burst *= Math.pow(0.12, dt);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const wide = w > 700;
      const cx = wide ? w * 0.62 : w * 0.5;
      const cy = wide ? h * 0.5 : h * 0.36;
      const size = Math.min(wide ? h * 0.33 : h * 0.24, w * 0.3);
      const yaw = Math.sin(spin) * 0.5 + (wide ? (m.x / w - 0.5) * 0.9 * m.on : 0);
      const pitch = Math.sin(spin * 0.7) * 0.16 + (wide ? (m.y / h - 0.5) * -0.6 * m.on : 0);
      const [cyw, syw, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];

      // Dashes streaming one way: a few always, many while the field re-forms.
      ctx.fillStyle = color;
      for (let i = 0; i < STREAMS; i++) {
        const s = streams[i];
        s.x += dt * s.v * (0.03 + burst * 0.9);
        if (s.x > 1.05) {
          s.x = -0.05;
          s.y = Math.random();
        }
        if (i > 10 + burst * STREAMS) continue;
        ctx.globalAlpha = 0.3 + burst * 0.6;
        ctx.fillRect(Math.round((s.x * w) / GRID) * GRID, Math.round((s.y * h) / GRID) * GRID, s.l, 2);
      }
      ctx.globalAlpha = 1;

      const T = still ? 1 : (now - t0) / MORPH_MS;
      const R = Math.min(120, w * 0.14);
      const lists: number[][] = [[], [], [], []];
      for (let i = 0; i < n; i++) {
        const k = i * 3;
        const e = ease(Math.min(1, Math.max(0, T * 1.6 - lag[i] * 0.6)));
        const swirl = Math.sin(e * Math.PI);
        let x = from.p[k] + (to.p[k] - from.p[k]) * e + swirl * (lag[i] - 0.3) * 0.9;
        let y = from.p[k + 1] + (to.p[k + 1] - from.p[k + 1]) * e;
        let z = from.p[k + 2] + (to.p[k + 2] - from.p[k + 2]) * e + swirl * (lag[(i * 7) % n] - 0.5);
        const x1 = x * cyw + z * syw;
        const z1 = z * cyw - x * syw;
        const y1 = y * cp - z1 * sp;
        z = z1 * cp + y * sp;
        const d = 3.2 / (3.2 - z);
        x = cx + x1 * size * d;
        y = cy + y1 * size * d;
        if (m.on > 0.01) {
          const dx = x - m.x;
          const dy = y - m.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < R) {
            const push = Math.pow(1 - dist / R, 2) * 70 * m.on;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
          }
        }
        const hot = e > 0.5 ? to.hot[i] : from.hot[i];
        lists[hot ? 3 : z < -0.25 ? 0 : z < 0.3 ? 1 : 2].push(Math.round(x / GRID) * GRID, Math.round(y / GRID) * GRID);
      }
      lists.forEach((list, b) => {
        ctx.fillStyle = b === 3 ? color : PALE[b];
        const s = b === 0 ? 1.6 : b === 3 ? 2.8 : 2.2;
        for (let i = 0; i < list.length; i += 2) ctx.fillRect(list[i], list[i + 1], s, s);
      });
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const paint = () => {
      last = performance.now();
      draw(last);
    };

    go.current = (i) => {
      from = to;
      to = shape(i);
      color = glow(projects[i].color);
      t0 = performance.now();
      burst = 1;
      if (still) {
        burst = 0;
        paint();
      }
    };

    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      const s = cv.clientWidth / b.width;
      m.tx = (e.clientX - b.left) * s;
      m.ty = (e.clientY - b.top) * s;
      if (m.ton === 0 && m.on < 0.05) {
        m.x = m.tx;
        m.y = m.ty;
      }
      m.ton = 1;
    };
    const leave = () => {
      m.ton = 0;
    };
    const host = cv.parentElement!;
    const ro = new ResizeObserver(() => paint());
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      seen = Boolean(e?.isIntersecting);
      cancelAnimationFrame(raf);
      if (seen) {
        paint();
        if (!still) raf = requestAnimationFrame(loop);
      }
    });
    io.observe(cv);
    if (!still) {
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", leave);
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  const pick = (i: number) => {
    if (i === active) return;
    setActive(i);
    go.current(i);
  };
  const p = projects[active];

  return (
    <div className="field">
      <canvas ref={canvas} aria-hidden="true" />
      <span className="field-frame" aria-hidden="true"><i /><i /><i /><i /></span>
      <p className="field-who">
        {profile.name}, {profile.role}
      </p>
      <div className="field-list" role="group" aria-label="Projects">
        {projects.map((q, i) => (
          <button
            key={q.slug}
            type="button"
            aria-pressed={i === active}
            onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
            onClick={() => pick(i)}
          >
            {q.title}
          </button>
        ))}
      </div>
      <div className="field-read" aria-live="polite">
        <p key={p.slug}>{p.line}</p>
        <Link to={`/projects/${p.slug}`}>Open {p.title}</Link>
      </div>
    </div>
  );
}
