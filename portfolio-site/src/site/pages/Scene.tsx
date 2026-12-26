import { useEffect, useRef } from "react";
import { SH, SW, type SceneDef } from "./draw";
import { SCENES } from "./scenes";

/** A project's idea, drawn live on a 1600 by 1000 sheet fitted to its frame. Runs while `on`, holds its last frame after, and starts again next time. */
export default function Scene({ slug, on }: { slug: string; on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const kept = useRef<{ slug: string; scene: SceneDef; t: number } | null>(null);
  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    const make = SCENES[slug];
    if (!make) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (on || kept.current?.slug !== slug) {
      const scene = make();
      kept.current = { slug, scene, t: still ? scene.still : 0 };
    }
    const run = kept.current!;
    const { scene } = run;
    const sheet = scene.h ?? SH;
    const point = { x: SW / 2, y: sheet / 2, on: false };
    let [raf, last] = [0, 0];
    const draw = (dt: number) => {
      g.save();
      g.clearRect(0, 0, cv.width, cv.height);
      const k = Math.min(cv.width / SW, cv.height / sheet);
      g.translate((cv.width - SW * k) / 2, (cv.height - sheet * k) / 2);
      g.scale(k, k);
      g.lineCap = g.lineJoin = "round";
      scene.draw(g, run.t, dt, point);
      g.restore();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      run.t += dt;
      draw(dt);
      raf = requestAnimationFrame(tick);
    };
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(cv.clientWidth * dpr);
      cv.height = Math.round(cv.clientHeight * dpr);
      draw(0);
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const onMove = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      Object.assign(point, { x: ((e.clientX - b.left) / b.width) * SW, y: ((e.clientY - b.top) / b.height) * sheet, on: true });
    };
    const onLeave = () => { point.on = false; };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerleave", onLeave);
    if (on && !still) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, [slug, on]);
  return <canvas ref={ref} className="scene" aria-hidden="true" />;
}
