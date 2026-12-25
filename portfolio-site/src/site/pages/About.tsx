import { Link } from "react-router-dom";
import { profile, projects } from "../data/portfolio";
import { ArchPortrait, CarpetEdge, Medallion } from "../about/Ornament";
import SpiralClock from "../refs/SpiralClock";

// About, built only from AMOGHA's Home sections (intro block, dark now band, about cards,
// projects rows, say hello). Every fact comes from the owner (CLAUDE.md) or src/data/portfolio.ts.
const FACTS = [
  { title: "Research", body: "Doing research since my first semester." },
  { title: "Cerenetics", body: "I founded it. Then I shut it down, on purpose, to learn more." },
] as const;

export default function AboutPage() {
  return (
    <div className="about-page">
      <section aria-labelledby="heading-about" className="light-band">
        <div className="frame">
          <span className="frame-marker frame-marker-left" aria-hidden="true" />
          <span className="frame-marker frame-marker-right" aria-hidden="true" />
          <div className="about-hero">
            <div className="about-hero-copy">
              <span className="intro-tag" aria-hidden="true">
                [01]
              </span>
              <h1 id="heading-about" className="hero-name about-hero-name">
                {profile.name}
              </h1>
              <p className="hero-desc about-hero-desc">
                <span className="block">{profile.role}.</span>
                <span className="block">{profile.tagline}</span>
              </p>
            </div>
            <ArchPortrait src="/om-portrait.png" alt={`Portrait of ${profile.name}`} />
          </div>
        </div>
        <CarpetEdge />
      </section>

      <section aria-labelledby="heading-now" className="dark-band">
        <div className="frame">
          <span className="frame-marker frame-marker-left" aria-hidden="true" />
          <span className="frame-marker frame-marker-right" aria-hidden="true" />
          <div className="intro-block">
            <div className="intro-copy">
              <span className="intro-tag" aria-hidden="true">
                [02]
              </span>
              <h2 id="heading-now" className="intro-heading">
                Where I am now
              </h2>
            </div>
          </div>
          <div className="now-grid">
            <div className="now-card">
              <h3 className="now-card-title">Studying</h3>
              <p className="now-card-body">{profile.studying}</p>
            </div>
            <div className="now-card">
              <h3 className="now-card-title">Right now</h3>
              <p className="now-card-body">
                Building Palintrace and Tact, and looking for an early AI team to join.
              </p>
            </div>
            <div className="now-card now-card-clock">
              <h3 className="now-card-title">Based in</h3>
              <p className="now-card-body">{profile.location}</p>
              <div className="now-clock">
                <SpiralClock />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="heading-facts" className="light-band">
        <div className="frame">
          <span className="frame-marker frame-marker-left" aria-hidden="true" />
          <span className="frame-marker frame-marker-right" aria-hidden="true" />
          <div className="intro-block">
            <div className="intro-copy">
              <span className="intro-tag" aria-hidden="true">
                [03]
              </span>
              <h2 id="heading-facts" className="intro-heading">
                In short
              </h2>
            </div>
          </div>
          <div className="facts">
            <dl>
              {FACTS.map((fact) => (
                <div key={fact.title}>
                  <dt>{fact.title}</dt>
                  <dd>{fact.body}</dd>
                </div>
              ))}
            </dl>
            <Medallion />
          </div>
        </div>
      </section>

      <section aria-labelledby="heading-projects" className="light-band">
        <div className="frame">
          <span className="frame-marker frame-marker-left" aria-hidden="true" />
          <span className="frame-marker frame-marker-right" aria-hidden="true" />
          <div className="intro-block">
            <div className="intro-header">
              <div className="intro-copy">
                <span className="intro-tag" aria-hidden="true">
                  [04]
                </span>
                <h2 id="heading-projects" className="intro-heading">
                  Projects
                </h2>
              </div>
              <Link
                to="/projects"
                className="helin-arrow-link inline-flex items-baseline gap-1.5 text-[14px] leading-[1.4] text-[var(--ink-primary)] whitespace-nowrap"
              >
                <span>All projects</span>
                <span aria-hidden="true" className="helin-arrow">
                  →
                </span>
              </Link>
            </div>
          </div>
          <div className="about-rows">
            {projects.map((project, idx) => (
              <Link key={project.slug} to={`/projects/${project.slug}`} className="about-row">
                <span className="type-body tabular-nums">{String(idx + 1).padStart(2, "0")}</span>
                <span className="type-caption text-right">
                  <span className="text-[var(--ink-primary)]">{project.title}</span>
                  <span aria-hidden="true">{"  "}</span>
                  <span className="text-[var(--ink-secondary)]">{project.category}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="heading-cta" className="dark-band">
        <div className="frame">
          <span className="frame-marker frame-marker-left" aria-hidden="true" />
          <span className="frame-marker frame-marker-right" aria-hidden="true" />
          <div className="cta-band">
            <h2 id="heading-cta" className="cta-heading">
              Say hello
            </h2>
            <p className="cta-line">{profile.email}</p>
            <a href={`mailto:${profile.email}`} className="cta-btn">
              Email me
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
