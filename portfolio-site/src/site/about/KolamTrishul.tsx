import { useEffect, useRef, useState } from "react";
import { prefersReduced } from "../home/gl";
import { PILL_FOOT, build, pillHalf, type Shape } from "./trishul";

// A broad trishul that holds the portrait pill. At the top of the page it is only a faint shape; scrolling inks it in.
function Drawing({ s, ghost }: { s: Shape; ghost?: boolean }) {
  const half = (
    <>
      <path d={s.horn} className="kt-ink" />
      {!ghost && <path d={s.vein} className="kt-vein" strokeWidth={s.thin} />}
      <path d={s.spear} className="kt-ink" />
    </>
  );
  return (
    <svg width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`}>
      <g>{half}</g>
      <g transform={`matrix(-1 0 0 1 ${s.w} 0)`}>{half}</g>
      <path d={s.blade} className="kt-ink" />
      {/* The ringed disc under the blade, cut out of the horns by a pale ring as in the reference. */}
      <circle cx={s.disc[0]} cy={s.disc[1]} r={s.disc[2] * 1.12} className="kt-gap" />
      <circle cx={s.disc[0]} cy={s.disc[1]} r={s.disc[2] * 0.95} className="kt-ring" strokeWidth={s.disc[2] * 0.09} />
      <circle cx={s.disc[0]} cy={s.disc[1]} r={s.disc[2] * 0.74} className="kt-ink" />
      <circle cx={s.disc[0]} cy={s.disc[1]} r={s.disc[2] * 0.15} className="kt-gap" />
      <circle cx={s.dot[0]} cy={s.dot[1]} r={s.dot[2]} className="kt-ink" />
    </svg>
  );
}

export default function KolamTrishul() {
  const root = useRef<HTMLDivElement>(null);
  const [shape, setShape] = useState<Shape | null>(null);

  useEffect(() => {
    const el = root.current!;
    const host = el.parentElement!;
    const measure = () => {
      const pill = host.querySelector<HTMLElement>(".ab-pill");
      if (!pill) return;
      const [w, h] = [host.clientWidth, host.clientHeight];
      const foot = pill.offsetTop + pill.clientHeight - PILL_FOOT;
      setShape(build(w, h, foot - 2 * pillHalf(pill.clientWidth, pill.clientHeight), foot));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  // The ink follows the reader down the page. Two boxes slide against each other, so nothing is repainted.
  useEffect(() => {
    if (!shape) return;
    const el = root.current!;
    const [box, art] = [el.querySelector<HTMLElement>(".kt-wipe")!, el.querySelector<HTMLElement>(".kt-wipe > div")!];
    if (prefersReduced()) { box.style.transform = art.style.transform = "none"; return; }
    let [now, want, raf] = [-1, 0, 0];
    const target = () => {
      const top = -el.getBoundingClientRect().top;
      const end = Math.max(1, shape.h - window.innerHeight * 0.86);
      return Math.min(1, Math.max(0, (top - 24) / (end - 24)));
    };
    const place = () => {
      const y = (1 - now) * shape.h;
      box.style.transform = `translate3d(0,${-y}px,0)`;
      art.style.transform = `translate3d(0,${y}px,0)`;
    };
    const step = () => {
      now += (want - now) * 0.14;
      if (Math.abs(want - now) < 0.0004) now = want;
      place();
      raf = now === want ? 0 : requestAnimationFrame(step);
    };
    const read = () => { want = target(); if (!raf && want !== now) raf = requestAnimationFrame(step); };
    now = want = target();
    place();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [shape]);

  return (
    <div ref={root} className="kt" aria-hidden="true">
      {shape && (
        <>
          <div className="kt-ghost"><Drawing s={shape} ghost /></div>
          <div className="kt-wipe"><div><Drawing s={shape} /></div></div>
        </>
      )}
    </div>
  );
}
