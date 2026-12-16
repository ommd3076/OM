import './ease';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { LANDING } from './landingContent';
import { MARQUEE_ART } from './plateArt';

export function WorkMarquee({ ready }: { readonly ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ready) return;
    const workSection = sectionRef.current;
    if (!workSection) return;

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMq.matches) return;

    const marqueeEl = workSection.querySelector<HTMLElement>('[data-marquee]');
    const trackEl = workSection.querySelector<HTMLElement>('[data-marquee-track]');
    const duplicateSet = workSection.querySelector<HTMLElement>(
      '[data-marquee-duplicate]',
    );

    if (!marqueeEl || !trackEl || !duplicateSet) return;

    marqueeEl.classList.add('marquee-on');

    let anim: Animation | null = null;
    let rafId = 0;
    let inView = false;
    let currentBoost = 0;
    let lastScrollTs = 0;
    let velTrigger: ScrollTrigger | null = null;

    const ctx = gsap.context(() => {
      velTrigger = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: () => {
          lastScrollTs = performance.now();
        },
      });
    }, sectionRef);

    const buildAnimation = () => {
      const prevProgress =
        anim && anim.effect
          ? Number(anim.effect.getComputedTiming().progress ?? 0)
          : 0;
      anim?.cancel();

      const loopDistance =
        duplicateSet.offsetLeft > 0
          ? duplicateSet.offsetLeft
          : trackEl.scrollWidth / 2;
      if (loopDistance <= 0) return;

      const speed = window.innerWidth < 700 ? 90 : 140;
      const durationMs = (loopDistance / speed) * 1000;

      anim = trackEl.animate(
        [
          { transform: 'translate3d(0, 0, 0)' },
          { transform: `translate3d(-${loopDistance}px, 0, 0)` },
        ],
        {
          duration: durationMs,
          iterations: Infinity,
          easing: 'linear',
        },
      );

      if (prevProgress > 0 && Number.isFinite(prevProgress)) {
        anim.currentTime = prevProgress * durationMs;
      }

      if (!inView) {
        anim.pause();
      }
    };

    const tick = () => {
      if (!inView || !anim) {
        rafId = 0;
        return;
      }

      const now = performance.now();
      const rawVel =
        now - lastScrollTs > 100 || !velTrigger
          ? 0
          : Math.abs(velTrigger.getVelocity());
      const targetBoost = Math.min(3, Math.max(0, rawVel / 600));
      currentBoost += (targetBoost - currentBoost) * 0.08;
      if (currentBoost < 0.001 && targetBoost === 0) {
        currentBoost = 0;
      }
      anim.playbackRate = 1 + currentBoost;

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inView) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    buildAnimation();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView) {
          anim?.play();
          startLoop();
        } else {
          anim?.pause();
          stopLoop();
        }
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(workSection);

    const mobileMq = window.matchMedia('(max-width: 699px)');
    const onBreakpointChange = () => {
      buildAnimation();
    };
    mobileMq.addEventListener('change', onBreakpointChange);

    return () => {
      stopLoop();
      observer.disconnect();
      mobileMq.removeEventListener('change', onBreakpointChange);
      ctx.revert();
      anim?.cancel();
      marqueeEl.classList.remove('marquee-on');
    };
  }, [ready]);

  return (
    <section
      ref={sectionRef}
      id="work"
      data-section="work"
      aria-labelledby="heading-work"
      className="light-band work-section"
    >
      <div className="frame">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />

        <div className="intro-block">
          <div className="intro-header">
            <div className="intro-copy">
              <span className="intro-tag" aria-hidden="true">
                {LANDING.work.tag}
              </span>
              <h2 id="heading-work" className="intro-heading">
                {LANDING.work.heading}
              </h2>
            </div>

            <Link to={LANDING.work.linkHref} className="helin-arrow-link">
              <span>{LANDING.work.link}</span>
              <span aria-hidden="true" className="helin-arrow">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M0 5h9M5.5 1.5 9 5l-3.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </span>
            </Link>
          </div>
        </div>

        <div className="showcase-pad">
          <div data-marquee className="marquee">
            <div data-marquee-track className="marquee-track">
              <div className="marquee-set">
                {LANDING.plates.map((plate) => {
                  const Art = MARQUEE_ART[plate.slug];
                  return (
                    <div key={`set1-${plate.slug}`} className="marquee-item">
                      <div className="marquee-card marquee-card-has-img">
                        <Art />
                      </div>
                      <p className="marquee-caption">
                        <span className="marquee-title">{plate.title}</span>
                        <span className="marquee-line">{plate.line}</span>
                      </p>
                    </div>
                  );
                })}
              </div>

              <div
                data-marquee-duplicate
                aria-hidden="true"
                inert={true}
                className="marquee-set"
              >
                {LANDING.plates.map((plate) => {
                  const Art = MARQUEE_ART[plate.slug];
                  return (
                    <div key={`set2-${plate.slug}`} className="marquee-item">
                      <div className="marquee-card marquee-card-has-img">
                        <Art />
                      </div>
                      <p className="marquee-caption">
                        <span className="marquee-title">{plate.title}</span>
                        <span className="marquee-line">{plate.line}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
