// Dynamic pixel-square engine behind HOME, WORK, ABOUT on /menu.
// Preallocated typed arrays, strict live keep-out culling, zero per-frame allocations.

export interface SpreadLetterBox {
  readonly left: number;
  readonly right: number;
  readonly inkLeft: number;
  readonly inkRight: number;
  readonly top: number;
  readonly bottom: number;
  readonly centerX: number;
}

export interface KolamRowMetrics {
  readonly rowIndex: 0 | 1 | 2;
  readonly rowCenterY: number;
  readonly bandHeight: number;
  readonly wordCenterX: number;
  readonly restWidth: number;
  readonly spreadWidth: number;
  readonly letterBoxes: readonly SpreadLetterBox[];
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

const ROW_COUNT = 3;
const MAX_LANES_PER_SIDE = 10;
const BASE_LANES_DESKTOP = 6;
const BASE_LANES_MOBILE = 3;
const MAX_LANES_MOBILE = 5;
const TRAIL_LEN = 4; // 1 lead + 3 trailing squares
const PACKETS_PER_LANE = 3;
const STREAM_SQUARES_PER_ROW_SIDE = MAX_LANES_PER_SIDE * PACKETS_PER_LANE * TRAIL_LEN;
const LATTICE_PER_ROW_SIDE = 25; // 1-3-5-7-5-3-1 / 7-row diamond lattice on each side
const SQUARES_PER_ROW = (STREAM_SQUARES_PER_ROW_SIDE + LATTICE_PER_ROW_SIDE) * 2;
const TOTAL_SQUARES = ROW_COUNT * SQUARES_PER_ROW;

const ENTRANCE_MS = 640;
const HOVER_EASE_MS = 450;
const BURST_MS = 320;
const BEAT_MS = 320;
const POINTER_RADIUS_PX = 110;
const SPRING_STIFFNESS = 440; // Critically damped ~300ms
const SPRING_DAMPING = 2 * Math.sqrt(SPRING_STIFFNESS);
const TRANSITION_REFRESH_MS = 1150;

// Staggered lane speeds across 90-180 px/s so neighbouring lanes visibly overtake
const LANE_SPEEDS = [94, 172, 118, 156, 102, 180, 134, 148, 108, 164];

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

/** Exact cubic-bezier(0.22, 1, 0.36, 1) easing without per-frame allocations. */
function easeMenu(x: number): number {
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

export class MenuPixelEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width = 0;
  private height = 0;
  private dpr = 1;

  private enabled = true;
  private reducedMotion = false;
  private entranceStartMs = -1;
  private mountMs = 0;
  private lastTickMs = 0;
  private rafId: number | null = null;
  private hidden = false;
  private resizeTimer: number | null = null;

  // Pointer repulsion state (listened on window)
  private pointerX = -9999;
  private pointerY = -9999;
  private pointerActive = false;

  // Per-row hover & burst state (zero per-frame allocations)
  private rowHovered = new Uint8Array(ROW_COUNT);
  private rowHoverStartMs = new Float64Array(ROW_COUNT);
  private rowFromProgress = new Float32Array(ROW_COUNT);
  private rowCurrentProgress = new Float32Array(ROW_COUNT);
  private rowTransitioning = new Uint8Array(ROW_COUNT);
  private rowLastTriggerMs = new Float64Array(ROW_COUNT);
  private burstRow = -1;
  private burstStartMs = -1;

  // Free x-range (respecting window edges + 56px and side labels + 12px)
  private freeXLeft = 56;
  private freeXRight = 1000;

  // Cached DOM references per row for live keep-out tracking during transitions
  private rowWordEls: Array<HTMLElement | null> = [null, null, null];
  private rowNumEls: Array<HTMLElement | null> = [null, null, null];
  private rowLetterEls: Array<HTMLElement[]> = [[], [], []];

  // Keep-out boxes [left, top, right, bottom] and band bounds [top, bottom] per row
  private keepOutLeft = new Float32Array(ROW_COUNT);
  private keepOutTop = new Float32Array(ROW_COUNT);
  private keepOutRight = new Float32Array(ROW_COUNT);
  private keepOutBottom = new Float32Array(ROW_COUNT);
  private bandTop = new Float32Array(ROW_COUNT);
  private bandBottom = new Float32Array(ROW_COUNT);

  // Per-row, per-lane stream state
  private lanePhase = new Float32Array(ROW_COUNT * MAX_LANES_PER_SIDE);
  private laneSpeed = new Float32Array(ROW_COUNT * MAX_LANES_PER_SIDE); // px/s
  private laneY = new Float32Array(ROW_COUNT * MAX_LANES_PER_SIDE);
  private laneSlideDir = new Int8Array(ROW_COUNT * MAX_LANES_PER_SIDE);
  private laneExtra = new Uint8Array(ROW_COUNT * MAX_LANES_PER_SIDE);

  // Pre-allocated typed arrays for all squares
  private sqRow = new Uint8Array(TOTAL_SQUARES);
  private sqSide = new Uint8Array(TOTAL_SQUARES); // 0 = left, 1 = right
  private sqKind = new Uint8Array(TOTAL_SQUARES); // 0 = stream, 1 = diamond lattice
  private sqLane = new Uint8Array(TOTAL_SQUARES);
  private sqPacket = new Uint8Array(TOTAL_SQUARES);
  private sqTrailIdx = new Uint8Array(TOTAL_SQUARES); // 0 = lead, 1..3 = trail
  private sqSize = new Uint8Array(TOTAL_SQUARES); // 3, 5, 8
  private sqBaseAlpha = new Float32Array(TOTAL_SQUARES);
  private sqOffsetFrac = new Float32Array(TOTAL_SQUARES); // lattice local x in [0, 1], y in [-1, 1]
  private sqLatY = new Float32Array(TOTAL_SQUARES);
  private sqDispX = new Float32Array(TOTAL_SQUARES);
  private sqDispY = new Float32Array(TOTAL_SQUARES);
  private sqVelX = new Float32Array(TOTAL_SQUARES);
  private sqVelY = new Float32Array(TOTAL_SQUARES);

  private metricsList: KolamRowMetrics[] = [];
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
    this.mountMs = performance.now();

    this.initStaticSquares();
    this.resizeCanvas();
    this.cacheRowDomElements();
    this.rebuildLanesAndKeepOut();

    document.addEventListener('visibilitychange', this.onVisibilityChange);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerleave', this.onPointerLeave);
    window.addEventListener('blur', this.onPointerLeave);

    if (this.enabled && !this.reducedMotion) {
      this.startLoop();
    }
  }

  private initStaticSquares(): void {
    const rng = createRng(0x9e3779b9);

    const pickTier = (isMobile: boolean): { size: number; alpha: number } => {
      const r = rng();
      if (isMobile) {
        return r < 0.65 ? { size: 4, alpha: 0.55 } : { size: 6, alpha: 0.8 };
      }
      if (r < 0.6) return { size: 5, alpha: 0.55 };
      if (r < 0.9) return { size: 7, alpha: 0.8 };
      return { size: 11, alpha: 1.0 };
    };

    const isMobileInit = typeof window !== 'undefined' && window.innerWidth < 500;
    const baseLanesInit = isMobileInit ? BASE_LANES_MOBILE : BASE_LANES_DESKTOP;

    // 7-row symmetric diamond lattice offsets (1-3-5-7-5-3-1 = 25 points)
    const diamondCoords: Array<readonly [number, number]> = [];
    for (let ry = -3; ry <= 3; ry++) {
      const halfCols = 3 - Math.abs(ry);
      for (let rx = -halfCols; rx <= halfCols; rx++) {
        diamondCoords.push([rx / 3, ry / 3]);
      }
    }

    for (let r = 0; r < ROW_COUNT; r++) {
      for (let l = 0; l < MAX_LANES_PER_SIDE; l++) {
        const lIdx = r * MAX_LANES_PER_SIDE + l;
        const speedOffset = (rng() - 0.5) * 6;
        this.laneSpeed[lIdx] = Math.max(
          90,
          Math.min(180, LANE_SPEEDS[l % LANE_SPEEDS.length] + speedOffset),
        );
        this.laneSlideDir[lIdx] = l % 2 === 0 ? -1 : 1;
        this.laneExtra[lIdx] = l >= baseLanesInit ? 1 : 0;
      }

      const rowBase = r * SQUARES_PER_ROW;
      let cursor = 0;

      for (let side = 0; side < 2; side++) {
        // Stream packets per lane
        for (let l = 0; l < MAX_LANES_PER_SIDE; l++) {
          for (let pkt = 0; pkt < PACKETS_PER_LANE; pkt++) {
            for (let tr = 0; tr < TRAIL_LEN; tr++) {
              const i = rowBase + cursor++;
              const tier = pickTier(isMobileInit);
              this.sqRow[i] = r;
              this.sqSide[i] = side;
              this.sqKind[i] = 0;
              this.sqLane[i] = l;
              this.sqPacket[i] = pkt;
              this.sqTrailIdx[i] = tr;
              const minTrail = isMobileInit ? 3 : 4;
              const trailScale = tr === 0 ? 1 : tr === 1 ? 0.74 : tr === 2 ? 0.58 : 0.45;
              this.sqSize[i] =
                tr === 0 ? tier.size : Math.max(minTrail, Math.round(tier.size * trailScale));
              const trailMul = tr === 0 ? 1 : tr === 1 ? 0.78 : tr === 2 ? 0.58 : 0.42;
              this.sqBaseAlpha[i] = Math.max(0.3, tier.alpha * trailMul);
            }
          }
        }

        // Diamond lattice squares for hover/focus (larger & brighter)
        for (let k = 0; k < LATTICE_PER_ROW_SIDE; k++) {
          const i = rowBase + cursor++;
          const [dxNorm, dyNorm] = diamondCoords[k % diamondCoords.length];
          const tier = pickTier(isMobileInit);
          const distFromCenter = Math.hypot(dxNorm, dyNorm);
          this.sqRow[i] = r;
          this.sqSide[i] = side;
          this.sqKind[i] = 1;
          this.sqLane[i] = k % MAX_LANES_PER_SIDE;
          this.sqSize[i] =
            distFromCenter < 0.45
              ? isMobileInit
                ? 8
                : 13
              : Math.max(isMobileInit ? 5 : 7, tier.size);
          this.sqBaseAlpha[i] = distFromCenter < 0.45 ? 1.0 : Math.max(0.75, tier.alpha);
          this.sqOffsetFrac[i] = (dxNorm + 1) * 0.5; // 0..1 outward from keep-out edge
          this.sqLatY[i] = dyNorm; // -1..1 within band
        }
      }
    }
  }

  private reassignSquareTiersForViewport(): void {
    const isMobile = this.width < 500;
    const rng = createRng(0x517cc1b7 ^ (isMobile ? 1 : 2));
    for (let i = 0; i < TOTAL_SQUARES; i++) {
      const r = rng();
      let size: number;
      let alpha: number;
      if (isMobile) {
        if (r < 0.65) {
          size = 4;
          alpha = 0.55;
        } else {
          size = 6;
          alpha = 0.8;
        }
      } else if (r < 0.6) {
        size = 5;
        alpha = 0.55;
      } else if (r < 0.9) {
        size = 7;
        alpha = 0.8;
      } else {
        size = 11;
        alpha = 1.0;
      }

      if (this.sqKind[i] === 0) {
        const tr = this.sqTrailIdx[i];
        const minTrail = isMobile ? 3 : 4;
        const trailScale = tr === 0 ? 1 : tr === 1 ? 0.74 : tr === 2 ? 0.58 : 0.45;
        this.sqSize[i] =
          tr === 0 ? size : Math.max(minTrail, Math.round(size * trailScale));
        const trailMul = tr === 0 ? 1 : tr === 1 ? 0.78 : tr === 2 ? 0.58 : 0.42;
        this.sqBaseAlpha[i] = Math.max(0.3, alpha * trailMul);
      } else {
        const distFromCenter = Math.hypot(this.sqOffsetFrac[i] * 2 - 1, this.sqLatY[i]);
        this.sqSize[i] =
          distFromCenter < 0.45
            ? isMobile
              ? 8
              : 13
            : Math.max(isMobile ? 5 : 7, size);
        this.sqBaseAlpha[i] = distFromCenter < 0.45 ? 1.0 : Math.max(0.75, alpha);
      }
    }
  }

  private resizeCanvas(): void {
    const prevMobile = this.width > 0 && this.width < 500;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.max(1, Math.round(this.width * this.dpr));
    this.canvas.height = Math.max(1, Math.round(this.height * this.dpr));
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);

    const nowMobile = this.width < 500;
    if (prevMobile !== nowMobile) {
      this.reassignSquareTiersForViewport();
    }
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (this.reducedMotion || e.pointerType === 'touch') return;
    this.pointerX = e.clientX;
    this.pointerY = e.clientY;
    this.pointerActive = true;
  };

  private onPointerLeave = (): void => {
    this.pointerActive = false;
  };

  private onResize = (): void => {
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
    }
    this.resizeTimer = window.setTimeout(() => {
      this.resizeTimer = null;
      this.resizeCanvas();
      this.cacheRowDomElements();
      this.rebuildLanesAndKeepOut();
      if (this.reducedMotion && this.enabled) {
        this.renderFrame(performance.now());
      }
    }, 120);
  };

  private onVisibilityChange = (): void => {
    this.hidden = document.hidden;
    if (this.hidden) {
      this.stopLoop();
    } else if (this.enabled && !this.reducedMotion) {
      this.lastTickMs = performance.now();
      this.startLoop();
    }
  };

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopLoop();
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    } else if (this.reducedMotion) {
      this.renderFrame(performance.now());
    } else if (!this.hidden) {
      this.lastTickMs = performance.now();
      this.startLoop();
    }
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (reduced) {
      this.entranceStartMs = -1;
      this.burstRow = -1;
      this.pointerActive = false;
      this.sqDispX.fill(0);
      this.sqDispY.fill(0);
      this.sqVelX.fill(0);
      this.sqVelY.fill(0);
      this.stopLoop();
      if (this.enabled) {
        this.renderFrame(performance.now());
      }
    } else if (this.enabled && !this.hidden) {
      this.lastTickMs = performance.now();
      this.startLoop();
    }
  }

  public setRowHover(rowIndex: number, hovered: boolean): void {
    if (rowIndex < 0 || rowIndex >= ROW_COUNT) return;
    const next = hovered ? 1 : 0;
    if (this.rowHovered[rowIndex] === next) return;

    const now = performance.now();
    this.rowHovered[rowIndex] = next;
    this.rowLastTriggerMs[rowIndex] = now;

    if (this.reducedMotion) {
      this.rowFromProgress[rowIndex] = next;
      this.rowCurrentProgress[rowIndex] = next;
      this.rowTransitioning[rowIndex] = 0;
      this.refreshRowKeepOutFromDom(rowIndex);
      if (this.enabled) {
        this.renderFrame(now);
      }
      return;
    }

    this.rowFromProgress[rowIndex] = this.rowCurrentProgress[rowIndex];
    this.rowHoverStartMs[rowIndex] = now;
    this.rowTransitioning[rowIndex] = 1;
  }

  public burst(rowIndex: number): void {
    if (this.reducedMotion || rowIndex < 0 || rowIndex >= ROW_COUNT) return;
    const now = performance.now();
    this.burstRow = rowIndex;
    this.burstStartMs = now;
    this.rowLastTriggerMs[rowIndex] = now;
  }

  public updateMetrics(
    metrics: readonly KolamRowMetrics[],
    _glyphs?: readonly RowGlyphPaintInfo[],
  ): void {
    void _glyphs;
    this.metricsList = [...metrics];
    this.cacheRowDomElements();
    this.rebuildLanesAndKeepOut();
    if (this.enabled) {
      this.renderFrame(performance.now());
    }
  }

  private cacheRowDomElements(): void {
    const rows = document.querySelectorAll<HTMLElement>('.menu-row');
    for (let r = 0; r < ROW_COUNT; r++) {
      const rowEl = rows[r] ?? null;
      this.rowWordEls[r] = rowEl?.querySelector<HTMLElement>('.menu-word') ?? null;
      this.rowNumEls[r] = rowEl?.querySelector<HTMLElement>('.menu-num') ?? null;
      this.rowLetterEls[r] = rowEl
        ? Array.from(rowEl.querySelectorAll<HTMLElement>('.menu-letter'))
        : [];
    }
  }

  private refreshRowKeepOutFromDom(r: number): void {
    const pad = this.width < 500 ? 12 : 20;
    const numEl = this.rowNumEls[r];
    const wordEl = this.rowWordEls[r];
    const letterEls = this.rowLetterEls[r];

    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    if (numEl) {
      const nr = numEl.getBoundingClientRect();
      if (nr.width > 0 && nr.height > 0) {
        if (nr.left < minX) minX = nr.left;
        if (nr.top < minY) minY = nr.top;
        if (nr.right > maxX) maxX = nr.right;
        if (nr.bottom > maxY) maxY = nr.bottom;
      }
    }

    if (wordEl) {
      const wr = wordEl.getBoundingClientRect();
      if (wr.width > 0 && wr.height > 0) {
        if (wr.left < minX) minX = wr.left;
        if (wr.top < minY) minY = wr.top;
        if (wr.right > maxX) maxX = wr.right;
        if (wr.bottom > maxY) maxY = wr.bottom;
      }
    }

    for (let i = 0; i < letterEls.length; i++) {
      const lr = letterEls[i].getBoundingClientRect();
      if (lr.width > 0 && lr.height > 0) {
        if (lr.left < minX) minX = lr.left;
        if (lr.top < minY) minY = lr.top;
        if (lr.right > maxX) maxX = lr.right;
        if (lr.bottom > maxY) maxY = lr.bottom;
      }
    }

    if (minX < maxX && minY < maxY) {
      this.keepOutLeft[r] = minX - pad;
      this.keepOutTop[r] = minY - pad;
      this.keepOutRight[r] = maxX + pad;
      this.keepOutBottom[r] = maxY + pad;
      return;
    }

    const m = this.metricsList[r];
    if (m && m.letterBoxes.length > 0) {
      const first = m.letterBoxes[0];
      const last = m.letterBoxes[m.letterBoxes.length - 1];
      this.keepOutLeft[r] = first.left - 36 - pad;
      this.keepOutTop[r] = first.top - pad;
      this.keepOutRight[r] = last.right + pad;
      this.keepOutBottom[r] = last.bottom + pad;
    }
  }

  private rebuildLanesAndKeepOut(): void {
    const vw = this.width;
    const isSmall = vw < 500;
    let minX = isSmall ? 16 : 56;
    let maxX = vw - (isSmall ? 16 : 56);

    if (vw >= 768) {
      const leftRails = document.querySelectorAll<HTMLElement>(
        '.menu-rail-left-top, .menu-rail-left-bottom',
      );
      for (const el of leftRails) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) minX = Math.max(minX, r.right + 12);
      }
      const rightRails = document.querySelectorAll<HTMLElement>(
        '.menu-rail-right-top, .menu-rail-right-mid, .menu-rail-right-bottom',
      );
      for (const el of rightRails) {
        const r = el.getBoundingClientRect();
        if (r.width > 0) maxX = Math.min(maxX, r.left - 12);
      }
    }

    this.freeXLeft = minX;
    this.freeXRight = Math.max(minX + 40, maxX);

    const isMobile = vw < 500;
    const activeBaseLanes = isMobile ? BASE_LANES_MOBILE : BASE_LANES_DESKTOP;
    const maxViewportLanes = isMobile ? MAX_LANES_MOBILE : MAX_LANES_PER_SIDE;

    for (let r = 0; r < ROW_COUNT; r++) {
      this.refreshRowKeepOutFromDom(r);
      const m = this.metricsList[r];
      const centerY = m ? m.rowCenterY : this.height * (0.35 + r * 0.15);
      const bandH = m ? m.bandHeight : 68;
      // Keep inside top and bottom hairlines with 2px margin
      const bTop = centerY - bandH * 0.5 + 3;
      const bBot = centerY + bandH * 0.5 - 3;
      this.bandTop[r] = bTop;
      this.bandBottom[r] = Math.max(bTop + 10, bBot);

      const waveInset = isMobile ? 6 : 9;
      const usableH = Math.max(8, this.bandBottom[r] - this.bandTop[r] - waveInset * 2);
      for (let l = 0; l < MAX_LANES_PER_SIDE; l++) {
        const lIdx = r * MAX_LANES_PER_SIDE + l;
        const laneCount = l < activeBaseLanes ? activeBaseLanes : maxViewportLanes;
        const frac = ((l % laneCount) + 0.5) / laneCount;
        this.laneY[lIdx] = this.bandTop[r] + waveInset + frac * usableH;
        this.laneExtra[lIdx] = l >= activeBaseLanes ? 1 : 0;
      }
    }
  }

  private startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTickMs = performance.now();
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
    const dpr = this.dpr;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (!this.enabled || w <= 0 || h <= 0) return;

    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTickMs) * 0.001));
    this.lastTickMs = now;

    // Entrance sweep progress (<= 640 ms)
    let entEase = 1;
    let isEntering = false;
    if (this.entranceStartMs >= 0 && !this.reducedMotion) {
      const entT = (now - this.entranceStartMs) / ENTRANCE_MS;
      if (entT >= 1) {
        this.entranceStartMs = -1;
      } else {
        isEntering = true;
        entEase = easeMenu(entT);
      }
    }

    // Update per-row hover interpolation & refresh live keep-out while transitioning
    let maxOtherHover = 0;
    for (let r = 0; r < ROW_COUNT; r++) {
      if (!this.reducedMotion && this.rowTransitioning[r]) {
        const raw = (now - this.rowHoverStartMs[r]) / HOVER_EASE_MS;
        if (raw >= 1) {
          this.rowCurrentProgress[r] = this.rowHovered[r];
          this.rowTransitioning[r] = 0;
        } else {
          const e = easeMenu(raw);
          const from = this.rowFromProgress[r];
          const to = this.rowHovered[r];
          this.rowCurrentProgress[r] = from + (to - from) * e;
        }
      }
      if (this.rowCurrentProgress[r] > maxOtherHover) {
        maxOtherHover = this.rowCurrentProgress[r];
      }

      if (
        isEntering ||
        now - this.mountMs <= TRANSITION_REFRESH_MS ||
        this.rowTransitioning[r] ||
        now - this.rowLastTriggerMs[r] <= TRANSITION_REFRESH_MS
      ) {
        this.refreshRowKeepOutFromDom(r);
      }
    }

    // 320ms rhythm beat with visible size pulse on 4th/8th accents
    let sizeBump = 1;
    let speedBump = 1;
    if (!this.reducedMotion) {
      const beatIdx = Math.floor(now / BEAT_MS);
      const beatFrac = (now % BEAT_MS) / BEAT_MS;
      const pulse = Math.max(0, 1 - beatFrac / 0.45);
      if (beatIdx % 8 === 0) {
        sizeBump = 1 + 0.85 * pulse;
        speedBump = 1 + 0.65 * pulse;
      } else if (beatIdx % 4 === 0) {
        sizeBump = 1 + 0.55 * pulse;
        speedBump = 1 + 0.35 * pulse;
      } else {
        sizeBump = 1 + 0.18 * pulse;
        speedBump = 1 + 0.1 * pulse;
      }
    }

    // Burst progress on selected row (<= 320 ms)
    let burstT = 0;
    if (this.burstRow >= 0 && !this.reducedMotion) {
      burstT = Math.min(1, (now - this.burstStartMs) / BURST_MS);
      if (burstT >= 1) {
        burstT = 1;
      }
    }

    const isMobile = w < 500;
    const maxAllowedLanes = isMobile ? MAX_LANES_MOBILE : MAX_LANES_PER_SIDE;
    const activePackets = isMobile ? 2 : PACKETS_PER_LANE;
    const waveAmp = isMobile ? 5.5 : 8;

    // Advance stream lane phases
    if (!this.reducedMotion) {
      for (let r = 0; r < ROW_COUNT; r++) {
        const hoverP = this.rowCurrentProgress[r];
        const otherDimFactor =
          hoverP < 0.01 && maxOtherHover > 0.01 ? 1 - 0.6 * maxOtherHover : 1;
        const speedMul = (1 + 1.5 * hoverP) * otherDimFactor * speedBump;

        const spanLeft = Math.max(16, this.keepOutLeft[r] - this.freeXLeft);
        for (let l = 0; l < MAX_LANES_PER_SIDE; l++) {
          const lIdx = r * MAX_LANES_PER_SIDE + l;
          const stepU = (this.laneSpeed[lIdx] * speedMul * dt) / spanLeft;
          this.lanePhase[lIdx] = (this.lanePhase[lIdx] + stepU) % 1;
        }
      }
    }

    ctx.fillStyle = '#ffffff';

    for (let i = 0; i < TOTAL_SQUARES; i++) {
      const r = this.sqRow[i];
      const side = this.sqSide[i];
      const kind = this.sqKind[i];
      const lane = this.sqLane[i];
      if (lane >= maxAllowedLanes) continue;

      const lIdx = r * MAX_LANES_PER_SIDE + lane;
      const isExtraLane = this.laneExtra[lIdx] === 1;
      const hoverP = this.rowCurrentProgress[r];
      const otherActive =
        hoverP < 0.01 && maxOtherHover > 0.01 ? maxOtherHover : 0;

      const kLeft = this.keepOutLeft[r];
      const kRight = this.keepOutRight[r];
      const bTop = this.bandTop[r];
      const bBot = this.bandBottom[r];

      const spanLeft = kLeft - this.freeXLeft;
      const spanRight = this.freeXRight - kRight;
      const span = side === 0 ? spanLeft : spanRight;
      if (span <= 8) continue;

      let baseSize = this.sqSize[i];
      let alpha = this.sqBaseAlpha[i];

      if (otherActive > 0) {
        alpha *= 1 - 0.4 * otherActive;
      }

      if (this.reducedMotion) {
        // Still symmetric frame beside words
        if (kind === 1 || isExtraLane || this.sqPacket[i] >= 2 || this.sqTrailIdx[i] > 1) continue;
        const staticU =
          (lane * 0.19 + this.sqPacket[i] * 0.48 + this.sqTrailIdx[i] * 0.07) % 0.84;
        const sx =
          side === 0
            ? this.freeXLeft + staticU * spanLeft
            : this.freeXRight - baseSize - staticU * spanRight;
        const sy = this.laneY[lIdx] - baseSize * 0.5;
        this.drawSnappedSquare(ctx, sx, sy, baseSize, alpha, dpr, r);
        continue;
      }

      let x = 0;
      let y = 0;
      let drawSize = Math.round(baseSize * sizeBump);

      if (kind === 0) {
        if (this.sqPacket[i] >= activePackets) continue;
        // Stream squares
        if (isExtraLane) {
          alpha *= hoverP;
          if (alpha <= 0.01) continue;
        }

        const pktOffset = this.sqPacket[i] / activePackets;
        const trailDistPx = this.sqTrailIdx[i] * (isMobile ? 9 : 14);
        const trailU = trailDistPx / Math.max(40, span);
        const rawU = (this.lanePhase[lIdx] + pktOffset - trailU + 2) % 1;

        // Entrance sweep from outer edges
        const effectiveU = isEntering ? rawU * entEase : rawU;

        // Travelling wave undulation (~8px vertical amplitude, mirrored left/right)
        const wavePhase = effectiveU * Math.PI * 3.5 - now * 0.0048 + lane * 0.95 + r * 1.3;
        const waveY = Math.sin(wavePhase) * waveAmp;

        // Last 14% turns up/down along keep-out edge (6..12px slide) and dissolves over ~250ms
        const dissolveStart = 0.86;
        let slideY = 0;
        if (effectiveU > dissolveStart) {
          const dtRatio = (effectiveU - dissolveStart) / (1 - dissolveStart);
          const slideDist = 6 + (lane % 3) * 3;
          slideY = this.laneSlideDir[lIdx] * slideDist * easeMenu(dtRatio);
          alpha *= Math.max(0, 1 - dtRatio);
        }

        const clampedU = Math.min(effectiveU, dissolveStart);
        x =
          side === 0
            ? this.freeXLeft + clampedU * (spanLeft - drawSize)
            : this.freeXRight - drawSize - clampedU * (spanRight - drawSize);
        y = this.laneY[lIdx] - drawSize * 0.5 + waveY + slideY;
      } else {
        // Diamond lattice squares on hovered row (larger and brighter)
        if (hoverP <= 0.01) continue;
        const latSpan = Math.min(span - 16, 195);
        if (latSpan <= 12) continue;

        const outDist = 14 + this.sqOffsetFrac[i] * latSpan;
        x = side === 0 ? kLeft - outDist - drawSize : kRight + outDist;
        const rowMidY = (bTop + bBot) * 0.5;
        const halfBand = Math.max(8, (bBot - bTop - drawSize) * 0.48);
        y = rowMidY + this.sqLatY[i] * halfBand - drawSize * 0.5;

        const breathe = 0.82 + 0.18 * Math.sin(now * 0.0055 + this.sqOffsetFrac[i] * 3);
        alpha = Math.min(1, alpha * 1.2) * hoverP * breathe;
      }

      // Outward burst when this row is selected
      if (this.burstRow === r && burstT > 0) {
        const burstEase = easeMenu(burstT);
        const dir = side === 0 ? -1 : 1;
        x += dir * burstEase * 140;
        alpha *= 1 - burstEase;
      }

      // Pointer repulsion with critically damped spring (~300ms)
      let targetDispX = 0;
      let targetDispY = 0;
      if (this.pointerActive) {
        const cx = x + drawSize * 0.5;
        const cy = y + drawSize * 0.5;
        const dxP = cx - this.pointerX;
        const dyP = cy - this.pointerY;
        const dist = Math.hypot(dxP, dyP);
        if (dist > 0.5 && dist < POINTER_RADIUS_PX) {
          const push = ((POINTER_RADIUS_PX - dist) / POINTER_RADIUS_PX) * 34;
          targetDispX = (dxP / dist) * push;
          targetDispY = (dyP / dist) * push;
        }
      }

      const ax =
        SPRING_STIFFNESS * (targetDispX - this.sqDispX[i]) -
        SPRING_DAMPING * this.sqVelX[i];
      const ay =
        SPRING_STIFFNESS * (targetDispY - this.sqDispY[i]) -
        SPRING_DAMPING * this.sqVelY[i];
      this.sqVelX[i] += ax * dt;
      this.sqVelY[i] += ay * dt;
      this.sqDispX[i] += this.sqVelX[i] * dt;
      this.sqDispY[i] += this.sqVelY[i] * dt;

      x += this.sqDispX[i];
      y += this.sqDispY[i];

      // Clamp to free x-range and row band between hairlines
      if (x < this.freeXLeft || x + drawSize > this.freeXRight) continue;
      y = Math.max(bTop, Math.min(bBot - drawSize, y));

      if (alpha <= 0.01) continue;
      if (alpha > 1) alpha = 1;

      this.drawSnappedSquare(ctx, x, y, drawSize, alpha, dpr, r);
    }

    ctx.globalAlpha = 1;
    this.lastFrameMs = performance.now() - t0;
  }

  private drawSnappedSquare(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    sizeCss: number,
    alpha: number,
    dpr: number,
    rowIndex: number,
  ): void {
    const px = Math.round(x * dpr);
    const py = Math.round(y * dpr);
    const ps = Math.max(1, Math.round(sizeCss * dpr));

    // Hard keep-out box cull in device pixels (zero exceptions)
    const kx0 = Math.floor(this.keepOutLeft[rowIndex] * dpr);
    const ky0 = Math.floor(this.keepOutTop[rowIndex] * dpr);
    const kx1 = Math.ceil(this.keepOutRight[rowIndex] * dpr);
    const ky1 = Math.ceil(this.keepOutBottom[rowIndex] * dpr);

    if (px < kx1 && px + ps > kx0 && py < ky1 && py + ps > ky0) {
      return;
    }

    ctx.globalAlpha = alpha;
    ctx.fillRect(px, py, ps, ps);
  }

  public destroy(): void {
    this.stopLoop();
    if (this.resizeTimer !== null) {
      window.clearTimeout(this.resizeTimer);
      this.resizeTimer = null;
    }
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerleave', this.onPointerLeave);
    window.removeEventListener('blur', this.onPointerLeave);
  }
}
