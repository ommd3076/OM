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
  readonly rowIndex: 0 | 1 | 2 | 3;
  readonly rowCenterY: number;
  readonly bandHeight: number;
  readonly wordCenterX: number;
  readonly restWidth: number;
  readonly spreadWidth: number;
  readonly letterBoxes: readonly SpreadLetterBox[];
}

export interface KolamGeometry {
  /** Stride 5: [x, y, isDot (0|1), loopGroup (0..max), order (0..1)] */
  readonly data: Float32Array;
  readonly count: number;
  readonly maxLoopGroup: number;
}

const STRIDE = 5;
const STRAND_STEP_PX = 1.75;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

class PointCollector {
  private buf: number[] = [];

  addDot(x: number, y: number): void {
    this.buf.push(x, y, 1, 0, 0);
  }

  /** Sample a cubic Bezier curve evenly, optionally filtering crossing gaps. */
  addCubic(
    x0: number,
    y0: number,
    cx1: number,
    cy1: number,
    cx2: number,
    cy2: number,
    x1: number,
    y1: number,
    loopGroup: number,
    stepPx = STRAND_STEP_PX,
    skipNear?: readonly { x: number; y: number; r: number }[],
  ): void {
    const chord =
      Math.hypot(cx1 - x0, cy1 - y0) +
      Math.hypot(cx2 - cx1, cy2 - cy1) +
      Math.hypot(x1 - cx2, y1 - cy2);
    const steps = Math.max(8, Math.ceil(chord / stepPx));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      const x =
        u * u * u * x0 +
        3 * u * u * t * cx1 +
        3 * u * t * t * cx2 +
        t * t * t * x1;
      const y =
        u * u * u * y0 +
        3 * u * u * t * cy1 +
        3 * u * t * t * cy2 +
        t * t * t * y1;
      if (skipNear && skipNear.some((g) => Math.hypot(x - g.x, y - g.y) < g.r)) {
        continue;
      }
      this.buf.push(x, y, 0, loopGroup, t);
    }
  }

  /** Sample an elliptical arc from a0 to a1. */
  addEllipseArc(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    a0: number,
    a1: number,
    loopGroup: number,
    stepPx = STRAND_STEP_PX,
    skipNear?: readonly { x: number; y: number; r: number }[],
  ): void {
    const approxR = (Math.abs(rx) + Math.abs(ry)) * 0.5;
    const len = Math.abs(a1 - a0) * Math.max(4, approxR);
    const steps = Math.max(8, Math.ceil(len / stepPx));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const a = a0 + (a1 - a0) * t;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      if (skipNear && skipNear.some((g) => Math.hypot(x - g.x, y - g.y) < g.r)) {
        continue;
      }
      this.buf.push(x, y, 0, loopGroup, t);
    }
  }

  toKolam(): KolamGeometry {
    const count = Math.floor(this.buf.length / STRIDE);
    const data = new Float32Array(count * STRIDE);
    let maxLoopGroup = 0;

    let minX = Infinity;
    let maxX = -Infinity;
    for (let i = 0; i < count; i++) {
      const x = this.buf[i * STRIDE];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
    const span = Math.max(1, maxX - minX);

    for (let i = 0; i < count; i++) {
      const off = i * STRIDE;
      const x = this.buf[off];
      const y = this.buf[off + 1];
      const isDot = this.buf[off + 2];
      const lg = this.buf[off + 3];
      if (lg > maxLoopGroup) maxLoopGroup = lg;
      data[off] = x;
      data[off + 1] = y;
      data[off + 2] = isDot;
      data[off + 3] = lg;
      data[off + 4] = clamp((x - minX) / span, 0, 1);
    }
    return { data, count, maxLoopGroup };
  }
}

/**
 * Symmetrize letter/gap positions and true visual ink-to-ink gap widths
 * about wordCenterX so the kolam forms a balanced woven band holding the spread word.
 */
function computeSymmetrizedPositions(metrics: KolamRowMetrics): {
  leftEndX: number;
  rightEndX: number;
  endTargetW: number;
  gapXs: number[];
  gapWidths: number[];
  letterXs: number[];
} {
  const boxes = metrics.letterBoxes;
  const n = boxes.length;
  const cx = metrics.wordCenterX;

  const rawGaps: number[] = [];
  const rawGapWidths: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    rawGaps.push((boxes[i].inkRight + boxes[i + 1].inkLeft) * 0.5);
    rawGapWidths.push(Math.max(14, boxes[i + 1].inkLeft - boxes[i].inkRight));
  }

  const gapXs = rawGaps.map((gx, i) => {
    const mirror = 2 * cx - rawGaps[rawGaps.length - 1 - i];
    return (gx + mirror) * 0.5;
  });

  // Symmetrize gap widths conservatively so mirrored nodes share the same scale
  const gapWidths = rawGapWidths.map((w, i) =>
    Math.min(w, rawGapWidths[rawGapWidths.length - 1 - i]),
  );

  const letterXs = boxes.map((b, i) => {
    const mirror = 2 * cx - boxes[n - 1 - i].centerX;
    return (b.centerX + mirror) * 0.5;
  });

  const avgGapWidth =
    gapWidths.length > 0
      ? gapWidths.reduce((a, b) => a + b, 0) / gapWidths.length
      : 32;

  const firstInkLeft = boxes[0]?.inkLeft ?? cx - metrics.spreadWidth * 0.5;
  const lastInkRight = boxes[n - 1]?.inkRight ?? cx + metrics.spreadWidth * 0.5;
  const halfInkSpan = Math.max(cx - firstInkLeft, lastInkRight - cx);

  const endOffset = clamp(avgGapWidth * 0.62, 18, 34);
  const leftEndX = cx - halfInkSpan - endOffset;
  const rightEndX = cx + halfInkSpan + endOffset;
  const endTargetW = avgGapWidth * 0.56;

  return { leftEndX, rightEndX, endTargetW, gapXs, gapWidths, letterXs };
}

/**
 * Generate two continuous mirrored sinuous strands running end-to-end
 * (looping around both end nodes, passing smoothly above and below each
 * letter, and crossing inside every gap node).
 */
function addSinuousFramingStrands(
  col: PointCollector,
  wordCenterX: number,
  rowCenterY: number,
  bandHeight: number,
  leftEndX: number,
  endNodeHalfW: number,
  gapXs: readonly number[],
  letterXs: readonly number[],
): void {
  const ampY = Math.max(15, (bandHeight - 4) * 0.46);
  const capRadiusY = clamp(ampY * 0.52, 8, 22);
  const leftAnchorX = leftEndX - endNodeHalfW - 6;
  const rightAnchorX = 2 * wordCenterX - leftAnchorX;

  // Waypoints: left end node -> letter 0 -> gap 0 -> letter 1 -> ... -> right end node
  const waypointsX: number[] = [leftEndX];
  const waypointsYFrac: number[] = [0];

  for (let i = 0; i < letterXs.length; i++) {
    const sign = i % 2 === 0 ? -1 : 1;
    waypointsX.push(letterXs[i]);
    waypointsYFrac.push(sign);
    if (i < gapXs.length) {
      waypointsX.push(gapXs[i]);
      waypointsYFrac.push(0);
    }
  }
  waypointsX.push(2 * wordCenterX - leftEndX);
  waypointsYFrac.push(0);

  // Smooth end-cap arcs wrapping the outer sides of both end nodes into the first/last letters
  const firstSign = -1;
  const lastSign = (letterXs.length - 1) % 2 === 0 ? -1 : 1;
  void capRadiusY;

  // Left outer turn: Strand A (top) and Strand B (bottom) meet smoothly at (leftAnchorX, rowCenterY)
  col.addCubic(
    leftAnchorX,
    rowCenterY,
    leftAnchorX,
    rowCenterY - ampY * 0.55,
    leftEndX - endNodeHalfW * 0.25,
    rowCenterY - ampY * 0.45,
    leftEndX,
    rowCenterY,
    1,
    STRAND_STEP_PX,
  );
  col.addCubic(
    leftAnchorX,
    rowCenterY,
    leftAnchorX,
    rowCenterY + ampY * 0.55,
    leftEndX - endNodeHalfW * 0.25,
    rowCenterY + ampY * 0.45,
    leftEndX,
    rowCenterY,
    1,
    STRAND_STEP_PX,
  );
  void firstSign;
  void lastSign;

  // Right outer turn: Strand A and Strand B converge smoothly at (rightAnchorX, rowCenterY)
  const rightEndX = 2 * wordCenterX - leftEndX;
  col.addCubic(
    rightEndX,
    rowCenterY,
    rightEndX + endNodeHalfW * 0.25,
    rowCenterY - ampY * 0.45,
    rightAnchorX,
    rowCenterY - ampY * 0.55,
    rightAnchorX,
    rowCenterY,
    1,
    STRAND_STEP_PX,
  );
  col.addCubic(
    rightEndX,
    rowCenterY,
    rightEndX + endNodeHalfW * 0.25,
    rowCenterY + ampY * 0.45,
    rightAnchorX,
    rowCenterY + ampY * 0.55,
    rightAnchorX,
    rowCenterY,
    1,
    STRAND_STEP_PX,
  );

  // Main continuous weaving segments from leftEndX through every letter & gap to rightEndX
  for (let s = 0; s < waypointsX.length - 1; s++) {
    const x0 = waypointsX[s];
    const x1 = waypointsX[s + 1];
    const f0 = waypointsYFrac[s];
    const f1 = waypointsYFrac[s + 1];
    const dx = x1 - x0;

    // Strand A
    const y0A = rowCenterY + f0 * ampY;
    const y1A = rowCenterY + f1 * ampY;
    const c1yA = Math.abs(f0) > 0.5 ? y0A : rowCenterY + f1 * ampY * 0.65;
    const c2yA = Math.abs(f1) > 0.5 ? y1A : rowCenterY + f0 * ampY * 0.65;
    col.addCubic(
      x0,
      y0A,
      x0 + dx * 0.44,
      c1yA,
      x1 - dx * 0.44,
      c2yA,
      x1,
      y1A,
      1,
      STRAND_STEP_PX,
    );

    // Mirrored Strand B about rowCenterY
    const y0B = rowCenterY - f0 * ampY;
    const y1B = rowCenterY - f1 * ampY;
    const c1yB = Math.abs(f0) > 0.5 ? y0B : rowCenterY - f1 * ampY * 0.65;
    const c2yB = Math.abs(f1) > 0.5 ? y1B : rowCenterY - f0 * ampY * 0.65;
    col.addCubic(
      x0,
      y0B,
      x0 + dx * 0.44,
      c1yB,
      x1 - dx * 0.44,
      c2yB,
      x1,
      y1B,
      1,
      STRAND_STEP_PX,
    );
  }
}

/**
 * Row 1 (HOME): 1-3-5-3-1 diamond of pulli dots, diagonal crossings,
 * and closed petal loops wrapping the top and bottom dots.
 * Width ~ 5.1 * pitchX (scaled to 80% of gap); height ~ 5.4 * pitchY (up to bandHeight).
 */
function addHomeDiamondNode(
  col: PointCollector,
  cx: number,
  cy: number,
  targetW: number,
  maxH: number,
  loopGroup: number,
  isEndNode: boolean,
): void {
  const rows = isEndNode ? [-1, 0, 1] : [-2, -1, 0, 1, 2];
  const maxHalf = isEndNode ? 1 : 2;
  const spanFactorX = isEndNode ? 3.1 : 5.1;
  const spanFactorY = isEndNode ? 3.4 : 5.4;

  const pitchX = targetW / spanFactorX;
  const pitchY = Math.min(maxH / spanFactorY, pitchX * 1.55);

  for (const r of rows) {
    const halfCols = maxHalf - Math.abs(r);
    for (let c = -halfCols; c <= halfCols; c++) {
      col.addDot(cx + c * pitchX, cy + r * pitchY);
    }
  }

  const extentX = (maxHalf + 0.55) * pitchX;
  const padX = pitchX * 0.52;
  const padY = pitchY * 0.52;

  const mirrorQuadCubic = (
    x0: number,
    y0: number,
    c1x: number,
    c1y: number,
    c2x: number,
    c2y: number,
    x1: number,
    y1: number,
  ) => {
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        col.addCubic(
          cx + sx * x0,
          cy + sy * y0,
          cx + sx * c1x,
          cy + sy * c1y,
          cx + sx * c2x,
          cy + sy * c2y,
          cx + sx * x1,
          cy + sy * y1,
          loopGroup,
          STRAND_STEP_PX,
        );
      }
    }
  };

  // Closed petal loop around top/bottom dot
  const apexY = maxHalf * pitchY + padY;
  mirrorQuadCubic(
    0,
    -apexY,
    -padX * 1.15,
    -apexY,
    -padX * 1.25,
    -(maxHalf - 0.35) * pitchY,
    -0.55 * pitchX,
    -(maxHalf - 0.5) * pitchY,
  );

  // Diagonal weaving kambi strands passing through diamond lattice
  mirrorQuadCubic(
    -extentX,
    0,
    -extentX,
    -padY,
    -padX,
    -(maxHalf + 0.55) * pitchY * 0.52,
    0,
    -(maxHalf - 0.65) * pitchY,
  );

  // Outer diagonal framing loop linking left/right tips into the diamond
  mirrorQuadCubic(
    -0.55 * pitchX,
    -(maxHalf - 0.5) * pitchY,
    -1.35 * pitchX,
    -0.95 * pitchY,
    -extentX * 0.9,
    -padY * 0.55,
    -extentX,
    0,
  );
}

/**
 * Row 2 (WORK): 3x3 pulli dots with interlaced loops (~half pitch radius),
 * linked left and right into the sinuous strands.
 * Width ~ 3.04 * pitchX; height ~ 3.5 * pitchY.
 */
function addWorkInterlacedNode(
  col: PointCollector,
  cx: number,
  cy: number,
  targetW: number,
  maxH: number,
  loopGroup: number,
  isEndNode: boolean,
): void {
  const factorX = isEndNode ? 2.04 : 3.04;
  const factorY = isEndNode ? 2.2 : 3.4;
  const pitchX = targetW / factorX;
  const pitchY = Math.min(maxH / factorY, pitchX * 1.38);

  const coords = isEndNode ? [-0.5, 0.5] : [-1, 0, 1];
  const rx = pitchX * 0.52;
  const ry = pitchY * 0.52;

  for (const ix of coords) {
    for (const iy of coords) {
      const dx = ix * pitchX;
      const dy = iy * pitchY;
      col.addDot(cx + dx, cy + dy);
      col.addEllipseArc(cx + dx, cy + dy, rx, ry, 0, Math.PI * 2, loopGroup, STRAND_STEP_PX);
    }
  }

  // Interlaced figure-8 connectors between cells and into left/right framing strands
  const outerX = isEndNode ? pitchX : pitchX * 1.52;
  const outerY = isEndNode ? pitchY : pitchY * 1.52;
  for (const sy of [-1, 1]) {
    col.addCubic(
      cx - outerX,
      cy + sy * 0.15 * pitchY,
      cx - outerX * 0.65,
      cy + sy * outerY,
      cx + outerX * 0.65,
      cy - sy * outerY,
      cx + outerX,
      cy - sy * 0.15 * pitchY,
      loopGroup,
      STRAND_STEP_PX,
    );
  }
}

/**
 * Row 3 (ABOUT): Figure-of-eight knot around 2x3 dots, braiding over and under
 * with a 3 px gap where a strand passes under.
 * Width ~ 3.36 * pitchX; height ~ 3.8 * pitchY.
 */
function addAboutBraidNode(
  col: PointCollector,
  cx: number,
  cy: number,
  targetW: number,
  maxH: number,
  loopGroup: number,
  isEndNode: boolean,
): void {
  const factorX = isEndNode ? 1.8 : 3.36;
  const factorY = isEndNode ? 2.6 : 3.8;
  const pitchX = targetW / factorX;
  const pitchY = Math.min(maxH / factorY, pitchX * 1.35);

  const cols = isEndNode ? [0] : [-0.58 * pitchX, 0.58 * pitchX];
  const rows = isEndNode ? [-0.6 * pitchY, 0.6 * pitchY] : [-pitchY, 0, pitchY];

  for (const dx of cols) {
    for (const dy of rows) {
      col.addDot(cx + dx, cy + dy);
    }
  }

  const rX = pitchX * 0.54;
  const rY = pitchY * 0.54;
  const rx = isEndNode ? 0 : 0.58 * pitchX;
  const ry = isEndNode ? 0.6 * pitchY : pitchY;

  // Underpass crossing points (3px gap => skip radius 1.6px around crossing)
  const underCrossings = isEndNode
    ? [{ x: cx, y: cy, r: 1.6 }]
    : [
        { x: cx, y: cy - 0.5 * pitchY, r: 1.6 },
        { x: cx, y: cy + 0.5 * pitchY, r: 1.6 },
        { x: cx - rx, y: cy, r: 1.6 },
        { x: cx + rx, y: cy, r: 1.6 },
      ];

  // Outer over-braid continuous figure-8 curves
  for (const sx of [-1, 1]) {
    col.addCubic(
      cx + sx * (rx + rX),
      cy - ry,
      cx + sx * (rx + rX * 1.25),
      cy - ry - rY * 1.1,
      cx - sx * (rx + rX * 0.4),
      cy - ry - rY * 1.05,
      cx,
      cy - ry * 0.5,
      loopGroup,
      STRAND_STEP_PX,
    );
    col.addCubic(
      cx + sx * (rx + rX),
      cy + ry,
      cx + sx * (rx + rX * 1.25),
      cy + ry + rY * 1.1,
      cx - sx * (rx + rX * 0.4),
      cy + ry + rY * 1.05,
      cx,
      cy + ry * 0.5,
      loopGroup,
      STRAND_STEP_PX,
    );
  }

  // Under-braid inner crossing strands with 3px gap at intersections
  for (const sx of [-1, 1]) {
    col.addCubic(
      cx,
      cy - ry * 0.5,
      cx + sx * (rx + rX),
      cy - 0.1 * pitchY,
      cx - sx * (rx + rX),
      cy + 0.1 * pitchY,
      cx,
      cy + ry * 0.5,
      loopGroup,
      STRAND_STEP_PX,
      underCrossings,
    );
    if (!isEndNode) {
      col.addCubic(
        cx + sx * (rx + rX),
        cy - ry,
        cx + sx * (rx + rX * 0.9),
        cy,
        cx + sx * (rx + rX * 0.9),
        cy,
        cx + sx * (rx + rX),
        cy + ry,
        loopGroup,
        STRAND_STEP_PX,
        underCrossings,
      );
    }
  }
}

/**
 * Row 4 (NOTES): 8 dots on a circle + 1 centre dot, {8/3} star with
 * smooth bowed petals and a surrounding 8-lobed loop opening into the strands.
 * Width ~ 2.52 * rx; height ~ 2.52 * ry.
 */
function addNotesStarNode(
  col: PointCollector,
  cx: number,
  cy: number,
  targetW: number,
  maxH: number,
  loopGroup: number,
  isEndNode: boolean,
): void {
  col.addDot(cx, cy);
  const count = isEndNode ? 4 : 8;
  const rx = targetW / 2.52;
  const ry = Math.min(maxH / 2.52, rx * 1.3);

  for (let k = 0; k < count; k++) {
    const a = (k * Math.PI * 2) / count;
    col.addDot(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
  }

  if (isEndNode) {
    for (let k = 0; k < 4; k++) {
      const a0 = (k * Math.PI) / 2;
      const a1 = ((k + 1) * Math.PI) / 2;
      const p0x = cx + Math.cos(a0) * (rx * 1.28);
      const p0y = cy + Math.sin(a0) * (ry * 1.28);
      const p1x = cx + Math.cos(a1) * (rx * 1.28);
      const p1y = cy + Math.sin(a1) * (ry * 1.28);
      const am = (a0 + a1) * 0.5;
      col.addCubic(
        p0x,
        p0y,
        cx + Math.cos(am) * (rx * 0.45),
        cy + Math.sin(am) * (ry * 0.45),
        cx + Math.cos(am) * (rx * 0.45),
        cy + Math.sin(am) * (ry * 0.45),
        p1x,
        p1y,
        loopGroup,
        STRAND_STEP_PX,
      );
    }
    return;
  }

  // {8/3} octagram star: smooth bowed cubic petals from vertex k to (k + 3) % 8
  for (let k = 0; k < 8; k++) {
    const next = (k + 3) % 8;
    const a0 = (k * Math.PI * 2) / 8;
    const a1 = (next * Math.PI * 2) / 8;
    const aMid = a0 + (3 * Math.PI * 2) / 16;
    const p0x = cx + Math.cos(a0) * (rx * 0.88);
    const p0y = cy + Math.sin(a0) * (ry * 0.88);
    const p1x = cx + Math.cos(a1) * (rx * 0.88);
    const p1y = cy + Math.sin(a1) * (ry * 0.88);
    const cX = cx + Math.cos(aMid) * (rx * 0.56);
    const cY = cy + Math.sin(aMid) * (ry * 0.56);
    col.addCubic(p0x, p0y, cX, cY, cX, cY, p1x, p1y, loopGroup, STRAND_STEP_PX);
  }

  // Surrounding 8-lobed sikku loop hugging outer dots & opening toward strands
  const outerRx = rx * 1.26;
  const outerRy = ry * 1.26;
  const waistRx = rx * 0.72;
  const waistRy = ry * 0.72;
  for (let k = 0; k < 8; k++) {
    const a0 = (k * Math.PI * 2) / 8;
    const a1 = ((k + 1) * Math.PI * 2) / 8;
    const aMid = (a0 + a1) * 0.5;
    col.addCubic(
      cx + Math.cos(a0) * outerRx,
      cy + Math.sin(a0) * outerRy,
      cx + Math.cos(a0 + 0.18) * outerRx,
      cy + Math.sin(a0 + 0.18) * outerRy,
      cx + Math.cos(aMid) * waistRx,
      cy + Math.sin(aMid) * waistRy,
      cx + Math.cos(aMid) * waistRx,
      cy + Math.sin(aMid) * waistRy,
      loopGroup,
      STRAND_STEP_PX,
    );
    col.addCubic(
      cx + Math.cos(aMid) * waistRx,
      cy + Math.sin(aMid) * waistRy,
      cx + Math.cos(aMid) * waistRx,
      cy + Math.sin(aMid) * waistRy,
      cx + Math.cos(a1 - 0.18) * outerRx,
      cy + Math.sin(a1 - 0.18) * outerRy,
      cx + Math.cos(a1) * outerRx,
      cy + Math.sin(a1) * outerRy,
      loopGroup,
      STRAND_STEP_PX,
    );
  }
}

/**
 * Pure geometry builder for one row's sikku kolam from measured spread letter boxes.
 */
export function buildRowKolam(metrics: KolamRowMetrics): KolamGeometry {
  const col = new PointCollector();
  const { leftEndX, rightEndX, endTargetW, gapXs, gapWidths, letterXs } =
    computeSymmetrizedPositions(metrics);
  const cy = metrics.rowCenterY;
  const maxH = Math.max(24, metrics.bandHeight - 4);
  const endMaxH = Math.max(20, metrics.bandHeight * 0.74);

  // 1. Full-width mirrored sinuous framing strands (loopGroup = 1)
  addSinuousFramingStrands(
    col,
    metrics.wordCenterX,
    cy,
    metrics.bandHeight,
    leftEndX,
    endTargetW * 0.5,
    gapXs,
    letterXs,
  );

  // 2. Node motifs in each gap (80% of gap width, up to bandHeight) + smaller end nodes
  const nodes: Array<{ x: number; targetW: number; maxH: number; isEnd: boolean }> = [
    { x: leftEndX, targetW: endTargetW, maxH: endMaxH, isEnd: true },
    ...gapXs.map((x, idx) => ({
      x,
      targetW: gapWidths[idx] * 0.8,
      maxH,
      isEnd: false,
    })),
    { x: rightEndX, targetW: endTargetW, maxH: endMaxH, isEnd: true },
  ];

  nodes.forEach((node, idx) => {
    const loopGroup = 2 + idx;
    if (metrics.rowIndex === 0) {
      addHomeDiamondNode(col, node.x, cy, node.targetW, node.maxH, loopGroup, node.isEnd);
    } else if (metrics.rowIndex === 1) {
      addWorkInterlacedNode(col, node.x, cy, node.targetW, node.maxH, loopGroup, node.isEnd);
    } else if (metrics.rowIndex === 2) {
      addAboutBraidNode(col, node.x, cy, node.targetW, node.maxH, loopGroup, node.isEnd);
    } else {
      addNotesStarNode(col, node.x, cy, node.targetW, node.maxH, loopGroup, node.isEnd);
    }
  });

  return col.toKolam();
}
