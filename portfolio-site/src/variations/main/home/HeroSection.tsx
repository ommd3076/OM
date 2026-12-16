import './ease';
import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { HeroCards } from './HeroCards';
import { LANDING } from './landingContent';
import { MARQUEE_ART } from './plateArt';

export function HeroSection({ ready }: { readonly ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const FeaturedArt = MARQUEE_ART[LANDING.featured.plate];

  useEffect(() => {
    if (!ready) return;
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        '(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)',
        () => {
          // Section 0: Hero scroll scene
          const heroScene = root.querySelector<HTMLElement>('[data-hero-scene]');
          const heroText = root.querySelector<HTMLElement>('[data-hero-text]');
          const tracks = gsap.utils.toArray<HTMLElement>(
            '[data-hero-card-track]',
            root,
          );
          const featuredWindow = root.querySelector<HTMLElement>(
            '[data-featured-window]',
          );

          if (heroScene) {
            heroScene.classList.add('hero-scene-active');

            const heroTl = gsap.timeline({
              scrollTrigger: {
                trigger: heroScene,
                start: 'top 52px',
                end: 'bottom bottom',
                scrub: 1.2,
                invalidateOnRefresh: true,
                onToggle: (self) => {
                  const wc = self.isActive ? 'transform' : 'auto';
                  if (heroText) {
                    heroText.style.willChange = self.isActive
                      ? 'transform, opacity'
                      : 'auto';
                  }
                  tracks.forEach((tr) => {
                    tr.style.willChange = wc;
                  });
                  if (featuredWindow) {
                    featuredWindow.style.willChange = wc;
                  }
                },
              },
            });

            if (heroText) {
              heroTl.fromTo(
                heroText,
                { opacity: 1, y: 0 },
                { opacity: 0, y: -24, duration: 0.35, ease: 'none' },
                0,
              );
            }

            tracks.forEach((track) => {
              const k = Number(track.dataset.heroCardTrack || '0');
              const dist = Math.abs(k);
              const sinkDelay = dist === 2 ? 0.15 : dist === 1 ? 0.3 : 0.45;

              heroTl.fromTo(
                track,
                { x: 0, rotation: 0 },
                {
                  x: () => k * 0.12 * window.innerWidth,
                  rotation: k * 4,
                  duration: 0.6,
                  ease: 'power2.inOut',
                },
                0,
              );

              heroTl.fromTo(
                track,
                { y: 0 },
                {
                  y: 640,
                  duration: 0.45,
                  ease: 'power2.in',
                },
                sinkDelay,
              );
            });

            if (featuredWindow) {
              heroTl.fromTo(
                featuredWindow,
                { y: () => window.innerHeight },
                {
                  y: 0,
                  duration: 0.6,
                  ease: 'power2.out',
                },
                0.4,
              );
            }
          }
        },
      );
    }, sectionRef);

    return () => {
      ctx.revert();
      root.querySelector('[data-hero-scene]')?.classList.remove('hero-scene-active');
    };
  }, [ready]);

  return (
    <section
      ref={sectionRef}
      data-section="hero"
      aria-label={LANDING.hero.ariaLabel}
      className="light-band hero-section"
    >
      <noscript>
        <style>{'.hero-name,.hero-desc,.hero-btn,.hero-card{animation:none !important;}'}</style>
      </noscript>
      <div className="frame frame-hero">
        <div data-hero-scene className="hero-scene">
          <div className="hero-stage">
            <div className="hero-canvas">
              <div data-hero-text className="hero-text">
                <h1 className="hero-name">
                  {LANDING.hero.first}{' '}
                  <span className="hero-name-second">{LANDING.hero.last}</span>
                </h1>

                <p className="hero-desc">
                  <span className="block">{LANDING.hero.line1}</span>
                  <span data-slot="name-sentence" className="block">
                    {LANDING.hero.line2}
                  </span>
                </p>

                <Link to={LANDING.hero.ctaHref} className="hero-btn">
                  {LANDING.hero.cta}
                </Link>
              </div>

              <HeroCards />
            </div>

            <div className="hero-window-layer">
              <div data-featured-window className="featured-window">
                <div className="plate-slot">
                  <FeaturedArt />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
