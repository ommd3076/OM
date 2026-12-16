import { forwardRef, useEffect, useRef, type CSSProperties } from 'react';

export interface PortraitCropProps {
  src?: string;
  className?: string;
  style?: CSSProperties;
  sweep?: boolean;
  sweepTone?: 'cream';
}

const CYCLE_MS = 12000;
const SWEEP_MS = 9000;
const FRAME_INTERVAL_MS = 1000 / 30;
const CROP_RATIO = 0.86;
const BAND_ANGLE_RAD = (25 * Math.PI) / 180;
const CREAM_RGB = '254, 241, 208'; // #fef1d0

function easeSineInOut(p: number): number {
  const c = Math.max(0, Math.min(1, p));
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

export const PortraitCrop = forwardRef<HTMLCanvasElement, PortraitCropProps>(
  function PortraitCrop(
    { src = '/om-portrait.png', className, style, sweep = false },
    forwardedRef,
  ) {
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
      const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      let animateSweep = sweep && !reducedQuery.matches;
      let isVisible = false;
      let rafId = 0;
      let lastDrawTime = 0;
      const startTime = performance.now();

      let widthPx = 1;
      let heightPx = 1;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let loaded = false;

      const img = new Image();
      img.decoding = 'async';

      const drawFrame = (now: number) => {
        if (widthPx <= 0 || heightPx <= 0) return;

        ctx.clearRect(0, 0, widthPx, heightPx);

        if (!loaded || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
          return;
        }

        // Top-left 86% x 86% crop to remove bottom-right sparkle
        const cropW = img.naturalWidth * CROP_RATIO;
        const cropH = img.naturalHeight * CROP_RATIO;

        // Cover centre-crop of the 86%x86% region into (widthPx, heightPx)
        const scale = Math.max(widthPx / cropW, heightPx / cropH);
        const srcDrawW = widthPx / scale;
        const srcDrawH = heightPx / scale;
        const srcX = (cropW - srcDrawW) * 0.5;
        const srcY = (cropH - srcDrawH) * 0.5;

        ctx.drawImage(
          img,
          srcX,
          srcY,
          srcDrawW,
          srcDrawH,
          0,
          0,
          widthPx,
          heightPx,
        );

        if (animateSweep) {
          const elapsed = (now - startTime) % CYCLE_MS;
          if (elapsed < SWEEP_MS) {
            const rawP = elapsed / SWEEP_MS;
            const easedP = easeSineInOut(rawP);
            const bandCenterX = (-0.4 + 1.8 * easedP) * widthPx;
            const bandW = widthPx * 0.35;
            const alphaPeak = 0.18 * Math.sin(Math.PI * rawP);

            if (alphaPeak > 0.002) {
              const diagH = Math.hypot(widthPx, heightPx) * 1.4;
              ctx.save();
              ctx.translate(bandCenterX, heightPx * 0.5);
              ctx.rotate(BAND_ANGLE_RAD);

              const grad = ctx.createLinearGradient(-bandW * 0.5, 0, bandW * 0.5, 0);
              grad.addColorStop(0, `rgba(${CREAM_RGB}, 0)`);
              grad.addColorStop(0.5, `rgba(${CREAM_RGB}, ${alphaPeak.toFixed(4)})`);
              grad.addColorStop(1, `rgba(${CREAM_RGB}, 0)`);

              ctx.fillStyle = grad;
              ctx.fillRect(-bandW * 0.5, -diagH * 0.5, bandW, diagH);
              ctx.restore();
            }
          }
        }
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
        drawFrame(performance.now());
      };

      const stopLoop = () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      };

      const tick = (now: number) => {
        if (!animateSweep || !isVisible || document.hidden) {
          rafId = 0;
          return;
        }
        if (now - lastDrawTime >= FRAME_INTERVAL_MS) {
          lastDrawTime = now;
          drawFrame(now);
        }
        rafId = requestAnimationFrame(tick);
      };

      const startLoop = () => {
        drawFrame(performance.now());
        if (animateSweep && !rafId && isVisible && !document.hidden) {
          lastDrawTime = 0;
          rafId = requestAnimationFrame(tick);
        }
      };

      img.onload = () => {
        loaded = true;
        drawFrame(performance.now());
        if (animateSweep && isVisible && !document.hidden) {
          startLoop();
        }
      };
      img.src = src;

      syncSize();

      const ro = new ResizeObserver(() => {
        syncSize();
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
        animateSweep = sweep && !e.matches;
        if (!animateSweep) {
          stopLoop();
          drawFrame(performance.now());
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
    }, [src, sweep]);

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
