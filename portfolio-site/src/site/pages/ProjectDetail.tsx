import { Link, useParams } from "react-router-dom";
import { profile, projects } from "../data/portfolio";
import NotFound from "./NotFound";

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return <NotFound />;

  const project = projects[idx];
  const nextProject = projects[(idx + 1) % projects.length];

  return (
    <div className="pt-[60px] pb-16">
      <div className="helin-case-container">
        <div className="rounded-[12px] border border-[var(--border-hairline)] bg-white px-6 py-8 sm:px-10 sm:py-10">
          <Link
            to="/projects"
            className="inline-flex h-[30px] items-center gap-1.5 rounded-[8px] border border-[rgba(19,19,19,0.12)] px-3 text-[14px] leading-[17.5px] text-[var(--ink-secondary)] transition-colors hover:border-[rgba(19,19,19,0.28)] hover:text-[#131313]"
          >
            <span aria-hidden="true">&larr;</span>
            <span>All projects</span>
          </Link>

          <header className="mt-10 pb-10 border-b border-[var(--border-hairline)] text-center sm:text-left">
            <h1 className="font-helin-italic text-[34px] sm:text-[40px] font-normal leading-[1.2] tracking-[0.2px] text-[#131313]">
              {project.title}
            </h1>

            <p className="mt-2 text-[18px] leading-[24px] tracking-[0.2px] text-[#131313]">
              {project.category}{" "}
              <span className="text-[var(--ink-role)]">| {project.stack.join(", ")}</span>
            </p>

            {project.href ? (
            <a
              href={project.href}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block font-helin-cue text-[14px] leading-[19.6px] hover:underline"
            >
              {project.href.replace("https://", "")} &rarr;
            </a>
            ) : null}
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noreferrer"
                className="mt-3 ml-4 inline-block font-helin-cue text-[14px] leading-[19.6px] hover:underline"
              >
                Open live site &rarr;
              </a>
            ) : null}
          </header>

          <section className="py-10 border-b border-[var(--border-hairline)]">
            <h2 className="text-[16px] font-normal leading-[20px] text-[rgba(19,19,19,0.32)]">
              Overview
            </h2>

            <div className="mt-5 space-y-6 text-[15px] leading-[22px] tracking-[0.15px] text-[#131313]">
              {project.overview.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section className="py-10 border-b border-[var(--border-hairline)]">
            <div className="grid grid-cols-1 gap-8">
              <div>
                <h2 className="text-[16px] font-normal leading-[20px] text-[rgba(19,19,19,0.32)]">
                  How it works
                </h2>
                <ul className="mt-4 space-y-3 text-[14px] leading-[20px] text-[#131313]">
                  {project.architecture.map((bullet, i) => (
                    <li key={i} className="flex gap-2.5">
                      <span className="text-[rgba(19,19,19,0.32)]" aria-hidden="true">
                        —
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          </section>

          <section className="py-8 border-b border-[var(--border-hairline)] flex items-center justify-between text-[13px]">
            <span className="text-[var(--ink-secondary)]">Next project</span>
            <Link
              to={`/projects/${nextProject.slug}`}
              className="inline-flex items-center gap-1.5 text-[#131313] hover:text-[var(--sketches-cue)] transition-colors"
            >
              <span>{nextProject.title}</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </section>

          <footer className="pt-8 grid grid-cols-1 gap-6 sm:grid-cols-[1.6fr_1fr] sm:items-end">
            <p className="text-[13px] leading-[19.5px] text-[var(--ink-secondary)]">
              {profile.name}
            </p>
            <p className="text-[12px] leading-[18px] text-[rgba(19,19,19,0.32)] sm:text-right">
              {profile.copyright}
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
}
