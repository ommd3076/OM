import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { featured, projects } from "../data/portfolio";
import { rest, type Entry } from "../data/more";
import Film, { filmOf, stillOf } from "./Film";
import "./bands.css";

// One horizontal section per project. Reference: Stephen Kelman, "6 Sheet Poster Grid System in colour":
// one flat colour, a thin visible grid, white blocks that slide and resize along it, text that types in,
// and each colour wiping over the one before.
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
            <span className="band-word">{[...word].map((c, i) => <i key={i} style={{ "--n": n++ } as CSSProperties}>{c}</i>)}</span>
          </span>
        ))}
      </span>
    </>
  );
}

function Band({ p, i, from }: { p: Entry; i: number; from: string }) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Opens once its top is well inside the window; closes again only when it leaves downwards.
    const open = new IntersectionObserver(([e]) => setOn(e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -34% 0px" });
    // Only the section across the middle of the window plays its film: two at once drop frames.
    const seen = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "-50% 0px -50% 0px" });
    open.observe(el);
    seen.observe(el);
    return () => {
      open.disconnect();
      seen.disconnect();
    };
  }, []);

  const film = filmOf(p.slug);
  const still = stillOf(p.slug);
  const pic = Boolean(film || still);
  const kind = pic ? `band-pic v${i % 4}` : `sheet-type t${i % 4}`;
  const to = p.live ?? p.href;
  const media = film ? <Film project={p} on={on && near} /> : <img src={still} alt={`${p.title} on screen`} loading="lazy" />;

  return (
    <section
      ref={ref}
      id={p.slug}
      aria-label={p.title}
      className={`sheet ${kind} ${on ? "is-on" : ""}`}
      style={{ "--c": p.color, "--from": from, "--ink": p.ink } as CSSProperties}
    >
      <span className="band-wipe" aria-hidden="true" />
      <span className="band-grid" aria-hidden="true" />
      {pic ? (
        <div className="band-block band-media">
          {to ? <a href={to} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">{media}</a> : media}
        </div>
      ) : (
        <div className="band-block band-big">
          <p>{p.fact.n}</p>
          <p>{p.fact.t}</p>
        </div>
      )}
      <div className="band-head">
        <h3><Typed text={p.title} /></h3>
        <p className="band-line">{p.line}</p>
      </div>
      {pic ? <div className="band-block band-note"><p><strong>{p.fact.n}</strong>{p.fact.t}</p></div> : null}
      <div className={pic ? "band-list" : "band-block band-list"}>
        <p>{p.category}</p>
        <ul>{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
        <p className="band-links">
          {p.live ? <a href={p.live} target="_blank" rel="noreferrer">Live site</a> : null}
          {p.href ? <a href={p.href} target="_blank" rel="noreferrer">Code</a> : null}
          {DETAIL.has(p.slug) ? <Link to={`/projects/${p.slug}`}>How it works</Link> : null}
          {!p.href && !p.live ? <span>Private code</span> : null}
        </p>
      </div>
    </section>
  );
}

export default function Bands() {
  return (
    <div className="bands">
      <h2 className="sr-only">{`${rest.length} more projects, after ${featured.length} selected ones`}</h2>
      {rest.map((p, i) => <Band key={p.slug} p={p} i={i} from={i ? rest[i - 1].color : "#fdfcfc"} />)}
    </div>
  );
}
