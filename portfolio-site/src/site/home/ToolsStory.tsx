import { useEffect, useRef, useState } from "react";
import pixels from "../assets/om-pixels.png";
import { TOOLS, type Tool } from "../data/tools";
import { cl, cos, exp, floor, hypot, io, lerp, max, min, range, seeded, sin, T } from "../pages/draw";
import { useProgress } from "../pages/useSeen";
import { prefersReduced } from "./gl";
import { Px } from "./Heading";

// One scroll, three beats. BlueStacks is calibrated like a combination lock; it opens and every tool since pours
// out and builds a portrait of Om, one tool per pixel; then the next tool drops into the place left for it.
const BEATS = [
  { head: <>Before AI, I was tuning <Px>BlueStacks.</Px></>, body: "It was for Free Fire. I watched YouTube videos, then configured and calibrated the emulator’s settings myself." },
  { head: <>Then I kept <Px>trying tools.</Px></>, body: "I’ve been doing it for years. That’s how I built my technical intuition." },
  { head: <>So the next one <Px>feels familiar.</Px></>, body: "When a new tool comes out, most of it is something I’ve already met." },
];
/** Scroll positions: lock opens, portrait is whole, the next tool sets off. */
const [OPEN, WHOLE, NEXT] = [0.3, 0.72, 0.76];
const RINGS = [
  { name: "CPU cores", from: 2.2, turns: -1 },
  { name: "Memory", from: -2.6, turns: 1 },
  { name: "Frame rate", from: 1.5, turns: -1 },
  { name: "Pixel density", from: -1.9, turns: 1 },
];
const FIRST: Tool = { name: "BlueStacks", bg: "#0062ff", ink: "#ffffff" };
const ALL = [FIRST, ...TOOLS];
/** Portrait pixels per tile. */
const STEP = 2;
const TILE = 72;

interface Cell { x: number; y: number; rgb: string; tool: number; a: number; r: number; h: number; d: number; lift: number }

function sprite(t: Tool) {
  const c = document.createElement("canvas");
  c.width = c.height = TILE;
  const g = c.getContext("2d")!;
  g.fillStyle = t.bg;
  g.fillRect(0, 0, TILE, TILE);
  g.fillStyle = t.ink;
  g.translate(TILE / 2, TILE / 2);
  if (t.d && t.vb) {
    const [x, y, vw, vh] = t.vb.split(" ").map(Number);
    const k = (TILE * 0.6) / max(vw, vh);
    g.scale(k, k);
    g.translate(-x - vw / 2, -y - vh / 2);
    for (const d of t.d) g.fill(new Path2D(d), "evenodd");
  } else {
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `600 ${TILE * 0.34}px "Inter Variable", sans-serif`;
    const k = min(1, (TILE * 0.86) / g.measureText(t.name).width);
    g.scale(k, k);
    g.fillText(t.name, 0, 0);
  }
  return c;
}

/** Average the pixel portrait into tiles. The tile nearest his chest is kept for the next tool. */
function cells(im: HTMLImageElement) {
  const c = document.createElement("canvas");
  [c.width, c.height] = [im.width, im.height];
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, im.width, im.height).data;
  const [cols, rows] = [floor(im.width / STEP), floor(im.height / STEP)];
  const rnd = seeded(11);
  const out: Cell[] = [];
  range(rows).forEach((y) => range(cols).forEach((x) => {
    let [r, gr, b, n] = [0, 0, 0, 0];
    range(STEP * STEP).forEach((k) => {
      const i = ((y * STEP + floor(k / STEP)) * im.width + x * STEP + (k % STEP)) * 4;
      if (d[i + 3] > 127) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; n++; }
    });
    if (n < 2) return;
    const lift = (v: number) => Math.round(min(255, (v / n) * 1.22 + 4));
    out.push({ x: x + 0.5 - cols / 2, y: y + 0.5 - rows / 2, rgb: `rgb(${lift(r)},${lift(gr)},${lift(b)})`, tool: 1 + ((out.length * 37) % TOOLS.length), a: rnd() * T, r: rnd(), h: rnd(), d: 0, lift: 0 });
  }));
  const near = (x: number, y: number) => out.reduce((m, p, i) => (hypot(p.x - x, p.y - y) < hypot(out[m].x - x, out[m].y - y) ? i : m), 0);
  const [first, slot] = [near(0, -1), near(0.5, 20)];
  out[first].tool = 0;
  out.forEach((p) => { p.d = hypot(p.x - out[slot].x, p.y - out[slot].y); });
  return { out, first, slot, rows };
}

export default function ToolsStory() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [still] = useState(prefersReduced);
  const goal = useRef(0);
  const [beat, setBeat] = useState(0);
  useProgress(root, (v) => { goal.current = v; });

  useEffect(() => {
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    let [raf, W, H, dpr, last, p, dead] = [0, 0, 0, 1, 0, still ? 1 : goal.current, false];
    let art: ReturnType<typeof cells> | null = null;
    let sprites: HTMLCanvasElement[] = [];
    const pointer = { x: -1e4, y: -1e4 };
    const rnd = seeded(5);
    // Tools that never settle: they keep circling him.
    const ring = range(46).map((i) => ({ tool: 1 + ((i * 53 + 9) % TOOLS.length), a: (i / 46) * T + rnd() * 0.1, y: rnd() - 0.5, r: rnd() }));

    const label = (name: string, x: number, y: number) => {
      g.font = '500 14px "Inter Variable", sans-serif';
      g.textAlign = "center";
      g.textBaseline = "middle";
      const w = g.measureText(name).width + 22;
      const lx = cl(x, w / 2 + 2, W - w / 2 - 2);
      const ly = y > 44 ? y - 26 : y + 30;
      g.fillStyle = "#131313";
      g.beginPath(); g.roundRect(lx - w / 2, ly - 15, w, 30, 15); g.fill();
      g.fillStyle = "#fff";
      g.fillText(name, lx, ly + 1);
    };

    const lock = (time: number, gone: number) => {
      const [cx, cy] = [W / 2, H / 2];
      const R = min(H * 0.49, W * 0.47);
      const gap = R * 0.145;
      const out = 1 + gone * 0.7;
      g.globalAlpha = 1 - cl(gone * 2.4);
      g.lineCap = "butt";
      RINGS.forEach((ring, i) => {
        const k = cl((p / OPEN - 0.06 - i * 0.2) / 0.24);
        // Each dial overshoots a little, then clicks into place.
        const left = (1 - k) ** 3 * cos(k * 8);
        const a = -T / 4 + ring.from * left + ring.turns * left * 1.4 + (k < 1 ? sin(time * 1.3 + i * 2) * 0.05 * (1 - k) : 0);
        const set = k > 0.8;
        const r = (R - gap * 0.5 - (RINGS.length - 1 - i) * gap) * out;
        const size = cl(R * 0.052, 10, 15);
        g.font = `500 ${size}px "Inter Variable", sans-serif`;
        const open = (g.measureText(ring.name).width / 2 + size * 0.9) / r;
        g.strokeStyle = set ? "#0062ff" : "#131313";
        g.lineWidth = gap * 0.62;
        g.beginPath(); g.arc(cx, cy, r, a + open, a + T - open); g.stroke();
        // Calibration marks cut into the ring.
        g.strokeStyle = "#fdfcfc";
        g.lineWidth = 1.5;
        const marks = 36 + i * 12;
        g.beginPath();
        range(marks).forEach((m) => {
          const b = a + (m / marks) * T;
          if (min(m, marks - m) / marks * T < open + 0.04) return;
          const s = m % 6 ? 0.1 : 0.31;
          g.moveTo(cx + cos(b) * (r - gap * 0.31), cy + sin(b) * (r - gap * 0.31));
          g.lineTo(cx + cos(b) * (r - gap * 0.31 + gap * s), cy + sin(b) * (r - gap * 0.31 + gap * s));
        });
        g.stroke();
        g.save();
        g.translate(cx + cos(a) * r, cy + sin(a) * r);
        g.rotate(a + T / 4);
        g.textAlign = "center"; g.textBaseline = "middle";
        g.fillStyle = set ? "#0062ff" : "#131313";
        g.fillText(ring.name, 0, 1);
        g.restore();
      });
      g.globalAlpha = 1;
      return R - gap * 4.15;
    };

    const draw = (time: number, dt: number) => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (!art) return;
      const [cx, cy] = [W / 2, H / 2];
      const grow = cl((p - OPEN) / (WHOLE - OPEN));
      const gone = io(cl((p - OPEN) / 0.1));
      const cell = min((H - 4) / art.rows, W / 50);
      const R = min(H * 0.49, W * 0.47);
      const core = R * 0.4 * 1.36;
      if (gone < 1) lock(time, gone);
      const drop = io(cl((p - NEXT) / 0.1));
      const wave = cl((p - NEXT - 0.09) / 0.13) * 70;
      const whole = io(cl((grow - 0.86) / 0.14));
      const orbitX = min(W * 0.46, cell * 60);

      const orbit = (front: boolean) => ring.forEach((o) => {
        const a = o.a + time * 0.12 + p * 3;
        const z = sin(a);
        if (z > 0 !== front) return;
        const s = cell * (2.3 + o.r * 1.5) * (1 + z * 0.35) * (W < 700 ? 1.1 : 1) * whole;
        const aside = front ? cl((Math.abs(cos(a)) * orbitX * 0.93 - cell * 22) / (cell * 5)) : 1;
        if (s * aside < 1) return;
        const [x, y] = [cx + cos(a) * orbitX * (0.86 + o.r * 0.14), cy + H * 0.1 + z * H * 0.13 + o.y * H * 0.24];
        g.globalAlpha = front ? 1 : 0.55;
        g.drawImage(sprites[o.tool], x - (s * aside) / 2, y - (s * aside) / 2, s * aside, s * aside);
        g.globalAlpha = 1;
      });
      if (whole > 0) orbit(false);

      let hot: Cell | null = null;
      let best = cell * 0.9;
      const spinX = min(W * 0.55, H * 0.95);
      art.out.forEach((c, i) => {
        if (i === art!.slot || i === art!.first) return;
        const start = 0.05 + c.h * 0.3;
        const k = io(cl((grow - start) / 0.6));
        const born = cl((grow - c.h * 0.22) / 0.07);
        if (born <= 0) return;
        const [hx, hy] = [cx + c.x * cell, cy + c.y * cell];
        let [x, y, s] = [hx, hy, cell * 0.97];
        if (k < 1) {
          // On the way: a slanted whirl round the middle, larger as it nears the viewer.
          const a = c.a + grow * 7 + time * 0.25;
          const z = sin(a);
          const far = lerp(0.12, 0.45 + c.r * 0.6, io(cl(grow / 0.3)));
          const wx = cx + cos(a) * spinX * far;
          const wy = cy + z * H * 0.24 * far + (c.r - 0.5) * H * 0.4 * far;
          const ws = cell * (2.6 + z * 1.7 + c.r * 1.4);
          [x, y, s] = [lerp(wx, hx, k), lerp(wy, hy, k), lerp(ws, s, k)];
        }
        // Colours of the tools come back as the new one lands, spreading out from it.
        const flash = wave > 0 ? exp(-(((c.d - wave) / 6) ** 2)) : 0;
        const breeze = whole * 0.35 * exp(-(((c.x * 0.8 + c.y * 0.5 + 45 - ((time * 13) % 140)) / 3) ** 2));
        const dist = hypot(pointer.x - hx, pointer.y - hy);
        const touch = whole * exp(-((dist / (cell * 4.5)) ** 2));
        c.lift += (max(touch, flash, breeze) - c.lift) * (1 - exp(-dt * 12));
        if (whole > 0.9 && dist < best) { best = dist; hot = c; }
        s *= born * (1 + c.lift * 0.55);
        g.drawImage(sprites[c.tool], x - s / 2, y - s / 2, s, s);
        const tint = cl((k - 0.72) / 0.28) * 0.88 * (1 - c.lift);
        if (tint > 0.01) { g.globalAlpha = tint; g.fillStyle = c.rgb; g.fillRect(x - s / 2, y - s / 2, s, s); g.globalAlpha = 1; }
      });

      // BlueStacks starts as the lock's core and ends as one tile of him.
      const f = art.out[art.first];
      const fk = io(cl((grow - 0.15) / 0.6));
      const fs = lerp(core, cell * 0.97, fk);
      const [fx, fy] = [cx + f.x * cell * fk, cy + f.y * cell * fk];
      if (p < OPEN + 0.12 || fk < 1) {
        const pop = 1 + 0.14 * sin(Math.PI * cl((p - OPEN + 0.02) / 0.06));
        g.save();
        g.translate(fx, fy);
        g.fillStyle = "#0062ff";
        g.beginPath(); g.roundRect((-fs * pop) / 2, (-fs * pop) / 2, fs * pop, fs * pop, fs * lerp(0.2, 0.02, fk)); g.fill();
        g.fillStyle = "#fff";
        g.textAlign = "center"; g.textBaseline = "middle";
        g.font = `500 ${fs * 0.155}px "Inter Variable", sans-serif`;
        if (fs > 40) g.fillText("BlueStacks", 0, 0);
        g.restore();
      } else { g.fillStyle = f.rgb; g.fillRect(fx - fs / 2, fy - fs / 2, fs, fs); }

      // The place kept for the next tool, and the tool that takes it.
      const n = art.out[art.slot];
      const [nx, ny] = [cx + n.x * cell, cy + n.y * cell];
      if (whole > 0) {
        const s = cell * 4 * whole;
        g.fillStyle = "#fdfcfc";
        g.fillRect(nx - s / 2, ny - s / 2, s, s);
        if (drop < 1) {
          g.strokeStyle = "#0062ff"; g.lineWidth = 2; g.setLineDash([4, 4]); g.lineDashOffset = -time * 14;
          g.strokeRect(nx - s / 2 + 1, ny - s / 2 + 1, s - 2, s - 2);
          g.setLineDash([]);
        }
        if (drop > 0) {
          const S = lerp(cell * 16, s, drop);
          const [x, y] = [lerp(W * 0.86, nx, drop), lerp(-S, ny, drop) - sin(drop * Math.PI) * H * 0.06];
          g.save();
          g.translate(x, y);
          g.rotate((1 - drop) * 1.9);
          g.fillStyle = "#0062ff";
          g.fillRect(-S / 2, -S / 2, S, S);
          g.fillStyle = "#fff";
          g.fillRect(-S * 0.27, -S * 0.055, S * 0.54, S * 0.11);
          g.fillRect(-S * 0.055, -S * 0.27, S * 0.11, S * 0.54);
          g.restore();
        }
      }
      if (whole > 0) orbit(true);
      const h = hot as Cell | null;
      if (h) {
        const [x, y, s] = [cx + h.x * cell, cy + h.y * cell, max(38, cell * 4)];
        g.drawImage(sprites[h.tool], x - s / 2, y - s / 2, s, s);
        label(ALL[h.tool].name, x, y - s * 0.3);
      }
    };

    const size = () => {
      dpr = min(2, window.devicePixelRatio || 1);
      [W, H] = [cv.clientWidth, cv.clientHeight];
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      draw(performance.now() / 1000, 0.05);
    };
    const tick = (t: number) => {
      const dt = min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      p += (goal.current - p) * (1 - exp(-dt * 7));
      setBeat(p < OPEN + 0.03 ? 0 : p < NEXT ? 1 : 2);
      draw(t / 1000, dt);
      raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(size);
    const io2 = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e?.isIntersecting && !still) raf = requestAnimationFrame(tick);
    });
    const im = new Image();
    im.src = pixels;
    void Promise.all([im.decode(), document.fonts.ready]).then(() => {
      if (dead) return;
      sprites = ALL.map(sprite);
      art = cells(im);
      ro.observe(cv);
      io2.observe(cv);
    });
    const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); [pointer.x, pointer.y] = [e.clientX - b.left, e.clientY - b.top]; };
    const leave = () => { [pointer.x, pointer.y] = [-1e4, -1e4]; };
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerleave", leave);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io2.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
    };
  }, [still]);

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
          <canvas ref={canvas} role="img" aria-label={`A portrait of Om built from the tools he has worked with: ${TOOLS.map((t) => t.name).join(", ")}.`} />
        </div>
      </div>
    </div>
  );
}
