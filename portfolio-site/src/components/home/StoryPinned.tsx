import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import OrbitalType from '../hero/OrbitalType';

interface ChapterSpec {
  num: string;
  itemIndex: number;
  marks: readonly [string, string];
}

const CHAPTER_SPECS: readonly ChapterSpec[] = [
  { num: '01', itemIndex: 2, marks: ['live engines', '8,921 stars'] },
  {
    num: '02',
    itemIndex: 0,
    marks: ['every slew transition', 'checked independently of the solver'],
  },
  {
    num: '03',
    itemIndex: 3,
    marks: ['reachability validation', 'versioned scenario replay'],
  },
];

interface WordEntry {
  text: string;
  isSpace: boolean;
  wordIndex: number;
}

interface Segment {
  markIndex: number; // -1 for plain text, 0 or 1 for mark
  tokens: WordEntry[];
  lastWordIndex: number;
}

function parseChapterSegments(
  description: string,
  marks: readonly [string, string],
): { segments: Segment[]; totalWords: number } {
  const ranges: Array<{ start: number; end: number; markIndex: number }> = [];
  marks.forEach((phrase, mIdx) => {
    const idx = description.indexOf(phrase);
    if (idx !== -1) {
      ranges.push({ start: idx, end: idx + phrase.length, markIndex: mIdx });
    }
  });
  ranges.sort((a, b) => a.start - b.start);

  const rawParts: Array<{ text: string; markIndex: number }> = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start > cursor) {
      rawParts.push({ text: description.slice(cursor, r.start), markIndex: -1 });
    }
    rawParts.push({ text: description.slice(r.start, r.end), markIndex: r.markIndex });
    cursor = r.end;
  }
  if (cursor < description.length) {
    rawParts.push({ text: description.slice(cursor), markIndex: -1 });
  }

  let wordCounter = 0;
  const segments: Segment[] = rawParts.map((part) => {
    const split = part.text.split(/(\s+)/);
    let lastWordIndex = -1;
    const tokens: WordEntry[] = [];
    for (const s of split) {
      if (!s) continue;
      if (/^\s+$/.test(s)) {
        tokens.push({ text: s, isSpace: true, wordIndex: -1 });
      } else {
        const wi = wordCounter++;
        lastWordIndex = wi;
        tokens.push({ text: s, isSpace: false, wordIndex: wi });
      }
    }
    return { markIndex: part.markIndex, tokens, lastWordIndex };
  });

  return { segments, totalWords: wordCounter };
}

function isStoryPinned(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  return window.innerWidth >= 900;
}

export default function StoryPinned() {
  const { benefits } = PORTFOLIO_DATA;
  const [pinned, setPinned] = useState<boolean>(isStoryPinned);
  const [activeChapter, setActiveChapter] = useState<number>(0);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<Array<Array<HTMLSpanElement | null>>>([[], [], []]);
  const markRefs = useRef<Array<Array<HTMLElement | null>>>([[], [], []]);
  const activeChapterRef = useRef<number>(0);

  const chapters = useMemo(
    () =>
      CHAPTER_SPECS.map((spec) => {
        const item = benefits.items[spec.itemIndex];
        const parsed = parseChapterSegments(item.description, spec.marks);
        return {
          num: spec.num,
          title: item.title,
          ...parsed,
        };
      }),
    [benefits.items],
  );

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onUpdate = () => setPinned(isStoryPinned());
    mqReduced.addEventListener('change', onUpdate);
    window.addEventListener('resize', onUpdate, { passive: true });
    return () => {
      mqReduced.removeEventListener('change', onUpdate);
      window.removeEventListener('resize', onUpdate);
    };
  }, []);

  useEffect(() => {
    if (!pinned) {
      // Clear inline opacities in static/reduced mode
      for (let c = 0; c < chapters.length; c++) {
        for (const el of wordRefs.current[c]) {
          if (el) el.style.removeProperty('--w-op');
        }
        for (const m of markRefs.current[c]) {
          if (m) m.setAttribute('data-lit', 'true');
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
          const wEnd = wStart + 0.14;
          const wProg = Math.min(1, Math.max(0, (lp - wStart) / (wEnd - wStart)));
          el.style.setProperty('--w-op', (0.32 + 0.68 * wProg).toFixed(3));
        }

        const marks = markRefs.current[c];
        for (const seg of chapters[c].segments) {
          if (seg.markIndex < 0 || seg.lastWordIndex < 0) continue;
          const markEl = marks[seg.markIndex];
          if (!markEl) continue;
          const wEnd = (seg.lastWordIndex / N) * 0.78 + 0.14;
          markEl.setAttribute('data-lit', lp >= wEnd ? 'true' : 'false');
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
  }, [pinned, chapters]);

  return (
    <section
      id="story"
      aria-labelledby="heading-story"
      className="amogha-dark-band"
    >
      <div className="amogha-frame-dark">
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
          className={`story-wrap ${pinned ? 'story-motion' : ''}`.trim()}
        >
          <div className="story-stage">
            <div className="story-chapters-col">
              {chapters.map((chapter, cIdx) => {
                const isActive = !pinned || activeChapter === cIdx;

                return (
                  <article
                    key={chapter.num}
                    className="story-chapter"
                    data-active={isActive ? 'true' : 'false'}
                  >
                    <span className="story-num">{chapter.num}</span>
                    <h3 className="story-title">{chapter.title}</h3>
                    <p className="story-body">
                      {chapter.segments.map((seg, sIdx) => {
                        const content = seg.tokens.map((tok, tIdx) =>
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
                        );

                        if (seg.markIndex >= 0) {
                          return (
                            <mark
                              key={sIdx}
                              ref={(el) => {
                                markRefs.current[cIdx][seg.markIndex] = el;
                              }}
                              className="story-mark"
                              data-lit={pinned ? 'false' : 'true'}
                            >
                              {content}
                            </mark>
                          );
                        }

                        return <Fragment key={sIdx}>{content}</Fragment>;
                      })}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="story-visual-frame">
              <OrbitalType palette="dark" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
