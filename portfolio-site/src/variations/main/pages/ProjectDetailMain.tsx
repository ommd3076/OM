import '../home/landing.css';
import './pages.css';
import { Link, useParams } from 'react-router-dom';
import { CtaBand } from '../home/CtaBand';
import { HomeFooter } from '../home/HomeFooter';
import { HomeHeader } from '../home/HomeHeader';
import { getCaseStudy, PAGES } from './pagesContent';
import { useFontsReady } from './useFontsReady';

export function ProjectDetailMain() {
  const fontsReady = useFontsReady();
  const { slug = '' } = useParams();
  const study = getCaseStudy(slug);

  return (
    <div className="home-landing">
      <HomeHeader />
      <main id="main" tabIndex={-1}>
        {!study ? (
          <section className="light-band">
            <div className="frame">
              <span className="frame-marker frame-marker-left" aria-hidden="true" />
              <span className="frame-marker frame-marker-right" aria-hidden="true" />
              <div className="pages-head">
                <h1 className="pages-h1">{PAGES.detail.notFound}</h1>
                <Link to={PAGES.detail.allProjectsHref} className="pages-link">
                  {PAGES.detail.allProjects}
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="light-band">
              <div className="frame">
                <span className="frame-marker frame-marker-left" aria-hidden="true" />
                <span className="frame-marker frame-marker-right" aria-hidden="true" />
                <div className="pages-head">
                  <span className="pages-eyebrow">{study.eyebrow}</span>
                  <h1 className="pages-h1">{study.title}</h1>
                  <p className="pages-lead">{study.deck}</p>
                  <p className="pages-card-meta">
                    {study.role}, {study.stack}
                  </p>
                  {study.repoUrl ? (
                    <a
                      href={study.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pages-link"
                    >
                      {PAGES.detail.repo}
                    </a>
                  ) : null}
                </div>
              </div>
            </section>

            {study.sections.map((section) => (
              <section key={section.heading} className="light-band">
                <div className="frame">
                  <span className="frame-marker frame-marker-left" aria-hidden="true" />
                  <span className="frame-marker frame-marker-right" aria-hidden="true" />
                  <div className="pages-detail-sec">
                    <h2 className="story-title">{section.heading}</h2>
                    {section.paragraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                    {section.bullets && section.bullets.length > 0 ? (
                      <ul>
                        {section.bullets.map((bullet, idx) => (
                          <li key={idx}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </section>
            ))}
          </>
        )}

        <CtaBand />
      </main>
      <HomeFooter ready={fontsReady} />
    </div>
  );
}
