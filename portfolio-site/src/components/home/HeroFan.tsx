import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

const EXTENSIONS = ['.png', '.jpg', '.webp'] as const;

function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function smoothstep(x: number): number {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
}

function isScrollDriverActive(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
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
  const fanRowRef = useRef<HTMLDivElement | null>(null);
  const trackRefs = useRef<Array<HTMLDivElement | null>>([]);
  const windowRef = useRef<HTMLDivElement | null>(null);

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
    const updatePinned = () => setPinned(isScrollDriverActive());

    mqReduced.addEventListener('change', updatePinned);
    window.addEventListener('resize', updatePinned, { passive: true });

    return () => {
      mqReduced.removeEventListener('change', updatePinned);
      window.removeEventListener('resize', updatePinned);
    };
  }, []);

  useEffect(() => {
    const sceneEl = sceneRef.current;
    const textEl = heroTextRef.current;
    const fanRowEl = fanRowRef.current;
    const winEl = windowRef.current;
    if (!sceneEl || !textEl || !fanRowEl || !winEl) return;

    const resetStyles = () => {
      textEl.style.opacity = '';
      textEl.style.transform = '';
      textEl.style.willChange = 'auto';
      fanRowEl.style.transform = '';
      fanRowEl.style.willChange = 'auto';
      winEl.style.transform = '';
      winEl.style.willChange = 'auto';
      for (let i = 0; i < 5; i++) {
        const tr = trackRefs.current[i];
        if (tr) {
          tr.style.transform = '';
          tr.style.opacity = '';
          tr.style.willChange = 'auto';
        }
      }
    };

    if (!pinned) {
      resetStyles();
      return;
    }

    let sceneTop = sceneEl.getBoundingClientRect().top + window.scrollY;
    let vh = window.innerHeight;
    let stageH = Math.max(1, vh - 52);
    let sceneHeight = sceneEl.offsetHeight;
    let scrollable = Math.max(1, sceneHeight - stageH);
    let rafId: number | null = null;
    let destroyed = false;

    const setWillChange = (active: boolean) => {
      const val = active ? 'transform, opacity' : 'auto';
      textEl.style.willChange = val;
      fanRowEl.style.willChange = active ? 'transform' : 'auto';
      winEl.style.willChange = active ? 'transform' : 'auto';
      for (let i = 0; i < 5; i++) {
        const tr = trackRefs.current[i];
        if (tr) tr.style.willChange = val;
      }
    };

    const applyProgress = () => {
      rafId = null;
      if (destroyed) return;

      const p = clamp01((window.scrollY - (sceneTop - 52)) / scrollable);

      // Phase A: lift (0 -> 0.18)
      const liftT = smoothstep(p / 0.18);
      const textFade = smoothstep((p - 0.08) / 0.1);
      textEl.style.transform = `translate3d(0, ${(-0.42 * vh * liftT).toFixed(2)}px, 0)`;
      textEl.style.opacity = (1 - textFade).toFixed(3);

      // Scale whole fan row if 570px cards don't fit in 80% of stageH; bring centre top to 15vh of stage
      const cardScale = Math.min(1, (stageH * 0.8) / 570);
      const targetCentreTop = Math.min(0.15 * stageH, stageH - 690 * cardScale);
      const liftDist = Math.max(0, 418 - targetCentreTop);
      const currentScale = 1 - (1 - cardScale) * liftT;
      fanRowEl.style.transform = `translate3d(0, ${(-liftDist * liftT).toFixed(2)}px, 0) scale(${currentScale.toFixed(4)})`;

      // Phase C: separate (0.30 -> 0.55)
      const sepT = smoothstep((p - 0.3) / 0.25);
      const sepFade = smoothstep((p - 0.42) / 0.13);
      const centreFade = smoothstep((p - 0.6) / 0.12);

      for (let idx = 0; idx < 5; idx++) {
        const tr = trackRefs.current[idx];
        if (!tr) continue;
        const k = idx - 2;
        if (k === 0) {
          tr.style.transform = 'translate3d(0, 0, 0)';
          tr.style.opacity = (1 - centreFade).toFixed(3);
        } else {
          const rank = Math.abs(k);
          const dir = k < 0 ? -1 : 1;
          const tx = dir * (220 + 140 * rank) * sepT;
          const rot = dir * (rank === 2 ? 6 : 3) * sepT;
          const ty = -40 * sepT;
          tr.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg)`;
          tr.style.opacity = (1 - sepFade).toFixed(3);
        }
      }

      // Phase D: window rises (0.50 -> 0.82), Phase E: hold (0.82 -> 1.0)
      const winT = smoothstep((p - 0.5) / 0.32);
      const winY = vh * (1 - winT);
      const winScale = 0.92 + 0.08 * winT;
      winEl.style.transform = `translate3d(0, ${winY.toFixed(2)}px, 0) scale(${winScale.toFixed(4)})`;

      const inMotion = p > 0.001 && p < 0.999;
      setWillChange(inMotion);
    };

    const onScroll = () => {
      if (destroyed || rafId !== null) return;
      rafId = window.requestAnimationFrame(applyProgress);
    };

    const onResize = () => {
      sceneTop = sceneEl.getBoundingClientRect().top + window.scrollY;
      vh = window.innerHeight;
      stageH = Math.max(1, vh - 52);
      sceneHeight = sceneEl.offsetHeight;
      scrollable = Math.max(1, sceneHeight - stageH);
      onScroll();
    };

    applyProgress();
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
          className={`hero-scene ${pinned ? 'is-pinned' : 'is-static'}`.trim()}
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

              <div ref={fanRowRef} className="hero-fan-row">
                {cards.map((project, idx) => {
                  const k = idx - 2;
                  const dist = Math.abs(k);
                  const topDesktop =
                    dist === 0 ? '418px' : dist === 1 ? '478px' : '538px';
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
