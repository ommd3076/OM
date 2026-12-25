import type { PortfolioProject } from "../data/portfolio";

// Drop artwork into src/site/assets/projects/<slug>.webp and it replaces the flat colour.
const ART = import.meta.glob<string>("../assets/projects/*.webp", { eager: true, query: "?url", import: "default" });

export default function Poster({ project }: { project: PortfolioProject }) {
  const art = ART[`../assets/projects/${project.slug}.webp`];
  return (
    <div className="poster" style={{ backgroundColor: project.color, color: project.ink }}>
      {art ? <img src={art} alt="" loading="lazy" /> : <span className="poster-dots" aria-hidden="true" />}
      <div className="poster-copy">
        <p className="poster-title">{project.title}</p>
        <p className="poster-line">{project.line}</p>
      </div>
    </div>
  );
}
