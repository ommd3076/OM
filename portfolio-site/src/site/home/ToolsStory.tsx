import { useEffect, useRef } from "react";
import { TOOLS, type Tool } from "../data/tools";
import { cl, exp, floor, lerp, max, min, range } from "../pages/draw";
import { prefersReduced } from "./gl";
import { Px } from "./Heading";

// Three bands of tall tiles drift past each other. In each band one spot is open: a tile widens as it reaches
// it, shows its name, and folds away again. The open spot follows the pointer; scrolling and dragging push the bands.
const ALL: Tool[] = [...TOOLS, { name: "BlueStacks", bg: "#0062ff", ink: "#ffffff" }];
const ROWS = 3;
const BANDS = range(ROWS).map((r) => ALL.filter((_, i) => i % ROWS === r).map((t) => {
  const [x, y, w, h] = (t.vb ?? "0 0 24 24").split(" ").map(Number);
  return { ...t, box: { x: x + w / 2, y: y + h / 2, s: max(w, h) }, paths: t.d?.map((d) => new Path2D(d)) };
}));
/** Direction and pace (px a second), and where each band opens (0 to 1 across). */
const PACE = [-34, 26, -42];
const SPOT = [0.3, 0.68, 0.46];
const GAP = 6;

export default function ToolsStory() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const still = prefersReduced();
    let [raf, W, H, last, lastY, push, hold] = [0, 0, 0, 0, window.scrollY, 0, 0];
    const drift = [0, -400, -900];
    const spot = [...SPOT];
    const over = { x: 0, row: -1, down: false };

    const draw = () => {
      const dpr = min(2, window.devicePixelRatio || 1);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const phone = W < 700;
      const step = phone ? 58 : 84;
      const extra = phone ? 190 : 300;
      const reach = step * 0.78;
      const h = (H - GAP * (ROWS - 1)) / ROWS;
      const font = phone ? 20 : 26;
      const logo = phone ? 26 : 34;
      BANDS.forEach((band, r) => {
        const y = r * (h + GAP);
        const at = spot[r] * W;
        // Even spacing, stretched around the open spot.
        const bend = (u: number) => u + (extra / 2) * Math.tanh((u - at) / reach);
        const first = floor((-extra / 2 - drift[r]) / step) - 1;
        const count = Math.ceil((W + extra) / step) + 3;
        for (let i = first; i < first + count; i++) {
          const [a, b] = [bend(i * step + drift[r]), bend((i + 1) * step + drift[r])];
          const w = b - a - GAP;
          if (b < 0 || a > W) continue;
          const t = band[((i % band.length) + band.length) % band.length];
          const open = cl((w - step * 1.25) / (extra * 0.42));
          g.save();
          g.beginPath();
          g.roundRect(a, y, w, h, 8);
          g.fillStyle = t.bg;
          g.fill();
          g.clip();
          g.fillStyle = t.ink;
          g.textBaseline = "middle";
          const cy = y + h / 2;
          let left = a + 22;
          if (t.paths) {
            const x = lerp(a + w / 2, left + logo / 2, open);
            const k = logo / t.box.s;
            g.save();
            g.translate(x, cy);
            g.scale(k, k);
            g.translate(-t.box.x, -t.box.y);
            for (const p of t.paths) g.fill(p, "evenodd");
            g.restore();
            left = x + logo / 2 + 14;
          } else if (open < 1) {
            // No free logo: the name runs up the narrow tile.
            g.save();
            g.globalAlpha = 1 - cl(open * 2.5);
            g.translate(a + w / 2, cy);
            g.rotate(-Math.PI / 2);
            g.textAlign = "center";
            g.font = `500 ${phone ? 15 : 18}px "Inter Variable", sans-serif`;
            g.fillText(t.name, 0, 0);
            g.restore();
          }
          if (open > 0.55) {
            g.globalAlpha = cl((open - 0.55) / 0.35);
            g.textAlign = "left";
            g.font = `500 ${font}px "Inter Variable", sans-serif`;
            const room = step + extra * 0.72 - GAP - 40 - (t.paths ? logo + 14 : 0);
            const k = min(1, room / g.measureText(t.name).width);
            g.translate(left, cy + 1);
            g.scale(k, k);
            g.fillText(t.name, 0, 0);
          }
          g.restore();
        }
      });
    };
    const size = () => {
      const dpr = min(2, window.devicePixelRatio || 1);
      [W, H] = [cv.clientWidth, cv.clientHeight];
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      draw();
    };
    const tick = (now: number) => {
      const dt = min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const y = window.scrollY;
      push += (cl(Math.abs(y - lastY) / 60) * Math.sign(y - lastY) * 420 - push) * (1 - exp(-dt * 5));
      lastY = y;
      // Under the pointer everything slows to a stop, so a name can be read.
      hold += ((over.row >= 0 ? 1 : 0) - hold) * (1 - exp(-dt * 6));
      PACE.forEach((p, r) => {
        drift[r] += (p * (1 - hold) + push * Math.sign(p)) * dt;
        const to = over.row === r && W ? over.x / W : SPOT[r];
        spot[r] += (to - spot[r]) * (1 - exp(-dt * (over.row === r ? 9 : 2.5)));
      });
      draw();
      raf = requestAnimationFrame(tick);
    };
    const place = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      const x = e.clientX - b.left;
      if (over.down && over.row >= 0) drift[over.row] += x - over.x;
      else over.row = min(ROWS - 1, max(0, floor(((e.clientY - b.top) / b.height) * ROWS)));
      over.x = x;
    };
    const down = (e: PointerEvent) => { place(e); over.down = true; cv.setPointerCapture(e.pointerId); };
    const up = (e: PointerEvent) => { over.down = false; if (e.pointerType !== "mouse") over.row = -1; };
    const out = () => { if (!over.down) over.row = -1; };
    const ro = new ResizeObserver(size);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      lastY = window.scrollY;
      if (e?.isIntersecting && !still) raf = requestAnimationFrame(tick);
    });
    ro.observe(cv);
    io.observe(cv);
    void document.fonts.ready.then(draw);
    const on: [string, (e: PointerEvent) => void][] = [["pointermove", place], ["pointerdown", down], ["pointerup", up], ["pointercancel", up], ["pointerleave", out]];
    if (!still) on.forEach(([n, f]) => cv.addEventListener(n, f as EventListener));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      on.forEach(([n, f]) => cv.removeEventListener(n, f as EventListener));
    };
  }, []);

  return (
    <div className="ts">
      <p className="kicker"><span aria-hidden="true">[ 02 ]</span> Tools</p>
      <div className="ts-text">
        <h2 id="heading-tools" className="display">I never stopped <Px>trying tools.</Px></h2>
        <p className="ts-body">From Turbo C and BlueStacks to Claude Code. Years of it built my technical intuition, so a new tool feels familiar.</p>
      </div>
      <canvas ref={canvas} role="img" aria-label={`Tools Om has worked with: ${ALL.map((t) => t.name).join(", ")}.`} />
    </div>
  );
}
