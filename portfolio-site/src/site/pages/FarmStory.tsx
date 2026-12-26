import { useRef, useState, type CSSProperties } from "react";
import { Px } from "../home/Heading";
import { first } from "../data/more";
import v1Home from "../assets/shots/farm-india-v1-home.webp";
import v1Prices from "../assets/shots/farm-india-v1-price-trends.webp";
import v2 from "../assets/shots/farm-india.webp";
import { useProgress } from "./useSeen";

// Three beats. The first two pictures are the original site, run from its first commits (a6c3b4e);
// the sample data and the rebuild are described in that repository's docs/REBUILD-PLAN.md.
const BEATS = [
  { h: <>It started with <Px>Farm India.</Px></>, p: "The first website I ever built. I made it with AI, for farmers selling their crops." },
  { h: <>Behind it, <Px>sample data.</Px></>, p: "The prices, the forecast and the weather were all placeholders." },
  { h: <>So I <Px>rebuilt it.</Px></>, p: "Now every offer shows what the farmer keeps after transport and commission." },
];

export default function FarmStory() {
  const root = useRef<HTMLElement>(null);
  const [beat, setBeat] = useState(0);
  useProgress(root, (v) => setBeat(Math.min(2, Math.floor(v * 3))));
  return (
    <section ref={root} id={first.slug} className="farm" aria-label="Farm India, my first website">
      <div className="farm-pin">
        <div className="farm-text">
          {BEATS.map((b, i) => (
            <div key={i} className={i === beat ? "is-on" : i < beat ? "is-past" : ""}>
              <h2>{b.h}</h2>
              <p>{b.p}</p>
            </div>
          ))}
          <ol className="farm-steps" aria-hidden="true">{BEATS.map((_, i) => <li key={i} className={i <= beat ? "is-on" : ""} />)}</ol>
        </div>
        <div className={`farm-poster b${beat}`} style={{ "--c": first.color, "--ink": first.ink } as CSSProperties}>
          <span className="wk-grid" aria-hidden="true" />
          <img className="farm-a" src={v1Home} alt="The first Farm India: a landing page that says Empowering Every Farmer in India" />
          <img className="farm-b" src={v1Prices} alt="The first Farm India’s price page, drawn from sample data" />
          <img className="farm-c" src={v2} alt="Farm India today: a seller’s harvest lots and buyer offers" />
        </div>
      </div>
    </section>
  );
}
