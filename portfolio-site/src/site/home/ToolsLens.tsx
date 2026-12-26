import { useEffect, useRef } from "react";
import { cl, exp, hypot, min } from "../pages/draw";
import { prefersReduced } from "./gl";
import { ALL } from "./toolList";

// A wall of app icons seen through a lens with a shallow focus. The wall glides from tool to tool; whatever
// sits under the lens is large and sharp, and everything away from it shrinks and falls out of focus.
// The lens follows the pointer.
const STEPS: [number, number][] = [[2, 1], [1, -2], [3, 0], [-1, 2], [2, -1], [2, 2], [-2, -1], [3, -1]];
const HOLD = 0.75;
const MOVE = 1.05;
const SOFT = [0, 1.6, 4, 8];   // blur of each copy of an icon, at 96 px
const BOX = 96;
const PAD = 18;

export default function ToolsLens() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const still = prefersReduced();
    const pics: (HTMLCanvasElement | null)[][] = ALL.map(() => []);

    /** An icon drawn once per level of focus, then only copied. */
    const icon = (i: number, level: number) => {
      const has = pics[i][level];
      if (has) return has;
      const t = ALL[i];
      const px = level === 0 ? 3 : level === 1 ? 1.5 : 1;
      const c = document.createElement("canvas");
      c.width = c.height = (BOX + PAD * 2) * px;
      const k = c.getContext("2d")!;
      k.filter = SOFT[level] ? `blur(${SOFT[level] * px}px)` : "none";
      const face = level ? document.createElement("canvas") : c;
      const f = level ? face.getContext("2d")! : k;
      if (level) { face.width = face.height = c.width; }
      f.scale(px, px);
      f.translate(PAD, PAD);
      f.fillStyle = t.bg;
      f.beginPath(); f.roundRect(0, 0, BOX, BOX, BOX * 0.235); f.fill();
      const sheen = f.createLinearGradient(0, 0, 0, BOX);
      sheen.addColorStop(0, "rgba(255,255,255,.2)"); sheen.addColorStop(0.55, "rgba(255,255,255,0)");
      f.fillStyle = sheen; f.fill();
      f.fillStyle = t.ink;
      if (t.d) {
        const [x, y, w, h] = (t.vb ?? "0 0 24 24").split(" ").map(Number);
        const s = (BOX * 0.54) / Math.max(w, h);
        f.translate(BOX / 2, BOX / 2); f.scale(s, s); f.translate(-x - w / 2, -y - h / 2);
        for (const d of t.d) f.fill(new Path2D(d), "evenodd");
      } else {
        const words = t.name.split(" ");
        f.textAlign = "center"; f.textBaseline = "middle"; f.font = '600 20px "Inter Variable", sans-serif';
        const k2 = min(1, (BOX * 0.8) / Math.max(...words.map((q) => f.measureText(q).width)));
        f.translate(BOX / 2, BOX / 2); f.scale(k2, k2);
        words.forEach((q, n) => f.fillText(q, 0, (n - (words.length - 1) / 2) * 22));
      }
      if (level) k.drawImage(face, 0, 0);
      return (pics[i][level] = c);
    };

    let [W, H, dpr, raf, last, t, step, visible] = [0, 0, 1, 0, 0, 0, 0, false];
    let [cx, cy, nx, ny] = [0, 0, ...STEPS[0]];           // the tile under the lens, and the next one
    const lens = { x: 0, y: 0, tx: 0, ty: 0 };

    const draw = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const phone = W < 700;
      const gap = phone ? 58 : Math.max(60, min(84, H * 0.128));                         // distance between tiles at rest
      const size = gap * 0.76;
      const grow = phone ? 2.5 : 2.9;
      const R = gap * (phone ? 1.6 : 1.83);
      const m = cl((t - HOLD) / MOVE);
      const q = m * m * m * (m * (m * 6 - 15) + 10);
      const [ox, oy] = [cx + (nx - cx) * q, cy + (ny - cy) * q];
      const [fx, fy] = [W / 2 + lens.x, H / 2 + lens.y];
      const rowH = gap * 0.94;
      const skew = (r: number) => (((r % 2) + 2) % 2) * 0.5;
      const [homeX, homeY] = [ox + skew(cy) + (skew(ny) - skew(cy)) * q, oy];
      // The lens pushes tiles outwards by the area under its curve, so they never overlap.
      const push = (r: number) => { const z = r / R; const erf = Math.tanh(1.2 * z + 0.12 * z * z * z); return r + (grow - 1) * R * 0.886 * erf; };
      const list: [number, number, number, number, number][] = [];
      const [cols, rows] = [Math.ceil(W / 2 / gap) + 3, Math.ceil(H / 2 / rowH) + 2];
      for (let r = Math.round(homeY) - rows; r <= Math.round(homeY) + rows; r++) {
        for (let c = Math.round(homeX) - cols; c <= Math.round(homeX) + cols; c++) {
          const [x, y] = [(c + skew(r) - homeX) * gap, (r - homeY) * rowH];
          // Rest position on screen, then through the lens (measured from the lens, not from the middle).
          const [dx, dy] = [x - lens.x, y - lens.y];
          const d = hypot(dx, dy);
          const k = d < 0.5 ? grow : push(d) / d;
          const s = size * (1 + (grow - 1) * exp(-(d * d) / (R * R)));
          const [px, py] = [fx + dx * k, fy + dy * k];
          if (px < -s || px > W + s || py < -s || py > H + s) continue;
          list.push([(((c + r * 23) % ALL.length) + ALL.length) % ALL.length, px, py, s, d]);
        }
      }
      list.sort((a, b) => b[4] - a[4]);
      const far = hypot(W, H) / 2;
      for (const [i, x, y, s, d] of list) {
        const soft = cl((d - R * 0.62) / (R * 1.55)) * 3;
        const [lo, f] = [Math.floor(min(2.999, soft)), soft % 1];
        const w = (s * (BOX + PAD * 2)) / BOX;
        const fade = 1 - 0.55 * cl((d - R) / far);
        const put = (level: number, a: number) => { if (a < 0.02) return; g.globalAlpha = a; g.drawImage(icon(i, level), x - w / 2, y - w / 2, w, w); };
        if (soft >= 3) put(3, fade);
        else { put(lo, fade); put(lo + 1, fade * f); }
      }
      g.globalAlpha = 1;
    };
    const tick = (now: number) => {
      const dt = min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      t += dt;
      if (t >= HOLD + MOVE) {
        t -= HOLD + MOVE;
        step = (step + 1) % STEPS.length;
        [cx, cy] = [nx, ny];
        [nx, ny] = [cx + STEPS[step][0], cy + STEPS[step][1]];
      }
      const q = 1 - exp(-dt * 6);
      lens.x += (lens.tx - lens.x) * q; lens.y += (lens.ty - lens.y) * q;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const size = () => {
      dpr = min(2, window.devicePixelRatio || 1);
      [W, H] = [cv.clientWidth, cv.clientHeight];
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (visible || still) draw();
    };
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      lens.tx = (e.clientX - b.left - W / 2) * 0.8; lens.ty = (e.clientY - b.top - H / 2) * 0.62;
    };
    const leave = () => { lens.tx = lens.ty = 0; };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      visible = e.isIntersecting;
      if (visible && !still) raf = requestAnimationFrame(tick);
    }, { rootMargin: "120px" });
    io.observe(cv);
    void document.fonts.ready.then(() => { ALL.forEach((q, i) => { if (!q.d) pics[i] = []; }); if (still) draw(); });
    if (!still) { cv.addEventListener("pointermove", move); cv.addEventListener("pointerleave", leave); cv.addEventListener("pointerup", (e) => e.pointerType !== "mouse" && leave()); }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <canvas ref={canvas} className="ts-lens" role="img" aria-label={`Tools Om has worked with: ${ALL.map((t) => t.name).join(", ")}.`} />;
}
