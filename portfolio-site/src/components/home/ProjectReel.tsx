import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ShowcaseProject } from '../../data/portfolio';

export const HOLD_MS = 1400;
export const MOVE_MS = 600;
export const EASE = [0.7, 0, 0.2, 1] as const;
export const PILL_W = 190;
export const PILL_H = 260;
export const GAP = 24;
export const FADE_MS = 200;
export const MOBILE_PILL_W = 150;
export const MOBILE_PILL_H = 206;
export const MOBILE_GAP = 24;

const SLOT_OFFSETS = [-2, -1, 0, 1, 2] as const;
const EXTENSIONS = ['.png', '.jpg', '.webp'] as const;

function cubicBezierY(t: number, x1: number, y1: number, x2: number, y2: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  const sampleX = (u: number) =>
    3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
  const sampleDX = (u: number) =>
    3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
  const sampleY = (u: number) =>
    3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;

  let u = t;
  for (let i = 0; i < 6; i++) {
    const err = sampleX(u) - t;
    if (Math.abs(err) < 1e-5) break;
    const dx = sampleDX(u);
    if (Math.abs(dx) < 1e-6) break;
    u -= err / dx;
  }
  u = Math.max(0, Math.min(1, u));
  return sampleY(u);
}

function DetailContent({ project }: { project: ShowcaseProject }) {
  return (
    <>
      <h3 className="reel-detail-title">{project.title}</h3>
      <p className="reel-detail-sub">{project.subtitle}</p>
      <p className="reel-detail-stack">{project.stack.join(' · ')}</p>
      <div className="reel-detail-links">
        <Link className="reel-detail-link" to={`/projects/${project.slug}`}>
          View project
        </Link>
        {project.repoUrl ? (
          <a
            className="reel-detail-link"
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
          >
            Repository
          </a>
        ) : null}
      </div>
    </>
  );
}

export default function ProjectReel({
  projects,
}: {
  projects: readonly ShowcaseProject[];
}) {
  const count = projects.length;

  const [isReduced, setIsReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 700 : false,
  );

  const [cardImages, setCardImages] = useState<Array<string | null>>(() =>
    Array.from({ length: count }, () => null),
  );

  // step = resting centre project index; displayStep = details/corners index (updates at move start)
  const [step, setStep] = useState<number>(0);
  const [displayStep, setDisplayStep] = useState<number>(0);
  const [prevDisplayStep, setPrevDisplayStep] = useState<number | null>(null);
  const [isFadingIn, setIsFadingIn] = useState<boolean>(false);

  const frameRef = useRef<HTMLDivElement | null>(null);
  const pillRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lastFilterRef = useRef<string[]>(Array.from({ length: 5 }, () => ''));

  // Probe /projects/hero-{i}.png, .jpg, .webp in order at mount
  useEffect(() => {
    let cancelled = false;
    const loaders: HTMLImageElement[] = [];

    projects.forEach((_, idx) => {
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
  }, [projects]);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqMobile = window.matchMedia('(max-width: 699px)');
    const onReduced = (e: MediaQueryListEvent) => setIsReduced(e.matches);
    const onMobile = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mqReduced.addEventListener('change', onReduced);
    mqMobile.addEventListener('change', onMobile);
    return () => {
      mqReduced.removeEventListener('change', onReduced);
      mqMobile.removeEventListener('change', onMobile);
    };
  }, []);

  // Main rAF loop (time-driven, paused off-screen & when tab hidden, disabled on reduced motion)
  useEffect(() => {
    if (count === 0) return;
    const frameEl = frameRef.current;
    if (!frameEl) return;

    const pitch = isMobile ? MOBILE_PILL_H + MOBILE_GAP : PILL_H + GAP;

    const applyStatic = () => {
      for (let idx = 0; idx < SLOT_OFFSETS.length; idx++) {
        const d = SLOT_OFFSETS[idx];
        const el = pillRefs.current[idx];
        if (!el) continue;
        const scale = d === 0 ? 1 : 0.86;
        const y = d * pitch;
        el.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale})`;
        el.style.opacity = d < 0 ? '0.55' : '1';
        el.style.filter = 'none';
        el.style.willChange = 'auto';
        lastFilterRef.current[idx] = 'none';
      }
    };

    if (isReduced) {
      setStep(0);
      setDisplayStep(0);
      setPrevDisplayStep(null);
      applyStatic();
      return;
    }

    const cycleMs = HOLD_MS + MOVE_MS;
    let elapsed = 0;
    let lastNow: number | null = null;
    let cycleCount = 0;
    let stepLocal = 0;
    let wasInMove = false;
    let isIntersecting = true;
    let isVisible = document.visibilityState === 'visible';
    let rafId: number | null = null;
    let fadeRafId: number | null = null;
    let destroyed = false;

    const setWillChange = (active: boolean) => {
      const val = active ? 'transform, opacity, filter' : 'auto';
      for (let i = 0; i < SLOT_OFFSETS.length; i++) {
        const el = pillRefs.current[i];
        if (el) el.style.willChange = val;
      }
    };

    const applyMove = (moveT: number, inMove: boolean) => {
      for (let idx = 0; idx < SLOT_OFFSETS.length; idx++) {
        const d = SLOT_OFFSETS[idx];
        const el = pillRefs.current[idx];
        if (!el) continue;

        const effD = d - moveT;
        const y = effD * pitch;

        let scale = 0.86;
        if (effD >= 0 && effD <= 1) {
          scale = 0.86 + 0.14 * (1 - effD);
        } else if (effD < 0 && effD >= -1) {
          scale = 1 - 0.14 * -effD;
        }

        let opacity = 0.55;
        if (effD >= 0) {
          opacity = 1;
        } else if (effD > -1) {
          opacity = 1 - 0.45 * -effD;
        }

        let nextFilter = 'none';
        if (effD < 0) {
          const blurPx = Math.min(6, 6 * -effD);
          if (inMove && effD > -1) {
            nextFilter = `blur(${blurPx.toFixed(2)}px) drop-shadow(0 -1px 0 #0062ff) drop-shadow(0 1px 0 rgba(19, 19, 19, 0.5))`;
          } else {
            nextFilter = `blur(${blurPx.toFixed(2)}px)`;
          }
        }

        el.style.transform = `translate3d(-50%, calc(-50% + ${y.toFixed(2)}px), 0) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        if (lastFilterRef.current[idx] !== nextFilter) {
          el.style.filter = nextFilter;
          lastFilterRef.current[idx] = nextFilter;
        }
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      if (lastNow === null) lastNow = now;
      const dt = Math.min(50, Math.max(0, now - lastNow));
      lastNow = now;
      elapsed += dt;

      const nextCycleCount = Math.floor(elapsed / cycleMs);
      if (nextCycleCount > cycleCount) {
        const advance = nextCycleCount - cycleCount;
        cycleCount = nextCycleCount;
        stepLocal = (stepLocal + advance) % count;
        setStep(stepLocal);
      }

      const cycleTime = elapsed - cycleCount * cycleMs;
      const inMove = cycleTime >= HOLD_MS;
      const moveT = inMove
        ? cubicBezierY(
            Math.min(1, Math.max(0, (cycleTime - HOLD_MS) / MOVE_MS)),
            EASE[0],
            EASE[1],
            EASE[2],
            EASE[3],
          )
        : 0;

      if (inMove && !wasInMove) {
        const incoming = (stepLocal + 1) % count;
        setPrevDisplayStep(stepLocal);
        setDisplayStep(incoming);
        setIsFadingIn(false);
        fadeRafId = window.requestAnimationFrame(() => {
          if (!destroyed) setIsFadingIn(true);
        });
      }
      wasInMove = inMove;

      applyMove(moveT, inMove);

      if (isIntersecting && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastNow = null;
        setWillChange(false);
      }
    };

    const syncLoop = () => {
      if (destroyed) return;
      if (isIntersecting && isVisible) {
        if (rafId === null) {
          lastNow = null;
          setWillChange(true);
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastNow = null;
        setWillChange(false);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { threshold: 0 },
    );
    io.observe(frameEl);

    const onVisibility = () => {
      isVisible = document.visibilityState === 'visible';
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    applyMove(0, false);
    syncLoop();

    return () => {
      destroyed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (fadeRafId !== null) window.cancelAnimationFrame(fadeRafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      setWillChange(false);
    };
  }, [count, isReduced, isMobile]);

  if (count === 0) return null;

  const currentProject = projects[displayStep % count];
  const prevProject = prevDisplayStep !== null ? projects[prevDisplayStep % count] : null;
  const corners = [
    currentProject.stack[0] ?? null,
    currentProject.stack[1] ?? null,
    currentProject.stack[2] ?? null,
    currentProject.stack[3] ?? null,
  ];

  return (
    <div className="reel-layout">
      <div ref={frameRef} className="reel-frame">
        {corners[0] ? <span className="reel-corner reel-corner--tl">{corners[0]}</span> : null}
        {corners[1] ? <span className="reel-corner reel-corner--tr">{corners[1]}</span> : null}
        {corners[2] ? <span className="reel-corner reel-corner--bl">{corners[2]}</span> : null}
        {corners[3] ? <span className="reel-corner reel-corner--br">{corners[3]}</span> : null}

        {SLOT_OFFSETS.map((d, idx) => {
          const pIdx = (((step + d) % count) + count) % count;
          const project = projects[pIdx];
          const imgSrc = cardImages[pIdx];
          const isBlue = pIdx % 2 === 0;

          return (
            <div
              key={d}
              ref={(el) => {
                pillRefs.current[idx] = el;
              }}
              className={`reel-pill ${isBlue ? 'reel-pill--blue' : 'reel-pill--black'}`}
            >
              {imgSrc ? (
                <img src={imgSrc} alt={project.title} className="reel-pill-img" />
              ) : (
                <span className="reel-pill-title">{project.title}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="reel-details">
        <div className="reel-details-stack">
          {!isReduced && prevProject && prevDisplayStep !== displayStep ? (
            <div
              key={`out-${prevProject.slug}-${prevDisplayStep}`}
              className={`reel-detail-layer ${isFadingIn ? 'is-out' : ''}`}
              aria-hidden="true"
            >
              <DetailContent project={prevProject} />
            </div>
          ) : null}

          <div
            key={`in-${currentProject.slug}-${displayStep}`}
            className={`reel-detail-layer ${
              !isReduced && prevDisplayStep !== null && !isFadingIn ? 'is-entering' : 'is-in'
            }`}
          >
            <DetailContent project={currentProject} />
          </div>
        </div>
      </div>
    </div>
  );
}
