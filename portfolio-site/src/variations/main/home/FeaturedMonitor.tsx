import { useEffect, useRef } from 'react';
import { LANDING } from './landingContent';
import { MARQUEE_ART } from './plateArt';

export function FeaturedMonitor({ ready: _ready }: { readonly ready: boolean }) {
  const monitorRef = useRef<HTMLDivElement>(null);
  const ArtConstellation = MARQUEE_ART[LANDING.featured.plate];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const monitorEl = monitorRef.current;
    if (!monitorEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        monitorEl.classList.toggle('is-visible', entry.isIntersecting);
      },
      { rootMargin: '150px 0px' },
    );
    observer.observe(monitorEl);

    return () => {
      observer.disconnect();
      monitorEl.classList.remove('is-visible');
    };
  }, []);

  return (
    <section
      data-section="featured"
      aria-labelledby="heading-featured"
      className="light-band"
    >
      <div className="frame">
        <span
          className="frame-marker frame-marker-left frame-marker-seam-d2l"
          aria-hidden="true"
        />
        <span
          className="frame-marker frame-marker-right frame-marker-seam-d2l"
          aria-hidden="true"
        />

        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              {LANDING.featured.tag}
            </span>
            <h2 id="heading-featured" className="intro-heading">
              {LANDING.featured.heading}
            </h2>
          </div>
        </div>

        <div className="showcase-pad">
          <div
            ref={monitorRef}
            data-featured-monitor
            role="img"
            aria-label={LANDING.featured.label}
            className="featured-monitor"
          >
            <div className="featured-scroll-canvas">
              <div className="featured-plate">
                <ArtConstellation />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
