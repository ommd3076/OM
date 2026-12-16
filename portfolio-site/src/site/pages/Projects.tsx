import { Link } from "react-router-dom";
import { projects } from "../data/portfolio";

export default function ProjectsPage() {
  const projectRows = projects;

  return (
    <div className="helin-home-container pt-[76px] pb-[96px] md:pt-[108px]">
      <h1 className="type-heading mb-6 text-left">Projects</h1>

      <div className="h-[2px] w-full bg-[var(--rule-ink)]" aria-hidden="true" />

      <div>
        {projectRows.map((project, idx) => {
          const indexLabel = String(idx + 1).padStart(2, "0");

          return (
            <div
              key={indexLabel}
              className="flex h-[120px] items-center justify-between gap-6 border-b border-[var(--rule-ink)]"
            >
              <span className="type-body tabular-nums">{indexLabel}</span>

              {project ? (
                <Link
                  to={`/projects/${project.slug}`}
                  className="type-caption text-right hover:underline"
                >
                  <span className="text-[var(--ink-primary)]">{project.title}</span>
                  <span aria-hidden="true">{"\u00A0\u00A0"}</span>
                  <span className="text-[var(--ink-secondary)]">
                    {project.category}
                  </span>
                </Link>
              ) : (
                <span className="type-caption text-right text-[var(--ink-role)]">
                  —
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
