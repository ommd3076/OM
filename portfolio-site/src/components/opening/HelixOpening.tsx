import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

const PROJECT_SLUGS = [
  'constellation-lab',
  'costellar',
  'rulecanvas',
  'super-harness',
  'meridian-folio',
] as const;

const SEPARATOR = '  \u2731  ';
const STORAGE_KEY = 'om.opening.seen';
const TURNS = 4.5;
const PITCH = 46; // px per turn
const PITCH_PER_RAD = PITCH / (2 * Math.PI);
const ROTATION_SPEED = 0.6; // rad/s
const HIGHLIGHT_RATIO = 0.12;

const COLOR_ULTRAMARINE = '#1C1C8C';
const COLOR_CREAM = '#FEF1D0';
const COLOR_INK = '#0E0E2C';
const COLOR_ORANGE = '#F5A623';
const COLOR_COBALT = '#2348D8';

// Highlight styles: 0 = orange bg + ink text, 1 = cobalt bg + cream text
const HL_BG = [COLOR_ORANGE, COLOR_COBALT] as const;
const HL_ATLAS_IDX = [2, 1] as const; // 0: ultramarine, 1: cream, 2: ink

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

  const colors = [COLOR_ULTRAMARINE, COLOR_CREAM, COLOR_INK] as const;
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

function fillHighlights(out: Int8Array): void {
  out.fill(-1);
  for (let i = 0; i < out.length; i++) {
    if (Math.random() < HIGHLIGHT_RATIO) {
      out[i] = Math.floor(Math.random() * 2);
    }
  }
}

function shouldShowOpening(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function HelixOpening() {
  const [visible, setVisible] = useState<boolean>(shouldShowOpening);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;

    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }

    const overlay = overlayRef.current;
    const canvas = canvasRef.current;
    if (!overlay || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const titles = PROJECT_SLUGS.map((slug) => {
      const found = PORTFOLIO_DATA.showcaseProjects.find((p) => p.slug === slug);
      return found ? found.title : '';
    }).filter(Boolean);
    const streamTokens = buildStreamTokens(titles);

    const uniqueCharSet = new Set<string>();
    for (let i = 0; i < streamTokens.length; i++) {
      for (const ch of streamTokens[i].text) {
        if (ch !== ' ') uniqueCharSet.add(ch);
      }
    }
    const uniqueChars = Array.from(uniqueCharSet);

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let rBase = vw < 768 ? 80 : 120;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fontSize = 13;

    let atlasSet: AtlasSet | null = null;
    let glyphCount = 0;

    let gTheta = new Float32Array(0);
    let gY = new Float32Array(0);
    let gWordId = new Int32Array(0);
    let gAdvance = new Float32Array(0);
    let gAtlasIdx = new Uint16Array(0);

    let pSX = new Float32Array(0);
    let pSY = new Float32Array(0);
    let pZ = new Float32Array(0);
    let pM11 = new Float32Array(0);
    let pM12 = new Float32Array(0);

    let wordHighlights = new Int8Array(0);

    let rafId: number | null = null;
    let destroyed = false;
    let startTime: number | null = null;
    let skipStartTime: number | null = null;
    let frameCount = 0;

    const buildHelix = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      rBase = vw < 768 ? 80 : 120;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);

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

      atlasSet = buildAtlasSet(uniqueChars, fontSpec, fontSize, dpr, measureChar);

      const dsPerRad = Math.sqrt(rBase * rBase + PITCH_PER_RAD * PITCH_PER_RAD);
      const totalArc = TURNS * 2 * Math.PI * dsPerRad;

      const tmpTheta: number[] = [];
      const tmpY: number[] = [];
      const tmpWordId: number[] = [];
      const tmpAdvance: number[] = [];
      const tmpAtlasIdx: number[] = [];

      let arc = 0;
      let tokenIdx = 0;
      let nextWordId = 0;

      while (arc < totalArc) {
        const token = streamTokens[tokenIdx % streamTokens.length];
        tokenIdx++;

        const chars = Array.from(token.text);
        let tokenArc = 0;
        const widths: number[] = [];
        for (let c = 0; c < chars.length; c++) {
          const adv = measureChar(chars[c]) + 1;
          widths.push(adv);
          tokenArc += adv;
        }

        // Never cut a word in half at the end; stop at the last whole word
        if (arc + tokenArc > totalArc) {
          break;
        }

        const wordId = token.isWord ? nextWordId++ : -1;

        for (let c = 0; c < chars.length; c++) {
          const ch = chars[c];
          const adv = widths[c];
          if (ch !== ' ') {
            const centerArc = arc + (adv - 1) * 0.5;
            const theta = centerArc / dsPerRad;
            const y = (theta / (2 * Math.PI) - TURNS * 0.5) * PITCH;
            const aIdx = atlasSet.charToIdx.get(ch);
            if (aIdx !== undefined) {
              tmpTheta.push(theta);
              tmpY.push(y);
              tmpWordId.push(wordId);
              tmpAdvance.push(adv);
              tmpAtlasIdx.push(aIdx);
            }
          }
          arc += adv;
        }
      }

      glyphCount = tmpTheta.length;
      gTheta = new Float32Array(tmpTheta);
      gY = new Float32Array(tmpY);
      gWordId = new Int32Array(tmpWordId);
      gAdvance = new Float32Array(tmpAdvance);
      gAtlasIdx = new Uint16Array(tmpAtlasIdx);

      pSX = new Float32Array(glyphCount);
      pSY = new Float32Array(glyphCount);
      pZ = new Float32Array(glyphCount);
      pM11 = new Float32Array(glyphCount);
      pM12 = new Float32Array(glyphCount);

      wordHighlights = new Int8Array(nextWordId);
      fillHighlights(wordHighlights);
    };

    const drawFrame = (t: number, now: number) => {
      if (!atlasSet) return;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = vw * 0.5;
      const cy = vh * 0.5;
      const D = 3 * rBase;

      let limit = glyphCount;
      let angle = 0;
      let rCurr = rBase;
      let overlayOpacity = 1;

      if (skipStartTime !== null) {
        const skipElapsed = (now - skipStartTime) / 1000;
        overlayOpacity = Math.max(0, 1 - Math.min(1, skipElapsed / 0.3));
        if (t >= 1.2) {
          angle = ROTATION_SPEED * (t - 1.2);
        }
      } else {
        if (t < 1.2) {
          const progress = Math.min(1, Math.max(0, t / 1.2));
          limit = Math.floor(progress * glyphCount);
          angle = 0;
        } else {
          angle = ROTATION_SPEED * (t - 1.2);
        }

        if (t >= 1.8) {
          const collapseProgress = Math.min(1, Math.max(0, (t - 1.8) / 0.5));
          const e = cubicBezierY(collapseProgress, 0.7, 0, 0.84, 0);
          rCurr = rBase * (1 - e);
        }

        if (t >= 2.0) {
          const fadeProgress = Math.min(1, Math.max(0, (t - 2.0) / 0.3));
          overlayOpacity = 1 - fadeProgress;
        }
      }

      overlay.style.opacity = String(overlayOpacity);

      for (let i = 0; i < limit; i++) {
        const phi = gTheta[i] + angle;
        const y = gY[i];
        const cosP = Math.cos(phi);
        const sinP = Math.sin(phi);

        const x = rCurr * cosP;
        const z = rCurr * sinP;

        const tx = -rCurr * sinP;
        const tz = rCurr * cosP;

        const denom = D - z;
        const s = denom > 1 ? D / denom : 1;

        pSX[i] = (cx + x * s) * dpr;
        pSY[i] = (cy + y * s) * dpr;
        pZ[i] = z;

        const ds = (tz * s) / (denom > 1 ? denom : 1);
        const dx = tx * s + x * ds;
        const dy = PITCH_PER_RAD * s + y * ds;
        const len = Math.hypot(dx, dy) || 1;
        const scale = s * dpr;
        pM11[i] = (dx / len) * scale;
        pM12[i] = (dy / len) * scale;
      }

      const { canvases, metrics } = atlasSet;
      const hlHalfH = (fontSize + 4) * 0.5;
      const hlH = fontSize + 4;

      // Pass 1: back half (z < 0) at 25% alpha
      ctx.globalAlpha = 0.25;
      for (let i = 0; i < limit; i++) {
        if (pZ[i] >= 0) continue;
        const m11 = pM11[i];
        const m12 = pM12[i];
        ctx.setTransform(m11, m12, -m12, m11, pSX[i], pSY[i]);

        const wid = gWordId[i];
        const hl = wid >= 0 ? wordHighlights[wid] : -1;
        const m = metrics[gAtlasIdx[i]];

        if (hl >= 0) {
          const adv = gAdvance[i];
          ctx.fillStyle = HL_BG[hl];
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
      for (let i = 0; i < limit; i++) {
        if (pZ[i] < 0) continue;
        const m11 = pM11[i];
        const m12 = pM12[i];
        ctx.setTransform(m11, m12, -m12, m11, pSX[i], pSY[i]);

        const wid = gWordId[i];
        const hl = wid >= 0 ? wordHighlights[wid] : -1;
        const m = metrics[gAtlasIdx[i]];

        if (hl >= 0) {
          const adv = gAdvance[i];
          ctx.fillStyle = HL_BG[hl];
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

    const finish = () => {
      if (destroyed) return;
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      setVisible(false);
    };

    const tick = (now: number) => {
      if (destroyed) return;
      if (startTime === null) {
        startTime = now;
      }
      const t = (now - startTime) / 1000;

      frameCount++;
      if (frameCount % 2 === 0) {
        fillHighlights(wordHighlights);
      }

      drawFrame(t, now);

      if (skipStartTime !== null) {
        if ((now - skipStartTime) / 1000 >= 0.3) {
          finish();
          return;
        }
      } else if (t >= 2.3) {
        finish();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onSkip = () => {
      if (skipStartTime === null) {
        skipStartTime = performance.now();
      }
    };

    const onResize = () => {
      buildHelix();
    };

    window.addEventListener('pointerdown', onSkip, { passive: true });
    window.addEventListener('keydown', onSkip, { passive: true });
    window.addEventListener('wheel', onSkip, { passive: true });
    window.addEventListener('touchstart', onSkip, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    Promise.all([
      document.fonts.load('13px "Geist Mono Variable"'),
      document.fonts.load('13px "Geist Mono"'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (destroyed) return;
        buildHelix();
        rafId = window.requestAnimationFrame(tick);
      });

    return () => {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('pointerdown', onSkip);
      window.removeEventListener('keydown', onSkip);
      window.removeEventListener('wheel', onSkip);
      window.removeEventListener('touchstart', onSkip);
      window.removeEventListener('resize', onResize);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#FEF1D0',
        zIndex: 1000,
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
