import { useEffect, useRef, useState, type CSSProperties } from "react";
import { TOOLS, type Tool } from "../data/tools";
import { useProgress } from "../pages/useSeen";
import { prefersReduced } from "./gl";
import { Px } from "./Heading";

// One scroll, three beats: tuning an emulator before AI, the wall of tools that followed,
// and a new tool arriving that already has something in common with the old ones.
const BEATS = [
  { head: <>Before AI, I was tuning <Px>BlueStacks.</Px></>, body: "It was for Free Fire. I watched YouTube videos, then configured and calibrated the emulator’s settings myself." },
  { head: <>Then I kept <Px>trying tools.</Px></>, body: "I’ve been doing it for years. That’s how I built my technical intuition." },
  { head: <>So the next one <Px>feels familiar.</Px></>, body: "When a new tool comes out, most of it is something I’ve already met." },
];
/** Scroll position where each beat begins. */
const [TILE, GROW, NEXT] = [0.36, 0.42, 0.76];

const DIALS = [
  { name: "CPU cores", min: 1, max: 8, step: 1, from: 1, to: 4, unit: "" },
  { name: "Memory", min: 1, max: 8, step: 1, from: 8, to: 4, unit: " GB" },
  { name: "Frame rate", min: 30, max: 120, step: 5, from: 120, to: 60, unit: " fps" },
  { name: "Pixel density", min: 160, max: 320, step: 10, from: 320, to: 240, unit: " dpi" },
];

const FIRST: Tool = { name: "BlueStacks", bg: "#0062ff", ink: "#ffffff" };
/** Step through the list so neighbours differ in kind and colour. */
const MIXED = [FIRST, ...TOOLS.map((_, i) => TOOLS[(i * 37) % TOOLS.length])];
const FAMILIAR = ["Claude Code", "VS Code", "Git", "React", "Postman", "Docker"].map((n) => MIXED.findIndex((t) => t.name === n));
const COUNT = MIXED.length + 1; // One place is kept for the next tool.
const ASPECT = 72 / 112;

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const seg = (v: number, a: number, b: number) => ease(cl((v - a) / (b - a)));
const noise = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** Where each dial stands at a scroll position: one after another, each overshoots a little and settles. */
const autoDial = (i: number, p: number) => {
  const d = DIALS[i];
  const k = cl((p / TILE - 0.08 - i * 0.18) / 0.3);
  const v = lerp(d.from, d.to, 1 - (1 - k) ** 3 * Math.cos(k * 7));
  return cl(Math.round(v / d.step) * d.step, d.min, d.max);
};

function drawTile(g: CanvasRenderingContext2D, t: Tool, w: number, h: number) {
  g.fillStyle = t.bg;
  g.beginPath();
  g.roundRect(0, 0, w, h, w * 0.19);
  g.fill();
  g.fillStyle = t.ink;
  if (t.d && t.vb) {
    const [x, y, vw, vh] = t.vb.split(" ").map(Number);
    const k = (w * 0.5) / Math.max(vw, vh);
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(k, k);
    g.translate(-x - vw / 2, -y - vh / 2);
    for (const d of t.d) g.fill(new Path2D(d), "evenodd");
    g.restore();
  } else {
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(-Math.PI / 2);
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `500 ${w * 0.25}px "Inter Variable", sans-serif`;
    const wide = g.measureText(t.name).width;
    const k = Math.min(1, (h * 0.86) / wide);
    g.scale(k, k);
    g.fillText(t.name, 0, 0);
    g.restore();
  }
}

/** The largest tall tiles that fit every tool in the space, listed from the middle outwards. */
function wall(W: number, H: number) {
  let best = { h: 0, rows: 1, cols: 1 };
  for (let rows = 3; rows < 20; rows++) {
    const cols = Math.ceil(COUNT / rows);
    const h = Math.min(H / rows, W / cols / (ASPECT + 0.09));
    if (h > best.h) best = { h, rows, cols };
  }
  const { rows, cols } = best;
  const ph = best.h;
  const h = ph * 0.91;
  const w = h * ASPECT;
  const pw = Math.min(W / cols, w + ph * 0.09);
  const cells = Array.from({ length: rows * cols }, (_, i) => {
    const x = (i % cols) - (cols - 1) / 2;
    const y = Math.floor(i / cols) - (rows - 1) / 2;
    return { x: x * pw, y: y * ph, d: Math.hypot(x * pw, y * ph * 1.3) };
  }).sort((a, b) => a.d - b.d).slice(0, COUNT);
  return { cells, w, h, far: cells[cells.length - 1].d };
}
/** Leaves room at the sides for the frame-time line. */
const panelHeight = (W: number, H: number) => Math.min(H - 8, 500, (W - 110) / ASPECT);
/** The next tool lands close to the middle. */
const NEW_AT = 5;
const cellOf = (i: number) => (i < NEW_AT ? i : i + 1);

export default function ToolsStory() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [still] = useState(prefersReduced);
  const goal = useRef(0);
  const mine = useRef<(number | null)[]>(DIALS.map(() => null));
  const [dials, setDials] = useState(() => DIALS.map((_, i) => autoDial(i, 0)));
  const now = useRef(dials);
  const [beat, setBeat] = useState(0);
  const sync = (p: number) => {
    const next = DIALS.map((_, i) => mine.current[i] ?? autoDial(i, p));
    if (next.some((v, i) => v !== now.current[i])) { now.current = next; setDials(next); }
  };
  useProgress(root, (v) => { goal.current = v; });

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    let [raf, W, H, dpr, last, p, rough] = [0, 0, 0, 1, 0, still ? 1 : goal.current, 1];
    let lay = wall(1000, 500);
    let sprites: HTMLCanvasElement[] = [];
    const pointer = { x: -1e4, y: -1e4 };
    const swell = MIXED.map(() => 0);

    const build = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      [W, H] = [cv.clientWidth, cv.clientHeight];
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      lay = wall(W, H);
      const s = dpr * 1.35;
      sprites = MIXED.map((t) => {
        const c = document.createElement("canvas");
        c.width = Math.ceil(lay.w * s);
        c.height = Math.ceil(lay.h * s);
        drawTile(c.getContext("2d")!, t, c.width, c.height);
        return c;
      });
      const ph = panelHeight(W, H);
      panel.current?.style.setProperty("--ph", `${ph}px`);
    };

    const draw = (time: number, dt: number) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      const ph = panelHeight(W, H);
      const grow = seg(p, TILE, GROW + 0.2);
      const z = Math.exp(lerp(Math.log(ph / lay.h), 0, grow));
      const [cx, cy] = [W / 2, H / 2];

      // Frame times: rough going in, and only as smooth coming out as the settings allow.
      const show = 1 - seg(p, TILE - 0.03, TILE + 0.05);
      if (show > 0) {
        const off = DIALS.reduce((s, d, i) => s + Math.abs(now.current[i] - d.to) / Math.max(d.to - d.min, d.max - d.to), 0) / DIALS.length;
        rough += (Math.min(1, off * 1.25) - rough) * (1 - Math.exp(-dt * 5));
        const half = (ph * ASPECT) / 2;
        const trace = (x0: number, x1: number, amp: number, color: string) => {
          g.strokeStyle = color;
          g.lineWidth = 3;
          g.lineJoin = "round";
          g.beginPath();
          const step = 9;
          const slide = time * 90;
          for (let n = Math.floor((x0 - slide) / step); n * step + slide < x1 + step; n++) {
            const v = (noise(n) - 0.5) * 0.7 + (noise(n + 0.5) > 0.86 ? (noise(n * 3) - 0.5) * 2.2 : 0);
            g.lineTo(n * step + slide, cy + v * amp * H * 0.34 + Math.sin(n * 0.16) * 3);
          }
          g.stroke();
        };
        g.globalAlpha = show;
        g.save(); g.beginPath(); g.rect(0, 0, cx - half, H); g.clip(); trace(0, cx - half, 1, "#131313"); g.restore();
        g.save(); g.beginPath(); g.rect(cx + half, 0, W, H); g.clip(); trace(cx + half, W, rough, rough < 0.06 ? "#0062ff" : "#131313"); g.restore();
        g.globalAlpha = 1;
      }

      if (grow > 0) {
        const c0 = lay.cells[0];
        const [ox, oy] = [cx + c0.x * grow, cy + c0.y * grow];
        const next = seg(p, NEXT, NEXT + 0.08);
        const land = seg(p, NEXT + 0.07, NEXT + 0.15);
        const place = (i: number): [number, number] => { const c = lay.cells[i]; return [ox + (c.x - c0.x) * z, oy + (c.y - c0.y) * z]; };
        let hot = -1;
        if (grow > 0.98) MIXED.forEach((_, i) => { const [x, y] = place(cellOf(i)); if (Math.abs(pointer.x - x) < lay.w * 0.55 && Math.abs(pointer.y - y) < lay.h * 0.55) hot = i; });
        const tile = (i: number) => {
          const c = lay.cells[cellOf(i)];
          const [x, y] = place(cellOf(i));
          const s = i === 0 ? 1 : ease(cl((grow * 1.5 - 0.5 * (c.d / lay.far) - 0.12) / 0.4));
          if (s <= 0) return;
          const near = grow > 0.98 ? Math.exp(-(((pointer.x - x) ** 2 + (pointer.y - y) ** 2) / (lay.h * 1.1) ** 2)) : 0;
          swell[i] += (near * 0.2 + (i === hot ? 0.16 : 0) - swell[i]) * (1 - Math.exp(-dt * 12));
          const k = s * z * (1 + swell[i]);
          const known = FAMILIAR.includes(i);
          g.globalAlpha = (i === 0 ? seg(p, TILE, TILE + 0.045) : 1) * (known || i === hot ? 1 : 1 - next * 0.86);
          if (i === 0 && z > 1.4) { g.save(); g.translate(x - (lay.w * k) / 2, y - (lay.h * k) / 2); drawTile(g, FIRST, lay.w * k, lay.h * k); g.restore(); }
          else g.drawImage(sprites[i], x - (lay.w * k) / 2, y - (lay.h * k) / 2, lay.w * k, lay.h * k);
          g.globalAlpha = 1;
        };
        MIXED.forEach((_, i) => { if (i !== hot && !FAMILIAR.includes(i)) tile(i); });

        // The next tool, and the ones it reminds me of.
        const [nx, ny] = place(NEW_AT);
        if (next > 0) {
          g.strokeStyle = "#0062ff";
          g.lineWidth = 3;
          FAMILIAR.forEach((i, n) => {
            const [x, y] = place(cellOf(i));
            const k = seg(p, NEXT + 0.05 + n * 0.008, NEXT + 0.13 + n * 0.008);
            if (k) { g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, nx, k), lerp(y, ny, k)); g.stroke(); }
          });
        }
        FAMILIAR.forEach((i) => { if (i !== hot) tile(i); });
        if (grow > 0.9) {
          const k = 1 + 0.45 * land;
          const [w, h] = [lay.w * k, lay.h * k];
          g.globalAlpha = cl((grow - 0.9) * 10);
          g.beginPath();
          g.roundRect(nx - w / 2, ny - h / 2, w, h, w * 0.19);
          g.fillStyle = "#fdfcfc";
          g.fill();
          if (land > 0) { g.save(); g.clip(); g.fillStyle = "#0062ff"; g.fillRect(nx - w / 2, ny + h / 2 - h * land, w, h); g.restore(); }
          g.strokeStyle = "#0062ff";
          g.lineWidth = 2;
          g.setLineDash(land < 1 ? [5, 5] : []);
          g.stroke();
          g.setLineDash([]);
          g.strokeStyle = land > 0.5 ? "#fff" : "#0062ff";
          g.lineWidth = Math.max(2.5, w * 0.06);
          g.beginPath(); g.moveTo(nx - w * 0.17, ny); g.lineTo(nx + w * 0.17, ny); g.moveTo(nx, ny - w * 0.17); g.lineTo(nx, ny + w * 0.17); g.stroke();
          g.globalAlpha = 1;
        }
        if (hot >= 0) {
          tile(hot);
          const [x, y] = place(cellOf(hot));
          g.font = '500 14px "Inter Variable", sans-serif';
          g.textAlign = "center";
          g.textBaseline = "middle";
          const w = g.measureText(MIXED[hot].name).width + 22;
          const lx = cl(x, w / 2 + 2, W - w / 2 - 2);
          const down = y + lay.h * 0.7 + 32 < H;
          const ly = down ? y + lay.h * 0.7 + 16 : y - lay.h * 0.7 - 16;
          g.fillStyle = "#131313";
          g.beginPath(); g.roundRect(lx - w / 2, ly - 15, w, 30, 15); g.fill();
          g.fillStyle = "#fff";
          g.fillText(MIXED[hot].name, lx, ly + 1);
        }
      }
      const el = panel.current;
      if (el) { const gone = seg(p, TILE, TILE + 0.05); el.style.opacity = String(1 - gone); el.style.visibility = gone > 0.99 ? "hidden" : "visible"; }
    };

    const tick = (t: number) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      p += (goal.current - p) * (1 - Math.exp(-dt * 7));
      if (p > TILE + 0.06) mine.current = DIALS.map(() => null);
      sync(p);
      setBeat(p < GROW ? 0 : p < NEXT ? 1 : 2);
      draw(t / 1000, dt);
      raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(() => { build(); draw(performance.now() / 1000, 0.05); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e?.isIntersecting && !still) raf = requestAnimationFrame(tick);
    });
    io.observe(cv);
    void document.fonts.ready.then(() => { if (W) { build(); if (still) draw(0, 0.05); } });
    const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); [pointer.x, pointer.y] = [e.clientX - b.left, e.clientY - b.top]; };
    const leave = () => { [pointer.x, pointer.y] = [-1e4, -1e4]; };
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
    };
  }, [still]);

  const tune = (i: number, v: number) => { mine.current[i] = v; sync(goal.current); };
  return (
    <div ref={root} className={`ts ${still ? "is-still" : ""}`}>
      <div className="ts-pin">
        <p className="kicker"><span aria-hidden="true">[ 02 ]</span> Tools</p>
        <h2 id="heading-tools" className="sr-only">Before AI, I was tuning BlueStacks. Then I kept trying tools. So the next one feels familiar.</h2>
        {(still ? BEATS : [BEATS[beat]]).map((b, i) => (
          <div className="ts-text" key={still ? i : beat}>
            <p className="display" aria-hidden="true"><span>{b.head}</span></p>
            <p className="ts-body"><span>{b.body}</span></p>
          </div>
        ))}
        <div className="ts-stage">
          <canvas ref={canvas} role="img" aria-label={`A wall of tools I have worked with: ${TOOLS.map((t) => t.name).join(", ")}.`} />
          {still ? null : (
            <div ref={panel} className="ts-panel" role="group" aria-label="Emulator settings you can try">
              <p>Emulator settings</p>
              {DIALS.map((d, i) => (
                <label key={d.name}>
                  <span>{d.name}</span>
                  <output>{dials[i]}{d.unit}</output>
                  <input type="range" min={d.min} max={d.max} step={d.step} value={dials[i]} onChange={(e) => tune(i, Number(e.target.value))} style={{ "--v": (dials[i] - d.min) / (d.max - d.min) } as CSSProperties} />
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
