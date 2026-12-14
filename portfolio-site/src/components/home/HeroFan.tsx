import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

const EXTENSIONS = ['.png', '.jpg', '.webp'] as const;

function in2(x: number): number {
  return x * x;
}

function out2(x: number): number {
  return 1 - (1 - x) * (1 - x);
}

function inOut2(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function isScrollDriverActive(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!window.matchMedia('(hover: hover)').matches) return false;
  return window.innerWidth >= 900 && window.innerHeight >= 600;
}

export default function HeroFan() {
  const { identity, hero, showcaseProjects } = PORTFOLIO_DATA;
  const cards = showcaseProjects.slice(0, 5);

  const lastSpaceIdx = identity.fullName.lastIndexOf(' ');
  const firstName =
    lastSpaceIdx > 0
      ? identity.fullName.slice(0, lastSpaceIdx).replace(/ /g, '\u00A0')
      : identity.fullName;
  const lastName = lastSpaceIdx > 0 ? identity.fullName.slice(lastSpaceIdx + 1) : '';

  const [cardImages, setCardImages] = useState<Array<string | null>>(() =>
    Array.from({ length: 5 }, () => null),
  );
  const [featuredLoaded, setFeaturedLoaded] = useState<boolean>(false);
  const [pinned, setPinned] = useState<boolean>(isScrollDriverActive);

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const heroTextRef = useRef<HTMLDivElement | null>(null);
  const trackRefs = useRef<Array<HTMLDivElement | null>>([]);
  const windowRef = useRef<HTMLDivElement | null>(null);

  // Probe /projects/featured.png and /projects/hero-{i}.png, .jpg, .webp in order at mount
  useEffect(() => {
    let cancelled = false;
    const loaders: HTMLImageElement[] = [];

    const featImg = new Image();
    loaders.push(featImg);
    featImg.onload = () => {
      if (!cancelled) setFeaturedLoaded(true);
    };
    featImg.src = '/projects/featured.png';

    cards.forEach((_, idx) => {
      const i = idx + 1;
      let extIdx = 0;

      const tryNext = () => {
        if (cancelled || extIdx >= EXTENSIONS.length) return;
        const src = `/projects/hero-${i}${EXTENSIONS[extIdx]}`;
        extIdx++;
        const img = new Image();
        loaders.push(img);
        img.onload = () => {
          if (cancelled) return;
          setCardImages((prev) => {
            const next = [...prev];
            next[idx] = src;
            return next;
          });
        };
        img.onerror = tryNext;
        img.src = src;
      };

      tryNext();
    });

    return () => {
      cancelled = true;
      for (const img of loaders) {
        img.onload = null;
        img.onerror = null;
      }
    };
  }, [cards.length]);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqHover = window.matchMedia('(hover: hover)');
    const updatePinned = () => setPinned(isScrollDriverActive());

    mqReduced.addEventListener('change', updatePinned);
    mqHover.addEventListener('change', updatePinned);
    window.addEventListener('resize', updatePinned, { passive: true });

    return () => {
      mqReduced.removeEventListener('change', updatePinned);
      mqHover.removeEventListener('change', updatePinned);
      window.removeEventListener('resize', updatePinned);
    };
  }, []);

  useEffect(() => {
    const sceneEl = sceneRef.current;
    const textEl = heroTextRef.current;
    if (!sceneEl || !textEl) return;

    const resetStyles = () => {
      textEl.style.opacity = '';
      textEl.style.transform = '';
      textEl.style.willChange = 'auto';
      for (let i = 0; i < 5; i++) {
        const tr = trackRefs.current[i];
        if (tr) {
          tr.style.transform = '';
          tr.style.willChange = 'auto';
        }
      }
      const winEl = windowRef.current;
      if (winEl) {
        winEl.style.transform = '';
        winEl.style.willChange = 'auto';
      }
    };

    if (!pinned) {
      resetStyles();
      return;
    }

    let sceneTop = sceneEl.getBoundingClientRect().top + window.scrollY;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let rafId: number | null = null;
    let lastTs: number | null = null;
    let t = clamp01((window.scrollY - (sceneTop - 52)) / (2.2 * vh));
    let destroyed = false;

    const setWillChange = (active: boolean) => {
      const val = active ? 'transform, opacity' : 'auto';
      textEl.style.willChange = val;
      for (let i = 0; i < 5; i++) {
        const tr = trackRefs.current[i];
        if (tr) tr.style.willChange = active ? 'transform' : 'auto';
      }
      const winEl = windowRef.current;
      if (winEl) winEl.style.willChange = active ? 'transform' : 'auto';
    };

    const applyTransforms = (val: number) => {
      const textT = clamp01(val / 0.35);
      textEl.style.opacity = String(1 - textT);
      textEl.style.transform = `translate3d(0, ${(-24 * textT).toFixed(2)}px, 0)`;

      const fanT = inOut2(clamp01(val / 0.6));
      for (let idx = 0; idx < 5; idx++) {
        const tr = trackRefs.current[idx];
        if (!tr) continue;
        const k = idx - 2;
        const dist = Math.abs(k);
        const sk = dist === 0 ? 0.45 : dist === 1 ? 0.3 : 0.15;
        const sink = 640 * in2(clamp01((val - sk) / 0.45));
        const tx = k * 0.12 * vw * fanT;
        const rot = k * 4 * fanT;
        tr.style.transform = `translate3d(${tx.toFixed(2)}px, ${sink.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`;
      }

      const winEl = windowRef.current;
      if (winEl) {
        const winT = out2(clamp01((val - 0.4) / 0.6));
        const winY = vh * (1 - winT);
        winEl.style.transform = `translate3d(0, ${winY.toFixed(2)}px, 0)`;
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      if (lastTs === null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const p = clamp01((window.scrollY - (sceneTop - 52)) / (2.2 * vh));
      t += (p - t) * (1 - Math.exp(-dt / 1.2));

      applyTransforms(t);

      if (Math.abs(p - t) > 0.0004) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        t = p;
        applyTransforms(t);
        rafId = null;
        lastTs = null;
        setWillChange(false);
      }
    };

    const onScroll = () => {
      if (destroyed) return;
      if (rafId === null) {
        lastTs = null;
        setWillChange(true);
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      sceneTop = sceneEl.getBoundingClientRect().top + window.scrollY;
      vw = window.innerWidth;
      vh = window.innerHeight;
      onScroll();
    };

    applyTransforms(t);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      destroyed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      resetStyles();
    };
  }, [pinned]);

  return (
    <section id="hero" aria-label="Introduction" className="amogha-hero">
      <div className="amogha-frame-light frame-hero">
        <div
          ref={sceneRef}
          className={`hero-scene ${pinned ? 'is-pinned' : ''}`.trim()}
        >
          <div className="hero-stage">
            <div className="hero-canvas">
              <div ref={heroTextRef} className="hero-text">
                <h1 className="amogha-hero-name">
                  {firstName}
                  {lastName ? (
                    <>
                      {' '}
                      <span className="amogha-hero-name-second">{lastName}</span>
                    </>
                  ) : null}
                </h1>

                <p className="amogha-hero-desc">
                  {hero.headlineLines.map((line) => (
                    <span key={line} className="amogha-hero-line">
                      {line}
                    </span>
                  ))}
                </p>

                <a href="#work" className="hero-btn">
                  See my work
                </a>
              </div>

              {cards.map((project, idx) => {
                const k = idx - 2;
                const dist = Math.abs(k);
                const topDesktop =
                  dist === 0 ? '418px' : dist === 1 ? '478px' : '538px';
                const topMobile =
                  dist === 0 ? '388px' : dist === 1 ? '448px' : '508px';
                const delay =
                  dist === 0 ? '300ms' : dist === 1 ? '390ms' : '480ms';
                const zIndex = dist === 0 ? 3 : dist === 1 ? 2 : 1;
                const imgSrc = cardImages[idx];

                return (
                  <div
                    key={project.slug}
                    ref={(el) => {
                      trackRefs.current[idx] = el;
                    }}
                    className="hero-card-track"
                    style={
                      {
                        '--k': k,
                        '--card-top-desktop': topDesktop,
                        '--card-top-mobile': topMobile,
                        '--card-z': zIndex,
                      } as CSSProperties
                    }
                  >
                    <div
                      className="amogha-card"
                      style={{ '--card-delay': delay } as CSSProperties}
                    >
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={project.title}
                          className="amogha-card-img"
                        />
                      ) : (
                        <p className="amogha-card-fallback">{project.title}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hero-window-layer">
              <div ref={windowRef} className="featured-window">
                {featuredLoaded ? (
                  <img
                    src="/projects/featured.png"
                    alt={cards[0].title}
                    className="featured-window-img"
                  />
                ) : (
                  <div className="featured-window-plate">
                    <h2 className="featured-window-title">{cards[0].title}</h2>
                    <p className="featured-window-sub">{cards[0].subtitle}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
