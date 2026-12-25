import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createQuad, fit, prefersReduced, rgb, type Quad } from "./gl";

// A coloured halftone wave leaves the button, dissolves the old face into dots and
// lets the new face resolve behind it (refs/Screen Recording 2026-12-12 072233.mp4).
const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec2 uO; uniform float uR; uniform float uRest; uniform float uT;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  const float cell = 6.0;
  vec2 id = floor(p / cell);
  vec2 c = (id + 0.5) * cell;
  float h = hash(id);
  float behind = uR - distance(c, uO);
  float front = smoothstep(-46.0 * h, 26.0, behind);
  float body = front * (1.0 - smoothstep(70.0, 250.0, behind + 60.0 * h));
  vec2 e = min(c, uRes - c);
  // The dots left at the edges never stop: two slow swells travel round the card.
  float swell = 0.5 + 0.5 * sin(uT * 1.5 + (c.x - c.y) * 0.017 + 0.7 * sin(uT * 0.6 + c.y * 0.021));
  float edge = 1.0 - smoothstep(0.0, 14.0 + 30.0 * swell, min(e.x, e.y) + 18.0 * h);
  float k = max(body, edge * front * uRest);
  float r = cell * 0.5 * sqrt(clamp(k, 0.0, 1.0)) * 0.92;
  float dotA = r < 0.35 ? 0.0 : 1.0 - smoothstep(r - 0.6, r + 0.4, distance(p, c));
  float ring = smoothstep(0.0, 120.0, behind);
  vec3 col = mix(uC, mix(uB, uA, smoothstep(0.0, 1.0, ring)), smoothstep(0.0, 60.0, behind));
  vec3 rest = mix(uC, uA, smoothstep(0.1, 0.8, (c.x + c.y) / (uRes.x + uRes.y)));
  col = mix(col, rest, smoothstep(150.0, 300.0, behind));
  float haze = body * 0.26;
  float a = clamp(dotA + haze * (1.0 - dotA), 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}`;

const WAVE_MS = 1500;

export interface DotCardProps {
  className?: string;
  /** Stays on the card while the faces change. */
  head: ReactNode;
  before: ReactNode;
  after: ReactNode;
  action: string;
  undo: string;
  colors: [string, string, string];
  /** Run once by itself when the card is first seen. */
  autoplay?: boolean;
}

export default function DotCard({ className = "", head, before, after, action, undo, colors, autoplay }: DotCardProps) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const quad = useRef<Quad | null>(null);
  const raf = useRef(0);
  const touched = useRef(false);
  const waving = useRef(false);
  const visible = useRef(false);
  const idle = useRef<() => void>(() => {});

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      quad.current?.dispose();
      quad.current = null;
    },
    [],
  );

  const run = useCallback(() => {
    const el = root.current;
    const cv = canvas.current;
    const btn = button.current;
    if (!el || !cv || !btn) return;
    if (prefersReduced()) {
      setOn((v) => !v);
      return;
    }
    quad.current ??= createQuad(cv, FRAG);
    const q = quad.current;
    if (!q) {
      setOn((v) => !v);
      return;
    }
    const [w, h, dpr] = fit(cv);
    const ox = btn.offsetLeft + btn.offsetWidth / 2;
    const oy = btn.offsetTop + btn.offsetHeight / 2;
    const reach = Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + 320;
    el.style.setProperty("--ox", `${ox}px`);
    el.style.setProperty("--oy", `${oy}px`);
    q.set("uRes", w, h);
    q.set("uDpr", dpr);
    q.set("uO", ox, oy);
    q.set("uA", ...rgb(colors[0]));
    q.set("uB", ...rgb(colors[1]));
    q.set("uC", ...rgb(colors[2]));
    setBusy(true);
    waving.current = true;
    const t0 = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - t0) / WAVE_MS));
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const r = e * reach;
      el.style.setProperty("--r", `${r.toFixed(1)}px`);
      q.set("uR", r);
      q.set("uRest", 0.9 - 0.35 * t);
      q.set("uT", now / 1000);
      q.draw();
      if (t < 1) raf.current = requestAnimationFrame(frame);
      else {
        setOn((v) => !v);
        setBusy(false);
        waving.current = false;
        idle.current();
      }
    };
    idle.current = () => {
      cancelAnimationFrame(raf.current);
      const loop = (now: number) => {
        if (waving.current || !visible.current) return;
        fit(cv);
        q.set("uT", now / 1000);
        q.draw();
        raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);
    };
    cancelAnimationFrame(raf.current);
    el.style.setProperty("--r", "0px");
    raf.current = requestAnimationFrame(frame);
  }, [colors]);

  // The idle loop only runs while the card is on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      visible.current = Boolean(e?.isIntersecting);
      if (visible.current && !waving.current) idle.current();
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!autoplay || !el || prefersReduced()) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (!entry?.isIntersecting) return;
        timer = window.setTimeout(() => {
          io.disconnect();
          if (!touched.current) run();
        }, 1800);
      },
      { threshold: 0.7 },
    );
    io.observe(el);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [autoplay, run]);

  const face = (node: ReactNode, shown: boolean) => (
    <div className={`dot-face ${busy ? (shown ? "is-leaving" : "is-coming") : shown ? "" : "is-off"}`} inert={!shown} aria-hidden={!shown}>
      {node}
    </div>
  );

  return (
    <div ref={root} className={`dot-card ${className}`}>
      <div className="dot-head">{head}</div>
      <div className="dot-faces" aria-live="polite">
        {face(before, !on)}
        {face(after, on)}
      </div>
      <button
        ref={button}
        type="button"
        className={`dot-btn ${on ? "is-on" : ""}`}
        aria-disabled={busy}
        onClick={() => {
          touched.current = true;
          if (!busy) run();
        }}
      >
        {on ? undo : action}
      </button>
      <canvas ref={canvas} className="dot-canvas" aria-hidden="true" />
    </div>
  );
}
