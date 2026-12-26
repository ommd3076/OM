import { useState } from "react";
import { Px } from "../home/Heading";
import Hopf from "./Hopf";

export default function Greeting() {
  const [playing, setPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  return (
    <section className="hi" aria-label="Introduction">
      <Hopf playing={playing} />
      <div className="hi-copy">
        <h1><span>Hi, I’m Om.</span> <span>I build <Px>AI products.</Px></span></h1>
        <p>It began in early 2023, with a digital book.</p>
      </div>
      <button type="button" className="hi-pause" onClick={() => setPlaying((v) => !v)}>{playing ? "Pause" : "Play"}</button>
    </section>
  );
}
