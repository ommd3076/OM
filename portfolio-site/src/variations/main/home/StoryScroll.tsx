import './ease';
import gsap from 'gsap';
import { type CSSProperties, Fragment, useEffect, useRef } from 'react';
import { LANDING } from './landingContent';
import { ProjectPlate } from './ProjectPlate';

// Words taken from the chapter texts in landingContent.ts (portfolio.ts lines 1498 and 1505).
const FLOW = ['solver heuristics', 'proposed schedule', 'physical check', 'orbital and hardware constraints'] as const;
const TAGS = ['VERIFIED_SOURCE', 'MODEL_ESTIMATE', 'SYNTHETIC_ASSUMPTION', 'MEASURED_EXPERIMENT', 'UNVERIFIED'] as const;
const FEATURED = LANDING.plates.find((p) => p.slug === LANDING.featured.plate) ?? LANDING.plates[0];

interface TextSegment {
  readonly text: string;
  readonly mark: boolean;
  readonly leadingSpace: boolean;
}

function splitChapterText(fullText: string, mark: string): TextSegment[] {
  const idx = fullText.indexOf(mark);
  if (idx === -1) {
    return [{ text: fullText, mark: false, leadingSpace: false }];
  }

  const segments: TextSegment[] = [];
  const before = fullText.slice(0, idx);
  const after = fullText.slice(idx + mark.length);

  if (before.trim().length > 0) {
    segments.push({
      text: before.trim(),
      mark: false,
      leadingSpace: false,
    });
  }

  segments.push({
    text: mark.trim(),
    mark: true,
    leadingSpace: before.length > 0 && /\s$/.test(before),
  });

  if (after.trim().length > 0) {
    segments.push({
      text: after.trim(),
      mark: false,
      leadingSpace: /^\s/.test(after),
    });
  }

  return segments;
}

export function StoryScroll({ ready }: { readonly ready: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ready) return;
    const root = sectionRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        '(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)',
        () => {
          // Section 9: Story sticky scroll chapters
          const storyEl =
            storyRef.current ?? root.querySelector<HTMLElement>('[data-story]');
          const storyChapters = gsap.utils.toArray<HTMLElement>(
            '[data-story-chapter]',
            root,
          );
          const storyPanels = gsap.utils.toArray<HTMLElement>(
            '[data-story-panel]',
            root,
          );
          const storyNodes = gsap.utils.toArray<HTMLElement>(
            '[data-story-node]',
            root,
          );

          const chapterWords = storyChapters.map((ch) =>
            gsap.utils.toArray<HTMLElement>('[data-story-word]', ch),
          );
          const chapterMarks = storyChapters.map((ch) =>
            gsap.utils
              .toArray<HTMLElement>('[data-story-mark]', ch)
              .map((markEl) => ({
                markEl,
                lastWordIndex: Number(markEl.dataset.lastWordIndex ?? '-1'),
              })),
          );

          const applyStoryProgress = (p: number) => {
            const activeIdx = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;

            storyChapters.forEach((ch, idx) => {
              ch.setAttribute(
                'data-active',
                idx === activeIdx ? 'true' : 'false',
              );
            });
            storyPanels.forEach((panel, idx) => {
              panel.setAttribute(
                'data-active',
                idx === activeIdx ? 'true' : 'false',
              );
            });
            storyNodes.forEach((node, idx) => {
              node.setAttribute(
                'data-active',
                idx === activeIdx ? 'true' : 'false',
              );
            });

            storyChapters.forEach((_, cIdx) => {
              const cStart = cIdx === 0 ? 0 : cIdx === 1 ? 0.33 : 0.66;
              const cEnd = cIdx === 0 ? 0.33 : cIdx === 1 ? 0.66 : 1.0;
              let lp = 0;
              if (cIdx < activeIdx) {
                lp = 1;
              } else if (cIdx === activeIdx) {
                lp = Math.max(0, Math.min(1, (p - cStart) / (cEnd - cStart)));
              }

              const words = chapterWords[cIdx];
              const total = words.length || 1;
              const wordProgresses: number[] = [];

              words.forEach((wordEl, wIdx) => {
                const wStart = (wIdx / total) * 0.78;
                const wEnd = wStart + 0.14;
                const wProg = Math.max(
                  0,
                  Math.min(1, (lp - wStart) / (wEnd - wStart)),
                );
                wordProgresses.push(wProg);
                wordEl.style.setProperty(
                  '--w-op',
                  (0.32 + 0.68 * wProg).toFixed(3),
                );
              });

              chapterMarks[cIdx].forEach(({ markEl, lastWordIndex }) => {
                const isLit =
                  lastWordIndex >= 0 &&
                  (wordProgresses[lastWordIndex] ?? 0) >= 0.99;
                if (isLit) {
                  markEl.setAttribute('data-lit', 'true');
                } else {
                  markEl.removeAttribute('data-lit');
                }
              });
            });
          };

          if (storyEl && storyChapters.length === 3) {
            storyEl.classList.add('story-motion');
            applyStoryProgress(0);

            const storyState = { p: 0 };
            gsap.to(storyState, {
              p: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: storyEl,
                start: 'top 52px',
                end: 'bottom bottom',
                scrub: 1,
                invalidateOnRefresh: true,
                onUpdate: () => applyStoryProgress(storyState.p),
              },
              onUpdate: () => applyStoryProgress(storyState.p),
            });
          }

          return () => {
            storyEl?.classList.remove('story-motion');
            storyChapters.forEach((ch) => ch.removeAttribute('data-active'));
            storyPanels.forEach((p) => p.removeAttribute('data-active'));
            storyNodes.forEach((n) => n.removeAttribute('data-active'));
            chapterWords.forEach((words) => {
              words.forEach((w) => w.style.removeProperty('--w-op'));
            });
            chapterMarks.forEach((marks) => {
              marks.forEach(({ markEl }) => markEl.removeAttribute('data-lit'));
            });
          };
        },
      );
    }, sectionRef);

    return () => {
      ctx.revert();
      root.querySelector('[data-story]')?.classList.remove('story-motion');
    };
  }, [ready]);

  return (
    <section
      ref={sectionRef}
      data-section="story"
      aria-labelledby="heading-story"
      className="light-band"
    >
      <div className="frame">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />

        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              {LANDING.story.tag}
            </span>
            <h2 id="heading-story" className="intro-heading">
              {LANDING.story.heading}
            </h2>
          </div>
        </div>

        <div ref={storyRef} data-story className="story">
          <div className="story-stage">
            <div className="story-rail" aria-hidden="true">
              <span className="story-rail-line" />
              {LANDING.story.chapters.map((ch, idx) => (
                <span
                  key={ch.num}
                  data-story-node={idx}
                  data-active={idx === 0 ? 'true' : 'false'}
                  className="story-rail-node"
                >
                  <span className="story-rail-fill" />
                </span>
              ))}
            </div>

            <div className="story-visual-frame" aria-hidden="true" />

            {LANDING.story.chapters.map((ch, chIdx) => {
              const segments = splitChapterText(ch.text, ch.mark);
              let runningWordIdx = 0;

              return (
                <Fragment key={ch.num}>
                  <div data-story-chapter={chIdx} className="story-chapter">
                    <span className="story-num">{ch.num}</span>
                    <h3 className="story-title">{ch.title}</h3>
                    <p className="story-para" aria-label={ch.text}>
                      {segments.map((seg, sIdx) => {
                        const words = seg.text.split(/\s+/);
                        const startWordIdx = runningWordIdx;
                        runningWordIdx += words.length;
                        const lastWordIdx = runningWordIdx - 1;

                        const wordNodes = words.map((word, wIdx) => (
                          <Fragment key={`${sIdx}-${wIdx}`}>
                            {wIdx > 0 ? ' ' : null}
                            <span
                              data-story-word={startWordIdx + wIdx}
                              className="story-word"
                            >
                              {word}
                            </span>
                          </Fragment>
                        ));

                        return (
                          <Fragment key={sIdx}>
                            {seg.leadingSpace ? ' ' : null}
                            {seg.mark ? (
                              <mark
                                aria-hidden="true"
                                data-story-mark
                                data-last-word-index={lastWordIdx}
                                className="story-mark"
                              >
                                {wordNodes}
                              </mark>
                            ) : (
                              <span aria-hidden="true">{wordNodes}</span>
                            )}
                          </Fragment>
                        );
                      })}
                    </p>
                  </div>

                  <div data-story-panel={chIdx} className="story-panel-slot">
                    <div className="story-visual">
                      {chIdx === 0 ? (
                        <div className="story-flow">
                          {FLOW.map((step, i) => (
                            <div key={step} className="story-flow-step" style={{ '--bar-i': i } as CSSProperties}>
                              <span className="story-flow-k">{String(i + 1).padStart(2, '0')}</span>
                              <span className="story-flow-v">{step}</span>
                            </div>
                          ))}
                        </div>
                      ) : chIdx === 1 ? (
                        <div className="story-tags">
                          <span className="story-tags-head">provenance</span>
                          {TAGS.map((tag, i) => (
                            <div key={tag} className="story-tag story-code-bar" style={{ '--bar-i': i } as CSSProperties}>
                              <i aria-hidden="true" />
                              {tag}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="story-done">
                          <ProjectPlate plate={FEATURED} size="mini" />
                        </div>
                      )}
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
