import { PILL_FOOT, pillHalf, pillWidth } from "./trishul";
import { useEffect, useRef, useState } from "react";
import pixels from "../assets/om-pixels.png";
import { fit, prefersReduced, useRevive } from "../home/gl";

// Om's portrait, alive. Every pixel of it is its own square. They rush in along a pill of moving light, build him,
// and stay. After that he only breathes, glints now and then, and stirs under the pointer.
const OPEN = 1.1;

const PILL = `
uniform vec2 uRes; uniform float uDpr; uniform vec4 uPill; uniform vec2 uAim; uniform float uNear;
float cap(vec2 p) {
  float h = uPill.w;
  vec2 q = vec2(p.x - clamp(p.x, uPill.x + h, max(uPill.x + h, uPill.y - h)), p.y - uPill.z);
  return length(q) - h - exp(-pow((p.x - uAim.x) / 170.0, 2.0)) * uNear * 10.0;
}`;
const QUAD = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";
const LIGHT = `
precision highp float; uniform float uTime, uRun, uRush, uFull; ${PILL}
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float d = cap(p), a = 1.0 - smoothstep(-0.7, 0.7, d);
  if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec2 u = vec2(p.x - 0.5 * uRes.x, p.y - uPill.z) / uFull;
  vec2 w = vec2(u.x * 0.8 + uRun * 0.0014, u.y * mix(1.0, 1.7, uRush));
  for (int i = 0; i < 4; i++) {
    float n = float(i) + 1.0;
    w += 0.42 / n * sin(w.yx * n * vec2(1.5, 1.9) + uTime * vec2(0.42, 0.31) + n * vec2(1.7, 2.9));
  }
  float s = 0.5 + 0.5 * sin(w.x * 2.6 + w.y * 1.8);
  vec3 col = mix(vec3(0.02, 0.03, 0.30), vec3(0.0, 0.34, 1.0), smoothstep(0.0, 0.7, s));
  col = mix(col, vec3(0.28, 0.0, 0.95), smoothstep(0.55, 1.0, 0.5 + 0.5 * sin(w.y * 2.4 - w.x)) * 0.75);
  col += pow(0.5 + 0.5 * sin(w.x * 5.2 - w.y * 3.0), 7.0) * vec3(0.08, 0.26, 0.36);
  float end = min(p.x - uPill.x, uPill.y - p.x) / uFull;
  float heat = exp(-max(end - 0.04, 0.0) * mix(2.6, 1.3, uRush));
  vec3 hot = mix(vec3(1.0, 0.05, 0.50), vec3(1.0, 0.36, 0.0), smoothstep(0.5, 0.78, heat));
  col = mix(col, mix(hot, vec3(1.0, 0.84, 0.0), smoothstep(0.78, 1.0, heat)), smoothstep(0.2, 0.6, heat));
  // Speed lines: every row runs at its own pace, longer and brighter in a rush.
  float row = floor(p.y / 7.0), h = hash(row);
  float len = mix(260.0, 760.0, h);
  float x = fract((p.x + uRun * (0.5 + h * 1.3)) / len + h * 9.0);
  float line = smoothstep(0.0, 0.02, x) * (1.0 - smoothstep(0.02, mix(0.12, 0.5, uRush), x)) * step(0.45, hash(row + 40.0));
  line *= smoothstep(3.4, 2.6, abs(mod(p.y, 7.0) - 3.5) + mix(2.0, 0.9, uRush));
  col += line * mix(0.22, 0.75, uRush) * mix(vec3(0.6, 0.85, 1.0), vec3(1.0, 0.75, 0.55), hash(row + 9.0));
  float deep = clamp(-d / uFull, 0.0, 1.0);
  col += (1.0 - smoothstep(0.0, 0.05, deep)) * (0.4 * smoothstep(0.1, -1.0, u.y) - 0.16 * smoothstep(0.0, 1.0, u.y));
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}`;
const DOTS_V = `
precision highp float;
attribute vec4 a; attribute vec3 c; uniform float uTime, uIn, uCell, uWave; uniform vec4 uBox; uniform vec2 uLook;
varying vec3 col; varying float loose; ${PILL}
void main() {
  vec2 g = a.xy; float r = a.z;
  float come = clamp(uIn * 1.75 - 0.75 * mix(g.x, r, 0.55), 0.0, 1.0);
  come = 1.0 - pow(1.0 - come, 4.0);
  loose = 1.0 - come;
  vec2 p = uBox.xy + g * uBox.zw;
  // Nose and glasses sit nearer than ears and shoulders, so he turns a little toward the pointer.
  float near = 1.0 - smoothstep(0.0, 0.62, length((g - vec2(0.5, 0.43)) * vec2(1.0, 1.1)));
  p += uLook * near * uBox.z * 0.05;
  p.y += sin(uTime * 1.5) * 3.0 * (1.0 - g.y);
  p.x += sin(uTime * 0.9 + g.y * 3.0) * 2.5 * (1.0 - g.y);
  // A soft light crosses him every few seconds. His squares stay where they are.
  float band = exp(-pow((g.x * 0.8 + (1.0 - g.y) * 0.6 - uWave) / 0.085, 2.0));
  float size = uCell * 1.06 * mix(1.0, 0.55 + 1.1 * r, loose);
  vec2 away = p - uAim; float push = uNear * exp(-dot(away, away) / 5200.0);
  p += normalize(away + 0.01) * push * (1.0 + 4.0 * r * r) * (0.75 + 0.25 * sin(length(away) * 0.11 - uTime * 7.0));
  size *= 1.0 - push * (0.02 + 0.10 * sin(length(away) * 0.11 - uTime * 7.0));
  float far = uRes.x * 0.62 + uBox.z * 0.5;
  p.x += (1.0 - come) * far * (0.7 + r * 0.9);
  p.y += loose * ((r - 0.5) * uPill.w * 1.1 + (uPill.z - p.y) * 0.55);
  col = c + band * (0.35 + c) * vec3(0.10, 0.20, 0.38) + push * vec3(0.0, 0.12, 0.3);
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  gl_PointSize = size * uDpr;
}`;
const DOTS_F = `
precision highp float; varying vec3 col; varying float loose; ${PILL}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  // He may stand taller than the pill, but nothing else leaves it.
  float a = 1.0 - smoothstep(-0.7, 0.7, cap(p));
  if (p.y < uPill.z && loose < 0.22) a = 1.0;
  if (a <= 0.01) discard;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}`;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

export default function PortraitPill() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const arrived = useRef(false);
  const life = useRevive(ref);
  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const still = prefersReduced();
    const program = (vs: string, fs: string) => {
      const prog = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(sh));
        gl.attachShader(prog, sh);
      }
      gl.linkProgram(prog);
      const at = new Map<string, WebGLUniformLocation | null>();
      const u = (n: string) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(prog, n)); return at.get(n)!; };
      return { prog, u };
    };
    const light = program(QUAD, LIGHT);
    const dots = program(DOTS_V, DOTS_F);
    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const dotBuf = gl.createBuffer();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let [count, raf, dead, last, t, run, rush, W, H, dpr, seen] = [0, 0, false, 0, 0, 0, 0, 1, 1, 1, false];
    let [pillW, half, mid] = [1, 1, 1];
    let box = [0, 0, 1, 1];
    const aim = { x: 0, y: 0, on: 0, to: 0, lx: 0, ly: 0, gx: 0, gy: 0 };

    const draw = () => {
      const open = inOut(clamp(t / OPEN));
      const dot = 24;
      const h = dot + (half - dot) * open + Math.sin(t * 1.4) * 1.5 * open;
      const w = Math.max(h, dot + (pillW / 2 - dot) * open);
      const share = (p: typeof light) => {
        gl.useProgram(p.prog);
        gl.uniform2f(p.u("uRes"), W, H);
        gl.uniform1f(p.u("uDpr"), dpr);
        gl.uniform4f(p.u("uPill"), W / 2 - w, W / 2 + w, mid, h);
        gl.uniform2f(p.u("uAim"), aim.x, aim.y);
        gl.uniform1f(p.u("uNear"), aim.on);
        gl.uniform1f(p.u("uTime"), t + 3);
      };
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      share(light);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      const la = gl.getAttribLocation(light.prog, "a");
      gl.enableVertexAttribArray(la);
      gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(light.u("uRun"), run);
      gl.uniform1f(light.u("uRush"), rush);
      gl.uniform1f(light.u("uFull"), half);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!count) return;
      share(dots);
      gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
      const [da, dc] = [gl.getAttribLocation(dots.prog, "a"), gl.getAttribLocation(dots.prog, "c")];
      gl.enableVertexAttribArray(da);
      gl.enableVertexAttribArray(dc);
      gl.vertexAttribPointer(da, 4, gl.FLOAT, false, 28, 0);
      gl.vertexAttribPointer(dc, 3, gl.FLOAT, false, 28, 16);
      gl.uniform4f(dots.u("uBox"), box[0], box[1], box[2], box[3]);
      gl.uniform1f(dots.u("uCell"), box[2] / 96);
      gl.uniform2f(dots.u("uLook"), aim.lx, aim.ly);
      gl.uniform1f(dots.u("uWave"), still ? -1 : ((t * 0.8) % 1.9) - 0.25);
      gl.uniform1f(dots.u("uIn"), still ? 1 : clamp((t - 0.55) / 1.6));
      gl.drawArrays(gl.POINTS, 0, count);
      if (la !== da) gl.disableVertexAttribArray(da);
      gl.disableVertexAttribArray(dc);
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      t += dt;
      const fast = t < 1.7 ? 1 : 0;
      rush += (fast - rush) * Math.min(1, dt * 4.5);
      run += dt * (90 + 1500 * rush);
      aim.on += (aim.to - aim.on) * Math.min(1, dt * 7);
      aim.lx += (aim.gx - aim.lx) * Math.min(1, dt * 5);
      aim.ly += (aim.gy - aim.ly) * Math.min(1, dt * 5);
      if (t > 3) arrived.current = true;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const size = () => {
      if (!cv.clientWidth) return;
      [W, H, dpr] = fit(cv);
      pillW = pillWidth(W);
      half = pillHalf(W, H);
      mid = H - half - PILL_FOOT;
      const h = H - 10; // He stands on the pill's lower edge and rises above its top.
      const w = (h * 96) / 121;
      box = [(W - w) / 2, H - 14 - h, w, h];
      draw();
    };
    const im = new Image();
    im.src = pixels;
    im.decode().then(() => {
      if (dead) return;
      const c = document.createElement("canvas");
      [c.width, c.height] = [im.width, im.height];
      const g = c.getContext("2d")!;
      g.drawImage(im, 0, 0);
      const px = g.getImageData(0, 0, c.width, c.height).data;
      const out: number[] = [];
      for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (px[i + 3] > 127) out.push((x + 0.5) / c.width, (y + 0.5) / c.height, Math.random(), Math.random(), px[i] / 255, px[i + 1] / 255, px[i + 2] / 255);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
      count = out.length / 7;
      setLive(true);
      if (still || arrived.current) t = OPEN + 3;
      ro.observe(cv);
      io.observe(cv);
    }).catch(() => {});
    const ro = new ResizeObserver(size);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      seen = seen || e.intersectionRatio > 0.25;
      if (e.isIntersecting && seen && !still) raf = requestAnimationFrame(tick);
    }, { threshold: [0, 0.3] });
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      [aim.x, aim.y] = [e.clientX - b.left, e.clientY - b.top];
      aim.to = aim.y > 0 && aim.y < b.height && aim.x > 0 && aim.x < b.width ? 1 : 0;
      aim.gx = Math.max(-1, Math.min(1, (aim.x - b.width / 2) / (b.width / 2)));
      aim.gy = Math.max(-1, Math.min(1, (aim.y - b.height * 0.4) / b.height));
    };
    const leave = (e: PointerEvent) => { if (e.pointerType !== "mouse") aim.to = 0; };
    if (!still) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerup", leave);
      window.addEventListener("pointercancel", leave);
    }
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", leave);
      window.removeEventListener("pointercancel", leave);
      gl.deleteProgram(light.prog);
      gl.deleteProgram(dots.prog);
    };
  }, [life]);
  return (
    <div className={`ab-pill ${live ? "is-live" : ""}`}>
      <img src="/om-m-doddamani.webp" alt="Om M Doddamani, AI product engineer: a pixel-art portrait in glasses and a black turtleneck" width={800} height={1000} />
      <canvas key={life} ref={ref} aria-hidden="true" />
    </div>
  );
}
