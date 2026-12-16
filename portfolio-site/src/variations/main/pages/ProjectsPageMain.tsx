import '../home/landing.css';
import './pages.css';
import { CtaBand } from '../home/CtaBand';
import { HomeFooter } from '../home/HomeFooter';
import { HomeHeader } from '../home/HomeHeader';
import { GRID_SLUGS, PAGES } from './pagesContent';
import { ProjectGridMain } from './ProjectGridMain';
import { useFontsReady } from './useFontsReady';

export function ProjectsPageMain() {
  const fontsReady = useFontsReady();

  return (
    <div className="home-landing">
      <HomeHeader />
      <main id="main" tabIndex={-1}>
        <section className="light-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-head">
              <span className="pages-eyebrow">{PAGES.projects.eyebrow}</span>
              <h1 className="pages-h1">{PAGES.projects.heading}</h1>
              <p className="pages-lead">{PAGES.projects.description}</p>
            </div>
          </div>
        </section>

        <section className="light-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-detail-sec">
              <ProjectGridMain slugs={GRID_SLUGS} showPills />
            </div>
          </div>
        </section>

        <CtaBand />
      </main>
      <HomeFooter ready={fontsReady} />
    </div>
  );
}
