import { useRef, useState, type CSSProperties } from "react";
import { Px } from "../home/Heading";
import { first, book } from "../data/more";
import v1Home from "../assets/shots/farm-india-v1-home.webp";
import v1Prices from "../assets/shots/farm-india-v1-price-trends.webp";
import v2 from "../assets/shots/farm-india.webp";
import Scene from "./Scene";
import { useSteps } from "./useSteps";

// The book and its date come from Om. The two older Farm India pictures are the original site, run from its
// first commits (a6c3b4e); the sample data and the rebuild are described in its docs/REBUILD-PLAN.md.
const BEATS = [
  { h: <>The first one <Px>was a book.</Px></>, p: "A digital one, made in early 2023. It was my first AI product." },
  { h: <>Then a website, <Px>Farm India.</Px></>, p: "The first one I ever built. I made it with AI, for farmers selling their crops." },
  { h: <>But the numbers <Px>weren’t real.</Px></>, p: "The prices, the forecast, the weather. All of it was sample data." },
  { h: <>So I built it <Px>again.</Px></>, p: "Now every offer shows what the farmer keeps after transport and commission." },
];

export default function FarmStory() {
  const root = useRef<HTMLElement>(null);
  const [beat, setBeat] = useState(0);
  useSteps(root, BEATS.length, setBeat);
  return (
    <section ref={root} id={book.slug} className="farm" aria-label="How it began">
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
          <img className="farm-a" src={v1Home} alt="The first Farm India: a landing page that says Empowering Every Farmer in India" />
          <img className="farm-b" src={v1Prices} alt="The first Farm India’s price page, drawn from sample data" />
          <img className="farm-c" src={v2} alt="Farm India today: a seller’s harvest lots and buyer offers" />
          <div className="farm-book" style={{ background: book.color }}><Scene slug={book.slug} on={beat === 0} /></div>
        </div>
      </div>
      <span id={first.slug} className="farm-mark" />
    </section>
  );
}
