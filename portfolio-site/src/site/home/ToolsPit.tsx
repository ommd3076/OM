import { useEffect, useRef } from "react";
import { T, cl, exp, floor, hypot, max, min, seeded, sin } from "../pages/draw";
import { prefersReduced } from "./gl";
import { ALL } from "./toolList";

// Every tool is a disc. They drop in, pile up and can be picked up and thrown. One disc at a time swells
// until its name can be read; the pointer does the same to any disc it touches.
const TOUR = ["Turbo C", "BlueStacks", "Python", "ChatGPT", "Claude Code", "Android", "React", "Cursor", "Gemini", "Docker", "Playwright", "n8n"];
const HOLD = 2.6;

interface Disc { x: number; y: number; px: number; py: number; r: number; base: number; grow: number; a: number; va: number; wait: number }

export default function ToolsPit() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const still = prefersReduced();
    const tools = ALL.map((t) => {
      const [x, y, w, h] = (t.vb ?? "0 0 24 24").split(" ").map(Number);
      return { ...t, cx: x + w / 2, cy: y + h / 2, s: max(w, h), paths: t.d?.map((d) => new Path2D(d)) };
    });
    const tour = TOUR.map((n) => tools.findIndex((t) => t.name === n)).filter((i) => i >= 0);
    let discs: Disc[] = [];
    let [W, H, raf, last, clock, seen, held, lastY] = [0, 0, 0, 0, 0, false, -1, window.scrollY];
    const at = { x: -999, y: -999, on: false, touch: false };

    const place = () => {
      const rnd = seeded(11);
      const unit = Math.sqrt((W * H * 0.6) / (tools.length * Math.PI));
      discs = tools.map((_, i) => {
        const base = unit * (0.74 + 0.5 * rnd());
        const x = base + rnd() * (W - base * 2);
        const y = -base - rnd() * H * 1.5;
        return { x, y, px: x, py: y, r: base, base, grow: 0, a: (rnd() - 0.5) * 2, va: 0, wait: (i / tools.length) * 0.9 };
      });
    };
    /** Which disc is open: the one held, then the one under the pointer, then the next on the tour. */
    const chosen = () => {
      if (held >= 0) return held;
      if (at.on) { const i = discs.findIndex((d) => hypot(d.x - at.x, d.y - at.y) < d.r); if (i >= 0) return i; }
      return clock > 2.6 && (clock - 2.6) % HOLD < HOLD - 0.5 ? tour[floor((clock - 2.6) / HOLD) % tour.length] : -1;
    };
    const step = (dt: number) => {
      const open = chosen();
      const wide = min(W < 700 ? 74 : 104, H * 0.24);
      discs.forEach((d, i) => {
        d.grow += ((i === open ? 1 : 0) - d.grow) * (1 - exp(-dt * 7));
        d.r = d.base + (max(wide, d.base) - d.base) * d.grow;
        if (clock < d.wait) return;
        const [vx, vy] = [cl(d.x - d.px, -26, 26) * 0.992, cl(d.y - d.py, -26, 26) * 0.992];
        d.px = d.x; d.py = d.y;
        if (i === held) { d.x += (at.x - d.x) * 0.3; d.y += (at.y - d.y) * 0.3; }
        else { d.x += vx; d.y += vy + 1500 * dt * dt; }
        d.va += (vx / d.r - d.va) * 0.12;
        d.a += d.va - d.a * (0.012 + 0.1 * d.grow);          // rolls while it moves, then settles upright
      });
      for (let pass = 0; pass < 5; pass++) {
        for (let i = 0; i < discs.length; i++) {
          const a = discs[i];
          if (clock < a.wait) continue;
          for (let j = i + 1; j < discs.length; j++) {
            const b = discs[j];
            const [dx, dy, near] = [b.x - a.x, b.y - a.y, a.r + b.r + 2];
            if (dx > near || dx < -near || dy > near || dy < -near) continue;
            const d = hypot(dx, dy) || 0.01;
            if (d >= near) continue;
            const push = (near - d) / d / 2 * 0.92;
            const [ka, kb] = [i === held ? 0 : j === held ? 2 : 1, j === held ? 0 : i === held ? 2 : 1];
            a.x -= dx * push * ka; a.y -= dy * push * ka;
            b.x += dx * push * kb; b.y += dy * push * kb;
          }
          a.x = cl(a.x, a.r, W - a.r);
          if (a.y > H - a.r) { a.y = H - a.r; a.px += (a.x - a.px) * 0.06; }
        }
      }
      // Heavy air: without it the pile never comes to rest.
      discs.forEach((d) => { d.px += (d.x - d.px) * 0.05; d.py += (d.y - d.py) * 0.05; });
    };
    const label = (name: string, r: number, y: number, size: number) => {
      const words = name.split(" ");
      const lines = words.length > 1 && name.length > 9 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [name];
      g.font = `500 ${size}px "Inter Variable", sans-serif`;
      const k = min(1, (r * 1.62) / max(...lines.map((l) => g.measureText(l).width)));
      lines.forEach((l, i) => { g.save(); g.translate(0, y + (i - (lines.length - 1) / 2) * size * 1.12 * k); g.scale(k, k); g.fillText(l, 0, 0); g.restore(); });
    };
    const draw = () => {
      const dpr = min(2, window.devicePixelRatio || 1);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.textAlign = "center"; g.textBaseline = "middle";
      discs.map((d, i) => ({ d, i })).sort((p, q) => p.d.grow - q.d.grow).forEach(({ d, i }) => {
        const t = tools[i];
        if (d.y < -d.r * 1.2) return;
        g.save();
        g.translate(d.x, d.y);
        g.fillStyle = t.bg;
        g.beginPath(); g.arc(0, 0, d.r, 0, T); g.fill();
        g.rotate(sin(d.a) * 0.9);
        g.fillStyle = t.ink;
        if (t.paths) {
          const size = d.r * (0.94 - 0.24 * d.grow);
          g.save(); g.translate(0, -d.r * 0.24 * d.grow); g.scale(size / t.s, size / t.s); g.translate(-t.cx, -t.cy);
          for (const p of t.paths) g.fill(p, "evenodd");
          g.restore();
          if (d.grow > 0.45) { g.globalAlpha = cl((d.grow - 0.45) / 0.4); label(t.name, d.r, d.r * 0.46, d.r * 0.25); }
        } else label(t.name, d.r, 0, d.r * 0.36);
        g.restore();
      });
    };
    const tick = (now: number) => {
      const dt = min(0.034, last ? (now - last) / 1000 : 0.016);
      last = now;
      clock += dt;
      // Scrolling shakes the pit a little.
      const y = window.scrollY;
      const jolt = cl((y - lastY) / 60, -1, 1);
      lastY = y;
      if (clock > 2 && Math.abs(jolt) > 0.15) discs.forEach((d, i) => { d.py += jolt * 1.5 * (0.5 + (i % 5) / 5); });
      // Two fixed steps a frame at 60 Hz, fewer on faster screens.
      const n = max(1, Math.round(dt * 120));
      for (let i = 0; i < n; i++) step(1 / 120);
      draw();
      raf = requestAnimationFrame(tick);
    };
    const settle = () => { clock = 9; discs.forEach((d) => { d.y = d.py = (d.y * H * 0.9) / (H * 1.7) + H * 0.9 * 0.5; }); at.on = false; for (let i = 0; i < 700; i++) { step(1 / 120); clock = 1.5; } };
    const size = () => {
      const dpr = min(2, window.devicePixelRatio || 1);
      if (cv.clientWidth === W && cv.clientHeight === H) return;
      [W, H] = [cv.clientWidth, cv.clientHeight];
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const had = seen;
      place();
      if (still || had) settle();
      draw();
    };
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      at.x = e.clientX - b.left; at.y = e.clientY - b.top; at.on = true;
      cv.style.cursor = held >= 0 ? "grabbing" : discs.some((d) => hypot(d.x - at.x, d.y - at.y) < d.r) ? "grab" : "";
    };
    const down = (e: PointerEvent) => {
      move(e);
      held = discs.findIndex((d) => hypot(d.x - at.x, d.y - at.y) < d.r);
      if (held >= 0) cv.setPointerCapture(e.pointerId);
    };
    const up = (e: PointerEvent) => { held = -1; if (e.pointerType !== "mouse") at.on = false; };
    const out = () => { if (held < 0) at.on = false; };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0; lastY = window.scrollY;
      // The drop waits until a good part of the pit is on screen.
      if (e.intersectionRatio > 0.3) seen = true;
      if (e.isIntersecting && seen && !still) raf = requestAnimationFrame(tick);
    }, { threshold: [0, 0.32] });
    io.observe(cv);
    void document.fonts.ready.then(() => still && draw());
    const on: [string, (e: PointerEvent) => void][] = [["pointermove", move], ["pointerdown", down], ["pointerup", up], ["pointercancel", up], ["pointerleave", out]];
    if (!still) on.forEach(([n, f]) => cv.addEventListener(n, f as EventListener));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      on.forEach(([n, f]) => cv.removeEventListener(n, f as EventListener));
    };
  }, []);

  return <canvas ref={canvas} className="ts-pit" role="img" aria-label={`Tools Om has worked with: ${ALL.map((t) => t.name).join(", ")}.`} />;
}
