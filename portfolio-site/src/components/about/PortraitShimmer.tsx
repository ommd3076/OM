import { useCallback, useEffect, useRef } from 'react';

export interface PortraitShimmerProps {
  readonly imgElement: HTMLImageElement | null;
  readonly reducedMotion: boolean;
  readonly triggerCount: number;
}

interface GridSize {
  readonly cols: number;
  readonly rows: number;
}

const DEFAULT_GRID: GridSize = { cols: 96, rows: 120 };
const SWEEP_DURATION_MS = 1800;
const CORE_HALF_STEPS = 7;
const OUTER_HALF_STEPS = 15; // ~14% of 216 total diagonal steps
const ALPHA_CORE = 0.18;
const ALPHA_EDGE = 0.11;

function sampleBezier(t: number, p1: number, p2: number): number {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function sampleBezierDeriv(t: number, p1: number, p2: number): number {
  const u = 1 - t;
  return 3 * u * u * p1 + 6 * u * t * (p2 - p1) + 3 * t * t * (1 - p2);
}

function solveCubicBezier(
  x: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let t = x;
  for (let i = 0; i < 6; i++) {
    const err = sampleBezier(t, x1, x2) - x;
    if (Math.abs(err) < 1e-5) break;
    const d = sampleBezierDeriv(t, x1, x2);
    if (Math.abs(d) < 1e-6) break;
    t = Math.max(0, Math.min(1, t - err / d));
  }
  return sampleBezier(t, y1, y2);
}

/**
 * Measure the pixel-art grid dimensions from the loaded portrait image using an offscreen probe.
 * Computes exact fractional period from peak span so non-integer block widths (e.g. 13.58px) stay exact.
 */
function detectPortraitGrid(img: HTMLImageElement): GridSize {
  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  if (!nw || !nh) return DEFAULT_GRID;

  try {
    const probe = document.createElement('canvas');
    const stripH = 64;
    probe.width = nw;
    probe.height = stripH;
    const pctx = probe.getContext('2d');
    if (!pctx) return DEFAULT_GRID;

    const sy = Math.floor(nh * 0.34);
    pctx.drawImage(img, 0, sy, nw, stripH, 0, 0, nw, stripH);
    const data = pctx.getImageData(0, 0, nw, stripH).data;

    const colDiff = new Float32Array(nw - 1);
    for (let x = 0; x < nw - 1; x++) {
      let sum = 0;
      for (let y = 0; y < stripH; y++) {
        const i0 = (y * nw + x) * 4;
        const i1 = i0 + 4;
        sum +=
          Math.abs(data[i1] - data[i0]) +
          Math.abs(data[i1 + 1] - data[i0 + 1]) +
          Math.abs(data[i1 + 2] - data[i0 + 2]);
      }
      colDiff[x] = sum / (stripH * 3);
    }

    let mean = 0;
    for (let x = 0; x < colDiff.length; x++) mean += colDiff[x];
    mean /= colDiff.length || 1;

    const peaks: number[] = [];
    const threshold = Math.max(3, mean * 1.85);
    for (let x = 1; x < colDiff.length - 1; x++) {
      if (
        colDiff[x] > threshold &&
        colDiff[x] >= colDiff[x - 1] &&
        colDiff[x] >= colDiff[x + 1]
      ) {
        if (peaks.length === 0 || x - peaks[peaks.length - 1] >= 8) {
          peaks.push(x);
        }
      }
    }

    if (peaks.length >= 10) {
      // Accumulate exact integer-multiple block jumps to recover true fractional block size
      let totalSpan = 0;
      let totalBlocks = 0;
      const rawSpacings: number[] = [];
      for (let i = 1; i < peaks.length; i++) {
        const d = peaks[i] - peaks[i - 1];
        if (d >= 8 && d <= 22) rawSpacings.push(d);
      }
      if (rawSpacings.length >= 6) {
        rawSpacings.sort((a, b) => a - b);
        const approxBlock = rawSpacings[Math.floor(rawSpacings.length * 0.5)];
        for (let i = 1; i < peaks.length; i++) {
          const d = peaks[i] - peaks[i - 1];
          const k = Math.round(d / approxBlock);
          if (k >= 1 && k <= 4 && Math.abs(d / k - approxBlock) < 1.8) {
            totalSpan += d;
            totalBlocks += k;
          }
        }
        if (totalBlocks >= 10) {
          const exactBlock = totalSpan / totalBlocks;
          const cols = Math.max(48, Math.min(160, Math.round(nw / exactBlock)));
          const rows = Math.max(48, Math.round(cols * (nh / nw)));
          return { cols, rows };
        }
      }
    }
  } catch {
    return DEFAULT_GRID;
  }

  return DEFAULT_GRID;
}

export function PortraitShimmer({
  imgElement,
  reducedMotion,
  triggerCount,
}: PortraitShimmerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const runningRef = useRef<boolean>(false);

  // Preallocated grid buffers (zero per-frame allocations)
  const gridRef = useRef<GridSize>(DEFAULT_GRID);
  const offProbeRef = useRef<HTMLCanvasElement | null>(null);
  const colEdgesRef = useRef<Int32Array>(new Int32Array(DEFAULT_GRID.cols + 1));
  const rowEdgesRef = useRef<Int32Array>(new Int32Array(DEFAULT_GRID.rows + 1));

  const recomputeBlockEdges = useCallback((w: number, h: number, grid: GridSize) => {
    if (colEdgesRef.current.length !== grid.cols + 1) {
      colEdgesRef.current = new Int32Array(grid.cols + 1);
    }
    if (rowEdgesRef.current.length !== grid.rows + 1) {
      rowEdgesRef.current = new Int32Array(grid.rows + 1);
    }
    const ce = colEdgesRef.current;
    const re = rowEdgesRef.current;
    for (let gx = 0; gx <= grid.cols; gx++) {
      ce[gx] = Math.round((gx * w) / grid.cols);
    }
    for (let gy = 0; gy <= grid.rows; gy++) {
      re[gy] = Math.round((gy * h) / grid.rows);
    }
  }, []);

  const clearDisplayCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const syncCanvasDimensions = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width));
    const cssH = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    recomputeBlockEdges(targetW, targetH, gridRef.current);
  }, [recomputeBlockEdges]);

  useEffect(() => {
    if (!offProbeRef.current) {
      offProbeRef.current = document.createElement('canvas');
    }
    if (!imgElement) return;

    const applyImageGrid = () => {
      const measured = detectPortraitGrid(imgElement);
      gridRef.current = measured;
      const canvas = canvasRef.current;
      if (canvas) {
        recomputeBlockEdges(canvas.width, canvas.height, measured);
      }
      (
        window as unknown as { __aboutPortraitGrid?: GridSize }
      ).__aboutPortraitGrid = measured;
    };

    if (imgElement.complete && imgElement.naturalWidth > 0) {
      applyImageGrid();
    } else {
      imgElement.addEventListener('load', applyImageGrid, { once: true });
      return () => imgElement.removeEventListener('load', applyImageGrid);
    }
    return () => {
      delete (window as unknown as { __aboutPortraitGrid?: GridSize })
        .__aboutPortraitGrid;
    };
  }, [imgElement, recomputeBlockEdges]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    syncCanvasDimensions();
    const ro = new ResizeObserver(() => {
      syncCanvasDimensions();
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [syncCanvasDimensions]);

  useEffect(() => {
    if (reducedMotion) {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      runningRef.current = false;
      clearDisplayCanvas();
    }
  }, [clearDisplayCanvas, reducedMotion]);

  useEffect(() => {
    if (reducedMotion || triggerCount <= 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    syncCanvasDimensions();
    runningRef.current = true;
    const startTime = performance.now();
    const { cols, rows } = gridRef.current;
    const maxDiag = cols + rows - 2;
    const startDiag = -OUTER_HALF_STEPS;
    const endDiag = maxDiag + OUTER_HALF_STEPS;
    const ce = colEdgesRef.current;
    const re = rowEdgesRef.current;

    const step = (now: number) => {
      if (!runningRef.current) return;
      const elapsed = now - startTime;
      const t = Math.min(1, Math.max(0, elapsed / SWEEP_DURATION_MS));

      if (t >= 1) {
        runningRef.current = false;
        rafRef.current = null;
        clearDisplayCanvas();
        return;
      }

      const eased = solveCubicBezier(t, 0.65, 0, 0.35, 1);
      // Discrete integer step along the portrait's pixel-art diagonal
      const centerDiag = Math.round(startDiag + eased * (endDiag - startDiag));

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = '#ffffff';

      const gyMin = Math.max(0, centerDiag - OUTER_HALF_STEPS - (cols - 1));
      const gyMax = Math.min(rows - 1, centerDiag + OUTER_HALF_STEPS);

      // Pass 1: outer soft-step band (0.11 alpha)
      ctx.globalAlpha = ALPHA_EDGE;
      for (let gy = gyMin; gy <= gyMax; gy++) {
        const y0 = re[gy];
        const bh = re[gy + 1] - y0;
        const gxStart = Math.max(0, centerDiag - OUTER_HALF_STEPS - gy);
        const gxEnd = Math.min(cols - 1, centerDiag + OUTER_HALF_STEPS - gy);
        for (let gx = gxStart; gx <= gxEnd; gx++) {
          const dist = Math.abs(gx + gy - centerDiag);
          if (dist > CORE_HALF_STEPS) {
            const x0 = ce[gx];
            ctx.fillRect(x0, y0, ce[gx + 1] - x0, bh);
          }
        }
      }

      // Pass 2: inner bright core (0.18 alpha)
      ctx.globalAlpha = ALPHA_CORE;
      for (let gy = gyMin; gy <= gyMax; gy++) {
        const y0 = re[gy];
        const bh = re[gy + 1] - y0;
        const gxStart = Math.max(0, centerDiag - CORE_HALF_STEPS - gy);
        const gxEnd = Math.min(cols - 1, centerDiag + CORE_HALF_STEPS - gy);
        for (let gx = gxStart; gx <= gxEnd; gx++) {
          const x0 = ce[gx];
          ctx.fillRect(x0, y0, ce[gx + 1] - x0, bh);
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);

    return () => {
      runningRef.current = false;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      clearDisplayCanvas();
    };
  }, [clearDisplayCanvas, reducedMotion, syncCanvasDimensions, triggerCount]);

  return (
    <canvas
      ref={canvasRef}
      data-shimmer-canvas="true"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full mix-blend-screen"
    />
  );
}
