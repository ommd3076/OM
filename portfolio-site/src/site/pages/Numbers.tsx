import { useEffect, useRef, useState, type CSSProperties } from "react";
import { counts, everything } from "../data/more";
import { stillOf } from "./Film";
import "./numbers.css";

// The opening poster. Five numbers take turns; a name in the list takes the poster over with that
// project's colour. Same reference as Bands.tsx.
const FACTS = [
  { n: String(counts.shown), t: "projects on this page", color: "#0062ff", ink: "#ffffff" },
  { n: String(counts.live), t: "you can open and use now", color: "#00d084", ink: "#131313" },
  { n: String(counts.since), t: "the year I started building AI products", color: "#ffe600", ink: "#131313" },
  { n: String(counts.repos), t: "GitHub repositories, practice included", color: "#ff1f0f", ink: "#131313" },
  { n: counts.contributions, t: "GitHub contributions in the past year", color: "#ff7ac8", ink: "#131313" },
];
const HOLD_MS = 3600;

interface Face { key: string; n: string; t: string; color: string; ink: string; img?: string; layout: number }

export default function Numbers({ onPick }: { onPick: (slug: string) => void }) {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [seen, setSeen] = useState(true);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || held || !seen) return;
    const t = window.setTimeout(() => setStep((s) => (s + 1) % FACTS.length), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [step, paused, held, seen]);

  const p = pick ? everything.find((q) => q.slug === pick) : undefined;
  const face: Face = p
    ? { key: p.slug, n: p.title, t: p.line, color: p.color, ink: p.ink, img: stillOf(p.slug), layout: 5 }
    : { key: `f${step}`, ...FACTS[step], layout: step };

  // The colour that is leaving stays underneath while the new one wipes across it.
  const [under, setUnder] = useState(face.color);
  const last = useRef(face.color);
  useEffect(() => {
    if (last.current === face.color) return;
    setUnder(last.current);
    last.current = face.color;
  }, [face.color]);

  return (
    <section
      ref={root}
      className={`num n${face.layout} ${p ? "has-pick" : ""}`}
      aria-label="In numbers"
      style={{ "--c": face.color, "--ink": face.ink, backgroundColor: under } as CSSProperties}
    >
      <span key={`w${face.key}`} className="num-wipe" aria-hidden="true" />
      <span className="num-grid" aria-hidden="true" />
      <span className="num-block num-a" aria-hidden="true" />
      <span className="num-block num-b" aria-hidden="true" />

      <div key={face.key} className="num-face" aria-hidden="true">
        {p ? (
          <>
            {face.img ? <img src={face.img} alt="" /> : <p className="num-huge num-own">{p.fact.n}</p>}
            <p className="num-name"><span>{face.n}</span></p>
          </>
        ) : (
          <p className="num-huge" style={{ "--len": face.n.length } as CSSProperties}><span>{face.n}</span></p>
        )}
        <p className="num-t"><span>{face.t}</span></p>
      </div>

      <div className="num-names" onMouseLeave={() => { setPick(null); setHeld(false); }}>
        <ul>
          {everything.map((q) => (
            <li key={q.slug}>
              <button
                type="button"
                onMouseEnter={() => { setHeld(true); setPick(q.slug); }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { setHeld(true); setPick(q.slug); } }}
                onBlur={() => { setPick(null); setHeld(false); }}
                onClick={() => onPick(q.slug)}
              >
                {q.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <ol className="num-facts">
        {FACTS.map((f, i) => (
          <li key={f.t}>
            <button type="button" aria-current={!p && i === step ? "true" : undefined} onClick={() => { setPick(null); setPaused(true); setStep(i); }}>
              <strong>{f.n}</strong> <span>{f.t}</span>
            </button>
          </li>
        ))}
        <li><button type="button" className="num-pause" onClick={() => setPaused((v) => !v)}>{paused ? "Play" : "Pause"}</button></li>
      </ol>
    </section>
  );
}
