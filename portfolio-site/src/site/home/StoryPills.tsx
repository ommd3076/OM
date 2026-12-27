import { useEffect, useRef, useState } from "react";
import { createQuad, fit, prefersReduced, rgb, useRevive, type Quad } from "./gl";

// Vertical pill carousel, matched to refs/Screen Recording 2026-12-13 005744.mp4:
// clean centre pill, edge pills pulled through a lens with colour fringes. Scroll moves it,
// slowly on purpose (owner, 2026-12-25): each chapter holds, then hands over to the next.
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
    title: "The world stopped. I started.",
    body: "I began experimenting with AI during Covid. By 2023, experimenting wasn’t enough.",
    glyph: ">_",
    bg: "#0062ff",
    ink: "#ffffff",
  },
  {
    when: "2023",
    title: "The first one was a book.",
    body: "A digital book, early 2023, my first AI product. Before it, I used AI. After it, I built with it.",
    glyph: "23",
    bg: "#ffe600",
    ink: "#131313",
  },
  {
    when: "Semester one",
    title: "It worked. But why?",
    body: "I’ve done research since my first semester. “It works” is where building ends. It’s where research begins.",
    glyph: "S1",
    bg: "#efefeb",
    ink: "#131313",
  },
  {
    when: "Before my company",
    title: "I went looking for people.",
    body: "I met a lot of them, founders among them. The person who walked in is not the one who walked out.",
    glyph: "hi",
    bg: "#ff7ac8",
    ink: "#131313",
  },
  {
    when: "Cerenetics",
    title: "I founded it. I ended it.",
    body: "I ran a company, then shut it down on purpose. I still had more to learn.",
    glyph: "C",
    bg: "#131313",
    ink: "#ffffff",
  },
  {
    when: "Palintrace",
    title: "Some doors lock behind you.",
    body: "I spent months on one question. How does a machine repeat a task without breaking something it can’t undo? Palintrace is my answer.",
    glyph: "||",
    bg: "#ff1f0f",
    ink: "#131313",
  },
  {
    when: "Next",
    title: "Now I need a crew.",
    body: "I want to join an early AI startup, learn how it runs from the inside, and build what people keep coming back to.",
    glyph: "->",
    bg: "#2bff00",
    ink: "#131313",
  },
];

const N = CHAPTERS.length;
const PILL_W = 220;
const PILL_H = 296;
const OUT_MS = 280;
/** Share of each chapter's scroll where the pill stays still. */
const HOLD = 0.55;

/** Scroll progress, in chapters, to pill position: flat while reading, eased in between. */
const track = (v: number) => {
  const i = Math.min(N - 1, Math.floor(v));
  const t = Math.max(0, (v - i - HOLD) / (1 - HOLD));
  return Math.min(N - 1, i + t * t * (3 - 2 * t));
};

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

export default function StoryPills() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0); // where the pills are heading
  const [shown, setShown] = useState(0); // which text is on screen
  const [inView, setInView] = useState(false);
  const leaving = index !== shown;
  const pos = useRef(0);
  const life = useRevive(canvas);
  const paint = useRef<() => void>(() => {});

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
  }, [life]);

  // Scroll drives the pills. A little lag keeps a mouse wheel from making it jump.
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReduced()) return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const pin = el.firstElementChild as HTMLElement;
      const room = el.offsetHeight - pin.offsetHeight;
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const v = Math.min(1, Math.max(0, (top - el.getBoundingClientRect().top) / room)) * N;
      const goal = track(v);
      const next = pos.current + (goal - pos.current) * (1 - Math.pow(0.004, dt));
      if (Math.abs(next - pos.current) > 0.0002) {
        pos.current = next;
        paint.current();
        setIndex(Math.round(next));
      }
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => {
      setInView(Boolean(e?.isIntersecting));
      cancelAnimationFrame(raf);
      if (e?.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  // Old text leaves, then the new text writes itself in.
  useEffect(() => {
    if (index === shown) return;
    const t = window.setTimeout(() => setShown(index), OUT_MS);
    return () => window.clearTimeout(t);
  }, [index, shown]);

  const ch = CHAPTERS[shown];
  const live = inView && !leaving;
  let n = 0;

  return (
    <>
      <div ref={root} className="pills-scroll" style={{ height: `calc(100svh + ${N * 85}svh)` }} aria-hidden="true">
        <div className="pills">
          <div className={`pills-head ${live ? "is-in" : ""} ${leaving ? "is-out" : ""}`} key={`h${shown}`}>
            <p className="pills-when">{ch.when}</p>
            <p className="pills-title">
              {/* Each sentence starts on its own line. */}
              {ch.title.split(/(?<=[.?]) /).map((sentence) => (
                <span className="pills-sentence" key={sentence}>
                  {sentence.split(" ").map((word, wi) => (
                    <span className="pills-word" key={wi}>
                      {[...word].map((c, ci) => (
                        <span className="pills-char" style={{ animationDelay: `${n++ * 34}ms` }} key={ci}>
                          {c}
                        </span>
                      ))}
                    </span>
                  ))}
                </span>
              ))}
            </p>
          </div>

          <div className="pills-stage">
            <span className="pills-spare" style={{ background: CHAPTERS[index].bg, color: CHAPTERS[index].ink }}>{CHAPTERS[index].glyph}</span>
            <canvas key={life} ref={canvas} />
            <span className="pills-corner bl">{index + 1}</span>
            <span className="pills-corner br">{N}</span>
          </div>

          <div className={`pills-body ${live ? "is-in" : ""} ${leaving ? "is-out" : ""}`} key={`b${shown}`}>
            <p>
              {ch.body.split(" ").map((word, i) => (
                <span key={i}>
                  <span className="pills-bw" style={{ animationDelay: `${360 + i * 55}ms` }}>
                    {word}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>
        </div>
      </div>
      {/* The same story as plain text: for screen readers, and on screen with reduced motion. */}
      <ol className="pills-plain">
        {CHAPTERS.map((c) => (
          <li key={c.title}>
            <p className="pills-when">{c.when}</p>
            <h3 className="pills-title">{c.title}</h3>
            <p>{c.body}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
