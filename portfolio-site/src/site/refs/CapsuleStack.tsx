import { useEffect, useRef, useState } from 'react';
import type { PortfolioData } from '../../data/portfolio';
import './capsules.css';

type BenefitItem = PortfolioData['benefits']['items'][number];

interface CapsulePalette {
  gradient: string;
  textColor: string;
}

// Soft mesh gradients using only: #FEF1D0, #1C1C8C, #2348D8, #F5A623, #9DB0F2
const CAPSULE_PALETTES: readonly CapsulePalette[] = [
  {
    gradient:
      'radial-gradient(circle at 20% 35%, #2348D8 0%, transparent 62%), radial-gradient(circle at 78% 65%, #1C1C8C 0%, #1C1C8C 100%)',
    textColor: '#FEF1D0',
  },
  {
    gradient:
      'radial-gradient(circle at 25% 50%, #F5A623 0%, transparent 58%), radial-gradient(circle at 75% 40%, #FEF1D0 0%, #9DB0F2 100%)',
    textColor: '#0E0E2C',
  },
  {
    gradient:
      'radial-gradient(circle at 30% 30%, #9DB0F2 0%, transparent 55%), radial-gradient(circle at 80% 70%, #2348D8 0%, #1C1C8C 100%)',
    textColor: '#FEF1D0',
  },
  {
    gradient:
      'radial-gradient(circle at 18% 60%, #9DB0F2 0%, transparent 60%), radial-gradient(circle at 75% 35%, #FEF1D0 0%, #F5A623 100%)',
    textColor: '#0E0E2C',
  },
  {
    gradient:
      'radial-gradient(circle at 35% 40%, #F5A623 0%, transparent 48%), radial-gradient(circle at 70% 60%, #2348D8 0%, #1C1C8C 100%)',
    textColor: '#FEF1D0',
  },
  {
    gradient:
      'radial-gradient(circle at 22% 45%, #FEF1D0 0%, transparent 60%), radial-gradient(circle at 78% 55%, #9DB0F2 0%, #9DB0F2 100%)',
    textColor: '#0E0E2C',
  },
  {
    gradient:
      'radial-gradient(circle at 28% 55%, #2348D8 0%, transparent 60%), radial-gradient(circle at 82% 30%, #9DB0F2 0%, #1C1C8C 100%)',
    textColor: '#FEF1D0',
  },
  {
    gradient:
      'radial-gradient(circle at 20% 40%, #F5A623 0%, transparent 55%), radial-gradient(circle at 75% 65%, #FEF1D0 0%, #FEF1D0 100%)',
    textColor: '#0E0E2C',
  },
  {
    gradient:
      'radial-gradient(circle at 30% 65%, #1C1C8C 0%, transparent 58%), radial-gradient(circle at 75% 35%, #2348D8 0%, #2348D8 100%)',
    textColor: '#FEF1D0',
  },
  {
    gradient:
      'radial-gradient(circle at 25% 35%, #9DB0F2 0%, transparent 60%), radial-gradient(circle at 80% 70%, #F5A623 0%, #FEF1D0 100%)',
    textColor: '#0E0E2C',
  },
];

const AMOGHA_PALETTES: readonly CapsulePalette[] = [
  {
    gradient:
      'radial-gradient(circle at 22% 35%, #3D7BFF 0%, transparent 60%), radial-gradient(circle at 78% 65%, #0A66FF 0%, #0A66FF 100%)',
    textColor: '#FFFFFF',
  },
  {
    // Capsule 2: single #F5A623 stop + blue family
    gradient:
      'radial-gradient(circle at 24% 50%, #F5A623 0%, transparent 45%), radial-gradient(circle at 75% 40%, #9DBBFF 0%, #E9EEF9 100%)',
    textColor: '#131313',
  },
  {
    gradient:
      'radial-gradient(circle at 30% 30%, #9DBBFF 0%, transparent 55%), radial-gradient(circle at 80% 70%, #0A66FF 0%, #3D7BFF 100%)',
    textColor: '#FFFFFF',
  },
  {
    gradient:
      'radial-gradient(circle at 20% 60%, #9DBBFF 0%, transparent 58%), radial-gradient(circle at 76% 35%, #E9EEF9 0%, #E9EEF9 100%)',
    textColor: '#131313',
  },
  {
    // Capsule 5: single #F5A623 stop + blue family
    gradient:
      'radial-gradient(circle at 35% 40%, #F5A623 0%, transparent 42%), radial-gradient(circle at 72% 60%, #3D7BFF 0%, #0A66FF 100%)',
    textColor: '#FFFFFF',
  },
  {
    gradient:
      'radial-gradient(circle at 22% 45%, #E9EEF9 0%, transparent 60%), radial-gradient(circle at 78% 55%, #9DBBFF 0%, #9DBBFF 100%)',
    textColor: '#131313',
  },
  {
    gradient:
      'radial-gradient(circle at 28% 55%, #0A66FF 0%, transparent 58%), radial-gradient(circle at 82% 30%, #9DBBFF 0%, #3D7BFF 100%)',
    textColor: '#FFFFFF',
  },
  {
    // Capsule 8: single #F5A623 stop + blue family
    gradient:
      'radial-gradient(circle at 20% 45%, #F5A623 0%, transparent 44%), radial-gradient(circle at 75% 65%, #E9EEF9 0%, #9DBBFF 100%)',
    textColor: '#131313',
  },
  {
    gradient:
      'radial-gradient(circle at 30% 65%, #3D7BFF 0%, transparent 58%), radial-gradient(circle at 75% 35%, #0A66FF 0%, #0A66FF 100%)',
    textColor: '#FFFFFF',
  },
  {
    gradient:
      'radial-gradient(circle at 25% 35%, #9DBBFF 0%, transparent 60%), radial-gradient(circle at 80% 70%, #E9EEF9 0%, #E9EEF9 100%)',
    textColor: '#131313',
  },
];

const REDUCED_WIDTHS = [0.58, 0.84, 0.66, 1.0, 0.72, 0.9, 0.6, 0.96, 0.78, 0.88] as const;

export default function CapsuleStack({
  items,
  palette = 'cream',
}: {
  items: readonly BenefitItem[];
  palette?: 'cream' | 'amogha';
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isReduced, setIsReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const stackRef = useRef<HTMLDivElement | null>(null);
  const clipRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const meshRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const labelRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const pointerFocusRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setIsReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (openIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenIndex(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openIndex]);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return;

    if (isReduced) {
      for (let i = 0; i < items.length; i++) {
        const w = REDUCED_WIDTHS[i % REDUCED_WIDTHS.length];
        const clip = clipRefs.current[i];
        const mesh = meshRefs.current[i];
        const label = labelRefs.current[i];
        if (clip) {
          clip.style.willChange = 'auto';
          clip.style.transform = `translate3d(0px, 0, 0) scaleX(${w})`;
        }
        if (mesh) {
          mesh.style.willChange = 'auto';
          mesh.style.transform = 'translate3d(0px, 0px, 0)';
        }
        if (label) {
          label.style.willChange = 'auto';
          label.style.transform = 'translate3d(0px, 0, 0)';
        }
      }
      return;
    }

    let stackW = stack.clientWidth || 1000;
    let isIntersecting = true;
    let isVisible = document.visibilityState === 'visible';
    let rafId: number | null = null;
    let lastTs: number | null = null;
    let elapsed = 0;
    let destroyed = false;

    const setWillChange = (active: boolean) => {
      const val = active ? 'transform' : 'auto';
      for (let i = 0; i < items.length; i++) {
        const clip = clipRefs.current[i];
        const mesh = meshRefs.current[i];
        const label = labelRefs.current[i];
        if (clip) clip.style.willChange = val;
        if (mesh) mesh.style.willChange = val;
        if (label) label.style.willChange = val;
      }
    };

    const renderFrame = (t: number) => {
      const twoPi = Math.PI * 2;
      for (let i = 0; i < items.length; i++) {
        const phase = ((t + i * 0.6) / 6) * twoPi;
        const scaleX = 0.76 + 0.24 * Math.sin(phase); // 0.52 to 1.00
        const maxDrift = (1 - scaleX) * stackW;
        const driftX = maxDrift * (0.5 + 0.5 * Math.cos(phase + 0.8));

        const gx = Math.sin(phase * 0.5 + i) * 10;
        const gy = Math.cos(phase * 0.5 + i * 0.7) * 8;

        const clip = clipRefs.current[i];
        const mesh = meshRefs.current[i];
        const label = labelRefs.current[i];

        if (clip) {
          clip.style.transform = `translate3d(${driftX.toFixed(2)}px, 0, 0) scaleX(${scaleX.toFixed(4)})`;
        }
        if (mesh) {
          mesh.style.transform = `translate3d(${gx.toFixed(2)}px, ${gy.toFixed(2)}px, 0)`;
        }
        if (label) {
          label.style.transform = `translate3d(${driftX.toFixed(2)}px, 0, 0)`;
        }
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      if (lastTs === null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      renderFrame(elapsed);

      if (isIntersecting && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTs = null;
        setWillChange(false);
      }
    };

    const syncLoop = () => {
      if (destroyed) return;
      if (isIntersecting && isVisible) {
        if (rafId === null) {
          lastTs = null;
          setWillChange(true);
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastTs = null;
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
    io.observe(stack);

    const ro = new ResizeObserver(() => {
      stackW = stack.clientWidth || 1000;
    });
    ro.observe(stack);

    const onVisibility = () => {
      isVisible = document.visibilityState === 'visible';
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    syncLoop();

    return () => {
      destroyed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      setWillChange(false);
    };
  }, [isReduced, items.length]);

  const palettes = palette === 'amogha' ? AMOGHA_PALETTES : CAPSULE_PALETTES;

  return (
    <div ref={stackRef} className="capsule-stack">
      {items.map((item, i) => {
        const activePalette = palettes[i % palettes.length];
        const isOpen = openIndex === i;
        const shortIndex = String(i + 1).padStart(2, '0');

        return (
          <div key={item.index} className="capsule-row">
            <button
              type="button"
              className="capsule-trigger"
              aria-expanded={isOpen}
              onPointerDown={() => {
                pointerFocusRef.current = true;
              }}
              onFocus={() => {
                if (pointerFocusRef.current) {
                  pointerFocusRef.current = false;
                  return;
                }
                setOpenIndex(i);
              }}
              onClick={() => {
                pointerFocusRef.current = false;
                setOpenIndex((prev) => (prev === i ? null : i));
              }}
            >
              <span
                ref={(el) => {
                  clipRefs.current[i] = el;
                }}
                className="capsule-fill-clip"
                aria-hidden="true"
              >
                <span
                  ref={(el) => {
                    meshRefs.current[i] = el;
                  }}
                  className="capsule-mesh"
                  style={{ background: activePalette.gradient }}
                />
              </span>
              <span
                ref={(el) => {
                  labelRefs.current[i] = el;
                }}
                className="capsule-label"
                style={{ color: activePalette.textColor }}
              >
                <span className="capsule-index">{shortIndex}</span>
                <span className="capsule-title">{item.title}</span>
              </span>
            </button>

            {isOpen ? (
              <div className="capsule-desc-wrap is-open">
                <p className="body-copy" style={{ marginBottom: 0 }}>
                  {item.description}
                </p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
