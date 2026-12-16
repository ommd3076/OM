import '../home/landing.css';
import './pages.css';
import { Link } from 'react-router-dom';
import { CtaBand } from '../home/CtaBand';
import { HomeFooter } from '../home/HomeFooter';
import { HomeHeader } from '../home/HomeHeader';
import { PAGES } from './pagesContent';
import { useFontsReady } from './useFontsReady';

export function AboutPageMain() {
  const fontsReady = useFontsReady();

  return (
    <div className="home-landing">
      <HomeHeader />
      <main id="main" tabIndex={-1}>
        <section className="light-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-about-hero">
              <span className="pages-eyebrow">{PAGES.about.eyebrow}</span>
              <h1 className="pages-h1">{PAGES.about.title}</h1>
              <p className="pages-lead">{PAGES.about.bio}</p>
              <Link to={PAGES.about.pillHref} className="pages-pill">
                {PAGES.about.pill}
              </Link>
            </div>
          </div>
        </section>

        <section className="dark-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-dark">
              <div className="pages-about-card">
                {PAGES.about.cards.map((card) => (
                  <div key={card.title} className="pages-dark-card">
                    <h3 className="now-card-title">{card.title}</h3>
                    <p className="now-card-body">{card.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="light-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-narrative">
              {PAGES.about.narrative.map((section) => (
                <div key={section.index}>
                  <h2 className="story-title">{section.heading}</h2>
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="light-band" aria-label={PAGES.about.toolsAriaLabel}>
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-tools">
              <div className="strip-grid">
                {PAGES.about.tools.map((tool) => (
                  <div key={tool} className="strip-cell">
                    {tool}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <CtaBand />
      </main>
      <HomeFooter ready={fontsReady} />
    </div>
  );
}
