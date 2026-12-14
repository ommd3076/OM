import { useEffect } from 'react';
import CollegeBento from '../components/home/CollegeBento';
import FeaturedReel from '../components/home/FeaturedReel';
import HeroFan from '../components/home/HeroFan';
import NowBand from '../components/home/NowBand';
import PrinciplesBand from '../components/home/PrinciplesBand';
import SayHello from '../components/home/SayHello';
import StoryPinned from '../components/home/StoryPinned';
import PillCarousel from '../components/work/PillCarousel';
import { PORTFOLIO_DATA } from '../data/portfolio';

const WORK_SLUGS = [
  'constellation-lab',
  'costellar',
  'rulecanvas',
  'super-harness',
  'meridian-folio',
] as const;

export default function HomePage() {
  const { identity, showcaseIntro, showcaseProjects } = PORTFOLIO_DATA;

  useEffect(() => {
    document.title = `${identity.fullName} — ${identity.roleHeadline}`;
  }, [identity.fullName, identity.roleHeadline]);

  const workProjects = WORK_SLUGS.map((slug) =>
    showcaseProjects.find((project) => project.slug === slug),
  ).filter((project): project is NonNullable<typeof project> => Boolean(project));

  return (
    <main className="amogha-home">
      <HeroFan />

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

          <div className="amogha-work-body">
            <PillCarousel projects={workProjects} />
          </div>
        </div>
      </section>

      <NowBand />
      <FeaturedReel />
      <StoryPinned />
      <CollegeBento />
      <PrinciplesBand />
      <SayHello />
    </main>
  );
}
