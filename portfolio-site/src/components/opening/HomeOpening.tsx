import { useEffect, useRef, type RefObject } from 'react';

export const OPENING_SEEN_KEY = 'om-opening-seen';

export interface HomeOpeningProps {
  readonly h1Ref: RefObject<HTMLHeadingElement | null>;
  readonly p1Ref: RefObject<HTMLParagraphElement | null>;
  readonly p2Ref: RefObject<HTMLParagraphElement | null>;
  readonly onDone: () => void;
}

const FONT_LOAD_TIMEOUT_MS = 500;
const FALLBACK_TIMEOUT_MS = 2500;
const FADE_IN_END_MS = 250;
const SETTLE_START_MS = 250;
const SETTLE_DURATION_MS = 700;
const MAX_STAGGER_MS = 300;
const CROSSFADE_START_MS = 1250;
const CROSSFADE_END_MS = 1550;
const P1_START_MS = 1370;
const P2_START_MS = 1450;
const P_DURATION_MS = 400;
const TOTAL_DURATION_MS = 1850;
const MAX_PARTICLES = 1200;

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Exact cubic-bezier(0.22, 1, 0.36, 1) easing without per-frame allocations. */
function easeOutExpo(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const cx = 3 * 0.22;
  const bx = 3 * (0.36 - 0.22) - cx;
  const ax = 1 - cx - bx;
  let t = x;
  for (let i = 0; i < 4; i++) {
    const xEst = ((ax * t + bx) * t + cx) * t - x;
    const dx = (3 * ax * t + 2 * bx) * t + cx;
    if (Math.abs(dx) < 1e-5) break;
    t -= xEst / dx;
  }
  t = Math.max(0, Math.min(1, t));
  const u = 1 - t;
  return 3 * u * u * t + 3 * u * t * t + t * t * t;
}

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.getAttribute('data-motion') === 'reduce'
    );
  } catch {
    return false;
  }
}

export function shouldRunOpening(): boolean {
  if (typeof window === 'undefined') return false;
  if (isReducedMotion()) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('opening') === '1') return true;
    return window.localStorage.getItem(OPENING_SEEN_KEY) === null;
  } catch {
    return false;
  }
}

export function markOpeningSeen(): void {
  try {
    window.localStorage.setItem(OPENING_SEEN_KEY, '1');
  } catch {
    // Ignore storage failures safely
  }
}

interface ParticleField {
  readonly count: number;
  readonly startX: Float32Array;
  readonly startY: Float32Array;
  readonly driftX: Float32Array;
  readonly driftY: Float32Array;
  readonly targetX: Float32Array;
  readonly targetY: Float32Array;
  readonly delayMs: Float32Array;
  readonly alpha: Float32Array;
  readonly size: Uint8Array;
}

function sampleNameTargets(
  text: string,
  h1Rect: DOMRect,
): ParticleField | null {
  const padX = 8;
  const padY = 6;
  const boxW = Math.ceil(h1Rect.width + padX * 2);
  const boxH = Math.ceil(h1Rect.height + padY * 2);
  if (boxW <= 0 || boxH <= 0) return null;

  const off = document.createElement('canvas');
  off.width = boxW;
  off.height = boxH;
  const octx = off.getContext('2d');
  if (!octx) return null;

  octx.clearRect(0, 0, boxW, boxH);
  octx.fillStyle = '#F0EDE8';
  octx.font = 'italic 400 24px "Instrument Serif", Georgia, serif';
  octx.textBaseline = 'alphabetic';
  octx.textAlign = 'left';

  const tm = octx.measureText(text);
  const fAsc = tm.fontBoundingBoxAscent || 20.5;
  const fDesc = tm.fontBoundingBoxDescent || 5.5;
  const baselineY = padY + (h1Rect.height + fAsc - fDesc) * 0.5;
  octx.fillText(text, padX, baselineY);

  const img = octx.getImageData(0, 0, boxW, boxH).data;
  const candidates: number[] = [];
  let minX = boxW;
  let maxX = 0;

  for (let y = 0; y < boxH; y++) {
    const rowOff = y * boxW;
    for (let x = 0; x < boxW; x++) {
      const a = img[(rowOff + x) * 4 + 3];
      if (a > 48) {
        candidates.push(x, y, a);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }

  off.width = 0;
  off.height = 0;

  const totalRaw = Math.floor(candidates.length / 3);
  if (totalRaw === 0) return null;

  const stride = totalRaw > MAX_PARTICLES ? Math.ceil(totalRaw / MAX_PARTICLES) : 1;
  const count = Math.ceil(totalRaw / stride);
  const spanX = Math.max(1, maxX - minX);
  const rng = createRng(0x20261209);

  const startX = new Float32Array(count);
  const startY = new Float32Array(count);
  const driftX = new Float32Array(count);
  const driftY = new Float32Array(count);
  const targetX = new Float32Array(count);
  const targetY = new Float32Array(count);
  const delayMs = new Float32Array(count);
  const alpha = new Float32Array(count);
  const size = new Uint8Array(count);

  let idx = 0;
  for (let i = 0; i < totalRaw && idx < count; i += stride) {
    const lx = candidates[i * 3];
    const ly = candidates[i * 3 + 1];
    const la = candidates[i * 3 + 2];

    const tx = h1Rect.left + (lx - padX);
    const ty = h1Rect.top + (ly - padY);
    const relX = Math.max(0, Math.min(1, (lx - minX) / spanX));

    targetX[idx] = tx;
    targetY[idx] = ty;
    delayMs[idx] = relX * MAX_STAGGER_MS;
    alpha[idx] = Math.min(1, (la / 255) * 0.96);
    size[idx] = la > 195 && rng() < 0.08 ? 2 : 1;

    // Calm scattered field around the name with slow drift (px/sec)
    startX[idx] = tx + (rng() - 0.5) * 140;
    startY[idx] = ty + (rng() - 0.5) * 56;
    driftX[idx] = (rng() - 0.5) * 12;
    driftY[idx] = (rng() - 0.5) * 6;
    idx++;
  }

  return {
    count: idx,
    startX,
    startY,
    driftX,
    driftY,
    targetX,
    targetY,
    delayMs,
    alpha,
    size,
  };
}

export function HomeOpening({
  h1Ref,
  p1Ref,
  p2Ref,
  onDone,
}: HomeOpeningProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    markOpeningSeen();

    let cancelled = false;
    let finished = false;
    let rafId: number | null = null;
    let fallbackTimer: number | null = null;
    let maxFrameMs = 0;

    const finalize = () => {
      if (finished) return;
      finished = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      window.removeEventListener('click', handleSkip);
      window.removeEventListener('keydown', handleSkip);
      window.removeEventListener('wheel', handleSkip);
      window.removeEventListener('touchstart', handleSkip);

      if (h1Ref.current) {
        h1Ref.current.style.opacity = '1';
      }
      if (p1Ref.current) {
        p1Ref.current.style.opacity = '1';
        p1Ref.current.style.transform = 'none';
      }
      if (p2Ref.current) {
        p2Ref.current.style.opacity = '1';
        p2Ref.current.style.transform = 'none';
      }
      (
        window as unknown as { __homeOpeningLastMaxFrameMs?: number }
      ).__homeOpeningLastMaxFrameMs = maxFrameMs;

      onDoneRef.current();
    };

    const handleSkip = () => {
      markOpeningSeen();
      finalize();
    };

    window.addEventListener('click', handleSkip, { passive: true });
    window.addEventListener('keydown', handleSkip, { passive: true });
    window.addEventListener('wheel', handleSkip, { passive: true });
    window.addEventListener('touchstart', handleSkip, { passive: true });

    fallbackTimer = window.setTimeout(() => {
      finalize();
    }, FALLBACK_TIMEOUT_MS);

    const startAnimation = async () => {
      try {
        if (isReducedMotion()) {
          finalize();
          return;
        }

        const canvas = canvasRef.current;
        const h1 = h1Ref.current;
        if (!canvas || !h1) {
          finalize();
          return;
        }
        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) {
          finalize();
          return;
        }

        if (document.fonts && typeof document.fonts.load === 'function') {
          await Promise.race([
            document.fonts.load('italic 24px "Instrument Serif"'),
            new Promise<void>((resolve) =>
              window.setTimeout(resolve, FONT_LOAD_TIMEOUT_MS),
            ),
          ]);
        }

        if (cancelled || finished) return;

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(vw * dpr));
        canvas.height = Math.max(1, Math.round(vh * dpr));

        const h1Rect = h1.getBoundingClientRect();
        const text = (h1.textContent || 'Om M Doddamani').trim();
        const field = sampleNameTargets(text, h1Rect);
        if (!field || field.count === 0) {
          finalize();
          return;
        }

        const tStart = performance.now();
        let h1Done = false;
        let p1Done = false;
        let p2Done = false;
        let canvasCleared = false;

        const tick = (now: number) => {
          if (cancelled || finished) return;
          const frameStart = performance.now();
          const elapsed = now - tStart;

          if (elapsed >= TOTAL_DURATION_MS) {
            finalize();
            return;
          }

          // Canvas opacity: 0..250 fade up via particle alpha; 1250..1550 cross-fade out
          let canvasAlpha = 1;
          if (elapsed >= CROSSFADE_START_MS) {
            const cf = Math.min(
              1,
              (elapsed - CROSSFADE_START_MS) /
                (CROSSFADE_END_MS - CROSSFADE_START_MS),
            );
            canvasAlpha = 1 - easeOutExpo(cf);
          }

          if (canvasAlpha > 0.005) {
            const fadeInMul =
              elapsed < FADE_IN_END_MS
                ? easeOutExpo(elapsed / FADE_IN_END_MS)
                : 1;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, vw, vh);
            ctx.fillStyle = '#ffffff';

            const count = field.count;
            const sxArr = field.startX;
            const syArr = field.startY;
            const vxArr = field.driftX;
            const vyArr = field.driftY;
            const txArr = field.targetX;
            const tyArr = field.targetY;
            const dArr = field.delayMs;
            const aArr = field.alpha;
            const szArr = field.size;
            const elapsedSec = elapsed * 0.001;

            for (let i = 0; i < count; i++) {
              const driftXNow = sxArr[i] + vxArr[i] * elapsedSec;
              const driftYNow = syArr[i] + vyArr[i] * elapsedSec;

              let px = driftXNow;
              let py = driftYNow;

              if (elapsed > SETTLE_START_MS) {
                const localT =
                  (elapsed - SETTLE_START_MS - dArr[i]) / SETTLE_DURATION_MS;
                if (localT >= 1) {
                  px = txArr[i];
                  py = tyArr[i];
                } else if (localT > 0) {
                  const p = easeOutExpo(localT);
                  px = driftXNow + (txArr[i] - driftXNow) * p;
                  py = driftYNow + (tyArr[i] - driftYNow) * p;
                }
              }

              const pa = aArr[i] * fadeInMul * canvasAlpha;
              if (pa <= 0.01) continue;
              ctx.globalAlpha = pa;
              const sz = szArr[i];
              ctx.fillRect(Math.round(px), Math.round(py), sz, sz);
            }
            ctx.globalAlpha = 1;
          } else if (!canvasCleared) {
            canvasCleared = true;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }

          // Cross-fade real h1 (1250..1550)
          if (h1Ref.current && elapsed > CROSSFADE_START_MS && !h1Done) {
            const ht = Math.min(
              1,
              (elapsed - CROSSFADE_START_MS) /
                (CROSSFADE_END_MS - CROSSFADE_START_MS),
            );
            h1Ref.current.style.opacity = easeOutExpo(ht).toFixed(4);
            if (ht >= 1) h1Done = true;
          }

          // Paragraph 1 fade + 8px rise (1370..1770)
          if (p1Ref.current && elapsed > P1_START_MS && !p1Done) {
            const p1t = Math.min(1, (elapsed - P1_START_MS) / P_DURATION_MS);
            const e1 = easeOutExpo(p1t);
            p1Ref.current.style.opacity = e1.toFixed(4);
            p1Ref.current.style.transform =
              p1t >= 1 ? 'none' : `translateY(${((1 - e1) * 8).toFixed(2)}px)`;
            if (p1t >= 1) p1Done = true;
          }

          // Paragraph 2 fade + 8px rise (1450..1850, 80ms after p1)
          if (p2Ref.current && elapsed > P2_START_MS && !p2Done) {
            const p2t = Math.min(1, (elapsed - P2_START_MS) / P_DURATION_MS);
            const e2 = easeOutExpo(p2t);
            p2Ref.current.style.opacity = e2.toFixed(4);
            p2Ref.current.style.transform =
              p2t >= 1 ? 'none' : `translateY(${((1 - e2) * 8).toFixed(2)}px)`;
            if (p2t >= 1) p2Done = true;
          }

          const frameDur = performance.now() - frameStart;
          if (frameDur > maxFrameMs) maxFrameMs = frameDur;

          rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);
      } catch {
        finalize();
      }
    };

    void startAnimation();

    return () => {
      cancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
      }
      window.removeEventListener('click', handleSkip);
      window.removeEventListener('keydown', handleSkip);
      window.removeEventListener('wheel', handleSkip);
      window.removeEventListener('touchstart', handleSkip);
    };
  }, [h1Ref, p1Ref, p2Ref]);

  return (
    <canvas
      ref={canvasRef}
      data-home-opening="true"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}
