import '@fontsource-variable/inter';
import '@fontsource/instrument-serif/400-italic.css';
import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './ease';            // registers ScrollTrigger once
import './landing.css';
import { LANDING } from './landingContent';
import { HomeHeader } from './HomeHeader';
import { HeroSection } from './HeroSection';
import { ToolsStrip } from './ToolsStrip';
import { WorkMarquee } from './WorkMarquee';
import { SpacerBand } from './SpacerBand';
import { NowBand } from './NowBand';
import { FeaturedMonitor } from './FeaturedMonitor';
import { StoryScroll } from './StoryScroll';
import { AboutCards } from './AboutCards';
import { CtaBand } from './CtaBand';
import { HomeFooter } from './HomeFooter';
import { IntroCurtain, shouldPlayIntro } from './IntroCurtain';
import { SmoothScrollHome } from './SmoothScrollHome';

export function Landing() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [intro, setIntro] = useState(() => shouldPlayIntro());
  useEffect(() => {
    let alive = true;
    void document.fonts.ready.then(() => {
      if (!alive) return;
      setFontsReady(true);
      ScrollTrigger.refresh();
    });
    return () => { alive = false; };
  }, []);
  return (
    <div ref={rootRef} className={intro ? 'home-landing intro-pending' : 'home-landing'}>
      <a className="skip-link" href="#main">{LANDING.skip}</a>
      <SmoothScrollHome />
      <IntroCurtain active={intro} onDone={() => setIntro(false)} />
      <HomeHeader />
      <main id="main" tabIndex={-1} className="landing-main" data-fonts-ready={fontsReady ? 'true' : 'false'}>
        <HeroSection ready={fontsReady} />
        <ToolsStrip />
        <WorkMarquee ready={fontsReady} />
        <SpacerBand variant="light" />
        <NowBand />
        <FeaturedMonitor ready={fontsReady} />
        <StoryScroll ready={fontsReady} />
        <AboutCards />
        <SpacerBand variant="pre-cta" />
        <CtaBand />
      </main>
      <HomeFooter ready={fontsReady} />
    </div>
  );
}
