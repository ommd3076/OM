import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { projects } from "../data/portfolio";
import { chapters, everything, type Entry } from "../data/more";
import { Px } from "../home/Heading";
import Film, { filmOf, stillOf } from "./Film";
import { useSeen } from "./useSeen";

// One horizontal section per project: a poster in the project's colour, and quiet text on paper beside it.
const DETAIL = new Set(projects.map((p) => p.slug));

/** Letters appear one after another, as if typed. Screen readers get the plain title. */
function Typed({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <span key={w}>
            {w > 0 ? " " : null}
            <span className="wk-word">{[...word].map((c, i) => <i key={i} style={{ "--n": n++ } as CSSProperties}>{c}</i>)}</span>
          </span>
        ))}
      </span>
    </>
  );
}

function Work({ p, i }: { p: Entry; i: number }) {
  const [ref, seen] = useSeen<HTMLElement>("0px 0px -26% 0px");
  const [near, setNear] = useState(false);
  const film = filmOf(p.slug);
  const still = stillOf(p.slug);
  const poster = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Only the section across the middle of the window plays its film: two at once drop frames.
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "-50% 0px -50% 0px" });
    io.observe(poster.current!);
    return () => io.disconnect();
  }, []);

  const pic = Boolean(film || still);
  const to = p.live ?? p.href;
  const inside = film ? <Film project={p} on={seen && near} /> : pic ? <img src={still} alt={`${p.title} on screen`} loading="lazy" /> : null;
  return (
    <article ref={ref} id={p.slug} className={`wk ${pic ? "wk-pic" : "wk-num"} p${i % 4} ${i % 2 ? "is-flip" : ""} ${seen ? "is-on" : ""}`} style={{ "--c": p.color, "--ink": p.ink } as CSSProperties}>
      <div ref={poster} className="wk-poster">
        <span className="wk-grid" aria-hidden="true" />
        <div className="wk-block">
          {pic ? (to ? <a href={to} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">{inside}</a> : inside) : <><strong>{p.fact.n}</strong> <p>{p.fact.t}</p></>}
        </div>
        {pic ? null : <span className="wk-chip" aria-hidden="true" />}
      </div>
      <div className="wk-text">
        <h3><Typed text={p.title} /></h3>
        <p className="wk-line">{p.line}</p>
        {pic ? <p className="wk-fact"><strong>{p.fact.n}</strong> {p.fact.t}</p> : null}
        <p className="wk-meta">{p.category}<br />{p.stack.join(", ")}</p>
        {to || DETAIL.has(p.slug) ? (
          <p className="wk-links">
            {p.live ? <a href={p.live} target="_blank" rel="noreferrer">Live site</a> : null}
            {DETAIL.has(p.slug) ? <Link to={`/projects/${p.slug}`}>How it works</Link> : null}
            {p.href ? <a href={p.href} target="_blank" rel="noreferrer">Code</a> : null}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function Chapters() {
  let n = 0;
  return (
    <>
      {chapters.map((c) => (
        <section key={c.id} aria-labelledby={`ch-${c.id}`}>
          <header className="wk-chapter"><h2 id={`ch-${c.id}`}>{c.text} <Px>{c.px}</Px></h2></header>
          {c.items.map((p) => <Work key={p.slug} p={p} i={n++} />)}
        </section>
      ))}
    </>
  );
}

export function Index({ onPick }: { onPick: (slug: string) => void }) {
  return (
    <section id="all" className="idx" aria-labelledby="all-h">
      <h2 id="all-h">All <Px>{everything.length}.</Px></h2>
      <ul>
        {everything.map((p) => (
          <li key={p.slug}>
            <button type="button" style={{ "--c": p.color, "--ink": p.ink } as CSSProperties} onClick={() => onPick(p.slug)}>{p.title}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
