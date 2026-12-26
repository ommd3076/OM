import { useEffect, useRef } from "react";
import type { PortfolioProject } from "../data/portfolio";
import { LOOP, MOTION, drawMotion, type Motion } from "./cardMotion";
import { fit, prefersReduced } from "./gl";

/** A hero card: its title over a loop of motion graphics about the project. `delay` keeps neighbours out of step. */
export default function Poster({ project, delay = 0, motion }: { project: PortfolioProject; delay?: number; motion?: Motion }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const m = motion ?? MOTION[project.slug];
  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g || !m) return;
    const still = prefersReduced();
    let raf = 0;
    const paint = (now: number) => {
      const [w, h, dpr] = fit(cv);
      if (!w) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawMotion(g, m, still ? m.still : (now / 1000 + delay) % LOOP, w, h, copy.current?.offsetHeight ?? 108);
    };
    const tick = (now: number) => { paint(now); raf = requestAnimationFrame(tick); };
    const ro = new ResizeObserver(() => paint(performance.now()));
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e?.isIntersecting && !still) raf = requestAnimationFrame(tick); });
    io.observe(cv);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [m, delay]);
  return (
    <div className="poster" style={{ backgroundColor: project.color, color: project.ink }}>
      <canvas ref={ref} aria-hidden="true" />
      <div ref={copy} className="poster-copy" style={{ backgroundColor: project.slug === "palintrace" ? project.color : undefined }}>
        <p className="poster-title">{project.title}</p>
        <p className="poster-line">{project.line}</p>
      </div>
    </div>
  );
}
