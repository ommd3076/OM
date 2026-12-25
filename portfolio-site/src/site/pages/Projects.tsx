import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { projects, type PortfolioProject } from "../data/portfolio";
import Poster from "../home/Poster";
import "./projects.css";

// One monitor on a table. Scrolling or picking a name re-forms the whole screen: the guide lines
// slide, the text wipes line by line, and the film travels to its new place while it plays.
// Reference: Collect UI (docs/rework/PLAN.md). Films are drawn by code in /films; a screen
// recording saved as assets/films/<slug>.mp4 replaces one.
const FILMS = import.meta.glob<string>("../assets/films/*.mp4", { eager: true, query: "?url", import: "default" });
const STILLS = import.meta.glob<string>("../assets/films/*.webp", { eager: true, query: "?url", import: "default" });

type XY = [number, number];
interface Plan {
  /** Guide lines, in percent of the screen. */
  v: [number, number, number];
  h: [number, number];
  /** Film: left, top (percent) and width as a share of the screen. Always 16:9. */
  film: [number, number, number];
  title: XY;
  body: XY;
  fact: XY;
}

// A film s wide is 90 * s percent tall on this 16:10 screen, so the guides meet its corners.
const PLANS: Plan[] = [
  { v: [4, 40, 96], h: [16, 66.4], film: [40, 16, 0.56], title: [5.2, 18], body: [5.2, 42], fact: [41.2, 70] },
  { v: [4, 58, 96], h: [16, 64.6], film: [4, 16, 0.54], title: [59.2, 18], body: [59.2, 40], fact: [59.2, 68] },
  { v: [34, 66, 96], h: [31, 86.8], film: [34, 31, 0.62], title: [4, 33], body: [4, 55], fact: [67.2, 15] },
  { v: [4, 60, 96], h: [34, 84.4], film: [4, 34, 0.56], title: [5.2, 13], body: [61.2, 37], fact: [61.2, 68] },
  { v: [4, 44, 96], h: [26, 72.8], film: [44, 26, 0.52], title: [5.2, 28], body: [5.2, 48], fact: [5.2, 77] },
  { v: [4, 54, 96], h: [12, 57], film: [4, 12, 0.5], title: [55.2, 14], body: [55.2, 33], fact: [5.2, 62] },
];

const OUT_MS = 340;
const at = ([x, y]: XY): CSSProperties => ({ left: `${x}%`, top: `${y}%` });

function Film({ project, on, eager }: { project: PortfolioProject; on: boolean; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const src = FILMS[`../assets/films/${project.slug}.mp4`];
  const still = STILLS[`../assets/films/${project.slug}.webp`];
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    v.currentTime = 0;
    void v.play().catch(() => {});
  }, [on]);
  if (!src) return <Poster project={project} />;
  return <video ref={ref} src={src} poster={still} muted loop playsInline preload={eager ? "auto" : "metadata"} aria-label={`Animated explainer for ${project.title}`} />;
}

function Monitor() {
  const root = useRef<HTMLDivElement>(null);
  const [want, setWant] = useState(0);
  const [shown, setShown] = useState(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onScroll = () => {
      const pin = el.firstElementChild as HTMLElement;
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const room = el.offsetHeight - pin.offsetHeight;
      const v = (top - el.getBoundingClientRect().top) / room;
      setWant(Math.min(projects.length - 1, Math.max(0, Math.floor(v * projects.length))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const io = new IntersectionObserver(([e]) => setLive(Boolean(e?.isIntersecting)));
    io.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (want === shown) return;
    const t = window.setTimeout(() => setShown(want), OUT_MS);
    return () => window.clearTimeout(t);
  }, [want, shown]);

  const jump = (i: number) => {
    const el = root.current;
    if (!el) return;
    const pin = el.firstElementChild as HTMLElement;
    const top = parseFloat(getComputedStyle(pin).top) || 0;
    const room = el.offsetHeight - pin.offsetHeight;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - top + (room * (i + 0.5)) / projects.length });
  };

  const plan = PLANS[want];
  const p = projects[shown];
  const text = PLANS[shown];
  const out = want !== shown;

  return (
    <div ref={root} className="mon-scroll" style={{ height: `calc(100svh + ${projects.length * 70}svh)` }}>
      <div className="mon-pin">
        <div className="mon">
          <div className="mon-screen">
            {plan.v.map((x, i) => (
              <span key={`v${i}`} className="mon-v" style={{ "--p": x, transitionDelay: `${i * 60}ms` } as CSSProperties} aria-hidden="true" />
            ))}
            {plan.h.map((y, i) => (
              <span key={`h${i}`} className="mon-h" style={{ "--p": y, transitionDelay: `${90 + i * 60}ms` } as CSSProperties} aria-hidden="true" />
            ))}
            {plan.v.flatMap((x, i) =>
              plan.h.map((y, j) => (
                <span key={`${i}${j}`} className="mon-x" style={{ "--x": x, "--y": y, transitionDelay: `${i * 60 + j * 40}ms` } as CSSProperties} aria-hidden="true" />
              )),
            )}

            <div className="mon-film" style={{ "--x": plan.film[0], "--y": plan.film[1], "--s": plan.film[2] } as CSSProperties}>
              {projects.map((q, i) => (
                <div key={q.slug} className={i === want ? "is-on" : ""} inert={i !== want} aria-hidden={i !== want}>
                  <Film project={q} on={live && i === want} eager={i === want || i === want + 1} />
                </div>
              ))}
            </div>

            <div className={`mon-text ${out ? "is-out" : ""}`} key={shown} aria-live="polite">
              <div className="mon-title" style={at(text.title)}>
                <h2><span>{p.title}</span></h2>
                <p><span>{p.category}</span></p>
              </div>
              <div className="mon-body" style={at(text.body)}>
                <p><span>{p.line}</span></p>
                <p><span><Link to={`/projects/${p.slug}`}>How it works</Link></span></p>
                {p.href ? <p><span><a href={p.href} target="_blank" rel="noreferrer">Code</a></span></p> : null}
                {p.live ? <p><span><a href={p.live} target="_blank" rel="noreferrer">Live site</a></span></p> : null}
              </div>
              <div className="mon-fact" style={at(text.fact)}>
                <p><span>{p.fact.n}</span></p>
                <p><span>{p.fact.t}</span></p>
              </div>
            </div>
          </div>
        </div>
        <div className="mon-stand" aria-hidden="true" />
        <nav className="mon-index" aria-label="Projects">
          {projects.map((q, i) => (
            <button key={q.slug} type="button" aria-current={i === want ? "true" : undefined} onClick={() => jump(i)}>
              {q.title}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

/** Small screens and reduced motion: the same six, one after another. */
function Stack() {
  const root = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(-1);
  useEffect(() => {
    const items = [...(root.current?.children ?? [])];
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => {
        const i = items.indexOf(e.target);
        if (e.isIntersecting) setOn(i);
        else setOn((v) => (v === i ? -1 : v));
      }),
      { threshold: 0.6 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <ul ref={root} className="stack">
      {projects.map((p, i) => (
        <li key={p.slug}>
          <div className="stack-film"><Film project={p} on={on === i} /></div>
          <h2>{p.title}</h2>
          <p className="stack-line">{p.line}</p>
          <p className="stack-fact"><strong>{p.fact.n}</strong> {p.fact.t}</p>
          <p className="stack-links">
            <Link to={`/projects/${p.slug}`}>How it works</Link>
            {p.href ? <a href={p.href} target="_blank" rel="noreferrer">Code</a> : null}
            {p.live ? <a href={p.live} target="_blank" rel="noreferrer">Live site</a> : null}
          </p>
        </li>
      ))}
    </ul>
  );
}

const WIDE = "(min-width: 900px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)";

export default function ProjectsPage() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches);
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return (
    <div className="projects-page">
      <h1 className={wide ? "sr-only" : "stack-h1"}>Projects</h1>
      {wide ? <Monitor /> : <Stack />}
    </div>
  );
}
