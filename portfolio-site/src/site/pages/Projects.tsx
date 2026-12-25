import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { projects, type PortfolioProject } from "../data/portfolio";
import Poster from "../home/Poster";
import "./projects.css";

// The whole window is the screen. Scrolling or picking a name re-forms it: the guide lines slide,
// the text wipes line by line, and the film travels to its new place while it plays.
// Reference: Collect UI (docs/rework/PLAN.md); the owner dropped its monitor on 2026-12-26.
// Films: /films. A screen recording saved as assets/films/<slug>.mp4 replaces one.
const FILMS = import.meta.glob<string>("../assets/films/*.mp4", { eager: true, query: "?url", import: "default" });
const STILLS = import.meta.glob<string>("../assets/films/*.webp", { eager: true, query: "?url", import: "default" });

// Where the film sits. "side" keeps all text in the free column; "top" puts the title above it.
// Widths and heights are the most it may take, as a share of the free space.
interface Plan { kind: "side" | "top"; right: boolean; w: number; h: number; y: number }
const PLANS: Plan[] = [
  { kind: "side", right: true, w: 0.64, h: 0.9, y: 0.45 },
  { kind: "side", right: false, w: 0.6, h: 0.82, y: 0.2 },
  { kind: "top", right: true, w: 0.62, h: 0.72, y: 1 },
  { kind: "top", right: false, w: 0.62, h: 0.72, y: 1 },
  { kind: "side", right: true, w: 0.56, h: 0.78, y: 0.85 },
  { kind: "side", right: false, w: 0.66, h: 0.92, y: 0.55 },
];

const MARGIN = 50;
const GAP = 24;
const TOP = 28;
/** Room kept at the bottom for the list of names. */
const INDEX = 84;

interface Box { x: number; y: number; w: number }
function place(i: number, W: number, H: number) {
  const plan = PLANS[i % PLANS.length];
  const [freeW, freeH] = [W - MARGIN * 2, H - TOP - INDEX];
  const w = Math.min(plan.w * freeW, (plan.h * freeH * 16) / 9);
  const h = (w * 9) / 16;
  const x = plan.right ? W - MARGIN - w : MARGIN;
  const y = TOP + (freeH - h) * plan.y;
  const side: Box = { x: plan.right ? MARGIN : x + w + GAP, y, w: freeW - w - GAP };
  const above = plan.kind === "top";
  const size = Math.min(W * 0.055, H * 0.105, above ? (y - TOP) * 0.62 : side.w / 6.2);
  // The pixel font is about 0.46em a letter, so this says whether the title takes two lines.
  const lines = projects[i].title.length * size * 0.46 > side.w ? 2 : 1;
  // Title, line, three links and the number need this much; if the film is shorter, the number goes under it.
  const tight = !above && h < size * lines + 330;
  return {
    film: { x, y, w, h },
    // Outer edge, film edge, film edge, outer edge.
    v: plan.right ? [MARGIN, x, x + w] : [x, x + w, W - MARGIN],
    h: [y, y + h],
    size,
    title: above ? { x, y: y - 16, w, up: true } : { ...side, y: y + 8, up: false },
    body: { ...side, y: above ? y + 14 : y + 8 + size * lines + 24 + Math.max(24, h * 0.09) },
    fact: { ...side, y: tight ? Math.min(y + h + 66, H - INDEX + 16) : y + h - 14 },
  };
}

const OUT_MS = 340;
const at = (b: Box, up = false): CSSProperties => ({ left: b.x, top: b.y, width: b.w, transform: up ? "translateY(-100%)" : undefined });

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
  return <video ref={ref} src={src} poster={still} muted loop playsInline preload={eager ? "auto" : "none"} aria-label={`Animated explainer for ${project.title}`} />;
}

function Stage() {
  const root = useRef<HTMLDivElement>(null);
  const [want, setWant] = useState(0);
  const [shown, setShown] = useState(0);
  const [live, setLive] = useState(false);
  const [box, setBox] = useState(() => [document.documentElement.clientWidth, window.innerHeight - 52]);
  const index = useRef<HTMLElement>(null);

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
    const ro = new ResizeObserver(([e]) => setBox([e.contentRect.width, e.contentRect.height]));
    ro.observe(el.firstElementChild!);
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (want === shown) return;
    const t = window.setTimeout(() => setShown(want), OUT_MS);
    return () => window.clearTimeout(t);
  }, [want, shown]);

  // Keep the current name in view when the list is wider than the window.
  useEffect(() => {
    const nav = index.current;
    const b = nav?.children[want] as HTMLElement | undefined;
    if (nav && b) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [want]);

  const jump = (i: number) => {
    const el = root.current;
    if (!el) return;
    const pin = el.firstElementChild as HTMLElement;
    const top = parseFloat(getComputedStyle(pin).top) || 0;
    const room = el.offsetHeight - pin.offsetHeight;
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - top + (room * (i + 0.5)) / projects.length });
  };

  const [W, H] = box;
  const plan = place(want, W, H);
  const p = projects[shown];
  const text = place(shown, W, H);
  const out = want !== shown;

  return (
    <div ref={root} className="mon-scroll" style={{ height: `calc(100svh + ${projects.length * 60}svh)` }}>
      <div className="mon-pin">
        {plan.v.map((x, i) => (
          <span key={`v${i}`} className="mon-v" style={{ transform: `translateX(${x}px)`, transitionDelay: `${i * 60}ms` }} aria-hidden="true" />
        ))}
        {plan.h.map((y, i) => (
          <span key={`h${i}`} className="mon-h" style={{ transform: `translateY(${y}px)`, transitionDelay: `${90 + i * 60}ms` }} aria-hidden="true" />
        ))}
        {plan.v.flatMap((x, i) =>
          plan.h.map((y, j) => (
            <span key={`${i}${j}`} className="mon-x" style={{ transform: `translate(${x}px, ${y}px)`, transitionDelay: `${i * 60 + j * 40}ms` }} aria-hidden="true" />
          )),
        )}

        <div className="mon-film" style={{ transform: `translate(${plan.film.x}px, ${plan.film.y}px) scale(${plan.film.w / W})` }}>
          {projects.map((q, i) => (
            <div key={q.slug} className={i === want ? "is-on" : ""} inert={i !== want} aria-hidden={i !== want}>
              <Film project={q} on={live && i === want} eager={i === want || i === want + 1} />
            </div>
          ))}
        </div>

        <div className={`mon-text ${out ? "is-out" : ""}`} key={shown} aria-live="polite">
          <div className="mon-title" style={at(text.title, text.title.up)}>
            <h2 style={{ fontSize: text.size }}><span>{p.title}</span></h2>
            <p><span>{p.category}</span></p>
          </div>
          <div className="mon-body" style={at(text.body)}>
            <p><span>{p.line}</span></p>
            <p><span><Link to={`/projects/${p.slug}`}>How it works</Link></span></p>
            {p.href ? <p><span><a href={p.href} target="_blank" rel="noreferrer">Code</a></span></p> : null}
            {p.live ? <p><span><a href={p.live} target="_blank" rel="noreferrer">Live site</a></span></p> : null}
          </div>
          <div className="mon-fact" style={at(text.fact, true)}>
            <p><span>{p.fact.n}</span></p>
            <p><span>{p.fact.t}</span></p>
          </div>
        </div>

        <nav ref={index} className="mon-index" aria-label="Projects">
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

/** Small screens and reduced motion: the same projects, one after another. */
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
      {wide ? <Stage /> : <Stack />}
    </div>
  );
}
