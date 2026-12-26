import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Px } from "../home/Heading";
import { profile } from "../data/portfolio";
import { counts, everything } from "../data/more";
import Film from "./Film";

// The greeting, then one poster that keeps re-forming. Reference: Stephen Kelman, "6 Sheet Poster Grid
// System in colour": small text, one or two white blocks gliding on a thin grid, colours wiping over each other.
const SHOW = ["palintrace", "fleetio", "tact", "costellar", "seasify"].map((s) => everything.find((p) => p.slug === s)!);
const HOLD_MS = 5200;

export default function Greeting() {
  const frame = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [under, setUnder] = useState(SHOW[0].color);
  const [seen, setSeen] = useState(false);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 });
    io.observe(frame.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !seen) return;
    const t = window.setTimeout(() => {
      setUnder(SHOW[step].color);
      setStep((step + 1) % SHOW.length);
    }, HOLD_MS);
    return () => window.clearTimeout(t);
  }, [step, paused, seen]);

  const p = SHOW[step];
  return (
    <section className="hi" aria-label="Introduction">
      <h1>Hi, I’m Om. Here’s what I’ve <Px>built.</Px></h1>
      <p className="hi-line">{counts.shown} projects, starting with my very first website.</p>
      <div className="hi-actions">
        <a className="hi-mail" href={`mailto:${profile.email}`}>Email me</a>
        <a className="hi-all" href="#all">See all {counts.shown}</a>
      </div>

      <div ref={frame} className={`hi-poster s${step % 4}`} style={{ "--c": p.color, "--ink": p.ink, backgroundColor: under } as CSSProperties}>
        <span key={step} className="hi-wipe" aria-hidden="true" />
        <span className="wk-grid" aria-hidden="true" />
        <div className="hi-film">
          {SHOW.map((q, i) => (
            <div key={q.slug} className={i === step ? "is-on" : ""} aria-hidden={i !== step}>
              <Film project={q} on={seen && !paused && i === step} eager={i === step} />
            </div>
          ))}
        </div>
        <div className="hi-note"><p key={step}><strong>{p.fact.n}</strong>{p.fact.t}</p></div>
        <p key={`t${step}`} className="hi-name"><span>{p.title}</span><span>{p.line}</span></p>
      </div>
      <button type="button" className="hi-pause" onClick={() => setPaused((v) => !v)}>{paused ? "Play" : "Pause"}</button>
    </section>
  );
}
