import { useEffect, useRef, useState } from 'react';
import type { ShowcaseProject } from '../../data/portfolio';
import DrumStack, { ExpandedDrumCard } from './DrumStack';
import './work.css';

function PillCard({
  project,
  index,
  className = '',
}: {
  project: ShowcaseProject;
  index: number;
  className?: string;
}) {
  const indexLabel = String(index + 1).padStart(2, '0');
  const firstStack = project.stack[0] ?? '';

  return (
    <div className={`work-pill-card ${className}`.trim()}>
      <span className="work-pill-index">{indexLabel}</span>
      <h3 className="work-pill-title">{project.title}</h3>
      <span className="work-pill-stack">{firstStack}</span>
    </div>
  );
}

export default function PillCarousel({
  projects,
}: {
  projects: readonly ShowcaseProject[];
}) {
  const [isReduced, setIsReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true,
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [visualIndex, setVisualIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hasInteracted, setHasInteracted] = useState(false);

  const outerRef = useRef<HTMLDivElement | null>(null);
  const activeIndexRef = useRef(0);
  const midpointTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqDesktop = window.matchMedia('(min-width: 900px)');

    const onReduced = (e: MediaQueryListEvent) => setIsReduced(e.matches);
    const onDesktop = (e: MediaQueryListEvent) => setIsDesktop(e.matches);

    mqReduced.addEventListener('change', onReduced);
    mqDesktop.addEventListener('change', onDesktop);
    return () => {
      mqReduced.removeEventListener('change', onReduced);
      mqDesktop.removeEventListener('change', onDesktop);
    };
  }, []);

  useEffect(() => {
    if (isReduced || !isDesktop) return;
    const outer = outerRef.current;
    if (!outer) return;

    let rafId: number | null = null;
    let destroyed = false;

    const updateFromScroll = () => {
      rafId = null;
      if (destroyed) return;

      const rect = outer.getBoundingClientRect();
      const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
      const rawProgress = -rect.top / scrollable;
      const clamped = Math.min(0.9999, Math.max(0, rawProgress));
      const nextIndex = Math.min(projects.length - 1, Math.max(0, Math.floor(clamped * projects.length)));

      if (nextIndex !== activeIndexRef.current) {
        const prev = activeIndexRef.current;
        activeIndexRef.current = nextIndex;
        setDirection(nextIndex > prev ? 1 : -1);
        setHasInteracted(true);
        setActiveIndex(nextIndex);

        if (midpointTimerRef.current !== null) {
          window.clearTimeout(midpointTimerRef.current);
        }
        midpointTimerRef.current = window.setTimeout(() => {
          midpointTimerRef.current = null;
          setVisualIndex(nextIndex);
        }, 125);
      }
    };

    const scheduleUpdate = () => {
      if (destroyed || rafId !== null) return;
      rafId = window.requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (midpointTimerRef.current !== null) {
        window.clearTimeout(midpointTimerRef.current);
        midpointTimerRef.current = null;
      }
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isReduced, isDesktop, projects.length]);

  if (isReduced) {
    return (
      <div className="work-reduced-list">
        {projects.map((project, idx) => (
          <div key={project.slug} className="work-reduced-pair">
            <PillCard project={project} index={idx} />
            <ExpandedDrumCard project={project} />
          </div>
        ))}
      </div>
    );
  }

  if (!isDesktop) {
    return (
      <div className="work-mobile-row">
        {projects.map((project, idx) => (
          <div key={project.slug} className="work-mobile-slide">
            <PillCard project={project} index={idx} />
            <ExpandedDrumCard project={project} />
          </div>
        ))}
      </div>
    );
  }

  const translateY = -210 - activeIndex * 444;

  return (
    <>
      <svg className="work-svg-defs" aria-hidden="true">
        <defs>
          <filter
            id="work-liquid-glass"
            x="-10%"
            y="-10%"
            width="120%"
            height="120%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0 0.06"
              numOctaves={1}
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={18}
              xChannelSelector="A"
              yChannelSelector="G"
              result="displaced"
            />
            <feOffset in="displaced" dx={-1.5} dy={1.5} result="offOrange" />
            <feFlood floodColor="#F5A623" floodOpacity={0.35} result="floodOrange" />
            <feComposite
              in="floodOrange"
              in2="offOrange"
              operator="in"
              result="fringeOrange"
            />
            <feOffset in="displaced" dx={1.5} dy={-1.5} result="offCobalt" />
            <feFlood floodColor="#2348D8" floodOpacity={0.35} result="floodCobalt" />
            <feComposite
              in="floodCobalt"
              in2="offCobalt"
              operator="in"
              result="fringeCobalt"
            />
            <feMerge>
              <feMergeNode in="fringeOrange" />
              <feMergeNode in="fringeCobalt" />
              <feMergeNode in="displaced" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <div ref={outerRef} className="work-stage-outer">
        <div className="work-stage-sticky">
          <div className="work-pills-col">
            <div
              className="work-pills-track"
              style={{ transform: `translate3d(-50%, ${translateY}px, 0)` }}
            >
              {projects.map((project, idx) => (
                <PillCard
                  key={project.slug}
                  project={project}
                  index={idx}
                  className={idx === visualIndex ? 'is-active' : 'is-inactive'}
                />
              ))}
            </div>
          </div>

          <DrumStack
            projects={projects}
            activeIndex={activeIndex}
            direction={direction}
            hasInteracted={hasInteracted}
          />
        </div>
      </div>
    </>
  );
}
