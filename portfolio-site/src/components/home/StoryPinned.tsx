import { type CSSProperties, Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

interface ChapterSpec {
  num: string;
  itemIndex: number;
  panel: 'paper' | 'code' | 'done';
}

const CHAPTER_SPECS: readonly ChapterSpec[] = [
  { num: '01', itemIndex: 0, panel: 'paper' },
  { num: '02', itemIndex: 3, panel: 'code' },
  { num: '03', itemIndex: 9, panel: 'done' },
];

const CODE_WIDTHS = ['52%', '78%', '44%', '68%', '34%', '80%', '58%', '40%', '64%'] as const;
const PAPER_LINES = [0, 1, 2, 3, 4, 5, 6, 7] as const;

function isStoryMotionEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return window.innerWidth >= 900 && window.innerHeight >= 600;
}

function StoryPanel({
  panel,
  featuredLoaded,
}: {
  panel: 'paper' | 'code' | 'done';
  featuredLoaded: boolean;
}) {
  const featured = PORTFOLIO_DATA.showcaseProjects[0];

  if (panel === 'paper') {
    return (
      <div className="story-visual">
        <div className="story-paper">
          <div className="story-paper-lines">
            {PAPER_LINES.map((line) => (
              <div key={line} className="story-paper-line" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (panel === 'code') {
    return (
      <div className="story-visual">
        <div className="story-code">
          {CODE_WIDTHS.map((width, idx) => (
            <div
              key={idx}
              className="story-code-bar"
              style={{ width, '--bar-i': idx } as CSSProperties}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="story-visual">
      <div className="story-done">
        {featuredLoaded ? (
          <img
            src="/projects/featured.png"
            alt={featured.title}
            className="story-done-img"
          />
        ) : (
          <div className="story-done-plate">
            <h4 className="story-done-title">{featured.title}</h4>
            <p className="story-done-sub">{featured.subtitle}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StoryPinned() {
  const { benefits } = PORTFOLIO_DATA;
  const [motionEnabled, setMotionEnabled] = useState<boolean>(isStoryMotionEnabled);
  const [activeChapter, setActiveChapter] = useState<number>(0);
  const [featuredLoaded, setFeaturedLoaded] = useState<boolean>(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<Array<Array<HTMLSpanElement | null>>>([[], [], []]);
  const activeChapterRef = useRef<number>(0);

  const chapters = useMemo(
    () =>
      CHAPTER_SPECS.map((spec) => {
        const item = benefits.items[spec.itemIndex];
        const split = item.description.split(/(\s+)/);
        let wordCount = 0;
        const tokens = split
          .filter((s) => s.length > 0)
          .map((s) => {
            if (/^\s+$/.test(s)) {
              return { text: s, isSpace: true, wordIndex: -1 };
            }
            const wi = wordCount++;
            return { text: s, isSpace: false, wordIndex: wi };
          });
        return {
          num: spec.num,
          panel: spec.panel,
          title: item.title,
          tokens,
          totalWords: wordCount,
        };
      }),
    [benefits.items],
  );

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setFeaturedLoaded(true);
    };
    img.src = '/projects/featured.png';
    return () => {
      cancelled = true;
      img.onload = null;
    };
  }, []);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onUpdate = () => setMotionEnabled(isStoryMotionEnabled());
    mqReduced.addEventListener('change', onUpdate);
    window.addEventListener('resize', onUpdate, { passive: true });
    return () => {
      mqReduced.removeEventListener('change', onUpdate);
      window.removeEventListener('resize', onUpdate);
    };
  }, []);

  useEffect(() => {
    if (!motionEnabled) {
      for (let c = 0; c < chapters.length; c++) {
        for (const el of wordRefs.current[c]) {
          if (el) el.style.removeProperty('--w-op');
        }
      }
      return;
    }

    const wrapEl = wrapRef.current;
    if (!wrapEl) return;

    let wrapperTop = wrapEl.getBoundingClientRect().top + window.scrollY;
    let wrapperHeight = wrapEl.offsetHeight;
    let stageHeight = Math.max(1, window.innerHeight - 52);

    const calcRawProgress = () => {
      const denom = Math.max(1, wrapperHeight - stageHeight);
      return Math.min(1, Math.max(0, (window.scrollY - (wrapperTop - 52)) / denom));
    };

    let t = calcRawProgress();
    let rafId: number | null = null;
    let lastTs: number | null = null;
    let destroyed = false;

    const applyProgress = (T: number) => {
      const nextActive = T < 0.33 ? 0 : T < 0.66 ? 1 : 2;
      if (nextActive !== activeChapterRef.current) {
        activeChapterRef.current = nextActive;
        setActiveChapter(nextActive);
      }

      const bounds = [
        [0, 0.33],
        [0.33, 0.66],
        [0.66, 1],
      ] as const;

      for (let c = 0; c < chapters.length; c++) {
        const [cStart, cEnd] = bounds[c];
        const lp =
          c < nextActive
            ? 1
            : c > nextActive
              ? 0
              : Math.min(1, Math.max(0, (T - cStart) / (cEnd - cStart)));

        const N = Math.max(1, chapters[c].totalWords);
        const spans = wordRefs.current[c];

        for (let i = 0; i < N; i++) {
          const el = spans[i];
          if (!el) continue;
          const wStart = (i / N) * 0.78;
          const wProg = Math.min(1, Math.max(0, (lp - wStart) / 0.14));
          el.style.setProperty('--w-op', (0.32 + 0.68 * wProg).toFixed(3));
        }
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      if (lastTs === null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const p = calcRawProgress();
      t += (p - t) * (1 - Math.exp(-dt / 1.0));

      applyProgress(t);

      if (Math.abs(p - t) > 0.0004) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        t = p;
        applyProgress(t);
        rafId = null;
        lastTs = null;
      }
    };

    const onScroll = () => {
      if (destroyed) return;
      if (rafId === null) {
        lastTs = null;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onResize = () => {
      wrapperTop = wrapEl.getBoundingClientRect().top + window.scrollY;
      wrapperHeight = wrapEl.offsetHeight;
      stageHeight = Math.max(1, window.innerHeight - 52);
      onScroll();
    };

    applyProgress(t);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      destroyed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [motionEnabled, chapters]);

  return (
    <section
      id="story"
      aria-labelledby="heading-story"
      className="amogha-section"
    >
      <div className="amogha-frame-light">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />

        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              [04]
            </span>
            <h2 id="heading-story" className="intro-heading">
              How a project goes
            </h2>
          </div>
        </div>

        <div
          ref={wrapRef}
          className={`story ${motionEnabled ? 'story-motion' : ''}`.trim()}
        >
          {motionEnabled ? (
            <div className="story-stage">
              <div className="story-rail" aria-hidden="true">
                <div className="story-rail-line" />
                {chapters.map((ch, idx) => (
                  <div
                    key={ch.num}
                    className="story-rail-node"
                    data-active={activeChapter === idx ? 'true' : 'false'}
                  >
                    <div className="story-rail-fill" />
                  </div>
                ))}
              </div>

              {chapters.map((chapter, cIdx) => (
                <article
                  key={chapter.num}
                  className="story-chapter"
                  data-active={activeChapter === cIdx ? 'true' : 'false'}
                >
                  <span className="story-num">{chapter.num}</span>
                  <h3 className="story-title">{chapter.title}</h3>
                  <p className="story-body">
                    {chapter.tokens.map((tok, tIdx) =>
                      tok.isSpace ? (
                        <Fragment key={tIdx}>{tok.text}</Fragment>
                      ) : (
                        <span
                          key={tIdx}
                          ref={(el) => {
                            wordRefs.current[cIdx][tok.wordIndex] = el;
                          }}
                          className="story-word"
                        >
                          {tok.text}
                        </span>
                      ),
                    )}
                  </p>
                </article>
              ))}

              <div className="story-visual-frame" aria-hidden="true" />

              {chapters.map((chapter, cIdx) => (
                <div
                  key={`panel-${chapter.num}`}
                  className="story-panel-slot"
                  data-active={activeChapter === cIdx ? 'true' : 'false'}
                >
                  <StoryPanel panel={chapter.panel} featuredLoaded={featuredLoaded} />
                </div>
              ))}
            </div>
          ) : (
            <div className="story-static-stack">
              {chapters.map((chapter) => (
                <article key={chapter.num} className="story-static-item">
                  <span className="story-num">{chapter.num}</span>
                  <h3 className="story-title">{chapter.title}</h3>
                  <p className="story-body">
                    {chapter.tokens.map((tok, tIdx) =>
                      tok.isSpace ? (
                        <Fragment key={tIdx}>{tok.text}</Fragment>
                      ) : (
                        <span key={tIdx} className="story-word">
                          {tok.text}
                        </span>
                      ),
                    )}
                  </p>
                  <div className="story-static-panel">
                    <StoryPanel panel={chapter.panel} featuredLoaded={featuredLoaded} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
