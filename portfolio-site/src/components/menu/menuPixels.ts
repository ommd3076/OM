import { buildRowKolam, type KolamRowMetrics } from './menuKolam';

const PIXELS_PER_ROW = 2400;
const ROW_COUNT = 3;
const TOTAL_PIXELS = PIXELS_PER_ROW * ROW_COUNT;

const ROW_PHASES = [0.0, 1.7, 3.1, 4.4] as const;
const ROW_TRAVEL_MS = [1100, 1250, 1000, 1350] as const;
const TRAVEL_STAGGER_MS = 140;
const LOOP_START_BASE_MS = 640;
const LOOP_STAGGER_MS = 80;
const LOOP_FADE_MS = 400;
const ENTRANCE_MS = 500;

/** Deterministic seeded PRNG (Mulberry32). */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Exact cubic-bezier(0.22, 1, 0.36, 1) easing without per-frame allocations.
 */
function easeMenu(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  // Solve x(t) = 3(1-t)^2 t (0.22) + 3(1-t) t^2 (0.36) + t^3 with 4 Newton steps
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
  // y(t): p1y = 1, p2y = 1 => 3(1-t)^2 t + 3(1-t) t^2 + t^3
  const u = 1 - t;
  return 3 * u * u * t + 3 * u * t * t + t * t * t;
}

export interface RowGlyphPaintInfo {
  readonly word: string;
  readonly fontSizePx: number;
  readonly baselineOffsetFromCenter: number;
  readonly spreadDx: readonly number[];
  readonly letterLefts: readonly number[];
  readonly rowCenterY: number;
  readonly bandHeight: number;
  readonly wordCenterX: number;
  readonly spreadWidth: number;
}

export class MenuPixelEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;

  private enabled = true;
  private reducedMotion = false;
  private entranceStartMs = -1;
  private rafId: number | null = null;
  private hidden = false;
  private resizeTimer: number | null = null;

  // Per-row hover transition state (fixed 4-element arrays, zero GC)
  private rowHovered = new Uint8Array(ROW_COUNT);
  private rowHoverStartMs = new Float64Array(ROW_COUNT);
  private rowFromProgress = new Float32Array(ROW_COUNT);
  private rowCurrentProgress = new Float32Array(ROW_COUNT);
  private rowTransitioning = new Uint8Array(ROW_COUNT);

  // Pre-allocated pixel buffers (4800 pixels total, zero per-frame allocations)
  private rowIdx = new Uint8Array(TOTAL_PIXELS);
  private homeSize = new Uint8Array(TOTAL_PIXELS);
  private targetSize = new Uint8Array(TOTAL_PIXELS);
  private isDot = new Uint8Array(TOTAL_PIXELS);
  private loopGroup = new Uint8Array(TOTAL_PIXELS);

  private initX = new Float32Array(TOTAL_PIXELS);
  private initY = new Float32Array(TOTAL_PIXELS);
  private initAlpha = new Float32Array(TOTAL_PIXELS);

  private homeX = new Float32Array(TOTAL_PIXELS);
  private homeBaseY = new Float32Array(TOTAL_PIXELS);
  private homeJitterY = new Float32Array(TOTAL_PIXELS);
  private targetX = new Float32Array(TOTAL_PIXELS);
  private targetY = new Float32Array(TOTAL_PIXELS);

  private baseAlpha = new Float32Array(TOTAL_PIXELS);
  private targetAlpha = new Float32Array(TOTAL_PIXELS);
  private order = new Float32Array(TOTAL_PIXELS);

  private metricsList: KolamRowMetrics[] = [];
  private glyphList: RowGlyphPaintInfo[] = [];

  public lastFrameMs = 0;

  constructor(
    canvas: HTMLCanvasElement,
    options: { enabled: boolean; reducedMotion: boolean; playEntrance: boolean },
  ) {
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) {
      throw new Error('2D canvas context unavailable');
    }
    this.canvas = canvas;
    this.ctx = ctx;
    this.enabled = options.enabled;
    this.reducedMotion = options.reducedMotion;
    this.entranceStartMs =
      options.playEntrance && !options.reducedMotion ? performance.now() : -1;

    this.initStaticSeeds();
    this.resizeCanvas();

    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('resize', this.onResize);

    if (this.enabled && !this.reducedMotion) {
      this.startLoop();
    }
  }

  private initStaticSeeds(): void {
    const rng = createRng(0x9e3779b9);
    for (let i = 0; i < TOTAL_PIXELS; i++) {
      const r = Math.floor(i / PIXELS_PER_ROW);
      this.rowIdx[i] = r;
      this.homeSize[i] = rng() < 0.7 ? 1 : 2;
      this.targetSize[i] = this.homeSize[i];
      this.baseAlpha[i] = 0.4 + rng() * 0.35; // 0.40..0.75
      this.homeJitterY[i] = (rng() - 0.5) * 3.0;
      this.initAlpha[i] = 0.2 + rng() * 0.45;
      this.initX[i] = rng();
      this.initY[i] = rng();
    }
  }

  private resizeCanvas(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private onResize = (): void => {
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
    }
    this.resizeTimer = window.setTimeout(() => {
      this.resizeTimer = null;
      this.resizeCanvas();
      if (this.metricsList.length === ROW_COUNT) {
        this.rebuildGeometry();
        if (this.reducedMotion && this.enabled) {
          this.renderFrame(performance.now());
        }
      }
    }, 150);
  };

  private onVisibilityChange = (): void => {
    this.hidden = document.hidden;
    if (this.hidden) {
      this.stopLoop();
    } else if (this.enabled && !this.reducedMotion) {
      this.startLoop();
    }
  };

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopLoop();
      this.ctx.clearRect(0, 0, this.width, this.height);
    } else if (this.reducedMotion) {
      this.renderFrame(performance.now());
    } else if (!this.hidden) {
      this.startLoop();
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      this.entranceStartMs = -1;
      this.stopLoop();
      if (this.enabled) {
        this.renderFrame(performance.now());
      }
    } else if (this.enabled && !this.hidden) {
      this.startLoop();
    }
  }

  public setRowHover(rowIndex: number, hovered: boolean): void {
    if (rowIndex < 0 || rowIndex >= ROW_COUNT) return;
    const next = hovered ? 1 : 0;
    if (this.rowHovered[rowIndex] === next) return;

    this.rowHovered[rowIndex] = next;
    if (this.reducedMotion) {
      this.rowFromProgress[rowIndex] = next;
      this.rowCurrentProgress[rowIndex] = next;
      this.rowTransitioning[rowIndex] = 0;
      if (this.enabled) {
        this.renderFrame(performance.now());
      }
      return;
    }

    this.rowFromProgress[rowIndex] = this.rowCurrentProgress[rowIndex];
    this.rowHoverStartMs[rowIndex] = performance.now();
    this.rowTransitioning[rowIndex] = 1;
  }

  public updateMetrics(
    metrics: readonly KolamRowMetrics[],
    glyphs: readonly RowGlyphPaintInfo[],
  ): void {
    this.metricsList = [...metrics];
    this.glyphList = [...glyphs];
    this.rebuildGeometry();
    if (this.enabled) {
      this.renderFrame(performance.now());
    }
  }

  private buildRowGlyphHitMask(
    glyph: RowGlyphPaintInfo,
    spread: boolean,
  ): {
    data: Uint8ClampedArray;
    w: number;
    h: number;
    left: number;
    top: number;
  } | null {
    const padX = 60;
    const boxW = Math.ceil(glyph.spreadWidth + padX * 2);
    const boxH = Math.max(80, Math.ceil(glyph.fontSizePx * 1.3));
    if (boxW <= 0 || boxH <= 0) return null;

    const off = document.createElement('canvas');
    off.width = boxW;
    off.height = boxH;
    const octx = off.getContext('2d');
    if (!octx) return null;

    const originLeft = glyph.wordCenterX - boxW * 0.5;
    const originTop = glyph.rowCenterY - boxH * 0.5;

    octx.fillStyle = '#ffffff';
    octx.font = `400 ${glyph.fontSizePx}px "Instrument Serif", Georgia, serif`;
    octx.textBaseline = 'alphabetic';
    octx.textAlign = 'left';

    const baselineY = boxH * 0.5 + glyph.baselineOffsetFromCenter;
    for (let i = 0; i < glyph.word.length; i++) {
      const ch = glyph.word[i];
      const dx = spread ? glyph.spreadDx[i] : 0;
      const drawX = glyph.letterLefts[i] + dx - originLeft;
      octx.fillText(ch, drawX, baselineY);
    }

    const img = octx.getImageData(0, 0, boxW, boxH);
    off.width = 0;
    off.height = 0;
    return {
      data: img.data,
      w: boxW,
      h: boxH,
      left: originLeft,
      top: originTop,
    };
  }

  private isNearGlyph(
    mask: ReturnType<MenuPixelEngine['buildRowGlyphHitMask']>,
    x: number,
    y: number,
  ): boolean {
    if (!mask) return false;
    const lx = Math.round(x - mask.left);
    const ly = Math.round(y - mask.top);
    if (lx < 1 || ly < 1 || lx >= mask.w - 1 || ly >= mask.h - 1) return false;
    const data = mask.data;
    const w = mask.w;
    for (let dy = -1; dy <= 1; dy++) {
      const rowOff = (ly + dy) * w;
      for (let dx = -1; dx <= 1; dx++) {
        if (data[(rowOff + (lx + dx)) * 4 + 3] > 36) {
          return true;
        }
      }
    }
    return false;
  }

  private rebuildGeometry(): void {
    const rng = createRng(0x517cc1b7);

    for (let r = 0; r < ROW_COUNT; r++) {
      const m = this.metricsList[r];
      const g = this.glyphList[r];
      if (!m || !g) continue;

      // 1. Resting 3-strand thread across restingWidth + 48px on each side
      const halfThread = m.restWidth * 0.5 + 48;
      const xMin = m.wordCenterX - halfThread;
      const xMax = m.wordCenterX + halfThread;
      const span = Math.max(8, xMax - xMin);
      const stepCount = Math.max(6, Math.floor(span / 3));

      const strandPointsX: number[] = [];
      const strandPointsY: number[] = [];
      const strandOffsets = [-4, 0, 4];

      for (let s = 0; s < 3; s++) {
        const baseOff = strandOffsets[s];
        for (let k = 0; k <= stepCount; k++) {
          const sx = xMin + (k / stepCount) * span;
          const crossWave = Math.sin(sx * 0.015 + s * 2.1) * 1.8;
          const sy = m.rowCenterY + baseOff + crossWave;
          strandPointsX.push(sx);
          strandPointsY.push(sy);
        }
      }

      // 2. Kolam targets from pure geometry builder
      const kolam = buildRowKolam(m);
      const restMask = this.buildRowGlyphHitMask(g, false);
      const spreadMask = this.buildRowGlyphHitMask(g, true);

      const baseIdx = r * PIXELS_PER_ROW;
      const strandLen = strandPointsX.length;

      for (let local = 0; local < PIXELS_PER_ROW; local++) {
        const i = baseIdx + local;
        if (local < strandLen) {
          const hx = strandPointsX[local] + (rng() - 0.5) * 0.6;
          const hy = strandPointsY[local];
          const jitter = (rng() - 0.5) * 2.4;
          this.homeX[i] = hx;
          this.homeBaseY[i] = hy;
          this.homeJitterY[i] = jitter;
          const overRest = this.isNearGlyph(restMask, hx, hy + jitter);
          this.baseAlpha[i] = overRest ? 0.3 : 0.4 + rng() * 0.35;
        } else {
          // Surplus pixels stack cleanly on primary strand positions with 0 rest alpha
          // so rest threads stay crisp at 0.40-0.75 and surplus pixels fade in smoothly on hover
          const pIdx = baseIdx + (local % strandLen);
          this.homeX[i] = this.homeX[pIdx];
          this.homeBaseY[i] = this.homeBaseY[pIdx];
          this.homeJitterY[i] = this.homeJitterY[pIdx];
          this.baseAlpha[i] = 0;
        }

        // Map pixel to kolam coordinate (1:1 without overpainting when kolam.count <= PIXELS_PER_ROW)
        const isSurplusKolam =
          kolam.count <= PIXELS_PER_ROW && local >= kolam.count;
        const kIdx =
          kolam.count <= PIXELS_PER_ROW
            ? local % Math.max(1, kolam.count)
            : Math.floor((local / PIXELS_PER_ROW) * kolam.count);
        const kOff = Math.min(kolam.count - 1, kIdx) * 5;
        const tx = kolam.data[kOff];
        const ty = kolam.data[kOff + 1];
        const dot = kolam.data[kOff + 2];
        const lg = kolam.data[kOff + 3];
        const ord = kolam.data[kOff + 4];

        this.targetX[i] = tx;
        this.targetY[i] = ty;
        this.isDot[i] = dot;
        this.loopGroup[i] = lg;
        this.order[i] = ord;
        this.targetSize[i] = dot ? 2 : 1;

        if (isSurplusKolam) {
          this.targetAlpha[i] = 0;
        } else if (this.isNearGlyph(spreadMask, tx, ty)) {
          this.targetAlpha[i] = 0.3;
        } else if (dot) {
          this.targetAlpha[i] = 0.95;
        } else {
          this.targetAlpha[i] = 0.55 + rng() * 0.1;
        }
      }
    }
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    this.rafId = window.requestAnimationFrame(this.tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number): void => {
    this.rafId = null;
    if (!this.enabled || this.hidden || this.reducedMotion) return;

    this.renderFrame(now);
    this.rafId = window.requestAnimationFrame(this.tick);
  };

  private renderFrame(now: number): void {
    const t0 = performance.now();
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);

    if (!this.enabled) return;

    // Entrance condensation progress (0..500 ms -> fade into thread / black)
    let entT = 1;
    if (this.entranceStartMs >= 0) {
      entT = (now - this.entranceStartMs) / ENTRANCE_MS;
      if (entT >= 1) {
        entT = 1;
        this.entranceStartMs = -1;
      }
    }
    const entEase = easeMenu(entT);

    const breatheAmp = this.reducedMotion
      ? 1.25
      : 1.25 + 0.6 * Math.sin((now * 2 * Math.PI) / 18000);

    // Precompute row-level hover elapsed times
    for (let r = 0; r < ROW_COUNT; r++) {
      if (this.rowTransitioning[r]) {
        const dur = ROW_TRAVEL_MS[r] + TRAVEL_STAGGER_MS;
        const raw = (now - this.rowHoverStartMs[r]) / dur;
        if (raw >= 1) {
          this.rowCurrentProgress[r] = this.rowHovered[r];
          this.rowTransitioning[r] = 0;
        }
      }
    }

    ctx.fillStyle = '#ffffff';

    for (let i = 0; i < TOTAL_PIXELS; i++) {
      const r = this.rowIdx[i];
      const hx = this.homeX[i];
      const hy =
        this.homeBaseY[i] +
        breatheAmp * Math.sin(hx * 0.021 + ROW_PHASES[r]) +
        this.homeJitterY[i];

      let drawX = hx;
      let drawY = hy;
      let alpha = this.baseAlpha[i];
      let size = this.homeSize[i];

      if (entT < 1) {
        // 0-500ms entrance: screen-wide scattered pixels condense smoothly into resting threads
        const sx = this.initX[i] * w;
        const sy = this.initY[i] * h;
        drawX = sx + (hx - sx) * entEase;
        drawY = sy + (hy - sy) * entEase;
        alpha = this.initAlpha[i] + (this.baseAlpha[i] - this.initAlpha[i]) * entEase;
      } else {
        // Compute per-pixel travel interpolation p in [0, 1]
        let p = this.rowHovered[r];
        if (!this.reducedMotion && this.rowTransitioning[r]) {
          const hovered = this.rowHovered[r] === 1;
          const elapsed = now - this.rowHoverStartMs[r];
          const dur = ROW_TRAVEL_MS[r];
          const ord = this.order[i];
          const delay = (hovered ? ord : 1 - ord) * TRAVEL_STAGGER_MS;
          const localRaw = (elapsed - delay) / dur;
          const localEased = easeMenu(localRaw);
          const fromP = this.rowFromProgress[r];
          const toP = hovered ? 1 : 0;
          p = fromP + (toP - fromP) * localEased;
          // Track approximate row progress for quick mid-flight reversals
          if (i % PIXELS_PER_ROW === Math.floor(PIXELS_PER_ROW * 0.5)) {
            this.rowCurrentProgress[r] = p;
          }
        } else if (!this.reducedMotion) {
          this.rowCurrentProgress[r] = p;
        }

        if (p > 0.001) {
          const tx = this.targetX[i];
          const ty = this.targetY[i];
          drawX = hx + (tx - hx) * p;
          drawY = hy + (ty - hy) * p;
          size = p > 0.5 ? this.targetSize[i] : this.homeSize[i];

          // Progressive loop draw on hover:
          // Dots (loopGroup 0) stay visible as they arrive;
          // Loop strands (loopGroup >= 1) ramp alpha 0 -> targetAlpha over 400ms after arrival
          const lg = this.loopGroup[i];
          if (this.reducedMotion || lg === 0 || this.rowHovered[r] === 0) {
            alpha = this.baseAlpha[i] + (this.targetAlpha[i] - this.baseAlpha[i]) * p;
          } else {
            const elapsed = now - this.rowHoverStartMs[r];
            const loopStart = LOOP_START_BASE_MS + (lg - 1) * LOOP_STAGGER_MS;
            const reveal = Math.max(0, Math.min(1, (elapsed - loopStart) / LOOP_FADE_MS));
            // Smoothly fade down base thread during travel and ramp up loop target
            const travelFade = Math.max(0, 1 - p * 1.4) * this.baseAlpha[i];
            alpha = Math.max(travelFade, this.targetAlpha[i] * reveal);
          }
        }
      }

      if (alpha <= 0.01) continue;
      if (alpha > 0.95) alpha = 0.95;

      ctx.globalAlpha = alpha;
      ctx.fillRect(Math.round(drawX), Math.round(drawY), size, size);
    }

    ctx.globalAlpha = 1;
    this.lastFrameMs = performance.now() - t0;
  }

  public destroy(): void {
    this.stopLoop();
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = null;
    }
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('resize', this.onResize);
  }
}
