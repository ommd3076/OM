import { useCallback, useEffect, useRef, useState } from "react";
import { createQuad, fit, prefersReduced, rgb, type Quad } from "./gl";

// Vertical pill carousel, matched to refs/Screen Recording 2026-12-13 005744.mp4:
// clean centre pill, edge pills pulled through a lens with colour fringes, each step a
// fast start and a long landing (settles at about 1.6 s).
interface Chapter {
  when: string;
  title: string;
  body: string;
  glyph: string;
  bg: string;
  ink: string;
}

const CHAPTERS: Chapter[] = [
  {
    when: "Covid years",
    title: "First, I experimented.",
    body: "I started experimenting with AI during Covid. By 2023, experimenting wasn’t enough.",
    glyph: ">_",
    bg: "#0062ff",
    ink: "#ffffff",
  },
  {
    when: "2023",
    title: "Then I built one.",
    body: "In 2023 I built my first AI product. I went from using AI to making things with it.",
    glyph: "23",
    bg: "#ffe600",
    ink: "#131313",
  },
  {
    when: "Semester one",
    title: "Then I asked why.",
    body: "I’ve done research since my first semester. Building shows me what works. Research makes me prove it.",
    glyph: "S1",
    bg: "#efefeb",
    ink: "#131313",
  },
  {
    when: "Cerenetics",
    title: "Then I founded.",
    body: "I founded Cerenetics. Then I shut it down, on purpose, because I still had more to learn.",
    glyph: "C",
    bg: "#131313",
    ink: "#ffffff",
  },
  {
    when: "Palintrace",
    title: "Then I went deep.",
    body: "I spent months on one question. How does an agent repeat a task without breaking something it can’t undo? Palintrace is my answer.",
    glyph: "||",
    bg: "#ff1f0f",
    ink: "#131313",
  },
  {
    when: "Next",
    title: "Now I want a team.",
    body: "I want to join an early AI startup, learn how it runs from the inside, and build products people keep using.",
    glyph: "->",
    bg: "#2bff00",
    ink: "#131313",
  },
];

const N = CHAPTERS.length;
const PILL_W = 220;
const PILL_H = 296;
const STEP_MS = 1600;
const OUT_MS = 280;

/** Time to read a chapter: the text lands first, then about 200 words a minute. */
const dwell = (c: Chapter) => 2600 + c.body.split(" ").length * 300;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform float uPos; uniform float uN; uniform float uS;
uniform vec3 uBg; uniform sampler2D uTex;
const vec2 HALF = vec2(110.0, 148.0);
const float PITCH = 336.0;
float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec4 pill(vec2 q){
  float f = q.y / PITCH + uPos;
  float i = floor(f + 0.5);
  vec2 l = vec2(q.x, (f - i) * PITCH);
  float a = 1.0 - smoothstep(-0.75, 0.75, sdRound(l, HALF, 110.0));
  if (a <= 0.0) return vec4(0.0);
  vec2 uv = clamp((l + HALF) / (2.0 * HALF), 0.002, 0.998);
  vec3 c = texture2D(uTex, vec2((mod(i, uN) + uv.x) / uN, uv.y)).rgb;
  return vec4(c * a, a);
}
vec2 lens(vec2 q, float t, float k){
  float s = q.y < 0.0 ? -1.0 : 1.0;
  float y0 = 150.0;
  float over = max(0.0, abs(q.y) - y0);
  return vec2(q.x / (1.0 + 0.44 * t * t * t * k), s * (min(abs(q.y), y0) + over * (1.0 - 0.42 * t * k)));
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 q = (p - 0.5 * uRes) / uS;
  float halfH = 0.5 * uRes.y / uS;
  float t = smoothstep(150.0, halfH + 10.0, abs(q.y));
  vec3 col = vec3(0.0); vec3 al = vec3(0.0);
  for (int j = 0; j < 9; j++) {
    float o = (float(j) / 8.0 - 0.5) * t * t * 54.0;
    vec2 b = q + vec2(0.0, o);
    vec4 r = pill(lens(b, t, 0.88));
    vec4 g = pill(lens(b, t, 1.0));
    vec4 u = pill(lens(b, t, 1.12));
    col += vec3(r.r, g.g, u.b); al += vec3(r.a, g.a, u.a);
  }
  col /= 9.0; al /= 9.0;
  gl_FragColor = vec4(col + uBg * (1.0 - al), 1.0);
}`;

function drawAtlas(): HTMLCanvasElement {
  const W = PILL_W * 2;
  const H = PILL_H * 2;
  const c = document.createElement("canvas");
  c.width = W * N;
  c.height = H;
  const x = c.getContext("2d")!;
  CHAPTERS.forEach((ch, i) => {
    x.save();
    x.translate(i * W, 0);
    x.beginPath();
    x.rect(0, 0, W, H);
    x.clip();
    x.fillStyle = ch.bg;
    x.fillRect(0, 0, W, H);
    // Halftone rising from the bottom, the same dots as the Palintrace cards.
    x.fillStyle = ch.ink;
    const cell = 20;
    for (let gy = cell / 2; gy < H; gy += cell) {
      const k = Math.max(0, (gy / H - 0.6) / 0.4);
      const r = cell * 0.46 * Math.sqrt(k);
      if (r < 1) continue;
      for (let gx = cell / 2; gx < W; gx += cell) {
        x.beginPath();
        x.arc(gx, gy, r, 0, Math.PI * 2);
        x.fill();
      }
    }
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = `220px "WIN95FA", monospace`;
    x.fillText(ch.glyph, W / 2, H * 0.4);
    x.restore();
  });
  return c;
}

const settle = (t: number) => {
  // Short ramp up, then a long exponential landing.
  const ramp = 0.1;
  const k = 6.5;
  const raw = (v: number) =>
    v < ramp ? (v * v) / (2 * ramp) : ramp / 2 + (1 - Math.exp(-k * (v - ramp))) / k;
  return raw(t) / raw(1);
};

export default function StoryPills() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0); // where the pills are heading
  const [shown, setShown] = useState(0); // which text is on screen
  const [leaving, setLeaving] = useState(false);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const pos = useRef(0);
  const slot = useRef(0);
  const paint = useRef<() => void>(() => {});
  const raf = useRef(0);

  // WebGL setup
  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    let quad: Quad | null = null;
    let dead = false;
    const ready = document.fonts.load('220px "WIN95FA"', "23>_").catch(() => []);
    void ready.then(() => {
      if (dead) return;
      quad = createQuad(cv, FRAG);
      if (!quad) return;
      const { gl } = quad;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      paint.current = () => {
        const [w, h, dpr] = fit(cv);
        quad?.set("uRes", w, h);
        quad?.set("uDpr", dpr);
        quad?.set("uS", Math.min(1, h / 620));
        quad?.set("uN", N);
        quad?.set("uBg", ...rgb("#fdfcfc"));
        quad?.set("uPos", pos.current);
        quad?.draw();
      };
      paint.current();
    });
    const ro = new ResizeObserver(() => paint.current());
    ro.observe(cv);
    return () => {
      dead = true;
      ro.disconnect();
      paint.current = () => {};
      quad?.dispose();
    };
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    slot.current += dir;
    const next = ((slot.current % N) + N) % N;
    setIndex(next);
    cancelAnimationFrame(raf.current);
    if (prefersReduced()) {
      pos.current = slot.current;
      paint.current();
      setShown(next);
      return;
    }
    setLeaving(true);
    const from = pos.current;
    const to = slot.current;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / STEP_MS));
      pos.current = from + (to - from) * settle(t);
      paint.current();
      if (t < 1) raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
  }, []);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Old text leaves, then the new text writes itself in.
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => {
      setShown(index);
      setLeaving(false);
    }, OUT_MS);
    return () => window.clearTimeout(t);
  }, [leaving, index]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(Boolean(e?.isIntersecting)), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = inView && !paused && !held && !leaving;
  useEffect(() => {
    if (!running || prefersReduced()) return;
    const t = window.setTimeout(() => step(1), dwell(CHAPTERS[shown]));
    return () => window.clearTimeout(t);
  }, [running, shown, step]);

  const ch = CHAPTERS[shown];
  const live = inView && !leaving;
  let n = 0;

  return (
    <div
      ref={root}
      className="pills"
      role="group"
      aria-roledescription="carousel"
      aria-label="My story"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <div className={`pills-head ${live ? "is-in" : ""} ${leaving ? "is-out" : ""}`} key={`h${shown}`}>
        <p className="pills-when">{ch.when}</p>
        <h3 className="pills-title" aria-label={ch.title}>
          {ch.title.split(" ").map((word, wi) => (
            <span className="pills-word" aria-hidden="true" key={wi}>
              {[...word].map((c, ci) => (
                <span className="pills-char" style={{ animationDelay: `${n++ * 34}ms` }} key={ci}>
                  {c}
                </span>
              ))}
            </span>
          ))}
        </h3>
      </div>

      <div className="pills-stage">
        <canvas ref={canvas} aria-hidden="true" />
        <span className="pills-corner tl" aria-hidden="true">Om</span>
        <span className="pills-corner tr" aria-hidden="true">Story</span>
        <span className="pills-corner bl" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <span className="pills-corner br" aria-hidden="true">{String(N).padStart(2, "0")}</span>
      </div>

      <div className={`pills-body ${live ? "is-in" : ""} ${leaving ? "is-out" : ""}`} key={`b${shown}`}>
        <p aria-label={ch.body}>
          {ch.body.split(" ").map((word, i) => (
            <span aria-hidden="true" key={i}>
              <span className="pills-bw" style={{ animationDelay: `${420 + i * 55}ms` }}>
                {word}
              </span>{" "}
            </span>
          ))}
        </p>
      </div>

      <div className="pills-controls">
        <button type="button" onClick={() => step(-1)} aria-label="Previous chapter">←</button>
        <button type="button" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? "Play" : "Pause"}
        </button>
        <button type="button" onClick={() => step(1)} aria-label="Next chapter">→</button>
      </div>
    </div>
  );
}
