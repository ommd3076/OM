import { useEffect, useRef } from 'react';

const BG_COLOR = '#2348D8';
const ORANGE = '#F5A623';
const WHITE = '#FFFFFF';
const PHI = (1 + Math.sqrt(5)) / 2;
const SAMPLES_PER_ARC = 50;
const TOTAL_POINTS = SAMPLES_PER_ARC * 8; // 400
const TRAIL_FRACTION = 0.14;
const TRAIL_SEGMENTS = 24;

const IST_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour12: false,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

function getIstTime(): { h: number; m: number; s: number; ms: number; label: string } {
  const now = new Date();
  const label = IST_FORMATTER.format(now);
  const h = Number(label.slice(0, 2)) || 0;
  const m = Number(label.slice(3, 5)) || 0;
  const s = Number(label.slice(6, 8)) || 0;
  const ms = now.getMilliseconds();
  return { h, m, s, ms, label };
}

export default function SpiralClock() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = reducedMotionQuery.matches;

    let panelW = 440;
    let panelH = 560;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Offscreen static layer: cobalt bg, 24px inset border, 8 Fibonacci squares, white spiral, MYSURU · IST
    const staticCanvas = document.createElement('canvas');
    const staticCtx = staticCanvas.getContext('2d');

    // Pre-allocated spiral polyline & numeral coordinates
    const ptsX = new Float32Array(TOTAL_POINTS + 1);
    const ptsY = new Float32Array(TOTAL_POINTS + 1);
    const cumLen = new Float32Array(TOTAL_POINTS + 1);
    let totalLen = 0;

    const numX = new Float32Array(12);
    const numY = new Float32Array(12);
    const angleToArc = new Float32Array(720);
    let numeralFontSize = 22;
    let eyeX = 220;
    let eyeY = 280;

    let isIntersecting = true;
    let isVisible = document.visibilityState === 'visible';
    let rafId: number | null = null;
    let reducedTimerId: number | null = null;
    let destroyed = false;

    const sampleAtArc = (targetLen: number): [number, number] => {
      if (targetLen <= 0) return [ptsX[0], ptsY[0]];
      if (targetLen >= totalLen) return [ptsX[TOTAL_POINTS], ptsY[TOTAL_POINTS]];

      let lo = 0;
      let hi = TOTAL_POINTS;
      while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (cumLen[mid] <= targetLen) lo = mid;
        else hi = mid;
      }
      const segLen = cumLen[hi] - cumLen[lo];
      const t = segLen > 0 ? (targetLen - cumLen[lo]) / segLen : 0;
      return [
        ptsX[lo] + (ptsX[hi] - ptsX[lo]) * t,
        ptsY[lo] + (ptsY[hi] - ptsY[lo]) * t,
      ];
    };

    const buildGeometry = () => {
      const rect = container.getBoundingClientRect();
      panelW = Math.max(240, Math.round(rect.width) || 440);
      panelH = Math.max(300, Math.round(rect.height) || 560);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(panelW * dpr);
      canvas.height = Math.round(panelH * dpr);
      staticCanvas.width = canvas.width;
      staticCanvas.height = canvas.height;

      numeralFontSize = panelW < 440 ? Math.max(14, Math.round(22 * (panelW / 440))) : 22;

      const inset = 24;
      const innerW = panelW - inset * 2;
      const innerH = panelH - inset * 2;

      // Golden rectangle centered inside the 24px inset
      const rectW = Math.min(innerW, innerH / PHI);
      const rectH = rectW * PHI;
      let rx = (panelW - rectW) * 0.5;
      let ry = (panelH - rectH) * 0.5;
      let rw = rectW;
      let rh = rectH;

      // 8 Fibonacci squares & quarter-circle arcs spiraling clockwise
      const squares: Array<{ x: number; y: number; s: number }> = [];
      let pIdx = 0;
      cumLen[0] = 0;

      for (let k = 0; k < 8; k++) {
        const dir = k % 4;
        let sx = rx;
        let sy = ry;
        let s = 0;
        let cx = 0;
        let cy = 0;
        let startA = 0;
        let endA = 0;

        if (dir === 0) {
          // Square at top
          s = rw;
          sx = rx;
          sy = ry;
          ry += s;
          rh -= s;
          cx = sx + s;
          cy = sy + s;
          startA = Math.PI;
          endA = Math.PI * 1.5;
        } else if (dir === 1) {
          // Square at right
          s = rh;
          sx = rx + rw - s;
          sy = ry;
          rw -= s;
          cx = sx;
          cy = sy + s;
          startA = Math.PI * 1.5;
          endA = Math.PI * 2;
        } else if (dir === 2) {
          // Square at bottom
          s = rw;
          sx = rx;
          sy = ry + rh - s;
          rh -= s;
          cx = sx;
          cy = sy;
          startA = 0;
          endA = Math.PI * 0.5;
        } else {
          // Square at left
          s = rh;
          sx = rx;
          sy = ry;
          rx += s;
          rw -= s;
          cx = sx + s;
          cy = sy;
          startA = Math.PI * 0.5;
          endA = Math.PI;
        }

        squares.push({ x: sx, y: sy, s });

        const stepStart = k === 0 ? 0 : 1;
        for (let j = stepStart; j <= SAMPLES_PER_ARC; j++) {
          const a = startA + ((endA - startA) * j) / SAMPLES_PER_ARC;
          const px = cx + s * Math.cos(a);
          const py = cy + s * Math.sin(a);
          ptsX[pIdx] = px;
          ptsY[pIdx] = py;
          if (pIdx > 0) {
            const dx = px - ptsX[pIdx - 1];
            const dy = py - ptsY[pIdx - 1];
            cumLen[pIdx] = cumLen[pIdx - 1] + Math.hypot(dx, dy);
          }
          pIdx++;
        }
      }

      totalLen = cumLen[TOTAL_POINTS];
      eyeX = rx + rw * 0.5;
      eyeY = ry + rh * 0.5;

      // 12 numerals placed by clock angle k * 30° from the pivot (eye)
      // Intersect ray with the outermost turn of the spiral (>= 40px from pivot), pulled 18px inward
      for (let i = 0; i < 12; i++) {
        const clockAngle = i * (Math.PI / 6);
        const dirX = Math.sin(clockAngle);
        const dirY = -Math.cos(clockAngle);
        const v3x = -dirY;
        const v3y = dirX;

        let bestT = -1;
        for (let seg = 0; seg < TOTAL_POINTS; seg++) {
          const ax = ptsX[seg];
          const ay = ptsY[seg];
          const v2x = ptsX[seg + 1] - ax;
          const v2y = ptsY[seg + 1] - ay;
          const dot = v2x * v3x + v2y * v3y;
          if (Math.abs(dot) < 1e-6) continue;

          const v1x = eyeX - ax;
          const v1y = eyeY - ay;
          const tRay = (v2x * v1y - v2y * v1x) / dot;
          const uSeg = (v1x * v3x + v1y * v3y) / dot;
          if (tRay > 0 && uSeg >= 0 && uSeg <= 1) {
            if (tRay >= 40 && tRay > bestT) {
              bestT = tRay;
            } else if (bestT < 40 && tRay > bestT) {
              bestT = tRay;
            }
          }
        }

        const minPull = i === 5 || i === 8 ? 40 : 22;
        const pull = Math.max(minPull, (bestT > 0 ? bestT : 60) - 18);
        numX[i] = eyeX + dirX * pull;
        numY[i] = eyeY + dirY * pull;
      }

      // 720-entry (0.5 deg) lookup mapping clock angle to outermost spiral arc position
      for (let step = 0; step < 720; step++) {
        const clockAngle = step * 0.5 * (Math.PI / 180);
        const dirX = Math.sin(clockAngle);
        const dirY = -Math.cos(clockAngle);
        const v3x = -dirY;
        const v3y = dirX;

        let bestT = -1;
        let bestArc = 0;
        for (let seg = 0; seg < TOTAL_POINTS; seg++) {
          const ax = ptsX[seg];
          const ay = ptsY[seg];
          const v2x = ptsX[seg + 1] - ax;
          const v2y = ptsY[seg + 1] - ay;
          const dot = v2x * v3x + v2y * v3y;
          if (Math.abs(dot) < 1e-6) continue;

          const v1x = eyeX - ax;
          const v1y = eyeY - ay;
          const tRay = (v2x * v1y - v2y * v1x) / dot;
          const uSeg = (v1x * v3x + v1y * v3y) / dot;
          if (tRay > 0 && uSeg >= 0 && uSeg <= 1 && tRay > bestT) {
            bestT = tRay;
            bestArc = cumLen[seg] + uSeg * (cumLen[seg + 1] - cumLen[seg]);
          }
        }
        angleToArc[step] = bestT > 0 ? bestArc : 0;
      }

      // Render static layer once
      if (staticCtx) {
        staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        staticCtx.fillStyle = BG_COLOR;
        staticCtx.fillRect(0, 0, panelW, panelH);

        staticCtx.strokeStyle = WHITE;
        staticCtx.lineWidth = 1;

        // 24px inset border
        staticCtx.strokeRect(inset + 0.5, inset + 0.5, innerW - 1, innerH - 1);

        // 8 Fibonacci squares
        for (let i = 0; i < squares.length; i++) {
          const sq = squares[i];
          staticCtx.strokeRect(sq.x, sq.y, sq.s, sq.s);
        }

        // Golden spiral path
        staticCtx.beginPath();
        staticCtx.moveTo(ptsX[0], ptsY[0]);
        for (let i = 1; i <= TOTAL_POINTS; i++) {
          staticCtx.lineTo(ptsX[i], ptsY[i]);
        }
        staticCtx.stroke();

        // Top-left corner label: MYSURU · IST
        staticCtx.font = '10px "Geist Mono Variable", "Geist Mono", ui-monospace, monospace';
        staticCtx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        staticCtx.textAlign = 'left';
        staticCtx.textBaseline = 'top';
        staticCtx.fillText('MYSURU \u00B7 IST', inset + 12, inset + 10);
      }
    };

    const drawFrame = () => {
      const { h, m, s, ms, label } = getIstTime();

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.drawImage(staticCanvas, 0, 0);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const secTotal = s + (isReduced ? 0 : ms / 1000);
      const idxFloat = ((secTotal * 12) % 720 + 720) % 720;
      const i0 = Math.floor(idxFloat) % 720;
      const i1 = (i0 + 1) % 720;
      const f = idxFloat - Math.floor(idxFloat);
      const a0 = angleToArc[i0];
      const a1 = angleToArc[i1];
      const pos = Math.abs(a1 - a0) < totalLen * 0.25 ? a0 + (a1 - a0) * f : a0;
      const [dotX, dotY] = sampleAtArc(pos);

      const activeNumeralIdx = Math.floor(((secTotal % 60) * 6) / 30) % 12;

      // Top-right corner label: live HH:MM:SS
      ctx.font = '10px "Geist Mono Variable", "Geist Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(label, panelW - 36, 34);

      // Comet trail (only when motion is enabled)
      if (!isReduced) {
        const trailLen = totalLen * TRAIL_FRACTION;
        const startArc = Math.max(0, pos - trailLen);
        const span = pos - startArc;

        if (span > 0.5) {
          ctx.strokeStyle = ORANGE;
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          let [prevX, prevY] = sampleAtArc(startArc);

          for (let i = 1; i <= TRAIL_SEGMENTS; i++) {
            const t = i / TRAIL_SEGMENTS;
            const arc = startArc + span * t;
            const [nx, ny] = sampleAtArc(arc);
            ctx.globalAlpha = t;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(nx, ny);
            ctx.stroke();
            prevX = nx;
            prevY = ny;
          }
          ctx.globalAlpha = 1;
        }
      }

      // Numerals 12, 1..11
      ctx.font = `${numeralFontSize}px "Instrument Serif", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const text = i === 0 ? '12' : String(i);
        ctx.fillStyle = i === activeNumeralIdx ? ORANGE : WHITE;
        ctx.fillText(text, numX[i], numY[i]);
      }

      // Hands from spiral eye
      const hourAngle = (((h % 12) + m / 60 + secTotal / 3600) * 30 - 90) * (Math.PI / 180);
      const minAngle = ((m + secTotal / 60) * 6 - 90) * (Math.PI / 180);
      const hourLen = panelW * 0.34;
      const minLen = panelW * 0.46;

      ctx.strokeStyle = WHITE;
      ctx.lineCap = 'round';

      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(eyeX, eyeY);
      ctx.lineTo(eyeX + Math.cos(hourAngle) * hourLen, eyeY + Math.sin(hourAngle) * hourLen);
      ctx.stroke();

      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(eyeX, eyeY);
      ctx.lineTo(eyeX + Math.cos(minAngle) * minLen, eyeY + Math.sin(minAngle) * minLen);
      ctx.stroke();

      // Second hand: 1px orange line from pivot to tracer dot, drawn under the dot
      ctx.strokeStyle = ORANGE;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(eyeX, eyeY);
      ctx.lineTo(dotX, dotY);
      ctx.stroke();

      // Tracer dot (6px diameter -> 3px radius)
      ctx.fillStyle = ORANGE;
      ctx.beginPath();
      ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
      ctx.fill();
    };

    const tick = () => {
      if (destroyed || isReduced || !isIntersecting || !isVisible) {
        rafId = null;
        return;
      }
      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopTimers = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (reducedTimerId !== null) {
        window.clearTimeout(reducedTimerId);
        reducedTimerId = null;
      }
    };

    const scheduleReducedTick = () => {
      if (destroyed || !isReduced || !isIntersecting || !isVisible) return;
      drawFrame();
      const delay = Math.max(50, 1000 - (Date.now() % 1000) + 10);
      reducedTimerId = window.setTimeout(scheduleReducedTick, delay);
    };

    const syncLoop = () => {
      if (destroyed) return;
      stopTimers();

      if (!isIntersecting || !isVisible) return;

      if (isReduced) {
        scheduleReducedTick();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { threshold: 0 },
    );
    io.observe(container);

    const ro = new ResizeObserver(() => {
      buildGeometry();
      drawFrame();
    });
    ro.observe(container);

    const onVisibilityChange = () => {
      isVisible = document.visibilityState === 'visible';
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onReducedChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      syncLoop();
    };
    reducedMotionQuery.addEventListener('change', onReducedChange);

    Promise.all([
      document.fonts.load('22px "Instrument Serif"'),
      document.fonts.load('10px "Geist Mono Variable"'),
      document.fonts.load('10px "Geist Mono"'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (destroyed) return;
        buildGeometry();
        drawFrame();
        syncLoop();
      });

    return () => {
      destroyed = true;
      stopTimers();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', onReducedChange);
    };
  }, []);

  return (
    <div ref={containerRef} className="spiral-clock-panel">
      <canvas ref={canvasRef} className="spiral-clock-canvas" aria-hidden="true" />
    </div>
  );
}
