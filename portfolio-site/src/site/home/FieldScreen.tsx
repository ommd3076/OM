import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { featured as projects } from "../data/portfolio";
import { prefersReduced, useRevive } from "./gl";
import { createRibbon, groundOf } from "./ribbon";

// The window that arrives after the hero cards. It runs by itself: the row of cards turns over and the next
// project comes to the front. Clicking a card, or one of the marks below, brings that one forward.
const HOLD = 2.6;   // seconds on each project
const MOVE = 1.7;   // seconds for one turn

const wrap = (i: number) => ((i % projects.length) + projects.length) % projects.length;
const ease = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

export default function FieldScreen() {
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(true);
  const [chosen, setChosen] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const go = useRef<(by: number) => void>(() => {});
  const run = useRef(true);
  const life = useRevive(canvas);

  useEffect(() => {
    const cv = canvas.current!;
    const ribbon = createRibbon(cv, projects.map((p) => p.slug));
    if (!ribbon) return;
    const still = prefersReduced();
    const aim = { x: 0, y: 0, tx: 0, ty: 0 };
    let [from, to, t, held, time, last, raf] = [0, 0, 1, 0, 2, 0, 0];
    const paint = () => ribbon.paint(time, from + (to - from) * ease(t), t, from, to, [aim.x, aim.y]);
    go.current = (by) => {
      if (!by || t < 1) return;
      from = to; to += by; t = still ? 1 : 0; held = 0;
      setActive(wrap(to));
      if (still) { from = to; paint(); }
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      if (t < 1) t = Math.min(1, t + dt / MOVE);
      else if (run.current) held += dt;
      const q = 1 - Math.pow(0.01, dt);
      aim.x += (aim.tx - aim.x) * q; aim.y += (aim.ty - aim.y) * q;
      if (held > HOLD) { setChosen(false); go.current(1); }
      paint();
      raf = requestAnimationFrame(tick);
    };
    setActive(0);
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) { last = performance.now(); raf = requestAnimationFrame(tick); }
    });
    io.observe(cv);
    const spot = (e: PointerEvent | MouseEvent) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
    const card = (e: PointerEvent | MouseEvent) => { const [x, y] = spot(e); return Math.abs(y - 0.5) < 0.32 ? ribbon.hit(x * cv.clientWidth, cv.clientWidth, cv.clientHeight) : 0; };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const [x, y] = spot(e);
      aim.tx = x * 2 - 1; aim.ty = y * 2 - 1;
      cv.style.cursor = card(e) ? "pointer" : "";
    };
    const leave = () => { aim.tx = aim.ty = 0; };
    const click = (e: MouseEvent) => { const by = card(e); if (by) { setChosen(true); go.current(by); } };
    const host = cv.parentElement!;
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    cv.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      cv.removeEventListener("click", click);
      ribbon.dispose();
    };
  }, [life]);

  const p = projects[active];
  return (
    <div className="field" style={{ backgroundColor: groundOf(p.slug) }}>
      <canvas key={life} ref={canvas} aria-hidden="true" />
      <div className="field-bar">
        <p className="field-name" aria-live={chosen ? "polite" : "off"}><Link key={p.slug} to={`/projects/${p.slug}`}>{p.title}</Link></p>
        <div className="field-marks" role="group" aria-label="Projects">
          {projects.map((q, i) => (
            <button
              key={q.slug} type="button" aria-label={q.title} aria-pressed={i === active}
              onClick={() => {
                setChosen(true);
                // The short way round.
                const by = wrap(i - active);
                go.current(by > projects.length / 2 ? by - projects.length : by);
              }}
            />
          ))}
        </div>
        <button type="button" className="field-run" aria-label={running ? "Pause the animation" : "Play the animation"} onClick={() => { run.current = !running; setRunning(!running); }}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d={running ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2l10 6-10 6z"} /></svg>
        </button>
      </div>
    </div>
  );
}
