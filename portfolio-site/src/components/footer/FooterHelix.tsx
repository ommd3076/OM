import { useEffect, useRef } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

const HELIX_LABELS = new Set(['LinkedIn', 'GitHub', 'Email']);
const SEPARATOR = '  \u2731  ';
const RADIUS = 90;
const PITCH = 36;
const PITCH_PER_RAD = PITCH / (2 * Math.PI);
const TURNS = 3;
const ROTATION_SPEED = 0.3; // rad/s
const HIGHLIGHT_RATIO = 0.12;

const COLOR_ULTRAMARINE = '#1C1C8C';
const COLOR_INK = '#0E0E2C';
const COLOR_ORANGE = '#F5A623';
const COLOR_DARK_BASE = '#E8E6F0';
const COLOR_DARK_BLUE = '#3D7BFF';

export type HelixPalette = 'cream' | 'dark';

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
  canvases: [HTMLCanvasElement, HTMLCanvasElement]; // 0: ultramarine, 1: ink
  metrics: GlyphMetric[];
  charToIdx: Map<string, number>;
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
  palette: HelixPalette,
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

  const baseColor = palette === 'dark' ? COLOR_DARK_BASE : COLOR_ULTRAMARINE;
  const colors = [baseColor, COLOR_INK] as const;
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
  }) as [HTMLCanvasElement, HTMLCanvasElement];

  return { canvases, metrics, charToIdx };
}

function fillHighlights(out: Uint8Array, seeded: boolean, isDark: boolean): void {
  out.fill(0);
  if (out.length === 0) return;

  if (seeded) {
    let seed = 4242;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < out.length; i++) {
      if (nextRand() < HIGHLIGHT_RATIO) {
        out[i] = isDark ? (i % 2 === 0 ? 1 : 2) : 1;
      }
    }
    return;
  }

  for (let i = 0; i < out.length; i++) {
    if (Math.random() < HIGHLIGHT_RATIO) {
      out[i] = isDark ? (Math.random() < 0.5 ? 1 : 2) : 1;
    }
  }
}

export default function FooterHelix({ palette = 'cream' }: { palette?: HelixPalette }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const isDark = palette === 'dark';
    const backAlpha = isDark ? 0.35 : 0.25;
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const words = PORTFOLIO_DATA.identity.footerProfileLinks
      .filter((l) => HELIX_LABELS.has(l.label))
      .map((l) => l.label);
    const orderedWords = ['LinkedIn', 'GitHub', 'Email'].filter((w) => words.includes(w));
    const streamTokens = buildStreamTokens(orderedWords);

    const uniqueCharSet = new Set<string>();
    for (let i = 0; i < streamTokens.length; i++) {
      for (const ch of streamTokens[i].text) {
        if (ch !== ' ') uniqueCharSet.add(ch);
      }
    }
    const uniqueChars = Array.from(uniqueCharSet);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = reducedMotionQuery.matches;

    let cssW = 200;
    let cssH = 160;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fontSize = 11;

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

    let wordHighlights = new Uint8Array(0);

    let isIntersecting = true;
    let isVisible = document.visibilityState === 'visible';
    let rafId: number | null = null;
    let lastTs: number | null = null;
    let elapsed = 0;
    let frameCount = 0;
    let destroyed = false;

    const buildHelix = () => {
      const rect = container.getBoundingClientRect();
      cssW = Math.max(160, Math.round(rect.width) || 200);
      cssH = Math.max(140, Math.round(rect.height) || 160);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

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

      const dsPerRad = Math.sqrt(RADIUS * RADIUS + PITCH_PER_RAD * PITCH_PER_RAD);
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

        // Whole words only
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

      wordHighlights = new Uint8Array(nextWordId);
      fillHighlights(wordHighlights, isReduced, isDark);
    };

    const drawFrame = (t: number) => {
      if (!atlasSet) return;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cx = cssW * 0.5;
      const cy = cssH * 0.5;
      const D = 3 * RADIUS;
      const angle = isReduced ? 0 : ROTATION_SPEED * t;

      for (let i = 0; i < glyphCount; i++) {
        const phi = gTheta[i] + angle;
        const y = gY[i];
        const cosP = Math.cos(phi);
        const sinP = Math.sin(phi);

        const x = RADIUS * cosP;
        const z = RADIUS * sinP;

        const tx = -RADIUS * sinP;
        const tz = RADIUS * cosP;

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

      // Pass 1: back half (z < 0)
      ctx.globalAlpha = backAlpha;
      for (let i = 0; i < glyphCount; i++) {
        if (pZ[i] >= 0) continue;
        const m11 = pM11[i];
        const m12 = pM12[i];
        ctx.setTransform(m11, m12, -m12, m11, pSX[i], pSY[i]);

        const wid = gWordId[i];
        const hl = wid >= 0 ? wordHighlights[wid] : 0;
        const m = metrics[gAtlasIdx[i]];

        if (hl > 0) {
          const adv = gAdvance[i];
          ctx.fillStyle = hl === 2 ? COLOR_DARK_BLUE : COLOR_ORANGE;
          ctx.fillRect(-adv * 0.5, -hlHalfH, adv, hlH);
          ctx.drawImage(
            canvases[hl === 2 ? 0 : 1],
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
        if (pZ[i] < 0) continue;
        const m11 = pM11[i];
        const m12 = pM12[i];
        ctx.setTransform(m11, m12, -m12, m11, pSX[i], pSY[i]);

        const wid = gWordId[i];
        const hl = wid >= 0 ? wordHighlights[wid] : 0;
        const m = metrics[gAtlasIdx[i]];

        if (hl > 0) {
          const adv = gAdvance[i];
          ctx.fillStyle = hl === 2 ? COLOR_DARK_BLUE : COLOR_ORANGE;
          ctx.fillRect(-adv * 0.5, -hlHalfH, adv, hlH);
          ctx.drawImage(
            canvases[hl === 2 ? 0 : 1],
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
      if (destroyed || isReduced || !isIntersecting || !isVisible) {
        rafId = null;
        lastTs = null;
        return;
      }
      if (lastTs === null) lastTs = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      elapsed += dt;

      frameCount++;
      if (frameCount % 2 === 0) {
        fillHighlights(wordHighlights, false, isDark);
      }

      drawFrame(elapsed);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (destroyed) return;
      if (isReduced) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        drawFrame(0);
        return;
      }

      if (isIntersecting && isVisible) {
        if (rafId === null) {
          lastTs = null;
          rafId = window.requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        lastTs = null;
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
      buildHelix();
      if (isReduced) {
        drawFrame(0);
      }
    });
    ro.observe(container);

    const onVisibility = () => {
      isVisible = document.visibilityState === 'visible';
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onReducedChange = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
      fillHighlights(wordHighlights, isReduced, isDark);
      syncLoop();
    };
    reducedMotionQuery.addEventListener('change', onReducedChange);

    Promise.all([
      document.fonts.load('11px "Geist Mono Variable"'),
      document.fonts.load('11px "Geist Mono"'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (destroyed) return;
        buildHelix();
        syncLoop();
      });

    return () => {
      destroyed = true;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMotionQuery.removeEventListener('change', onReducedChange);
    };
  }, [palette]);

  return (
    <div ref={containerRef} className="footer-helix-wrap">
      <canvas ref={canvasRef} className="footer-helix-canvas" aria-hidden="true" />
    </div>
  );
}
