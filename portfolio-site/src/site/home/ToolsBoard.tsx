import { useEffect, useRef, useState } from "react";
import { createQuad, fit, prefersReduced, rgb, useRevive } from "./gl";
import { ALL } from "./toolList";
import type { Tool } from "../data/tools";

// A dark wall of light dots that draws Om's tools. A wave of colour crosses it, every dot swells as the wave
// passes, and behind it the same dots have become the next set. Clicking sends a wave from that spot.
const HOLD = 2.3;      // seconds a set stays
const SPEED = 900;     // px per second
const SWELL = 0.62;    // seconds each dot takes to change
const GRID = 44;       // dots across one logo's cell

const FRAG = `precision highp float;
uniform vec2 uSize; uniform float uDpr; uniform float uPitch; uniform vec2 uGrid; uniform vec2 uOff; uniform float uTime;
uniform vec2 uFrom; uniform float uT; uniform vec3 uAim; uniform sampler2D uA; uniform sampler2D uB;
vec3 spectrum(float h){
  h = fract(h) * 4.0;
  vec3 a = vec3(0.0, 0.38, 1.0), b = vec3(1.0, 0.04, 0.54), c = vec3(1.0, 0.36, 0.0), d = vec3(1.0, 0.86, 0.0);
  return h < 1.0 ? mix(a, b, h) : h < 2.0 ? mix(b, c, h - 1.0) : h < 3.0 ? mix(c, d, h - 2.0) : mix(d, a, h - 3.0);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr - uOff;
  vec2 id = floor(p / uPitch);
  vec2 c = (id + 0.5) * uPitch;
  vec2 uv = (id + 0.5) / uGrid;
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec4 a = texture2D(uA, uv) * vec4(1.0, 1.0, 1.0, inside), b = texture2D(uB, uv) * vec4(1.0, 1.0, 1.0, inside);
  float d = distance(c, uFrom);
  float k = clamp((uT - d / ${SPEED}.0) / ${SWELL}, 0.0, 1.0);
  vec4 now = k < 0.5 ? a : b;
  float swell = exp(-pow((k - 0.5) / 0.17, 2.0)) * step(0.001, k) * step(k, 0.999);
  float idle = 0.5 + 0.5 * sin(c.x * 0.011 + c.y * 0.017 + sin(c.y * 0.009 - uTime * 0.5) * 2.0 - uTime * 0.9);
  float aim = uAim.z * exp(-dot(c - uAim.xy, c - uAim.xy) / 9000.0);
  float lit = sqrt(now.a);
  float r = 0.10 + 0.05 * idle + 0.10 * aim;
  r = mix(r, 0.44 + 0.05 * aim, lit);
  r = mix(r, 0.5, swell);
  vec3 hue = spectrum(d / 1500.0 - uTime * 0.05);
  vec3 dim = mix(vec3(0.20 + 0.10 * idle), hue, aim * 0.9);
  vec3 col = mix(dim, now.rgb, smoothstep(0.05, 0.3, now.a));
  col = mix(col, hue, swell);
  float px = 0.75 / (uDpr * uPitch);
  float m = smoothstep(r + px, r - px, distance(p, c) / uPitch);
  gl_FragColor = vec4(mix(vec3(0.043), col, m), 1.0);
}`;

/** The tool's own hue at full strength, since these are lights on black. Greys and blacks become white. */
function glow(t: Tool) {
  const [r, g, b] = rgb(t.bg);
  const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)];
  if (hi - lo < 0.18) return "#ffffff";
  const h = hi === r ? ((g - b) / (hi - lo) + 6) % 6 : hi === g ? (b - r) / (hi - lo) + 2 : (r - g) / (hi - lo) + 4;
  // Blues and violets look darker than other hues, so they start lighter.
  return `hsl(${Math.round(h * 60)} 100% ${h > 3.4 && h < 4.9 ? 62 : 54}%)`;
}

const LOGOS = ALL.filter((t) => t.d);
const NAMES = ALL.filter((t) => !t.d);

/** Every set of tools for this board. Logos fill the cells; tools with no logo are written out, larger. */
function plan(across: number, down: number) {
  const wide = Math.max(1, Math.floor(across / 2));
  const cut = (list: Tool[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => Array.from({ length: n }, (_, j) => list[(i * n + j) % list.length]));
  const [logos, names] = [cut(LOGOS, across * down), cut(NAMES, wide * down)];
  const every = Math.max(1, Math.floor(logos.length / names.length));
  const sets: { tools: Tool[]; across: number }[] = [];
  logos.forEach((tools, i) => {
    sets.push({ tools, across });
    if ((i + 1) % every === 0 && names.length) sets.push({ tools: names.shift()!, across: wide });
  });
  names.forEach((tools) => sets.push({ tools, across: wide }));
  return sets;
}

export default function ToolsBoard() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const run = useRef(true);
  const [running, setRunning] = useState(true);
  const life = useRevive(canvas);

  useEffect(() => {
    const cv = canvas.current!;
    const q = createQuad(cv, FRAG);
    if (!q) return;
    const { gl } = q;
    const still = prefersReduced();
    const pen = document.createElement("canvas");
    const g = pen.getContext("2d", { willReadFrequently: true })!;
    const tex = [0, 1].map((unit) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    });
    let sets: ReturnType<typeof plan> = [];
    let [W, H, dpr, pitch, cols, rows, across, down] = [0, 0, 1, 6, 0, 0, 0, 0];
    let [at, t, held, time, last, raf] = [0, 99, 0, 0, 0, 0];
    const from = { x: 0, y: 0 };
    const aim = { x: 0, y: 0, on: 0, to: 0 };

    /** Draw one set at one pixel per dot, so a pixel's coverage is that dot's size. */
    const load = (unit: number, n: number) => {
      const set = sets[n % sets.length];
      pen.width = cols; pen.height = rows;
      const [cw, ch] = [cols / set.across, rows / down];
      set.tools.forEach((tool, i) => {
        const [x, y] = [Math.round((i % set.across + 0.5) * cw), Math.round((Math.floor(i / set.across) + 0.5) * ch)];
        g.fillStyle = glow(tool);
        g.save();
        g.translate(x, y);
        if (tool.d) {
          const [vx, vy, vw, vh] = (tool.vb ?? "0 0 24 24").split(" ").map(Number);
          const s = (Math.min(cw, ch) * 0.72) / Math.max(vw, vh);
          g.scale(s, s);
          g.translate(-vx - vw / 2, -vy - vh / 2);
          for (const d of tool.d) g.fill(new Path2D(d), "evenodd");
        } else {
          let lines = [tool.name];
          let size = 28;
          const fits = () => { g.font = `${size}px WIN95FA, monospace`; return Math.max(...lines.map((l) => g.measureText(l).width)) < cw * 0.9; };
          if (!fits() && tool.name.includes(" ")) { const w = tool.name.split(" "); const m = Math.ceil(w.length / 2); lines = [w.slice(0, m).join(" "), w.slice(m).join(" ")]; size = 20; }
          while (!fits() && size > 9) size--;
          g.textAlign = "center"; g.textBaseline = "middle";
          lines.forEach((l, j) => g.fillText(l, 0, Math.round((j - (lines.length - 1) / 2) * size * 0.95)));
        }
        g.restore();
      });
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex[unit]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pen);
    };
    const units = () => { gl.uniform1i(gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram, "uB"), 1); };
    const paint = () => {
      if (!cols || gl.isContextLost()) return;
      q.set("uSize", W, H); q.set("uDpr", dpr); q.set("uPitch", pitch); q.set("uGrid", cols, rows);
      q.set("uOff", (W - cols * pitch) / 2, (H - rows * pitch) / 2);
      q.set("uTime", time); q.set("uFrom", from.x, from.y); q.set("uT", t); q.set("uAim", aim.x, aim.y, aim.on);
      q.draw();
    };
    const busy = () => t < Math.hypot(W, H) / SPEED + SWELL;
    const next = (x: number, y: number) => {
      if (busy() && !still) return;
      load(0, at);
      at = (at + 1) % sets.length;
      load(1, at);
      from.x = x; from.y = y;
      t = still ? 99 : 0;
      held = 0;
      if (still) paint();
    };
    const resize = () => {
      [W, H, dpr] = fit(cv);
      if (!W || !H) return;
      const phone = W < 700;
      pitch = phone ? W / (GRID * 2) : H / (GRID * 2);
      cols = Math.floor(W / pitch); rows = Math.floor(H / pitch);
      const [a, d] = [Math.max(2, Math.round(cols / GRID)), Math.max(2, Math.round(rows / GRID))];
      if (a !== across || d !== down) { [across, down] = [a, d]; sets = plan(a, d); at = 0; }
      load(0, at); load(1, at);
      t = 99;
      paint();
    };
    // Waves arrive from a different corner each time.
    const corners = [[0, 1], [1, 0], [0.5, 1.1], [1, 1], [0, 0]];
    let turn = 0;
    const tick = (ms: number) => {
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      time += dt;
      if (busy()) t += dt; else if (run.current) held += dt;
      aim.on += (aim.to - aim.on) * (1 - Math.exp(-dt * 7));
      if (held > HOLD) { const [x, y] = corners[turn++ % corners.length]; next(x * W, y * H); }
      paint();
      raf = requestAnimationFrame(tick);
    };
    units();
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    let gone = false;
    void document.fonts.load("20px WIN95FA").then(() => { if (!gone) resize(); });
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(cv);
    const spot = (e: MouseEvent): [number, number] => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { [aim.x, aim.y] = spot(e); aim.to = 1; } };
    const leave = () => { aim.to = 0; };
    const click = (e: MouseEvent) => next(...spot(e));
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerleave", leave);
    cv.addEventListener("click", click);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
      cv.removeEventListener("click", click);
      tex.forEach((x) => gl.deleteTexture(x));
      q.dispose();
    };
  }, [life]);

  return (
    <div className="ts-board">
      <canvas key={life} ref={canvas} role="img" aria-label={`Tools Om has worked with: ${ALL.map((t) => t.name).join(", ")}.`} />
      <button type="button" className="field-run" aria-label={running ? "Pause the tools" : "Play the tools"} onClick={() => { run.current = !running; setRunning(!running); }}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d={running ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2l10 6-10 6z"} /></svg>
      </button>
    </div>
  );
}
