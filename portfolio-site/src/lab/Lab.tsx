import { useState } from "react";
import { featured } from "../site/data/portfolio";
import FieldScreen from "../site/home/FieldScreen";
import Poster from "../site/home/Poster";
import ToolsBands from "../site/home/ToolsBands";
import ToolsPit from "../site/home/ToolsPit";
import type { Look } from "../site/home/wall";
import { record } from "./record";
import "../site/home/home.css";
import "./lab.css";

const palin = featured[0];
const LOOKS: Record<string, Look> = { A: "tiles", B: "bands", C: "discs" };
const INKS: Record<string, string> = { A: "", B: "?ink=0b0b0b", C: "?ink=0062ff", D: "?ink=c2620a" };

function Options({ title, names, children }: { title: string; names: string[]; children: (k: string) => React.ReactNode }) {
  const [on, setOn] = useState(0);
  return (
    <section className="lab-part">
      <h2>{title}</h2>
      <div className="lab-tabs" role="group" aria-label={title}>
        {names.map((n, i) => <button key={n} type="button" aria-pressed={i === on} onClick={() => setOn(i)}><b>{"ABCD"[i]}</b> {n}</button>)}
      </div>
      <div key={on}>{children("ABCD"[on])}</div>
    </section>
  );
}

export default function Lab() {
  return (
    <div className="lab">
      <h1>Options to choose from</h1>
      <p>A is on the site now. This page exists only on this computer.</p>
      <Options title="1. The big window on Home" names={["Turning tiles, on the site", "Bands", "Discs"]}>
        {(k) => <div className="lab-window"><FieldScreen look={LOOKS[k]} /></div>}
      </Options>
      <Options title="2. The Palintrace card" names={["One line, replayed, on the site", "A record"]}>
        {(k) => <div className="lab-card"><Poster project={palin} motion={k === "B" ? record : undefined} /></div>}
      </Options>
      <Options title="3. Tools" names={["The pit, on the site", "Drifting bands, the earlier one"]}>
        {(k) => (k === "A" ? <ToolsPit /> : <ToolsBands />)}
      </Options>
      <Options title="4. The trishul and damaru on About. Scroll inside the frame." names={["Kolam red, on the site", "Black", "Site blue", "Burnt orange"]}>
        {(k) => <iframe className="lab-about" title={`About, option ${k}`} src={`/about${INKS[k]}`} />}
      </Options>
    </div>
  );
}
