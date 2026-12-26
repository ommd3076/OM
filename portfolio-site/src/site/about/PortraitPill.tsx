import { useEffect, useRef, useState } from "react";
import pixels from "../assets/om-pixels.png";
import { createQuad, fit, prefersReduced, useRevive, type Quad } from "../home/gl";

// Om, engraved the way a banknote is: one set of fine lines that swell with the light and bend over his face,
// on black, with gold rosettes either side. The lines arrive once and stay. After that only the light moves.
const ARRIVE = 2.6;
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uDpr, uTime, uIn, uNear; uniform vec2 uAim; uniform vec3 uBox; uniform sampler2D uTex;
float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float thin(float v, float w, float px){ return 1.0 - smoothstep(w, w + px, abs(v)); }
/** Rosette: rings whose edge waves in and out, and the same wave turned against it. */
float rosette(vec2 q, float R, float turn){
  float r = length(q), a = atan(q.y, q.x);
  if (r > R * 1.12) return 0.0;
  float v = 0.0;
  for (int i = 0; i < 2; i++) {
    float s = i == 0 ? 1.0 : -1.0;
    float w = (sin(a * 12.0 + s * (turn + r / R * 3.4)) * 0.055 + sin(a * 24.0 - s * turn) * 0.018) * smoothstep(0.1, 0.9, r / R);
    float f = (r / R + w) * 11.0;
    float d = (fract(f) - 0.5) * R / 11.0;
    v = max(v, thin(d, 0.28, 0.75) * step(r / R + w, 1.0) * step(0.2, r / R));
  }
  return v;
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float h = uRes.y * 0.5;
  float grow = 1.0 - pow(1.0 - min(1.0, uIn * 2.6), 4.0);
  float half_ = mix(h, uRes.x * 0.5, grow);
  vec2 c = p - 0.5 * uRes;
  float d = length(vec2(max(abs(c.x) - (half_ - h), 0.0), c.y)) - h;
  float a = 1.0 - smoothstep(-0.7, 0.7, d);
  if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }

  float L = clamp(uRes.y / 142.0, 2.8, 4.4);
  // Every line comes in at its own speed from the right.
  float row = floor(p.y / L);
  float late = clamp(uIn * 1.7 - 0.7 * hash(row), 0.0, 1.0);
  float off = pow(1.0 - late, 3.0) * uRes.x * (0.7 + hash(row + 9.0) * 0.6);
  vec2 uv = vec2((p.x - off - uBox.x) / uBox.z, (p.y - uBox.y) / (uBox.z * 121.0 / 96.0));
  vec4 s = uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 ? texture2D(uTex, uv) : vec4(0.0);
  float lum = s.r, body = smoothstep(0.25, 0.75, s.g) * smoothstep(0.0, 0.16, uv.x) * smoothstep(1.0, 0.84, uv.x), soft = s.b;

  vec2 aim = uAim - p;
  float lamp = exp(-dot(aim, aim) / (uRes.y * uRes.y * 0.16)) * uNear;
  float beam = exp(-pow((c.x + c.y * 0.7 - (fract(uTime * 0.07) * 2.6 - 1.3) * uRes.x * 0.6) / (uRes.y * 0.22), 2.0));
  float light = max(lamp, beam * 0.8);

  // Lines bend over the shape of the face, and breathe very slightly.
  float y = p.y + (soft - 0.35) * L * 4.0 + sin(p.x * 0.012 + uTime * 0.7) * L * 0.35;
  float tri = abs(fract(y / L) - 0.5) * 2.0;
  float tone = smoothstep(0.10, 0.76, lum);
  float w = clamp(0.24 + tone * 0.72 + light * 0.08, 0.0, 1.0);
  float ink = smoothstep(-0.9 / L, 0.9 / L, w - (1.0 - tri)) * body;
  vec3 ivory = mix(vec3(0.93, 0.90, 0.84), vec3(1.0, 0.80, 0.42), light * 0.75);
  vec3 col = vec3(0.043) + vec3(0.05, 0.03, 0.0) * light;

  // Gold guilloche: rosettes and running waves, kept clear of him.
  float clear = (1.0 - s.g) * smoothstep(0.25, 1.0, uIn);
  float side = abs(c.x) - uRes.x * 0.5 + h * 1.02;
  float g = rosette(vec2(side, c.y), h * 0.84, uTime * 0.22);
  float band = 0.0;
  for (int i = 0; i < 7; i++) {
    float k = float(i) / 7.0 * 6.2832;
    float wy = sin(c.x / h * 3.6 + k + uTime * 0.18) * sin(c.x / h * 0.9 + 1.57) * h * 0.46;
    band = max(band, thin(c.y - wy, 0.25, 0.9));
  }
  band *= smoothstep(h * -0.88, h * -1.02, side);
  vec3 gold = mix(vec3(0.62, 0.36, 0.08), vec3(1.0, 0.80, 0.36), clamp(light + 0.25 * sin(c.x * 0.006 + uTime * 0.4) + 0.25, 0.0, 1.0));
  col += gold * max(g, band * 0.75) * clear * (0.62 + light * 0.6);
  col = mix(col, ivory, ink * clamp(0.17 + tone * 1.05 + light * 0.12, 0.0, 1.0));
  float rim = thin(d + 7.0, 0.3, 0.9);
  col += gold * rim * 0.8 * smoothstep(0.3, 0.8, uIn);
  gl_FragColor = vec4(col * a, a);
}`;

/** R: how light he is. G: his outline. B: a soft copy that gives the lines their curve. */
function plate(im: HTMLImageElement) {
  const [w, h] = [im.width * 6, im.height * 6];
  const make = (blur: number, flat: boolean) => {
    const c = document.createElement("canvas");
    [c.width, c.height] = [w, h];
    const g = c.getContext("2d", { willReadFrequently: true })!;
    if ("filter" in g) g.filter = `blur(${blur}px)${flat ? " brightness(0) invert(1)" : ""}`;
    g.imageSmoothingQuality = "high";
    g.drawImage(im, 0, 0, w, h);
    return g.getImageData(0, 0, w, h);
  };
  const [tone, line, soft] = [make(1.8, false), make(2, true), make(26, false)];
  const d = tone.data;
  const luma = (a: Uint8ClampedArray, i: number) => a[i] * 0.4 + a[i + 1] * 0.45 + a[i + 2] * 0.15;
  for (let i = 0; i < d.length; i += 4) {
    const v = luma(d, i);
    [d[i], d[i + 1], d[i + 2], d[i + 3]] = [v, line.data[i + 3], (luma(soft.data, i) * soft.data[i + 3]) / 255, 255];
  }
  return tone;
}

export default function PortraitPill() {
  const ref = useRef<HTMLCanvasElement>(null);
  const arrived = useRef(0);
  const [live, setLive] = useState(false);
  const life = useRevive(ref);
  useEffect(() => {
    const cv = ref.current!;
    const still = prefersReduced();
    let quad: Quad | null = null;
    let [raf, dead, last, time] = [0, false, 0, 6];
    const aim = { x: 0, y: 0, tx: 0, ty: 0, on: 0, to: 0 };
    const paint = () => {
      if (!quad || !cv.clientWidth) return;
      const [w, h, dpr] = fit(cv);
      const bw = (h * 1.3 * 96) / 121;
      quad.set("uRes", w, h);
      quad.set("uDpr", dpr);
      quad.set("uTime", time);
      quad.set("uIn", still ? 1 : arrived.current);
      quad.set("uAim", aim.x, aim.y);
      quad.set("uNear", aim.on);
      quad.set("uBox", (w - bw) / 2, h * -0.09, bw);
      quad.draw();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      time += dt;
      arrived.current = Math.min(1, arrived.current + dt / ARRIVE);
      const k = 1 - Math.exp(-dt * 6);
      aim.x += (aim.tx - aim.x) * k;
      aim.y += (aim.ty - aim.y) * k;
      aim.on += (aim.to - aim.on) * k;
      paint();
      raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(paint);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (e?.isIntersecting && !still && (arrived.current > 0 || e.intersectionRatio > 0.25)) raf = requestAnimationFrame(tick);
    }, { threshold: [0, 0.3] });
    const im = new Image();
    im.src = pixels;
    void im.decode().then(() => {
      if (dead) return;
      quad = createQuad(cv, FRAG);
      if (!quad) return;
      const { gl } = quad;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, plate(im));
      setLive(true);
      ro.observe(cv);
      io.observe(cv);
    }).catch(() => {});
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      [aim.tx, aim.ty] = [e.clientX - b.left, e.clientY - b.top];
      if (aim.on < 0.02) [aim.x, aim.y] = [aim.tx, aim.ty];
      aim.to = aim.ty > 0 && aim.ty < b.height ? 1 : 0;
    };
    const leave = () => { aim.to = 0; };
    if (!still) {
      window.addEventListener("pointermove", move, { passive: true });
      cv.addEventListener("pointerleave", leave);
    }
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
      quad?.dispose();
    };
  }, [life]);
  return (
    <div className={`ab-pill ${live ? "is-live" : ""}`}>
      <img src="/om-m-doddamani.webp" alt="Om M Doddamani, AI product engineer: an engraved portrait in glasses and a black turtleneck" width={800} height={1000} />
      <canvas key={life} ref={ref} aria-hidden="true" />
    </div>
  );
}
