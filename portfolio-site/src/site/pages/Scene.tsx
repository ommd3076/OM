import { useEffect, useRef } from "react";
import { SCENES, SH, SW } from "./scenes";

/** A project's idea, drawn live on a 1600 by 1000 sheet that is cropped to fill its frame. Only runs while `on`. */
export default function Scene({ slug, on }: { slug: string; on: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const g = cv.getContext("2d")!;
    const make = SCENES[slug];
    if (!make) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = make();
    const point = { x: SW / 2, y: SH / 2, on: false };
    let [raf, t, last] = [0, still ? scene.still : 0, 0];
    const draw = (dt: number) => {
      g.save();
      g.clearRect(0, 0, cv.width, cv.height);
      const k = Math.min(cv.width / SW, cv.height / SH);
      g.translate((cv.width - SW * k) / 2, (cv.height - SH * k) / 2);
      g.scale(k, k);
      g.lineCap = g.lineJoin = "round";
      scene.draw(g, t, dt, point);
      g.restore();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      t += dt;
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
      Object.assign(point, { x: ((e.clientX - b.left) / b.width) * SW, y: ((e.clientY - b.top) / b.height) * SH, on: true });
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
