import { useCallback, useRef, useState, type CSSProperties } from "react";
import Drum from "./Drum";

const BLOCKS = ["#0062ff", "#ff7a00", "#12b76a", "#ff7ac8", "#ffd500", "#7a5cff"];
const LINES = [
  [{ text: "Hi, I’m Om.", px: false }],
  [{ text: "I build", px: false }, { text: "AI products.", px: true }],
];

/** The headline. When it writes itself, every letter arrives as a block of colour first. */
function Copy({ write }: { write?: boolean }) {
  let n = 0;
  return (
    <div className={`hi-copy ${write ? "is-writing" : ""}`} aria-hidden={write ? undefined : true}>
      <Head real={write}>
        {LINES.map((line, i) => (
          <span key={i} className={`hi-line hi-line-${i}`} aria-hidden="true">
            {line.map((part) => (
              <span key={part.text} className={part.px ? "hi-part px" : "hi-part"}>
                {[...part.text].map((ch, c) => {
                  const k = n++;
                  return ch === " " ? " " : <i key={c} style={{ "--k": k, "--c": BLOCKS[(k * 5) % BLOCKS.length] } as CSSProperties}>{ch}</i>;
                })}
              </span>
            ))}
          </span>
        ))}
      </Head>
      <p>It began in early 2023, with a digital book.</p>
    </div>
  );
}
function Head({ real, children }: { real?: boolean; children: React.ReactNode }) {
  return real ? <h1 aria-label="Hi, I’m Om. I build AI products.">{children}</h1> : <div className="hi-h">{children}</div>;
}

export default function Greeting() {
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const root = useRef<HTMLElement>(null);
  const blue = useRef<HTMLDivElement>(null);
  const onAct = useCallback((k: number, x: number, y: number, r: number) => {
    if (!blue.current) return;
    blue.current.style.visibility = k > 0 ? "visible" : "hidden";
    blue.current.style.clipPath = k >= 1 ? "none" : `circle(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`;
    root.current!.classList.toggle("is-blue", k > 0.72);
  }, []);
  return (
    <section ref={root} className="hi" aria-label="Introduction">
      <Copy write />
      <div ref={blue} className="hi-blue" aria-hidden="true"><Copy /></div>
      <Drum playing={playing} onAct={onAct} />
      <button type="button" className="hi-pause" onClick={() => setPlaying((v) => !v)}>{playing ? "Pause" : "Play"}</button>
    </section>
  );
}
