import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { featured as projects, profile } from "../data/portfolio";
import { prefersReduced, useRevive } from "./gl";
import { SHEETS, createWall, type Look } from "./wall";

// The window that arrives after the hero cards. It runs by itself: every few seconds the whole picture
// turns over into the next project's symbol. Pointing at a name shows that project and holds it there.
const HOLD = 5.4;   // seconds on each project
const FLIP = 1.5;   // seconds to turn over

export default function FieldScreen({ look = "tiles" }: { look?: Look }) {
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(true);
  const [chosen, setChosen] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const go = useRef<(i: number) => void>(() => {});
  const auto = useRef({ run: true, over: false });
  const life = useRevive(canvas);

  useEffect(() => {
    const cv = canvas.current!;
    const wall = createWall(cv, projects.map((p) => p.slug), look);
    if (!wall) return;
    const still = prefersReduced();
    const aim = { x: 0, y: 0, on: 0, tx: 0, ty: 0, ton: 0 };
    let [from, to, mix, held, time, last, raf] = [0, 0, 1, 0, 3, 0, 0];
    const paint = () => wall.paint(time, mix, from, to, aim);
    go.current = (i) => {
      if (i === to) return;
      // A new choice mid-turn starts from whichever picture is mostly showing.
      if (mix > 0.5) from = to;
      to = i; mix = still ? 1 : 0; held = 0;
      if (still) paint();
    };
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      mix = Math.min(1, mix + dt / FLIP);
      const q = 1 - Math.pow(0.002, dt);
      aim.x += (aim.tx - aim.x) * q; aim.y += (aim.ty - aim.y) * q; aim.on += (aim.ton - aim.on) * q;
      if (auto.current.run && !auto.current.over) held += dt;
      if (held > HOLD) { const next = (to + 1) % projects.length; go.current(next); setActive(next); setChosen(false); }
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
    const move = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      const s = cv.clientWidth / b.width;          // the window is scaled while it arrives
      aim.tx = (e.clientX - b.left) * s; aim.ty = (e.clientY - b.top) * s;
      if (aim.on < 0.05) { aim.x = aim.tx; aim.y = aim.ty; }
      aim.ton = 1;
    };
    const leave = () => { aim.ton = 0; };
    const host = cv.parentElement!;
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      wall.quad.dispose();
    };
  }, [life, look]);

  const pick = (i: number) => {
    setChosen(true);
    if (i === active) return;
    setActive(i);
    go.current(i);
  };
  const p = projects[active];
  const sheet = SHEETS[p.slug];

  return (
    <div className="field" style={{ backgroundColor: sheet.colors[0], color: sheet.ink }}>
      <canvas key={life} ref={canvas} aria-hidden="true" />
      <p className="field-who">
        {profile.name}, {profile.role}
      </p>
      <div
        className="field-list" role="group" aria-label="Projects"
        onPointerEnter={(e) => { auto.current.over = e.pointerType === "mouse"; }}
        onPointerLeave={() => { auto.current.over = false; }}
      >
        {projects.map((q, i) => (
          <button
            key={q.slug}
            type="button"
            aria-pressed={i === active}
            onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
            onClick={() => pick(i)}
          >
            {q.title}
          </button>
        ))}
      </div>
      <div className="field-read" aria-live={chosen ? "polite" : "off"}>
        <p key={p.slug}>{p.line}</p>
        <Link to={`/projects/${p.slug}`}>Open {p.title}</Link>
      </div>
      <button type="button" className="field-run" aria-label={running ? "Pause the animation" : "Play the animation"} onClick={() => { auto.current.run = !running; setRunning(!running); }}>
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d={running ? "M3 2h3.5v12H3zM9.5 2H13v12H9.5z" : "M4 2l10 6-10 6z"} /></svg>
      </button>
    </div>
  );
}
