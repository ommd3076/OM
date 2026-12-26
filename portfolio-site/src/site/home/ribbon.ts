import { rgb } from "./gl";

// The big window's picture: glossy cards on a ribbon. The front one is large; on each step the whole row
// turns over like cloth and the next card comes forward. The finished frame is then seen through a glass
// lens that stretches and splits the light along the top and bottom edges.
export interface Skin { deep: string; main: string; hot: string; light: string }
export const SKINS: Record<string, Skin> = {
  palintrace: { deep: "#8a0010", main: "#ff1f0f", hot: "#ff8a00", light: "#ffd6ea" },
  tact: { deep: "#ff4a00", main: "#ffc400", hot: "#ffe600", light: "#fffbe0" },
  "super-harness": { deep: "#6a00d8", main: "#ff0a8a", hot: "#ff6a3c", light: "#ffd9f2" },
  "constellation-lab": { deep: "#08006e", main: "#1400ff", hot: "#00b7ff", light: "#d8f6ff" },
  rulecanvas: { deep: "#006b3a", main: "#00d24a", hot: "#c4ff00", light: "#f4ffd6" },
  zencmd: { deep: "#a01800", main: "#ff5a00", hot: "#ffd000", light: "#fff3d0" },
};

/** Behind each card, a colour that fights with it, so the front card always stands out. */
const GROUNDS: Record<string, [string, string, string, string]> = {
  palintrace: ["#0a0090", "#1f12ff", "#6a3cff", "#ffffff"],
  tact: ["#a00070", "#ff0a8a", "#ff4a5c", "#ffffff"],
  "super-harness": ["#ff7a00", "#ffc000", "#ffe600", "#ffffff"],
  "constellation-lab": ["#d01000", "#ff3a0f", "#ff9000", "#ffffff"],
  rulecanvas: ["#3a00a8", "#7a12ff", "#e03cff", "#ffffff"],
  zencmd: ["#003cb8", "#0078ff", "#00d0ff", "#ffffff"],
};
export const groundOf = (slug: string) => GROUNDS[slug][1];

const LAYOUT = `
uniform vec2 uRes; uniform float uPos; uniform float uTurn; uniform float uTime; uniform vec2 uAim; uniform vec2 uCard; uniform float uMid;`;

const CARD_V = `#version 300 es
precision highp float;
in vec2 aP; ${LAYOUT}
uniform float uIndex;
out vec2 vUv; out float vNx; out float vNear;
void main(){
  float d = uIndex - uPos;
  float k = min(1.0, abs(d));
  float e = k * k * (3.0 - 2.0 * k);
  float small = 0.54;
  float s = mix(1.0, small, e);
  float gap = uCard.x * 0.13;
  float side = uCard.x * (0.5 + small * 0.5) + gap;
  float x = sign(d) * (k * side + max(0.0, abs(d) - 1.0) * (uCard.x * small + gap));
  // The turn reaches one edge of a card before the other, so the card bends into an S on its way round.
  float base = uAim.x * 0.16 + d * 0.05;
  float lag = 0.42;
  vec2 q = vec2(0.0);
  float a = 0.0;
  const int N = 14;
  for (int i = 0; i < N; i++) {
    float u = aP.x * (float(i) + 0.5) / float(N);
    float t = clamp(uTurn * (1.0 + lag) - lag * (u + 0.5) - 0.0, 0.0, 1.0);
    t = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
    a = base + t * 6.2831853;
    q += vec2(cos(a), sin(a)) * aP.x / float(N);
  }
  float w = uCard.x * s, h = uCard.y * s;
  float sway = sin(uTime * 0.8 + uIndex * 1.7) * 0.012;
  vec3 p = vec3(x + q.x * w, (aP.y + sway) * h, q.y * w);
  p.y += uAim.y * p.z * 0.12;
  float f = uCard.y * 2.3;
  float z = f / (f - p.z);
  vec2 c = p.xy * z;
  c.y += uMid;
  gl_Position = vec4(c / (uRes * 0.5), -p.z / (uCard.x * 4.0), 1.0);
  vUv = aP + 0.5; vNx = a; vNear = 1.0 - e;
}`;

const ART = `
uniform vec3 uDeep; uniform vec3 uMain; uniform vec3 uHot; uniform vec3 uLight;
float hash(vec2 p){ p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
vec3 flow(vec2 p, float t){
  vec2 q = p;
  for (int i = 0; i < 3; i++) { float n = float(i) + 1.0; q += 0.42 / n * vec2(sin(q.y * 1.9 * n + t * 0.7 + n), cos(q.x * 1.7 * n - t * 0.6 + n * 2.0)); }
  float a = 0.5 + 0.5 * sin(q.x * 2.1 + q.y * 1.3), b = 0.5 + 0.5 * sin(q.y * 2.4 - q.x * 0.9 + 1.6), c = 0.5 + 0.5 * sin(q.x * 3.1 - q.y * 2.2 + 3.0);
  vec3 col = mix(uDeep, uMain, smoothstep(0.02, 0.62, a));
  col = mix(col, uHot, smoothstep(0.42, 1.0, b));
  return mix(col, uLight, smoothstep(0.84, 1.08, c * 0.62 + b * 0.5) * 0.85);
}`;

const CARD_F = `#version 300 es
precision highp float;
in vec2 vUv; in float vNx; in float vNear; out vec4 o;
uniform float uKind; uniform float uTime; uniform vec2 uCard; ${ART}
float box(vec2 p, vec2 b, float r){ vec2 d = abs(p) - b + r; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float seg(vec2 p, vec2 a, vec2 b, float r){ vec2 q = p - a, l = b - a; return length(q - l * clamp(dot(q, l) / dot(l, l), 0.0, 1.0)) - r; }
/** One bold form for each project; the unit is half the card's width. */
float form(vec2 p, float k){
  if (k < 0.5) { vec2 q = abs(p); float oct = max(max(q.x, q.y), (q.x + q.y) * 0.7071) - 0.7; return max(oct, -min(box(p - vec2(0.17, 0.0), vec2(0.085, 0.31), 0.03), box(p + vec2(0.17, 0.0), vec2(0.085, 0.31), 0.03))); }
  if (k < 1.5) return min(seg(p, vec2(-0.52, 0.0), vec2(-0.14, -0.4), 0.17), seg(p, vec2(-0.14, -0.4), vec2(0.56, 0.44), 0.17));
  if (k < 2.5) { vec2 q = abs(p) - 0.37; float c = length(p) - 0.2; return max(box(q, vec2(0.31), 0.13), -(length(p) - 0.3)) < c ? max(box(q, vec2(0.31), 0.13), -(length(p) - 0.3)) : c; }
  if (k < 3.5) { float ball = length(p) - 0.5; float c = 0.86, s = 0.5; vec2 q = vec2(c * p.x + s * p.y, -s * p.x + c * p.y); float ring = (abs(length(q * vec2(1.0, 3.4)) - 0.88) - 0.075) * 0.42; float back = step(0.0, q.y); return back > 0.5 && ball < 0.06 ? ball : min(ball > 0.05 ? ball : max(ball, -(ring - 0.05)), ring); }
  if (k < 4.5) { float d = length(p - vec2(0.0, 0.5)) - 0.23; d = min(d, seg(p, vec2(0.0, 0.5), vec2(0.0, 0.06), 0.075)); d = min(d, seg(p, vec2(0.0, 0.06), vec2(-0.46, -0.4), 0.075)); d = min(d, seg(p, vec2(0.0, 0.06), vec2(0.46, -0.4), 0.075)); d = min(d, box(p - vec2(-0.46, -0.5), vec2(0.22), 0.05)); return min(d, box(vec2(0.7071 * (p.x - 0.46 + p.y + 0.5), 0.7071 * (p.y + 0.5 - p.x + 0.46)), vec2(0.21), 0.04)); }
  return min(min(seg(p, vec2(-0.55, 0.42), vec2(-0.1, 0.0), 0.14), seg(p, vec2(-0.1, 0.0), vec2(-0.55, -0.42), 0.14)), box(p - vec2(0.36, -0.44), vec2(0.27, 0.12), 0.06));
}
void main(){
  vec2 p = (vUv - 0.5) * vec2(2.0, 2.0 * uCard.y / uCard.x);
  float edge = box(p, vec2(1.0, uCard.y / uCard.x), 0.1);
  float aa = fwidth(edge);
  float alpha = smoothstep(aa, -aa, edge);
  if (alpha < 0.01) discard;
  float t = uTime * 0.55 + uKind * 9.0;
  float d = form(p, uKind);
  float fa = fwidth(d);
  vec2 e = vec2(0.012, 0.0);
  vec2 n = vec2(form(p + e.xy, uKind) - form(p - e.xy, uKind), form(p + e.yx, uKind) - form(p - e.yx, uKind)) / 0.024;
  vec3 ground = flow(p * 0.85, t);
  ground *= 1.0 - 0.5 * exp(-max(0.0, form(p + vec2(-0.05, 0.13), uKind)) * 7.0);
  // The form is a lens: it bends the same colours, and catches light along its rim.
  float rim = exp(-max(0.0, -d) * 13.0);
  vec3 glass = flow(p * 0.6 - n * rim * 0.75 + vec2(1.9, 0.7), t * 1.15 + 2.0);
  glass = mix(glass, uLight, 0.34) + rim * (0.18 + 0.75 * pow(max(0.0, dot(n, normalize(vec2(-0.6, 0.8)))), 2.0)) * uLight;
  vec3 col = mix(ground, glass, smoothstep(fa, -fa, d));
  float cs = cos(vNx), sn = sin(vNx);
  col *= 0.42 + 0.58 * abs(cs);
  float gloss = exp(-pow((vUv.x - 0.5) * 1.6 + sn * 1.4 + (vUv.y - 0.5) * 0.35 - 0.62, 2.0) * 26.0);
  col += gloss * 0.42 * (1.0 - step(cs, 0.0) * 0.4);
  vec3 bow = 0.5 + 0.5 * cos(6.2831 * (vUv.y * 0.9 + vUv.x * 0.5 + vec3(0.0, 0.33, 0.67)));
  col = mix(col, bow * 1.15, 0.62 * pow(1.0 - abs(cs), 2.2));
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.035;
  o = vec4(col * alpha, alpha);
}`;

const FULL_V = `#version 300 es
in vec2 aP; void main(){ gl_Position = vec4(aP * 2.0, 0.999, 1.0); }`;

const BACK_F = `#version 300 es
precision highp float;
out vec4 o; uniform vec2 uPx; uniform float uTime; uniform vec3 uDeep2; uniform vec3 uMain2; uniform vec3 uHot2; uniform vec3 uLight2; uniform float uBlend; ${ART}
void main(){
  vec2 p = (gl_FragCoord.xy - 0.5 * uPx) / uPx.y;
  vec3 col;
  float a = 0.5 + 0.5 * sin(p.x * 1.5 + sin(p.y * 2.2 + uTime * 0.3) + uTime * 0.22);
  float b = 0.5 + 0.5 * sin(p.y * 2.0 - p.x * 1.1 + uTime * 0.26 + 1.2);
  vec3 one = mix(mix(uDeep, uMain, 0.25 + 0.75 * a), uHot, 0.5 * b * b);
  vec3 two = mix(mix(uDeep2, uMain2, 0.25 + 0.75 * a), uHot2, 0.5 * b * b);
  col = mix(one, two, smoothstep(-0.25, 0.25, uBlend * 2.6 - 1.3 + p.x * 0.55));
  col *= 1.0 - 0.22 * exp(-dot(p, p) * 3.0);
  o = vec4(col + (hash(gl_FragCoord.xy) - 0.5) * 0.03, 1.0);
}`;

const LENS_F = `#version 300 es
precision highp float;
out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uZone; uniform float uTime;
vec3 at(vec2 u){ return texture(uTex, clamp(u, 0.001, 0.999)).rgb; }
void main(){
  vec2 u = gl_FragCoord.xy / uPx;
  float up = step(0.5, u.y);
  float e = mix(u.y, 1.0 - u.y, up);
  float t = clamp(1.0 - e / uZone, 0.0, 1.0);
  if (t <= 0.0) { o = vec4(at(u), 1.0); return; }
  float s = mix(1.0, -1.0, up);
  float bend = t * t * (1.55 + 0.25 * sin(u.x * 5.0 + uTime * 0.6));
  vec3 col = vec3(0.0), sum = vec3(0.0);
  // Seven samples from red to violet, each bent a little further than the last.
  for (int i = 0; i < 7; i++) {
    float f = float(i) / 6.0;
    float k = bend * (1.0 + 0.3 * f);
    vec3 w = max(vec3(0.0), 1.0 - abs(vec3(f, f - 0.5, f - 1.0)) * 2.0);
    vec2 q = vec2(0.5 + (u.x - 0.5) * (1.0 - 0.34 * k * (1.0 + 0.14 * f)), u.y + s * k * uZone * 1.5);
    col += at(q) * w; sum += w;
  }
  col /= sum;
  float lit = smoothstep(0.75, 1.0, t) * 0.14;
  o = vec4(col * (1.0 - 0.1 * t) + lit, 1.0);
}`;

export interface Ribbon {
  /** pos is the card in front (it may lie between two), turn how far the current step has come (0 to 1). */
  paint: (time: number, pos: number, turn: number, from: number, to: number, aim: [number, number]) => void;
  /** Which card lies at this point, counted from the front one. */
  hit: (x: number, w: number, h: number) => number;
  dispose: () => void;
}

export const cardSize = (w: number, h: number): [number, number] => {
  const tall = Math.min(h * (w < 700 ? 0.56 : 0.62), (w * (w < 700 ? 0.6 : 0.4)) / 0.74);
  return [tall * 0.74, tall];
};

export function createRibbon(cv: HTMLCanvasElement, slugs: string[]): Ribbon | null {
  const gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const program = (v: string, f: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(p, s); gl.deleteShader(s);
    }
    gl.bindAttribLocation(p, 0, "aP");
    gl.linkProgram(p);
    const seen = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (n: string) => { if (!seen.has(n)) seen.set(n, gl.getUniformLocation(p, n)); return seen.get(n)!; } };
  };
  const [card, back, lens] = [program(CARD_V, CARD_F), program(FULL_V, BACK_F), program(FULL_V, LENS_F)];

  // One strip of 48 columns is enough: a card only ever bends from side to side.
  const strip: number[] = [];
  for (let i = 0; i <= 48; i++) strip.push(i / 48 - 0.5, -0.5, i / 48 - 0.5, 0.5);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const [msaa, plain] = [gl.createFramebuffer(), gl.createFramebuffer()];
  const [color, depth, tex] = [gl.createRenderbuffer(), gl.createRenderbuffer(), gl.createTexture()];
  let [W, H] = [0, 0];
  const resize = (w: number, h: number) => {
    if (w === W && h === H) return;
    [W, H] = [w, h];
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES) as number);
    gl.bindFramebuffer(gl.FRAMEBUFFER, msaa);
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT16, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, plain);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  };
  const skins = slugs.map((s) => { const k = SKINS[s]; return [k.deep, k.main, k.hot, k.light].map(rgb); });
  const grounds = slugs.map((s) => GROUNDS[s].map(rgb));
  const paintSkin = (u: (n: string) => WebGLUniformLocation | null, set: [number, number, number][], tail = "") => ["uDeep", "uMain", "uHot", "uLight"].forEach((n, k) => gl.uniform3fv(u(n + tail), set[k]));
  const wrap = (i: number) => ((i % slugs.length) + slugs.length) % slugs.length;

  return {
    paint(time, pos, turn, from, to, aim) {
      const [w, h] = [cv.clientWidth, cv.clientHeight];
      if (!w || !h || gl.isContextLost()) return;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      resize(pw, ph);
      const size = cardSize(w, h);
      gl.viewport(0, 0, pw, ph);
      gl.bindFramebuffer(gl.FRAMEBUFFER, msaa);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(back.p);
      gl.uniform2f(back.u("uPx"), pw, ph); gl.uniform1f(back.u("uTime"), time); gl.uniform1f(back.u("uBlend"), turn);
      paintSkin(back.u, grounds[wrap(from)]); paintSkin(back.u, grounds[wrap(to)], "2");
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 98);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(card.p);
      gl.uniform2f(card.u("uRes"), w, h); gl.uniform2f(card.u("uCard"), ...size); gl.uniform2f(card.u("uAim"), ...aim);
      gl.uniform1f(card.u("uPos"), pos); gl.uniform1f(card.u("uTurn"), turn >= 1 ? 0 : turn); gl.uniform1f(card.u("uTime"), time);
      gl.uniform1f(card.u("uMid"), h * 0.02);
      const near = Math.round(pos);
      const reach = Math.ceil(w / 2 / (size[0] * 0.6)) + 1;
      for (let i = near - reach; i <= near + reach; i++) {
        gl.uniform1f(card.u("uIndex"), i); gl.uniform1f(card.u("uKind"), wrap(i));
        paintSkin(card.u, skins[wrap(i)]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 98);
      }
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, plain);
      gl.blitFramebuffer(0, 0, pw, ph, 0, 0, pw, ph, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(lens.p);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform2f(lens.u("uPx"), pw, ph); gl.uniform1f(lens.u("uZone"), 0.18); gl.uniform1f(lens.u("uTime"), time);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 98);
    },
    hit(x, w, h) {
      const [c] = cardSize(w, h);
      const d = x - w / 2;
      if (Math.abs(d) < c * 0.56) return 0;
      return Math.sign(d) * (1 + Math.floor((Math.abs(d) - c * 0.56) / (c * 0.67)));
    },
    dispose() {
      [color, depth].forEach((x) => gl.deleteRenderbuffer(x));
      [msaa, plain].forEach((x) => gl.deleteFramebuffer(x));
      gl.deleteTexture(tex); gl.deleteBuffer(buffer);
      [card, back, lens].forEach((x) => gl.deleteProgram(x.p));
    },
  };
}
