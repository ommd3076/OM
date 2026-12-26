import { useEffect, useRef, useState } from "react";
import { createQuad, fit, prefersReduced, useRevive, type Quad } from "../home/gl";

// "Work is worship." cast in gold: the letters become a height map, and a shader lights their edges.
// Without WebGL the same words keep a plain gold gradient.
const TEXT = "Work is worship.";
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform float uTime; uniform vec2 uAim; uniform float uSize;
uniform vec3 uG0; uniform vec3 uG1; uniform vec3 uG2;
uniform sampler2D uTex;
vec3 gold(float t){
  vec3 c = mix(vec3(0.20, 0.05, 0.0), vec3(0.62, 0.22, 0.02), smoothstep(0.0, 0.28, t));
  c = mix(c, vec3(0.96, 0.50, 0.07), smoothstep(0.22, 0.48, t));
  c = mix(c, vec3(1.0, 0.76, 0.25), smoothstep(0.45, 0.70, t));
  return mix(c, vec3(1.0, 0.96, 0.78), smoothstep(0.72, 1.0, t));
}
float high(vec2 uv){ vec4 s = texture2D(uTex, uv); return s.g * 0.45 + s.b * 0.55; }
/** A small four-pointed glint: position, and how bright it is now. */
float glint(vec2 p, vec3 g){
  if (g.z <= 0.0) return 0.0;
  vec2 d = abs(p - g.xy) / (uSize * 0.17 * (0.5 + 0.5 * g.z));
  float star = max(0.0, 1.0 - d.x - 9.0 * d.y) + max(0.0, 1.0 - d.y - 9.0 * d.x);
  return g.z * (star + 0.85 * exp(-dot(d, d) * 60.0));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 uv = p / uRes;
  vec4 s = texture2D(uTex, uv);
  float e = max(1.0, uSize * 0.008);
  vec2 d = vec2(e, 0.0);
  vec2 n = vec2(high(uv - d.xy / uRes) - high(uv + d.xy / uRes), high(uv - d.yx / uRes) - high(uv + d.yx / uRes));
  n *= 2.6;
  vec2 q = (p - 0.5 * uRes) / uSize;
  vec2 light = normalize(vec2(uAim.x * 0.9 + 0.2, uAim.y * 0.7 - 0.9));
  // The room the metal reflects: a few soft, slow bands.
  float room = 0.5 + 0.5 * sin(q.x * 1.5 + q.y * 3.4 + n.x * 3.0 + n.y * 4.2 - uTime * 0.55 + uAim.x * 1.6);
  float t = 0.40 + 0.26 * room + 0.44 * dot(n, light) - 0.16 * (q.y + 0.1);
  float sweep = fract(uTime * 0.115) * 11.0 - 5.5;
  float shine = exp(-pow((q.x + q.y * 0.55 - sweep) * 2.3, 2.0));
  t += shine * (0.34 + 0.4 * max(0.0, dot(n, light)));
  vec3 c = gold(clamp(t, 0.0, 1.0));
  c += vec3(1.0, 0.9, 0.62) * pow(max(0.0, dot(n, light)), 3.0) * 0.55;
  float g = min(1.0, glint(p, uG0) + glint(p, uG1) + glint(p, uG2));
  vec3 lit = mix(vec3(1.0, 0.72, 0.18), vec3(1.0, 0.97, 0.86), smoothstep(0.1, 0.7, g));
  gl_FragColor = vec4(mix(c * s.r, lit, g), max(s.r, g));
}`;

/** R: the letters. G and B: the same letters blurred a little and a lot, which gives them a rounded face. */
function letters(w: number, h: number, dpr: number, size: number) {
  const make = (blur: number) => {
    const c = document.createElement("canvas");
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.fillStyle = "#000";
    x.fillRect(0, 0, c.width, c.height);
    if (blur) x.filter = `blur(${blur * size * dpr}px)`;
    x.fillStyle = "#fff";
    x.textAlign = "center";
    x.textBaseline = "alphabetic";
    x.font = `italic ${size * dpr}px "Instrument Serif"`;
    x.fillText(TEXT, c.width / 2, c.height / 2 + size * dpr * 0.24);
    return x.getImageData(0, 0, c.width, c.height);
  };
  const [a, b, d] = [make(0), make(0.011), make(0.03)];
  for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b.data[i]; a.data[i + 2] = d.data[i]; a.data[i + 3] = 255; }
  return a;
}

export default function GoldLine() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [cast, setCast] = useState(false);
  const life = useRevive(canvas);

  useEffect(() => {
    const cv = canvas.current!;
    if (!("filter" in CanvasRenderingContext2D.prototype)) return;
    const still = prefersReduced();
    let quad: Quad | null = null;
    let [raf, dead, size] = [0, false, 100];
    let spots: number[][] = [];
    const aim = { x: 0, y: 0, tx: 0, ty: 0 };
    const paint = (time: number) => {
      if (!quad) return;
      quad.set("uTime", time);
      quad.set("uAim", aim.x, aim.y);
      quad.set("uSize", size);
      // Three small glints take turns on the top edges of the letters.
      for (let i = 0; i < 3; i++) {
        const beat = time / 2.7 + i / 3;
        const k = (beat % 1) / 0.36;
        const at = spots.length ? spots[(Math.floor(beat) * 7919 + i * 104729) % spots.length] : [0, 0];
        quad.set(`uG${i}`, at[0], at[1], still ? 0 : k < 1 ? Math.sin(Math.PI * k) ** 2 : 0);
      }
      quad.draw();
    };
    const tick = (t: number) => {
      aim.x += (aim.tx - aim.x) * 0.06;
      aim.y += (aim.ty - aim.y) * 0.06;
      paint(t / 1000);
      raf = requestAnimationFrame(tick);
    };
    const build = () => {
      if (!quad || !cv.clientWidth) return;
      const [w, h, dpr] = fit(cv);
      size = parseFloat(getComputedStyle(cv.parentElement!).fontSize);
      const cut = letters(w, h, dpr, size);
      spots = [];
      for (let y = 4; y < cut.height; y += 3) for (let x = 3; x < cut.width; x += 5) {
        const at = (dy: number) => cut.data[((y + dy) * cut.width + x) * 4];
        if (at(0) > 200 && at(-3) < 60) spots.push([x / dpr, y / dpr]);
      }
      quad.gl.texImage2D(quad.gl.TEXTURE_2D, 0, quad.gl.RGBA, quad.gl.RGBA, quad.gl.UNSIGNED_BYTE, cut);
      quad.set("uRes", w, h);
      quad.set("uDpr", dpr);
      paint(still ? 4.6 : performance.now() / 1000);
    };
    const ro = new ResizeObserver(build);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e?.isIntersecting && !still && quad) raf = requestAnimationFrame(tick);
    });
    void document.fonts.load('italic 100px "Instrument Serif"', TEXT).then(() => {
      if (dead) return;
      quad = createQuad(cv, FRAG);
      if (!quad) return;
      const { gl } = quad;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      setCast(true);
      build();
      ro.observe(cv);
      io.observe(cv);
    });
    const move = (e: PointerEvent) => { aim.tx = (e.clientX / window.innerWidth) * 2 - 1; aim.ty = (e.clientY / window.innerHeight) * 2 - 1; };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
      quad?.dispose();
    };
  }, [life]);

  return (
    <p className={`gold ${cast ? "is-cast" : ""}`}>
      <span>{TEXT}</span>
      <canvas key={life} ref={canvas} aria-hidden="true" />
    </p>
  );
}
