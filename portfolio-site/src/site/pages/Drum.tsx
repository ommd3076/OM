import { useEffect, useRef } from "react";
import { everything } from "../data/more";
import { SH, SW } from "./draw";
import { SCENES } from "./scenes";

// Every project is a card. The cards stand in a turning drum, fly apart, and settle on two orbits round a globe,
// while a blue circle opens behind them. Then it all runs backwards.
// Reference: Oguz B, "Wrapper '26" on Collect UI. Same kind of motion; the drawing and the content are ours.
const N = everything.length;
const [CW, CH] = [512, 376]; // One card's picture: a title strip, then the project's own scene.
const [w, h, hole] = [1.24, 0.91, 0.3];
const TAU = Math.PI * 2;
const D = 5.2; // Camera distance, in the same units as the cards.
const [HOLD_DRUM, TURN, HOLD_GLOBE] = [7, 2.1, 7];
const LOOP = HOLD_DRUM + HOLD_GLOBE + TURN * 2;

type V = [number, number, number];
const ease = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; };
const out = (x: number) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 4;
const lerp = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const len = (a: V) => Math.hypot(...a) || 1;
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];

/** 0 is the drum, 1 the globe. */
const act = (t: number) => {
  const u = t % LOOP;
  return Math.min(Math.max(0, (u - HOLD_DRUM) / TURN), Math.max(0, Math.min(1, (LOOP - u) / TURN)));
};

const VIEW = `
uniform vec2 view; uniform vec2 mid; uniform float s; uniform vec2 aim;
vec4 seen(vec3 p) {
  float a = aim.x, b = aim.y;
  p.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xz;
  p.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * p.yz;
  float w = (${D.toFixed(1)} - p.z) / ${D.toFixed(1)};
  return vec4((mid * 2.0 / view - 1.0) * vec2(1.0, -1.0) * w + p.xy * s * 2.0 / view, -p.z * 0.2 * w, w);
}`;
const CARD_V = `#version 300 es
in vec2 a; uniform vec3 c, r, u; out vec2 uv; out float lit; ${VIEW}
void main() {
  uv = vec2(a.x + 0.5, 0.5 - a.y);
  lit = 0.86 + 0.14 * abs(normalize(cross(r, u)).z);
  gl_Position = seen(c + r * a.x + u * a.y);
}`;
const CARD_F = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 uv; in float lit; uniform sampler2DArray art; uniform float layer, edge; out vec4 o;
void main() {
  vec2 q = gl_FrontFacing ? uv : vec2(1.0 - uv.x, uv.y);
  vec3 col = texture(art, vec3(q, layer)).rgb * lit;
  vec2 d = min(uv, 1.0 - uv) * vec2(${CW}.0, ${CH}.0);
  o = vec4(mix(col, vec3(1.0), edge * step(min(d.x, d.y), 9.0)), 1.0);
}`;
const WIRE_V = `#version 300 es
in vec3 p; uniform float t, k; uniform float dots; out float v; ${VIEW}
void main() {
  float a = t * 0.16;
  vec3 q = p;
  if (length(p) < 1.2) { q.xz = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xz; q.yz = mat2(0.921, 0.389, -0.389, 0.921) * q.yz; }
  v = smoothstep(-1.3, 1.1, q.z);
  gl_Position = seen(q * (0.7 + 0.3 * k));
  gl_PointSize = dots * (0.45 + v);
}`;
const WIRE_F = `#version 300 es
precision highp float; in float v; uniform float k; out vec4 o;
void main() { float a = k * (0.12 + 0.72 * v * v); o = vec4(a); }`;

/** The two orbits. Long side across on wide windows, up and down on phones. */
function orbit(j: number, a: number, tall: boolean): V {
  const lean = (tall ? 58 : 8) * (Math.PI / 180) * (j ? -1 : 1);
  const [R, c, s] = [tall ? 1.55 : 2.3, Math.cos(a), Math.sin(a)];
  return [R * (Math.cos(lean) * c - Math.sin(lean) * s * (tall ? 0.3 : 0.2)), R * (Math.sin(lean) * c + Math.cos(lean) * s * (tall ? 0.3 : 0.2)), R * s * 0.55];
}

function paint(g: CanvasRenderingContext2D, i: number) {
  const p = everything[i];
  g.save();
  g.fillStyle = p.color;
  g.fillRect(0, 0, CW, CH);
  g.fillStyle = p.ink;
  g.font = '38px "WIN95FA", monospace';
  g.textBaseline = "middle";
  g.fillText(p.title, 18, 32, CW - 36);
  const scene = SCENES[p.slug]?.();
  if (scene) {
    const sheet = scene.h ?? SH;
    const k = Math.min(CW / SW, (CH - 56) / sheet);
    g.beginPath();
    g.rect(0, 56, CW, CH - 56);
    g.clip();
    g.translate((CW - SW * k) / 2, 56 + (CH - 56 - sheet * k) / 2);
    g.scale(k, k);
    g.lineCap = g.lineJoin = "round";
    scene.draw(g, scene.still, 0, { x: SW / 2, y: sheet / 2, on: false });
  }
  g.restore();
}

/** `onAct` gets how far the blue has opened (0 to 1) and the circle's centre and radius in CSS px. */
export default function Drum({ playing, onAct }: { playing: boolean; onAct: (k: number, x: number, y: number, r: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const play = useRef(playing);
  const wake = useRef<() => void>(() => {});
  const tell = useRef(onAct);
  tell.current = onAct;
  useEffect(() => { play.current = playing; wake.current(); }, [playing]);

  useEffect(() => {
    const cv = ref.current!;
    const gl = cv.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl) return;
    let dead = false;
    const program = (vs: string, fs: string) => {
      const prog = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        gl.attachShader(prog, sh);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getProgramInfoLog(prog));
      const at = new Map<string, WebGLUniformLocation | null>();
      return { prog, u: (n: string) => { if (!at.has(n)) at.set(n, gl.getUniformLocation(prog, n)); return at.get(n)!; } };
    };
    const card = program(CARD_V, CARD_F);
    const wire = program(WIRE_V, WIRE_F);

    const mesh = (prog: WebGLProgram, name: string, data: number[], n: number) => {
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0);
      return { vao, count: data.length / n };
    };
    const quad = mesh(card.prog, "a", [-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5], 2);
    const ball = (lat: number, lon: number): V => [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)];
    const [lines, dots]: number[][] = [[], []];
    for (let m = 0; m < 20; m++) for (let j = 0; j < 48; j++) lines.push(...ball((j / 48 - 0.5) * Math.PI, (m / 20) * TAU), ...ball(((j + 1) / 48 - 0.5) * Math.PI, (m / 20) * TAU));
    for (let m = 1; m < 12; m++) for (let j = 0; j < 80; j++) lines.push(...ball((m / 12 - 0.5) * Math.PI, (j / 80) * TAU), ...ball((m / 12 - 0.5) * Math.PI, ((j + 1) / 80) * TAU));
    for (let m = 1; m < 12; m++) for (let j = 0; j < 20; j++) dots.push(...ball((m / 12 - 0.5) * Math.PI, (j / 20) * TAU));
    const globe = mesh(wire.prog, "p", lines, 3);
    const nodes = mesh(wire.prog, "p", dots, 3);
    const rings = [false, true].map((tall) => {
      const pts: number[] = [];
      for (let j = 0; j < 2; j++) for (let i = 0; i < 160; i++) pts.push(...orbit(j, (i / 160) * TAU, tall), ...orbit(j, ((i + 1) / 160) * TAU, tall));
      return mesh(wire.prog, "p", pts, 3);
    });

    // Pictures: plain project colours first, then one finished card per frame, so nothing waits.
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 6, gl.RGBA8, CW, CH, N);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
    if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    const sheet = document.createElement("canvas");
    [sheet.width, sheet.height] = [CW, CH];
    const g = sheet.getContext("2d")!;
    const load = (i: number) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, CW, CH, 1, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    everything.forEach((p, i) => { g.fillStyle = p.color; g.fillRect(0, 0, CW, CH); load(i); });
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);

    let [raf, prev, t, age, seen, tall] = [0, 0, 0, play.current ? 0 : 9, true, false];
    let [spin, push, W, H, S, grab] = [0.35, 0, 1, 1, 1, NaN];
    const [aim, goal, mid] = [[0, 0], [0, 0], [0, 0]];

    const draw = () => {
      const m = act(t);
      const open = ease(m * 1.15 - 0.1);
      tell.current(open, mid[0], mid[1], open * Math.hypot(Math.max(mid[0], W - mid[0]), Math.max(mid[1], H - mid[1])));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const see = (p: typeof card) => {
        gl.useProgram(p.prog);
        gl.uniform2f(p.u("view"), W, H);
        gl.uniform2f(p.u("mid"), mid[0], mid[1]);
        gl.uniform1f(p.u("s"), S);
        gl.uniform2f(p.u("aim"), aim[0], aim[1] - 0.2 * (1 - open));
      };
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      see(card);
      gl.bindVertexArray(quad.vao);
      for (let i = 0; i < N; i++) {
        const k = ease(m * 1.5 - (((i * 7) % N) / N) * 0.5);
        const come = out((age - i * 0.022) / 1.2);
        const a = spin + (i / N) * TAU - (1 - come) * 2.4;
        const d: V = [Math.cos(a), 0, Math.sin(a)];
        const c0 = mul(d, hole + w / 2 + (1 - come) * 1.5);
        c0[1] += Math.sin(a * 2 + t * 0.6) * 0.07;
        const j = i % 2;
        const c1 = orbit(j, (Math.floor(i / 2) / (N / 2)) * TAU + t * (j ? -0.2 : 0.2), tall);
        const c = lerp(c0, c1, k);
        const lift = Math.sin(Math.PI * k) * 0.7;
        const away = mul(c, lift / len(c));
        const size = 1 + (0.34 - 1) * k;
        const r0 = lerp(d, [1, 0, 0], k);
        const r = mul(r0, (w * size * come) / len(r0));
        gl.uniform3f(card.u("c"), c[0] + away[0], c[1] + away[1], c[2] + away[2]);
        gl.uniform3f(card.u("r"), r[0], r[1], r[2]);
        gl.uniform3f(card.u("u"), 0, h * size * come, 0);
        gl.uniform1f(card.u("layer"), i);
        gl.uniform1f(card.u("edge"), k);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (open > 0.02) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        see(wire);
        gl.uniform1f(wire.u("t"), t);
        gl.uniform1f(wire.u("k"), ease(m * 1.6 - 0.6));
        gl.uniform1f(wire.u("dots"), 0);
        for (const x of [globe, rings[tall ? 1 : 0]]) { gl.bindVertexArray(x.vao); gl.drawArrays(gl.LINES, 0, x.count); }
        gl.uniform1f(wire.u("dots"), S * 0.024 * (cv.width / W));
        gl.bindVertexArray(nodes.vao);
        gl.drawArrays(gl.POINTS, 0, nodes.count);
        gl.depthMask(true);
      }
    };
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - prev) / 1000 || 0.016);
      prev = now;
      t += dt;
      age += dt;
      const m = act(t);
      if (Number.isNaN(grab)) spin += dt * (0.32 + 9 * m * (1 - m)) + push * dt;
      push *= Math.exp(-dt * 2.2);
      for (const i of [0, 1]) aim[i] += (goal[i] - aim[i]) * Math.min(1, dt * 3);
      draw();
      if (play.current && seen) raf = requestAnimationFrame(tick);
    };
    wake.current = () => { if (play.current && seen && !raf && !dead) { prev = performance.now(); raf = requestAnimationFrame(tick); } };

    document.fonts.load('38px "WIN95FA"').catch(() => []).then(() => {
      let i = 0;
      const next = () => {
        if (dead) return;
        if (i < N) { paint(g, i); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex); load(i++); requestAnimationFrame(next); return; }
        gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
        if (!raf) draw();
      };
      next();
    });

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      [W, H] = [cv.clientWidth, cv.clientHeight];
      [cv.width, cv.height] = [Math.round(W * dpr), Math.round(H * dpr)];
      tall = W < H;
      S = tall ? Math.min(W * 0.31, H * 0.2) : Math.min(H * 0.31, W * 0.2);
      [mid[0], mid[1]] = [W * (tall ? 0.5 : 0.54), H * (tall ? 0.46 : 0.49)];
      draw();
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake.current(); });
    io.observe(cv);
    const onMove = (e: PointerEvent) => {
      if (!Number.isNaN(grab)) {
        const turn = (e.clientX - grab) / (S * 1.3);
        grab = e.clientX;
        spin -= turn;
        push = push * 0.6 - turn * 24;
        if (!raf) draw();
      } else if (e.pointerType === "mouse") {
        goal[0] = (0.5 - e.clientX / window.innerWidth) * 0.35;
        goal[1] = (e.clientY / window.innerHeight - 0.5) * -0.3;
      }
    };
    const onDown = (e: PointerEvent) => { grab = e.clientX; push = 0; cv.setPointerCapture(e.pointerId); };
    const onUp = () => { grab = NaN; push = Math.max(-9, Math.min(9, push)); };
    window.addEventListener("pointermove", onMove, { passive: true });
    cv.addEventListener("pointerdown", onDown);
    for (const n of ["pointerup", "pointercancel"] as const) cv.addEventListener(n, onUp);
    wake.current();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", onDown);
      for (const n of ["pointerup", "pointercancel"] as const) cv.removeEventListener(n, onUp);
      wake.current = () => {};
      gl.deleteTexture(tex);
      gl.deleteProgram(card.prog);
      gl.deleteProgram(wire.prog);
    };
  }, []);
  return <canvas ref={ref} className="hi-art" aria-hidden="true" />;
}
