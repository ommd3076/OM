import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import OrbitalType from '../components/hero/OrbitalType';
import HelixOpening from '../components/opening/HelixOpening';
import { PORTFOLIO_DATA } from '../data/portfolio';

const WORK_SLUGS = [
  'constellation-lab',
  'costellar',
  'rulecanvas',
  'super-harness',
  'meridian-folio',
] as const;

const RAIL_SECTIONS = [
  { id: 'hero', marker: '01' },
  { id: 'about', marker: '02' },
  { id: 'work', marker: '03' },
  { id: 'principles', marker: '04' },
  { id: 'notes', marker: '05' },
  { id: 'footer', marker: '06' },
] as const;

function SectionMarker({ number }: { number: string }) {
  return (
    <div className="section-marker" aria-hidden="true">
      {number}
    </div>
  );
}

export default function HomePage() {
  const { identity, hero, about, showcaseIntro, showcaseProjects, benefits } = PORTFOLIO_DATA;

  useEffect(() => {
    document.title = `${identity.fullName} — ${identity.roleHeadline}`;
  }, [identity.fullName, identity.roleHeadline]);

  const workProjects = WORK_SLUGS.map((slug) =>
    showcaseProjects.find((project) => project.slug === slug),
  ).filter((project): project is NonNullable<typeof project> => Boolean(project));

  const nameParts = identity.fullName.split(' ');
  const heroNameFirstLine = nameParts.slice(0, 2).join(' ');
  const heroNameSecondLine = nameParts.slice(2).join(' ');

  return (
    <>
      <nav className="dot-rail" aria-label={identity.fullName}>
        {RAIL_SECTIONS.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            className="dot-rail-link"
            aria-label={item.marker}
          />
        ))}
      </nav>

      <main className="page-container">
        <HelixOpening />

        <section id="hero" className="section-block">
          <SectionMarker number="01" />
          <div className="hero-layout">
            <div className="hero-copy">
              <p className="label-caps">{identity.roleHeadline}</p>
              <h1 className="hero-name">
                <span className="hero-name-line">{heroNameFirstLine}</span>
                <span className="hero-name-line">{heroNameSecondLine}</span>
              </h1>
              <p className="body-copy">{hero.summary}</p>
              <p className="label-caps" style={{ marginTop: '32px' }}>
                {hero.scrollCue}
              </p>
            </div>
            <div className="hero-visual">
              <OrbitalType />
            </div>
          </div>
        </section>

        <section id="about" className="section-block">
          <SectionMarker number="02" />
          <p className="label-caps">{about.eyebrow}</p>
          <h2 className="section-heading" style={{ marginTop: '12px' }}>
            {about.title}
          </h2>
          <p className="body-copy">{about.deck}</p>

          <div style={{ display: 'grid', gap: '32px', marginTop: '40px' }}>
            {about.sections.map((section) => (
              <div key={section.index}>
                <h3 className="sub-heading">{section.heading}</h3>
                {section.paragraphs.map((paragraph, idx) => (
                  <p key={idx} className="body-copy">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section id="work" className="section-block">
          <SectionMarker number="03" />
          <h2 className="section-heading">{showcaseIntro.heading}</h2>
          <p className="body-copy">{showcaseIntro.summary}</p>

          <div className="work-grid">
            {workProjects.map((project) => (
              <Link
                key={project.slug}
                to={`/projects/${project.slug}`}
                className="work-card"
              >
                <h3 className="sub-heading" style={{ marginBottom: 0 }}>
                  {project.title}
                </h3>
                <p className="label-caps" style={{ margin: 0 }}>
                  {project.subtitle}
                </p>
                <p className="body-copy" style={{ marginBottom: 0 }}>
                  {project.previewSummary}
                </p>
                <ul className="stack-list">
                  {project.stack.map((tech) => (
                    <li key={tech} className="stack-pill">
                      {tech}
                    </li>
                  ))}
                </ul>
              </Link>
            ))}
          </div>
        </section>

        <section id="principles" className="section-block">
          <SectionMarker number="04" />
          <h2 className="section-heading">{benefits.heading}</h2>
          <p className="body-copy">{benefits.summary}</p>

          <ol className="principles-list">
            {benefits.items.map((item) => (
              <li key={item.index} className="principle-item">
                <span className="label-caps">{item.index}</span>
                <strong className="sub-heading" style={{ marginBottom: 0 }}>
                  {item.title}
                </strong>
                <p className="body-copy" style={{ marginBottom: 0 }}>
                  {item.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section id="notes" className="section-block">
          <SectionMarker number="05" />
          <div className="notes-grid">
            <img
              src="/om-portrait.png"
              alt="Portrait of Om M Doddamani"
              className="portrait-img"
            />
            <div>
              <p className="body-copy">{identity.education}</p>
              <p className="body-copy">
                A few papers are under review. One is accepted at Elsevier and not yet published.
              </p>
              <ul className="link-row">
                <li>
                  <a className="inline-link label-caps" href={`mailto:${identity.email}`}>
                    {identity.email}
                  </a>
                </li>
                <li>
                  <a
                    className="inline-link label-caps"
                    href={identity.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {identity.githubUrl}
                  </a>
                </li>
                <li>
                  <a
                    className="inline-link label-caps"
                    href={identity.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {identity.linkedinUrl}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section id="footer" className="section-block">
          <SectionMarker number="06" />
          <h2 className="section-heading">{identity.fullName}</h2>
          <p className="body-copy">{identity.footerBio}</p>
          <ul className="link-row">
            {identity.footerProfileLinks.map((link) => (
              <li key={link.id}>
                {link.isRoute ? (
                  <Link className="inline-link label-caps" to={link.href}>
                    {link.label}
                  </Link>
                ) : (
                  <a
                    className="inline-link label-caps"
                    href={link.href}
                    target={link.href.startsWith('http') ? '_blank' : undefined}
                    rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
          <p className="label-caps" style={{ marginTop: '32px' }}>
            {identity.copyrightLine}
          </p>
        </section>
      </main>
    </>
  );
}
