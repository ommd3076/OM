import { useEffect } from 'react';
import CollegeBento from '../components/home/CollegeBento';
import HeroFan from '../components/home/HeroFan';
import NowBand from '../components/home/NowBand';
import SayHello from '../components/home/SayHello';
import StoryPinned from '../components/home/StoryPinned';
import ToolsStrip from '../components/home/ToolsStrip';
import { PORTFOLIO_DATA } from '../data/portfolio';

export default function HomePage() {
  const { identity, showcaseIntro } = PORTFOLIO_DATA;

  useEffect(() => {
    document.title = `${identity.fullName} — ${identity.roleHeadline}`;
  }, [identity.fullName, identity.roleHeadline]);

  return (
    <main className="amogha-home">
      <HeroFan />
      <ToolsStrip />

      <section
        id="work"
        aria-labelledby="heading-work"
        className="amogha-section scroll-mt-52"
      >
        <div className="amogha-frame-light">
          <div className="intro-block">
            <div className="intro-copy">
              <span className="intro-tag" aria-hidden="true">
                [01]
              </span>
              <h2 id="heading-work" className="intro-heading">
                Selected projects
              </h2>
              <p className="intro-caption">{showcaseIntro.summary}</p>
            </div>
          </div>

          <div className="amogha-work-body" />
        </div>
      </section>

      <NowBand />
      <StoryPinned />
      <CollegeBento />
      <SayHello />
    </main>
  );
}
