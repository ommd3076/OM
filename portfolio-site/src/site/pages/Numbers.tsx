import type { CSSProperties } from "react";
import { counts } from "../data/more";
import { useSeen } from "./useSeen";

const FACTS = [
  { n: String(counts.shown), t: "projects on this page" },
  { n: String(counts.live), t: "of them live, ready to open" },
  { n: String(counts.repos), t: `GitHub repositories, ${counts.publicRepos} of them public` },
  { n: counts.contributions.toLocaleString("en-US"), t: "GitHub contributions in the past year" },
  { n: String(counts.others), t: "public repositories by others that I’ve contributed to" },
];

/** Each digit rolls up into place once, when the row first comes into view. */
export default function Numbers() {
  const [ref, seen] = useSeen<HTMLElement>();
  return (
    <section ref={ref} className={`nums ${seen ? "is-on" : ""}`} aria-label="In numbers">
      <ul>
        {FACTS.map((f, i) => (
          <li key={f.t} style={{ "--i": i } as CSSProperties}>
            <p className="nums-n">
              <span className="sr-only">{f.n}</span>
              <span aria-hidden="true">{[...f.n].map((c, j) => <span key={j} className="nums-d"><i style={{ "--j": j } as CSSProperties}>{c}</i></span>)}</span>
            </p>
            <p className="nums-t">{f.t}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
