import { useEffect, useRef } from "react";
import { createQuad, fit, prefersReduced, type Quad } from "./gl";

// A capsule of moving light behind Om's name. It arrives as a dot, stretches across the screen, holds, and
// gathers into a dot on the other side, then comes back. Letters turn white wherever it passes.
// The pill and the white letters are drawn together in one shader, on top of the ordinary black heading.
const [REACH, HOLD, GATHER, REST] = [1.15, 4.6, 1, 0.75];
const PASS = REACH + HOLD + GATHER + REST;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform float uTime; uniform vec4 uPill; uniform float uFull; uniform vec2 uAim; uniform float uHeat;
uniform sampler2D uTex;
float cap(vec2 p, float l, float r, float h) { p.x -= clamp(p.x, l + h, max(l + h, r - h)); return length(p) - h; }
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 q = vec2(p.x, p.y - uPill.w);
  float h = uPill.z;
  // The skin swells a little toward the pointer.
  float near = exp(-pow((p.x - uAim.x) / 150.0, 2.0)) * uAim.y;
  float d = cap(q, uPill.x, uPill.y, h) - near * 9.0;
  float a = 1.0 - smoothstep(-0.7, 0.7, d);
  if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec2 u = q / uFull;
  float deep = clamp(-d / uFull, 0.0, 1.0);
  // Silk: the field folded over itself a few times.
  vec2 w = vec2(u.x * 0.62 - uTime * 0.16, u.y * 0.9);
  for (int i = 0; i < 4; i++) {
    float n = float(i) + 1.0;
    w += 0.42 / n * sin(w.yx * n * vec2(1.5, 1.9) + uTime * vec2(0.42, 0.31) + n * vec2(1.7, 2.9));
  }
  float s = 0.5 + 0.5 * sin(w.x * 2.6 + w.y * 1.8);
  float crease = pow(0.5 + 0.5 * sin(w.x * 5.2 - w.y * 3.0), 7.0);
  vec3 col = mix(vec3(0.02, 0.03, 0.30), vec3(0.0, 0.30, 0.98), smoothstep(0.05, 0.75, s));
  col = mix(col, vec3(0.24, 0.0, 0.92), smoothstep(0.55, 1.0, 0.5 + 0.5 * sin(w.y * 2.4 - w.x)) * 0.75);
  col += crease * vec3(0.10, 0.30, 0.42) * 0.8;
  // Heat gathers at the two ends, where there are no letters while it rests.
  float end = min(p.x - uPill.x, uPill.y - p.x) / uFull;
  float heat = exp(-max(end - 0.05, 0.0) * uHeat) + 0.05 * (s - 0.5);
  vec3 hot = mix(vec3(1.0, 0.05, 0.50), vec3(1.0, 0.36, 0.0), smoothstep(0.5, 0.78, heat));
  hot = mix(hot, vec3(1.0, 0.84, 0.0), smoothstep(0.78, 1.0, heat));
  col = mix(col, hot, smoothstep(0.2, 0.6, heat));
  // The same dots as the cards, thickening toward the bottom.
  vec2 g = mod(p, 9.0) - 4.5;
  float grow = smoothstep(0.1, 1.0, u.y) * 3.1;
  col = mix(col, vec3(0.02, 0.02, 0.05), (1.0 - smoothstep(grow - 0.6, grow + 0.6, length(g))) * step(0.3, grow) * 0.85);
  // Glass: a bright lip on top, shade below.
  float rim = 1.0 - smoothstep(0.0, 0.075, deep);
  col += rim * (0.42 * smoothstep(0.1, -1.0, u.y) - 0.16 * smoothstep(0.0, 1.0, u.y));
  col += exp(-pow((u.y + 0.66) / 0.10, 2.0)) * 0.13 * smoothstep(0.0, 0.3, end);
  col = mix(clamp(col, 0.0, 1.0), vec3(1.0), texture2D(uTex, p / uRes).a);
  gl_FragColor = vec4(col * a, a);
}`;

const inOut = (x: number) => (x < 0.5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2);
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** A small overshoot, for the ends landing. */
const land = (x: number) => { const k = clamp(x); return 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };

/** Left end, right end and half height at a moment, each as a share: 0 is the dot, 1 the full pill. */
function shape(t: number) {
  const pass = Math.floor(t / PASS);
  const u = t - pass * PASS;
  const lead = inOut(clamp(u / REACH));
  const tail = inOut(clamp((u - REACH - HOLD) / GATHER));
  const [far, close] = [lead, tail]; // The front end travels first; the back end follows after the hold.
  const back = pass % 2 === 1;
  const born = pass === 0 ? land(u / 0.45) : 1;
  const fat = Math.sin((Math.PI / 2) * clamp(u / (REACH * 0.95))) * (1 - inOut(clamp((u - REACH - HOLD) / GATHER)));
  return { l: back ? 1 - far : close, r: back ? 1 - close : far, fat: clamp(fat), born };
}

export default function NamePill() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const name = cv.parentElement!.querySelector("h1")!;
    const still = prefersReduced();
    const quad: Quad | null = createQuad(cv, FRAG);
    if (!quad) return;
    const { gl } = quad;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    let [raf, dead, last, t, W, mid, full, reach, warm] = [0, false, 0, 0, 1, 0, 80, 1, 0];
    const aim = { x: -999, on: 0, to: 0 };

    /** The heading's own letters, in the same places, as a picture. */
    const letters = (w: number, h: number, dpr: number) => {
      const c = document.createElement("canvas");
      [c.width, c.height] = [Math.round(w * dpr), Math.round(h * dpr)];
      const g = c.getContext("2d")!;
      g.scale(dpr, dpr);
      g.fillStyle = "#fff";
      const css = getComputedStyle(name);
      g.font = `italic 400 ${css.fontSize} "Instrument Serif"`;
      const rise = g.measureText("O").fontBoundingBoxAscent;
      const base = cv.getBoundingClientRect();
      // The heading may still be sliding in; measure from where it will rest.
      const slide = name.getBoundingClientRect().top - base.top - (name.offsetTop - cv.offsetTop);
      const walk = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const text = walk.currentNode.textContent!.trim();
        if (!text) continue;
        const range = document.createRange();
        range.selectNodeContents(walk.currentNode);
        const box = range.getBoundingClientRect();
        g.fillText(text, box.left - base.left, box.top - base.top - slide + rise);
      }
      return c;
    };
    const draw = () => {
      const s = shape(t);
      const dot = Math.min(26, full * 0.34);
      const h = (dot + (full - dot) * s.fat) * s.born;
      const [a, b] = [(W - reach) / 2, (W + reach) / 2];
      const span = reach - dot * 2;
      const breathe = Math.sin(t * 1.3) * 4 * s.fat;
      quad.set("uTime", warm);
      gl.uniform4f(gl.getUniformLocation(gl.getParameter(gl.CURRENT_PROGRAM) as WebGLProgram, "uPill"), a + span * s.l - breathe, Math.max(a + span * s.l + h * 2, b - span * (1 - s.r) + breathe), h, mid);
      quad.set("uAim", aim.x, aim.on);
      quad.draw();
    };
    const build = () => {
      if (!cv.clientWidth) return;
      const [w, h, dpr] = fit(cv);
      W = w;
      mid = name.offsetTop - cv.offsetTop + name.offsetHeight / 2;
      full = Math.min(name.offsetHeight / 2 + (w < 700 ? 12 : 20), mid - 6);
      reach = Math.min(w - (w < 700 ? 12 : 56), 1240);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, letters(w, h, dpr));
      quad.set("uRes", w, h);
      quad.set("uDpr", dpr);
      quad.set("uFull", full);
      quad.set("uHeat", w < 700 ? 4.4 : 1.55); // Phones have letters close to the ends.
      draw();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      t += dt;
      warm += dt;
      aim.on += (aim.to - aim.on) * Math.min(1, dt * 7);
      draw();
      raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(build);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e?.isIntersecting && !still) raf = requestAnimationFrame(tick);
    });
    let wait = 0;
    void document.fonts.load('italic 100px "Instrument Serif"', "Om M Doddamani").then(() => {
      if (dead) return;
      if (still) [t, warm] = [REACH + 1, 5];
      // The name is read first; then the dot drops in.
      wait = window.setTimeout(() => { ro.observe(cv); io.observe(cv); }, still ? 0 : 650);
    });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = cv.getBoundingClientRect();
      aim.x = e.clientX - b.left;
      aim.to = e.clientY > b.top && e.clientY < b.top + mid + full + 20 ? 1 : 0;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      dead = true;
      window.clearTimeout(wait);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      quad.dispose();
    };
  }, []);
  return <canvas ref={ref} className="hero-pill" aria-hidden="true" />;
}
