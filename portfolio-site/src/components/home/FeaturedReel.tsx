import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../../data/portfolio';

const PILL_OFFSETS = [-3, -2, -1, 0, 1, 2, 3] as const;

function ReelCardContent() {
  const project = PORTFOLIO_DATA.showcaseProjects[0];

  return (
    <div className="reel-card">
      <div>
        <h3 className="reel-card-title">{project.title}</h3>
        <p className="reel-card-sub">{project.subtitle}</p>
      </div>
      <div>
        <p className="reel-card-stack">{project.stack.join(' · ')}</p>
        <Link className="reel-card-link" to={`/projects/${project.slug}`}>
          View project
        </Link>
      </div>
    </div>
  );
}

function isReelPinned(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return window.innerWidth >= 900 && window.innerHeight >= 600;
}

export default function FeaturedReel() {
  const project = PORTFOLIO_DATA.showcaseProjects[0];
  const [pinned, setPinned] = useState<boolean>(isReelPinned);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 700 : false,
  );
  const [kStep, setKStep] = useState<number>(0);

  const sceneRef = useRef<HTMLDivElement | null>(null);
  const reelRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<Array<HTMLDivElement | null>>([]);
  const kRef = useRef<number>(0);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onResizeOrChange = () => {
      setPinned(isReelPinned());
      setIsMobile(window.innerWidth < 700);
    };
    mqReduced.addEventListener('change', onResizeOrChange);
    window.addEventListener('resize', onResizeOrChange, { passive: true });
    return () => {
      mqReduced.removeEventListener('change', onResizeOrChange);
      window.removeEventListener('resize', onResizeOrChange);
    };
  }, []);

  // Position static desktop column at rest when not pinned (700px..899px, <600px height, or reduced motion)
  useEffect(() => {
    if (pinned || isMobile) return;
    const reelEl = reelRef.current;
    if (!reelEl) return;

    const placeStatic = () => {
      const reelH = reelEl.getBoundingClientRect().height || 520;
      const pillH = 260;
      const pitch = pillH + 24;
      for (let idx = 0; idx < PILL_OFFSETS.length; idx++) {
        const j = PILL_OFFSETS[idx];
        const el = pillRefs.current[idx];
        if (!el) continue;
        const y = reelH * 0.5 + j * pitch;
        el.style.transform = `translate3d(-50%, ${(y - pillH * 0.5).toFixed(2)}px, 0)`;
        el.style.willChange = 'auto';
      }
    };

    placeStatic();
    window.addEventListener('resize', placeStatic, { passive: true });
    return () => window.removeEventListener('resize', placeStatic);
  }, [pinned, isMobile]);

  // Scroll-driven pinned reel (>= 900px, >= 600px height, motion enabled)
  useEffect(() => {
    if (!pinned) return;
    const sceneEl = sceneRef.current;
    const reelEl = reelRef.current;
    if (!sceneEl || !reelEl) return;

    let sceneTop = sceneEl.getBoundingClientRect().top + window.scrollY;
    let vh = window.innerHeight;
    let reelH = reelEl.getBoundingClientRect().height || 520;
    const pillH = 260;
    const pitch = pillH + 24;

    let t = Math.min(2 * vh, Math.max(0, window.scrollY - (sceneTop - 52)));
    let rafId: number | null = null;
    let lastTs: number | null = null;
    let inView = true;
    let destroyed = false;

    const setWillChange = (active: boolean) => {
      const val = active ? 'transform' : 'auto';
      for (let i = 0; i < PILL_OFFSETS.length; i++) {
        const el = pillRefs.current[i];
        if (el) el.style.willChange = val;
      }
    };

    const applyPills = (val: number) => {
      const k = Math.floor(val / pitch);
      const frac = val - k * pitch;
      if (k !== kRef.current) {
        kRef.current = k;
        setKStep(k);
      }
      for (let idx = 0; idx < PILL_OFFSETS.length; idx++) {
        const j = PILL_OFFSETS[idx];
        const el = pillRefs.current[idx];
        if (!el) continue;
        const y = reelH * 0.5 + j * pitch - frac;
        el.style.transform = `translate3d(-50%, ${(y - pillH * 0.5).toFixed(2)}px, 0)`;
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      if (lastTs === null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const T = Math.min(2 * vh, Math.max(0, window.scrollY - (sceneTop - 52)));
      t += (T - t) * (1 - Math.exp(-dt / 0.6));

      applyPills(t);

      if (Math.abs(T - t) >= 0.1 && inView) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        if (Math.abs(T - t) < 0.1) {
          t = T;
          applyPills(t);
        }
        rafId = null;
        lastTs = null;
      }
    };

    const onScroll = () => {
      if (destroyed || !inView) return;
      if (rafId === null) {
        lastTs = null;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      sceneTop = sceneEl.getBoundingClientRect().top + window.scrollY;
      vh = window.innerHeight;
      reelH = reelEl.getBoundingClientRect().height || 520;
      applyPills(t);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        setWillChange(inView);
        if (inView) {
          onScroll();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
          lastTs = null;
        }
      },
      { threshold: 0 },
    );
    io.observe(sceneEl);

    applyPills(t);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      destroyed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      setWillChange(false);
    };
  }, [pinned]);

  return (
    <section
      id="featured"
      aria-labelledby="heading-featured"
      className="amogha-dark-band"
    >
      <div className="amogha-frame-dark">
        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              [03]
            </span>
            <h2 id="heading-featured" className="intro-heading">
              Featured project
            </h2>
          </div>
        </div>

        <div
          ref={sceneRef}
          className={`reel-scene ${pinned ? 'is-pinned' : ''}`.trim()}
        >
          <div className="reel-stage">
            <div ref={reelRef} className="reel">
              <span className="reel-corner reel-corner--tl">{project.stack[0]}</span>
              <span className="reel-corner reel-corner--tr">{project.stack[1]}</span>
              <span className="reel-corner reel-corner--bl">{project.stack[2]}</span>
              <span className="reel-corner reel-corner--br">{project.stack[3]}</span>

              {isMobile ? (
                <div className="reel-pill reel-pill--grey reel-pill--mobile-only">
                  <ReelCardContent />
                </div>
              ) : (
                PILL_OFFSETS.map((j, idx) => {
                  const activeK = pinned ? kStep : 0;
                  const type = (((j + activeK + 1) % 3) + 3) % 3;
                  const variant =
                    type === 0
                      ? 'reel-pill--blue'
                      : type === 1
                        ? 'reel-pill--grey'
                        : 'reel-pill--black';

                  return (
                    <div
                      key={j}
                      ref={(el) => {
                        pillRefs.current[idx] = el;
                      }}
                      className={`reel-pill ${variant}`}
                    >
                      {type === 1 ? <ReelCardContent /> : null}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
