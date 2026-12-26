import { createQuad, fit, rgb, type Quad } from "./gl";

// The picture inside the big window. Every project has a 10 by 10 symbol and four flat colours, and one
// shader draws them in three ways: a wall of turning tiles, bands that spread out from the symbol, or discs.
export type Look = "tiles" | "bands" | "discs";
export interface Sheet { figure: string[]; colors: [string, string, string, string]; ink: string }

export const SHEETS: Record<string, Sheet> = {
  // A stop sign with pause bars.
  palintrace: { colors: ["#ff1f0f", "#ff7ac8", "#0b0b0b", "#ffffff"], ink: "#0b0b0b", figure: ["...XXXX...", "..XXXXXX..", ".XXXXXXXX.", "XXX.XX.XXX", "XXX.XX.XXX", "XXX.XX.XXX", "XXX.XX.XXX", ".XXXXXXXX.", "..XXXXXX..", "...XXXX..."] },
  // The yes it waits for.
  tact: { colors: ["#ffe600", "#ff5a00", "#0b0b0b", "#ffffff"], ink: "#0b0b0b", figure: ["..........", ".........X", "........XX", ".......XXX", "X.....XXX.", "XX...XXX..", "XXX.XXX...", ".XXXXX....", "..XXX.....", "...X......"] },
  // Many windows round one bench.
  "super-harness": { colors: ["#ff0a8a", "#ffb300", "#0b0b0b", "#ffffff"], ink: "#0b0b0b", figure: ["XXXX..XXXX", "XXXX..XXXX", "XX......XX", "XX......XX", "....XX....", "....XX....", "XX......XX", "XX......XX", "XXXX..XXXX", "XXXX..XXXX"] },
  // A planet and its orbit.
  "constellation-lab": { colors: ["#1400ff", "#00c2ff", "#ffffff", "#ffe600"], ink: "#ffffff", figure: ["........XX", "...XXXX.XX", "..XXXXXX..", ".XXXXXX.X.", ".XXXXX.XX.", ".XXXX.XXX.", ".XXX.XXXX.", "X..XXXXX..", "X...XXX...", ".XX......."] },
  // One rule, two ways out.
  rulecanvas: { colors: ["#2bff00", "#00b7ff", "#0b0b0b", "#ff0a8a"], ink: "#0b0b0b", figure: ["...XXXX...", "...XXXX...", "....XX....", "....XX....", ".XXXXXXXX.", ".XX....XX.", ".XX....XX.", "XXXX..XXXX", "XXXX..XXXX", "XXXX..XXXX"] },
  // A prompt.
  zencmd: { colors: ["#ff5a00", "#ffe600", "#0b0b0b", "#ffffff"], ink: "#0b0b0b", figure: ["XX........", "XXX.......", ".XXX......", "..XXX.....", "...XXX....", "..XXX.....", ".XXX......", "XXX.......", "XX...XXXXX", ".....XXXXX"] },
};

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform float uTime; uniform float uMix; uniform float uCell; uniform float uSplit; uniform float uLook;
uniform vec3 uAim; uniform vec2 uAt; uniform float uSize; uniform float uTall;
uniform float uIA; uniform float uIB;
uniform vec3 uA0; uniform vec3 uA1; uniform vec3 uA2; uniform vec3 uA3;
uniform vec3 uB0; uniform vec3 uB1; uniform vec3 uB2; uniform vec3 uB3;
uniform sampler2D uTex;
float hash(vec2 p){ p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float ease(float t){ t = clamp(t, 0.0, 1.0); return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }
vec4 sym(vec2 q, float i){ return texture2D(uTex, vec2((i + clamp(q.x, 0.006, 0.994)) / 6.0, clamp(q.y, 0.006, 0.994))); }
/** One tile: 0 is its ground, 1 its shape. */
float shape(vec2 u, float kind, float aa){
  if (kind < 1.0) return smoothstep(aa, -aa, length(u) - 1.0);
  if (kind < 2.0) { float a = abs(length(u) - 0.5) - 0.17; float b = abs(length(1.0 - u) - 0.5) - 0.17; return smoothstep(aa, -aa, min(a, b)); }
  if (kind < 3.0) return smoothstep(aa, -aa, u.y - 0.5);
  if (kind < 4.0) return smoothstep(aa, -aa, (abs(fract(u.y * 3.0) - 0.5) - 0.25) / 3.0);
  if (kind < 5.0) { float r = length(u - 0.5); return smoothstep(aa, -aa, r - 0.38) - smoothstep(aa, -aa, r - 0.13); }
  if (kind < 6.0) return smoothstep(aa, -aa, (u.x + u.y - 1.0) * 0.707);
  return smoothstep(aa, -aa, max(length(u), length(1.0 - u)) - 1.0);
}
vec3 tile(vec2 id, vec2 u, float on, float box, float seed, vec3 c0, vec3 c1, vec3 c2, vec3 c3, float aa){
  float h = hash(id + seed * 17.0);
  float g = hash(id * 1.7 + seed * 5.0 + 3.0);
  // Quarter turns, rolling across the wall in diagonal waves. Two tiles in three take part.
  float beat = uTime / 1.7 - (id.x + id.y) * 0.09 + floor(g * 3.0) / 3.0;
  float turn = floor(beat) + ease(fract(beat) * 2.4);
  float near = exp(-dot((id + 0.5) * uCell - uAim.xy, (id + 0.5) * uCell - uAim.xy) / (uCell * uCell * 4.0)) * uAim.z;
  float a = (floor(h * 4.0) + (g < 0.72 ? turn : 0.0) + near * 1.0) * 1.5707963;
  vec2 r = u - 0.5;
  r = vec2(r.x * cos(a) - r.y * sin(a), r.x * sin(a) + r.y * cos(a)) + 0.5;
  float s = shape(r, floor(fract(h * 7.7) * 7.0), aa);
  float plain = hash(id * 2.3 + seed);
  if (on > 0.5) { vec3 f = g < 0.5 ? c3 : c1; return plain < 0.62 ? c2 : mix(c2, f, s); }
  vec3 bg = plain < 0.16 ? c1 : c0;
  vec3 fg = plain < 0.16 ? c0 : g > 0.93 ? c3 : c1;
  return plain > 0.68 - 0.5 * box ? c0 : mix(bg, fg, s);
}
vec3 tiles(vec2 p){
  vec2 q = vec2(uRes.x - p.x, p.y) / uCell;      // counted from the right, so the wall meets that edge whole
  vec2 id = floor(q);
  vec2 u = fract(q);
  vec2 org = vec2(uRes.x - uAt.x - uSize * 0.5, uAt.y - uSize * 0.5) / uCell;
  org = floor(org + 0.5);
  vec2 f = (vec2(9.0 - (id.x - org.x), id.y - org.y) + 0.5) / 10.0;
  float inside = step(0.0, min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y)));
  // The wall frays where it meets the words.
  float edge = uTall > 0.5 ? id.y - uSplit / uCell + 1.0 : id.x - (uRes.x - uSplit) / uCell + 1.0;
  float open = step(edge, 0.0) + step(0.0, edge) * step(edge * 0.34 + 0.25, hash(id * 3.1 + 9.0));
  float reach = 1.0 / (ceil(uRes.x / uCell) + ceil(uRes.y / uCell));
  float k = clamp((uMix * 1.46 - 0.62 * (id.x + id.y) * reach - 0.2 * hash(id + 4.0)) * 1.55, 0.0, 1.0);
  float flip = cos(ease(k) * 3.14159265);
  float v = (u.x - 0.5) / max(0.02, abs(flip)) + 0.5;
  vec3 ground = mix(uA0, uB0, step(0.5, ease(k)));
  if (open < 0.5) return ground;
  if (v < 0.0 || v > 1.0) return flip > 0.0 ? uA2 : uB2;
  float aa = 0.9 / (uCell * uDpr);
  vec2 w = vec2(v, u.y);
  return flip > 0.0
    ? tile(id, w, inside * step(0.5, sym(f, uIA).r), inside, uIA, uA0, uA1, uA2, uA3, aa)
    : tile(id, w, inside * step(0.5, sym(f, uIB).r), inside, uIB, uB0, uB1, uB2, uB3, aa);
}
/** How far p is from the symbol, in symbol widths. It keeps growing outside the drawn square. */
float far(vec2 p, float i){
  vec2 q = (p - uAt) / uSize + 0.5;
  vec2 c = clamp(q, 0.0, 1.0);
  return sym(c, i).g * 1.6 - 0.6 + length(q - c);
}
vec3 bands(vec2 p){
  float m = ease(clamp(uMix * 1.5 - length(p - uAt) / length(uRes) * 0.6, 0.0, 1.0));
  vec2 w = p + 16.0 * vec2(sin(p.y * 0.008 + uTime * 0.7), cos(p.x * 0.007 - uTime * 0.6)) + uAim.z * 46.0 * normalize(p - uAim.xy + 0.01) * exp(-length(p - uAim.xy) / 150.0);
  float d = mix(far(w, uIA), far(w, uIB), m);
  float aa = 1.4 / (uSize * uDpr);
  float g = step(0.5, m);
  vec3 c0 = mix(uA0, uB0, g), c1 = mix(uA1, uB1, g), c2 = mix(uA2, uB2, g), c3 = mix(uA3, uB3, g);
  float x = d * 9.0 - uTime * 0.55;
  float n = floor(x), t = fract(x), e = aa * 9.0;
  float i = mod(n, 5.0), j = mod(n - 1.0, 5.0);
  vec3 a = i < 0.5 ? c0 : i < 1.5 ? c1 : i < 2.5 ? c0 : i < 3.5 ? c1 : c3;
  vec3 b = j < 0.5 ? c0 : j < 1.5 ? c1 : j < 2.5 ? c0 : j < 3.5 ? c1 : c3;
  vec3 col = mix(b, a, smoothstep(0.0, e, t));
  col = mix(c2, col, smoothstep(-aa, aa, d));
  float side = uTall > 0.5 ? (uSplit - p.y) / uCell : (p.x - uSplit) / uCell;
  return mix(c0, col, smoothstep(0.0, 0.02, side + 1.2 * sin(d * 9.0 - uTime * 0.55) * 0.5 - 0.2));
}
vec3 discs(vec2 p){
  float s = uCell * 0.62;
  vec2 id = floor(p / s);
  vec2 c = (id + 0.5) * s;
  float m = ease(clamp(uMix * 1.8 - 0.4 * hash(id) - length(c - uAt) / length(uRes) * 0.7, 0.0, 1.0));
  float g = step(0.5, m);
  vec3 c0 = mix(uA0, uB0, g), c1 = mix(uA1, uB1, g), c2 = mix(uA2, uB2, g), c3 = mix(uA3, uB3, g);
  float d = mix(far(c, uIA), far(c, uIB), m);
  float wave = 0.5 + 0.5 * sin(d * 13.0 - uTime * 2.1);
  float near = exp(-dot(c - uAim.xy, c - uAim.xy) / 16000.0) * uAim.z;
  float on = step(d, 0.0);
  float side = uTall > 0.5 ? (uSplit - c.y) / uCell : (c.x - uSplit) / uCell;
  float r = mix((0.12 + 0.44 * wave) * smoothstep(-0.4, 1.6, side), 0.66, on) + near * 0.22;
  r *= 1.0 - 0.9 * sin(m * 3.14159265);
  float aa = 0.8 / (s * uDpr);
  float l = length(p - c) / s;
  vec3 col = mix(c0, mix(c1, c2, on), smoothstep(aa, -aa, l - r));
  float eye = on * (0.10 + 0.16 * wave);
  return mix(col, c3, smoothstep(aa, -aa, l - eye) * on);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec3 c = uLook < 0.5 ? tiles(p) : uLook < 1.5 ? bands(p) : discs(p);
  gl_FragColor = vec4(c, 1.0);
}`;

const N = 80;
/** All six symbols side by side. Red: the tiles that are on. Green: the distance to the nearest of them. */
function atlas(slugs: string[]) {
  const px = new Uint8Array(N * slugs.length * N * 4);
  slugs.forEach((slug, s) => {
    const fig = SHEETS[slug].figure;
    const on: [number, number][] = [];
    const off: [number, number][] = [];
    fig.forEach((row, y) => [...row].forEach((ch, x) => (ch === "X" ? on : off).push([x, y])));
    const near = (list: [number, number][], x: number, y: number) => list.reduce((m, [a, b]) => Math.min(m, Math.hypot(Math.max(a - x, 0, x - a - 1), Math.max(b - y, 0, y - b - 1))), 99);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const [x, y] = [((i + 0.5) / N) * 10, ((j + 0.5) / N) * 10];
      const d = near(on, x, y) > 0 ? near(on, x, y) : -Math.min(near(off, x, y), x, y, 10 - x, 10 - y);
      const at = (j * N * slugs.length + s * N + i) * 4;
      px[at] = fig[Math.floor(y)][Math.floor(x)] === "X" ? 255 : 0;
      px[at + 1] = Math.round(Math.min(1, Math.max(0, (d / 10 + 0.6) / 1.6)) * 255);
      px[at + 3] = 255;
    }
  });
  return px;
}

export interface Wall { quad: Quad; paint: (time: number, mix: number, from: number, to: number, aim: { x: number; y: number; on: number }) => void }

export function createWall(cv: HTMLCanvasElement, slugs: string[], look: Look): Wall | null {
  const quad = createQuad(cv, FRAG);
  if (!quad) return null;
  const { gl } = quad;
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N * slugs.length, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, atlas(slugs));
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const colors = slugs.map((s) => SHEETS[s].colors.map(rgb));
  return {
    quad,
    paint(time, mix, from, to, aim) {
      const [w, h, dpr] = fit(cv);
      if (!w || !h) return;
      const tall = w < 900;
      const cell = tall ? w / 12 : h / 12;
      const split = tall ? Math.round((h * 0.54) / cell) * cell : w - Math.round((w * 0.63) / cell) * cell;
      quad.set("uRes", w, h); quad.set("uDpr", dpr); quad.set("uTime", time); quad.set("uMix", mix);
      quad.set("uLook", look === "tiles" ? 0 : look === "bands" ? 1 : 2);
      quad.set("uCell", cell); quad.set("uTall", tall ? 1 : 0); quad.set("uSplit", split);
      quad.set("uSize", cell * (look === "tiles" ? 10 : tall ? 7.4 : 8));
      if (tall) quad.set("uAt", w / 2, split / 2); else quad.set("uAt", w - (w - split) / 2, h / 2);
      // The tiles count from the right edge; the other two looks count from the left.
      quad.set("uAim", look === "tiles" ? w - aim.x : aim.x, aim.y, aim.on);
      quad.set("uIA", from); quad.set("uIB", to);
      colors[from].forEach((c, i) => quad.set(`uA${i}`, ...c));
      colors[to].forEach((c, i) => quad.set(`uB${i}`, ...c));
      quad.draw();
    },
  };
}
