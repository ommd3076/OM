import '../home/landing.css';
import './pages.css';
import { CtaBand } from '../home/CtaBand';
import { HomeFooter } from '../home/HomeFooter';
import { HomeHeader } from '../home/HomeHeader';
import { MARQUEE_ART } from '../home/plateArt';
import {
  getShowcaseCard,
  GRID_SLUGS,
  PAGES,
} from './pagesContent';
import { ProjectGridMain } from './ProjectGridMain';
import { useFontsReady } from './useFontsReady';

const REMAINING_SLUGS = GRID_SLUGS.filter(
  (slug) => slug !== PAGES.work.featuredSlug,
);

export function WorkPageMain() {
  const fontsReady = useFontsReady();
  const featured = getShowcaseCard(PAGES.work.featuredSlug);
  const FeaturedArt = MARQUEE_ART[PAGES.work.featuredSlug];

  return (
    <div className="home-landing">
      <HomeHeader />
      <main id="main" tabIndex={-1}>
        <section className="light-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-head">
              <span className="pages-eyebrow">{PAGES.work.eyebrow}</span>
              <h1 className="pages-h1">{PAGES.work.heading}</h1>
              <p className="pages-lead">{PAGES.work.lead}</p>
            </div>
          </div>
        </section>

        {featured ? (
          <section className="light-band">
            <div className="frame">
              <span className="frame-marker frame-marker-left" aria-hidden="true" />
              <span className="frame-marker frame-marker-right" aria-hidden="true" />
              <div className="pages-featured">
                <div className="pages-plate" aria-hidden="true">
                  {FeaturedArt ? <FeaturedArt /> : null}
                </div>
                <div>
                  <h2 className="pages-eyebrow">{PAGES.work.featuredLabel}</h2>
                  <h3 className="pages-card-title">{featured.title}</h3>
                  <p className="pages-lead">{featured.subtitle}</p>
                  <p className="pages-card-meta">{featured.categoryTag}</p>
                  <p className="pages-card-meta">{featured.stack.join(', ')}</p>
                  {featured.repoUrl ? (
                    <a
                      href={featured.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="pages-link"
                    >
                      {PAGES.detail.repo}
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <section className="light-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-detail-sec">
              <ProjectGridMain slugs={REMAINING_SLUGS} showPills />
            </div>
          </div>
        </section>

        <section className="dark-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-dark">
              <h2 className="story-title">{PAGES.work.storyHeading}</h2>
              {PAGES.work.storyChapters.map((chapter) => (
                <div key={chapter.num} className="story-chapter">
                  <span className="story-num">{chapter.num}</span>
                  <h3 className="story-title">{chapter.title}</h3>
                  <p className="story-para">{chapter.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CtaBand />
      </main>
      <HomeFooter ready={fontsReady} />
    </div>
  );
}
