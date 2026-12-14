import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../data/portfolio';
import NotFound from './NotFound';

export default function ProjectDetail() {
  const { slug } = useParams<{ slug: string }>();
  const study = PORTFOLIO_DATA.caseStudies.find((item) => item.slug === slug);

  useEffect(() => {
    if (study) {
      document.title = study.title;
    }
  }, [study]);

  if (!study) {
    return <NotFound />;
  }

  return (
    <main className="page-container section-block">
      <p style={{ marginBottom: '32px' }}>
        <Link className="inline-link label-caps" to="/">
          {PORTFOLIO_DATA.identity.fullName}
        </Link>
      </p>

      <header style={{ marginBottom: '48px' }}>
        <p className="label-caps">
          {study.role} · {study.statusLabel}
        </p>
        <h1 className="section-heading" style={{ marginTop: '12px' }}>
          {study.title}
        </h1>
        <p className="body-copy">{study.deck}</p>

        <ul className="stack-list" aria-label={study.title}>
          {study.stack.map((tech) => (
            <li key={tech} className="stack-pill">
              {tech}
            </li>
          ))}
        </ul>

        {(study.repoUrl || study.liveUrl) && (
          <ul className="link-row">
            {study.repoUrl && (
              <li>
                <a
                  className="inline-link label-caps"
                  href={study.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {study.repoUrl}
                </a>
              </li>
            )}
            {study.liveUrl && (
              <li>
                <a
                  className="inline-link label-caps"
                  href={study.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {study.liveUrl}
                </a>
              </li>
            )}
          </ul>
        )}
      </header>

      <div style={{ display: 'grid', gap: '40px' }}>
        {study.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="sub-heading">{section.heading}</h2>
            {section.paragraphs.map((paragraph, idx) => (
              <p key={idx} className="body-copy">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
