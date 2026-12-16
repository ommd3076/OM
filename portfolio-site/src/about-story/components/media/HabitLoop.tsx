import { forwardRef, useEffect, useRef, type CSSProperties } from 'react';
import { createNoiseTile, drawHabitScene, type HabitSceneId } from './habitScenes';

export interface HabitLoopProps {
  scene: HabitSceneId;
  className?: string;
  style?: CSSProperties;
  still?: boolean;
}

const LOOP_MS = 7000;
const FRAME_INTERVAL_MS = 1000 / 30;
const STILL_U = 0.35;

export const HabitLoop = forwardRef<HTMLCanvasElement, HabitLoopProps>(
  function HabitLoop({ scene, className, style, still = false }, forwardedRef) {
    const localRef = useRef<HTMLCanvasElement | null>(null);

    const setRefs = (el: HTMLCanvasElement | null) => {
      localRef.current = el;
      if (typeof forwardedRef === 'function') {
        forwardedRef(el);
      } else if (forwardedRef) {
        forwardedRef.current = el;
      }
    };

    useEffect(() => {
      const canvas = localRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const host = canvas.parentElement ?? canvas;
      const noiseTile = createNoiseTile();
      const noisePattern = ctx.createPattern(noiseTile, 'repeat');

      const subtitleEl = document.querySelector('.subtitle__text');
      const monoFont =
        (subtitleEl ? getComputedStyle(subtitleEl).fontFamily : '') || 'monospace';

      const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let isReduced = reducedQuery.matches || still;
      let isVisible = false;
      let rafId = 0;
      let lastDrawTime = 0;
      const startTime = performance.now();

      let widthPx = 1;
      let heightPx = 1;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const renderFrame = (u: number) => {
        if (widthPx <= 0 || heightPx <= 0) return;
        drawHabitScene(ctx, widthPx, heightPx, dpr, scene, u, noisePattern, monoFont);
      };

      const syncSize = () => {
        const rect = host.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        widthPx = Math.max(1, Math.round(rect.width * dpr));
        heightPx = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== widthPx || canvas.height !== heightPx) {
          canvas.width = widthPx;
          canvas.height = heightPx;
        }
        if (isReduced) {
          renderFrame(STILL_U);
        }
      };

      const stopLoop = () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      const tick = (now: number) => {
        if (isReduced || !isVisible || document.hidden) {
          rafId = 0;
          return;
        }
        if (now - lastDrawTime >= FRAME_INTERVAL_MS) {
          lastDrawTime = now;
          const u = ((now - startTime) % LOOP_MS) / LOOP_MS;
          renderFrame(u);
        }
        rafId = requestAnimationFrame(tick);
      };

      const startLoop = () => {
        if (isReduced) {
          renderFrame(STILL_U);
          return;
        }
        if (!rafId && isVisible && !document.hidden) {
          lastDrawTime = 0;
          rafId = requestAnimationFrame(tick);
        }
      };

      syncSize();
      if (isReduced) {
        renderFrame(STILL_U);
      }

      const ro = new ResizeObserver(() => {
        syncSize();
        if (!isReduced && isVisible && !document.hidden) {
          const u = ((performance.now() - startTime) % LOOP_MS) / LOOP_MS;
          renderFrame(u);
        }
      });
      ro.observe(host);

      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry && entry.isIntersecting);
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: '200px 0px' },
      );
      io.observe(canvas);

      const onVisibilityChange = () => {
        if (document.hidden) {
          stopLoop();
        } else if (isVisible) {
          startLoop();
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);

      const onMotionChange = (e: MediaQueryListEvent) => {
        isReduced = e.matches || still;
        if (isReduced) {
          stopLoop();
          renderFrame(STILL_U);
        } else if (isVisible) {
          startLoop();
        }
      };
      reducedQuery.addEventListener('change', onMotionChange);

      return () => {
        stopLoop();
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        reducedQuery.removeEventListener('change', onMotionChange);
      };
    }, [scene, still]);

    return (
      <canvas
        ref={setRefs}
        className={className}
        aria-hidden="true"
        style={{ width: '100%', height: '100%', display: 'block', ...style }}
      />
    );
  },
);
