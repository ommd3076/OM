import { useEffect, useRef } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

const SEPARATOR = '  \u2731  ';
const LATITUDES_DEG = [75, 60, 45, 30, 15, 0, -15, -30, -45, -60, -75] as const;
const TILT_RAD = (18 * Math.PI) / 180;
const COS_TILT = Math.cos(TILT_RAD);
const SIN_TILT = Math.sin(TILT_RAD);
const ROTATION_SPEED = 0.1; // rad/s
const INTRO_DURATION = 1.8; // seconds
const RING_STAGGER = 0.06; // seconds per ring
const HIGHLIGHT_RATIO = 0.12;

const COLOR_ULTRAMARINE = '#1C1C8C';
const COLOR_CREAM = '#FEF1D0';
const COLOR_INK = '#0E0E2C';
const COLOR_ORANGE = '#F5A623';
const COLOR_COBALT = '#2348D8';
const COLOR_DARK_BASE = '#E8E6F0';
const COLOR_DARK_BLUE = '#3D7BFF';

export type OrbitalPalette = 'cream' | 'dark';

// Highlight styles: 0 = ultramarine bg + light text, 1 = orange bg + ink text, 2 = blue bg + light text
const HL_BG_CREAM = [COLOR_ULTRAMARINE, COLOR_ORANGE, COLOR_COBALT] as const;
const HL_BG_DARK = [COLOR_ULTRAMARINE, COLOR_ORANGE, COLOR_DARK_BLUE] as const;
const HL_ATLAS_IDX = [1, 2, 1] as const; // 0: base, 1: light, 2: ink

interface StreamToken {
  text: string;
  isWord: boolean;
}

interface GlyphMetric {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  cellW: number;
  cellH: number;
}

interface AtlasSet {
  canvases: [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement]; // ultramarine, cream, ink
  metrics: GlyphMetric[];
  charToIdx: Map<string, number>;
}

function cubicBezierY(t: number, x1: number, y1: number, x2: number, y2: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  const sampleX = (u: number) =>
    3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
  const sampleDX = (u: number) =>
    3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
  const sampleY = (u: number) =>
    3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;

  let u = t;
  for (let i = 0; i < 6; i++) {
    const err = sampleX(u) - t;
    if (Math.abs(err) < 1e-5) break;
    const dx = sampleDX(u);
    if (Math.abs(dx) < 1e-6) break;
    u -= err / dx;
  }
  u = Math.max(0, Math.min(1, u));
  return sampleY(u);
}

function buildStreamTokens(titles: readonly string[]): StreamToken[] {
  const tokens: StreamToken[] = [];
  for (let tIdx = 0; tIdx < titles.length; tIdx++) {
    const parts = titles[tIdx].toUpperCase().split(' ');
    for (let pIdx = 0; pIdx < parts.length; pIdx++) {
      if (parts[pIdx].length > 0) {
        tokens.push({ text: parts[pIdx], isWord: true });
      }
      if (pIdx < parts.length - 1) {
        tokens.push({ text: ' ', isWord: false });
      }
    }
    tokens.push({ text: SEPARATOR, isWord: false });
  }
  return tokens;
}

function buildAtlasSet(
  uniqueChars: string[],
  fontSpec: string,
  fontSize: number,
  dpr: number,
  measureChar: (ch: string) => number,
  palette: OrbitalPalette,
): AtlasSet {
  const cellH = Math.ceil(fontSize * 1.45);
  const metrics: GlyphMetric[] = [];
  const charToIdx = new Map<string, number>();

  let totalW = 0;
  for (let i = 0; i < uniqueChars.length; i++) {
    const ch = uniqueChars[i];
    const w = measureChar(ch);
    const cellW = Math.ceil(w + 4);
    charToIdx.set(ch, i);
    metrics.push({
      sx: totalW * dpr,
      sy: 0,
      sw: cellW * dpr,
      sh: cellH * dpr,
      cellW,
      cellH,
    });
    totalW += cellW;
  }

  const colors =
    palette === 'dark'
      ? ([COLOR_DARK_BASE, COLOR_DARK_BASE, COLOR_INK] as const)
      : ([COLOR_ULTRAMARINE, COLOR_CREAM, COLOR_INK] as const);
  const canvases = colors.map((color) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(totalW * dpr));
    c.height = Math.max(1, Math.ceil(cellH * dpr));
    const actx = c.getContext('2d');
    if (actx) {
      actx.setTransform(dpr, 0, 0, dpr, 0, 0);
      actx.font = fontSpec;
      actx.textAlign = 'center';
      actx.textBaseline = 'middle';
      actx.fillStyle = color;

      let x = 0;
      for (let i = 0; i < uniqueChars.length; i++) {
        const m = metrics[i];
        actx.fillText(uniqueChars[i], x + m.cellW * 0.5, m.cellH * 0.5);
        x += m.cellW;
      }
    }
    return c;
  }) as [HTMLCanvasElement, HTMLCanvasElement, HTMLCanvasElement];

  return { canvases, metrics, charToIdx };
}

function fillHighlights(out: Int8Array, seeded: boolean): void {
  const totalWords = out.length;
  out.fill(-1);
  if (totalWords <= 0) return;

  if (seeded) {
    const targetCount = Math.max(1, Math.round(totalWords * HIGHLIGHT_RATIO));
    let seed = 1337;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const indices = new Int32Array(totalWords);
    for (let i = 0; i < totalWords; i++) indices[i] = i;
    for (let i = totalWords - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    for (let i = 0; i < targetCount; i++) {
      out[indices[i]] = i % 3;
    }
    return;
  }

  for (let i = 0; i < totalWords; i++) {
    if (Math.random() < HIGHLIGHT_RATIO) {
      out[i] = Math.floor(Math.random() * 3);
    }
  }
}

export default function OrbitalType({ palette = 'cream' }: { palette?: OrbitalPalette }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const isDark = palette === 'dark';
    const hlBg = isDark ? HL_BG_DARK : HL_BG_CREAM;
    const backAlpha = isDark ? 0.35 : 0.25;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const titles = PORTFOLIO_DATA.benefits.items.map((item) => item.title);
    const streamTokens = buildStreamTokens(titles);

    const uniqueCharSet = new Set<string>();
    for (let i = 0; i < streamTokens.length; i++) {
      for (const ch of streamTokens[i].text) {
        if (ch !== ' ') uniqueCharSet.add(ch);
      }
    }
    const uniqueChars = Array.from(uniqueCharSet);

    let cssSize = window.innerWidth >= 900 ? 560 : 340;
    let fontSize = window.innerWidth >= 900 ? 13 : 11;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let atlasSet: AtlasSet | null = null;
    let glyphCount = 0;

    // Static geometry typed arrays
    let gRingIdx = new Uint8Array(0);
    let gX0 = new Float32Array(0);
    let gY0 = new Float32Array(0);
    let gZ0 = new Float32Array(0);
    let gTX0 = new Float32Array(0);
    let gTZ0 = new Float32Array(0);
    let gWordId = new Int32Array(0);
    let gAdvance = new Float32Array(0);
    let gAtlasIdx = new Uint16Array(0);

    // Pre-allocated per-frame projection typed arrays
    let pSX = new Float32Array(0);
    let pSY = new Float32Array(0);
    let pZ = new Float32Array(0);
    let pM11 = new Float32Array(0);
    let pM12 = new Float32Array(0);
    let pVisible = new Uint8Array(0);

    let wordHighlights = new Int8Array(0);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = reducedMotionQuery.matches;

    let isIntersecting = true;
    let isVisible = document.visibilityState === 'visible';
    let rafId: number | null = null;
    let lastTimestamp: number | null = null;
    let elapsed = 0;
    let frameCount = 0;
    let destroyed = false;

    const buildGeometry = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cssSize = window.innerWidth >= 900 ? 560 : 340;
      fontSize = window.innerWidth >= 900 ? 13 : 11;

      canvas.style.width = `${cssSize}px`;
      canvas.style.height = `${cssSize}px`;
      canvas.width = Math.round(cssSize * dpr);
      canvas.height = Math.round(cssSize * dpr);

      const fontSpec = `${fontSize}px "Geist Mono Variable", "Geist Mono", ui-monospace, monospace`;
      ctx.font = fontSpec;

      const charWidthCache = new Map<string, number>();
      const measureChar = (ch: string) => {
        let w = charWidthCache.get(ch);
        if (w === undefined) {
          w = ctx.measureText(ch).width;
          charWidthCache.set(ch, w);
        }
        return w;
      };

      atlasSet = buildAtlasSet(uniqueChars, fontSpec, fontSize, dpr, measureChar, palette);

      const R = 0.42 * cssSize;
      const tmpRingIdx: number[] = [];
      const tmpX0: number[] = [];
      const tmpY0: number[] = [];
      const tmpZ0: number[] = [];
      const tmpTX0: number[] = [];
      const tmpTZ0: number[] = [];
      const tmpWordId: number[] = [];
      const tmpAdvance: number[] = [];
      const tmpAtlasIdx: number[] = [];

      let nextWordId = 0;
      // Continuous stream across all 11 rings
      let tokenIdx = 0;

      for (let i = 0; i < LATITUDES_DEG.length; i++) {
        const phi = (LATITUDES_DEG[i] * Math.PI) / 180;
        const r = R * Math.cos(phi);
        const y = -R * Math.sin(phi);
        const circumference = 2 * Math.PI * r;

        let arc = 0;
        while (arc < circumference) {
          const token = streamTokens[tokenIdx % streamTokens.length];

          // Avoid starting a ring with a bare space
          if (arc === 0 && token.text === ' ') {
            tokenIdx++;
            continue;
          }

          const chars = Array.from(token.text);
          let tokenArc = 0;
          const widths: number[] = [];
          for (let c = 0; c < chars.length; c++) {
            const adv = measureChar(chars[c]) + 1;
            widths.push(adv);
            tokenArc += adv;
          }

          if (arc + tokenArc > circumference) {
            break;
          }

          tokenIdx++;
          const wordId = token.isWord ? nextWordId++ : -1;

          for (let c = 0; c < chars.length; c++) {
            const ch = chars[c];
            const adv = widths[c];
            if (ch !== ' ') {
              const centerArc = arc + (adv - 1) * 0.5;
              const theta = centerArc / r;
              const aIdx = atlasSet.charToIdx.get(ch);
              if (aIdx !== undefined) {
                tmpRingIdx.push(i);
                tmpX0.push(r * Math.cos(theta));
                tmpY0.push(y);
                tmpZ0.push(r * Math.sin(theta));
                tmpTX0.push(-Math.sin(theta));
                tmpTZ0.push(Math.cos(theta));
                tmpWordId.push(wordId);
                tmpAdvance.push(adv);
                tmpAtlasIdx.push(aIdx);
              }
            }
            arc += adv;
          }
        }
      }

      glyphCount = tmpRingIdx.length;
      gRingIdx = new Uint8Array(tmpRingIdx);
      gX0 = new Float32Array(tmpX0);
      gY0 = new Float32Array(tmpY0);
      gZ0 = new Float32Array(tmpZ0);
      gTX0 = new Float32Array(tmpTX0);
      gTZ0 = new Float32Array(tmpTZ0);
      gWordId = new Int32Array(tmpWordId);
      gAdvance = new Float32Array(tmpAdvance);
      gAtlasIdx = new Uint16Array(tmpAtlasIdx);

      pSX = new Float32Array(glyphCount);
      pSY = new Float32Array(glyphCount);
      pZ = new Float32Array(glyphCount);
      pM11 = new Float32Array(glyphCount);
      pM12 = new Float32Array(glyphCount);
      pVisible = new Uint8Array(glyphCount);

      wordHighlights = new Int8Array(nextWordId);
      fillHighlights(wordHighlights, isReduced);
    };

    const drawFrame = (t: number) => {
      if (!atlasSet) return;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const R = 0.42 * cssSize;
      const D = 3 * R;
      const cx = cssSize * 0.5;
      const cy = cssSize * 0.5;

      const k = isReduced
        ? 1
        : cubicBezierY(Math.min(1, Math.max(0, t / INTRO_DURATION)), 0.16, 1, 0.3, 1);
      if (k <= 0.001) return;

      const angle = isReduced ? 0 : ROTATION_SPEED * t;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const maxVisibleRing = isReduced ? 10 : Math.floor(t / RING_STAGGER);

      // Single pass projection into pre-allocated typed arrays
      for (let i = 0; i < glyphCount; i++) {
        if (gRingIdx[i] > maxVisibleRing) {
          pVisible[i] = 0;
          continue;
        }
        pVisible[i] = 1;

        const x0 = gX0[i];
        const y0 = gY0[i];
        const z0 = gZ0[i];
        const tx0 = gTX0[i];
        const tz0 = gTZ0[i];

        const x1 = x0 * cosA + z0 * sinA;
        const z1 = -x0 * sinA + z0 * cosA;

        const x2 = x1 * k;
        const y2 = (y0 * COS_TILT - z1 * SIN_TILT) * k;
        const z2 = (y0 * SIN_TILT + z1 * COS_TILT) * k;

        const tx1 = tx0 * cosA + tz0 * sinA;
        const tz1 = -tx0 * sinA + tz0 * cosA;
        const ty2 = -tz1 * SIN_TILT;
        const tz2 = tz1 * COS_TILT;

        const denom = D - z2;
        const s = denom > 1 ? D / denom : 1;

        pSX[i] = (cx + x2 * s) * dpr;
        pSY[i] = (cy + y2 * s) * dpr;
        pZ[i] = z2;

        const ds = (tz2 * s) / (denom > 1 ? denom : 1);
        const dx = tx1 * s + x2 * ds;
        const dy = ty2 * s + y2 * ds;
        const len = Math.hypot(dx, dy) || 1;
        const scale = s * k * dpr;
        pM11[i] = (dx / len) * scale;
        pM12[i] = (dy / len) * scale;
      }

      const { canvases, metrics } = atlasSet;
      const hlHalfH = (fontSize + 4) * 0.5;
      const hlH = fontSize + 4;

      // Pass 1: back half (z < 0)
      ctx.globalAlpha = backAlpha;
      for (let i = 0; i < glyphCount; i++) {
        if (!pVisible[i] || pZ[i] >= 0) continue;
        const m11 = pM11[i];
        const m12 = pM12[i];
        ctx.setTransform(m11, m12, -m12, m11, pSX[i], pSY[i]);

        const wid = gWordId[i];
        const hl = wid >= 0 ? wordHighlights[wid] : -1;
        const m = metrics[gAtlasIdx[i]];

        if (hl >= 0) {
          const adv = gAdvance[i];
          ctx.fillStyle = hlBg[hl];
          ctx.fillRect(-adv * 0.5, -hlHalfH, adv, hlH);
          ctx.drawImage(
            canvases[HL_ATLAS_IDX[hl]],
            m.sx,
            m.sy,
            m.sw,
            m.sh,
            -m.cellW * 0.5,
            -m.cellH * 0.5,
            m.cellW,
            m.cellH,
          );
        } else {
          ctx.drawImage(
            canvases[0],
            m.sx,
            m.sy,
            m.sw,
            m.sh,
            -m.cellW * 0.5,
            -m.cellH * 0.5,
            m.cellW,
            m.cellH,
          );
        }
      }

      // Pass 2: front half (z >= 0) at 100% alpha
      ctx.globalAlpha = 1;
      for (let i = 0; i < glyphCount; i++) {
        if (!pVisible[i] || pZ[i] < 0) continue;
        const m11 = pM11[i];
        const m12 = pM12[i];
        ctx.setTransform(m11, m12, -m12, m11, pSX[i], pSY[i]);

        const wid = gWordId[i];
        const hl = wid >= 0 ? wordHighlights[wid] : -1;
        const m = metrics[gAtlasIdx[i]];

        if (hl >= 0) {
          const adv = gAdvance[i];
          ctx.fillStyle = hlBg[hl];
          ctx.fillRect(-adv * 0.5, -hlHalfH, adv, hlH);
          ctx.drawImage(
            canvases[HL_ATLAS_IDX[hl]],
            m.sx,
            m.sy,
            m.sw,
            m.sh,
            -m.cellW * 0.5,
            -m.cellH * 0.5,
            m.cellW,
            m.cellH,
          );
        } else {
          ctx.drawImage(
            canvases[0],
            m.sx,
            m.sy,
            m.sw,
            m.sh,
            -m.cellW * 0.5,
            -m.cellH * 0.5,
            m.cellW,
            m.cellH,
          );
        }
      }
    };

    const tick = (now: number) => {
      if (destroyed) return;
      if (lastTimestamp === null) {
        lastTimestamp = now;
      }
      const deltaSec = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      elapsed += deltaSec;

      frameCount++;
      if (frameCount % 2 === 0) {
        fillHighlights(wordHighlights, false);
      }

      drawFrame(elapsed);

      if (!isReduced && isIntersecting && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTimestamp = null;
      }
    };

    const syncLoop = () => {
      if (destroyed) return;
      if (isReduced) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        drawFrame(INTRO_DURATION);
        return;
      }

      if (isIntersecting && isVisible) {
        if (rafId === null) {
          lastTimestamp = null;
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastTimestamp = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const ro = new ResizeObserver(() => {
      const nextCss = window.innerWidth >= 900 ? 560 : 340;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextCss !== cssSize || nextDpr !== dpr) {
        buildGeometry();
        if (isReduced) {
          drawFrame(INTRO_DURATION);
        }
      }
    });
    ro.observe(document.documentElement);

    const onVisibilityChange = () => {
      isVisible = document.visibilityState === 'visible';
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const onReducedChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      fillHighlights(wordHighlights, isReduced);
      syncLoop();
    };
    reducedMotionQuery.addEventListener('change', onReducedChange);

    Promise.all([
      document.fonts.load('13px "Geist Mono Variable"'),
      document.fonts.load('13px "Geist Mono"'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (destroyed) return;
        buildGeometry();
        syncLoop();
      });

    return () => {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      reducedMotionQuery.removeEventListener('change', onReducedChange);
    };
  }, [palette]);

  return <canvas ref={canvasRef} className="hero-orbital-canvas" aria-hidden="true" />;
}
