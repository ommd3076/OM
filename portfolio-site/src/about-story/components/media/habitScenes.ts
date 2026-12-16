export type HabitSceneId = 1 | 2 | 3 | 4 | 5 | 6;

const BG_TOP = '#0042af';
const BG_BOTTOM = '#010d6e';
const CREAM = '#fef1d0';

function easeCos(p: number): number {
  const c = Math.max(0, Math.min(1, p));
  return 0.5 - 0.5 * Math.cos(Math.PI * c);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function createNoiseTile(): HTMLCanvasElement {
  const size = 128;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const ctx = tile.getContext('2d');
  if (!ctx) return tile;

  const img = ctx.createImageData(size, size);
  const data = img.data;
  let seed = 1337;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = seed >>> 24;
    const bright = v > 127 ? 255 : 0;
    data[i] = bright;
    data[i + 1] = bright;
    data[i + 2] = bright;
    data[i + 3] = Math.round(((v & 0x7f) / 127) * 255);
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

function drawFilmGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pattern: CanvasPattern | null,
) {
  if (!pattern) return;
  ctx.save();
  ctx.globalAlpha = 0.06;
  const ox = Math.floor(Math.random() * 128);
  const oy = Math.floor(Math.random() * 128);
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pattern;
  ctx.fillRect(ox, oy, w + 128, h + 128);
  ctx.restore();
}

function drawSquarePixel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  alpha = 1,
) {
  if (alpha <= 0.01) return;
  const prev = ctx.globalAlpha;
  ctx.globalAlpha = prev * alpha;
  ctx.fillRect(Math.round(cx - size * 0.5), Math.round(cy - size * 0.5), size, size);
  ctx.globalAlpha = prev;
}

// Scene 1: Independent verifiers
// Tilted ellipse orbit, 6px square satellite, 4px-square pixel planet disc, dashed outer ring, cream ticks
function drawScene1(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  u: number,
) {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);
  const strokeW = 1.5 * dpr;

  ctx.strokeStyle = CREAM;
  ctx.fillStyle = CREAM;
  ctx.lineWidth = strokeW;

  // Dashed outer verification ring
  const ringR = minDim * 0.34;
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.setLineDash([4 * dpr, 5 * dpr]);
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Cream verification ticks around ring
  const tickCount = 12;
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2 - Math.PI * 0.5;
    const wave = clamp01(1 - Math.abs(((u * tickCount - i + tickCount) % tickCount) - 0.5) * 0.8);
    const inner = ringR + 4 * dpr;
    const outer = inner + (4 + 3 * wave) * dpr;
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.55 * wave;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
    ctx.restore();
  }

  // Pixel planet disc (made of 4px-square cells, no filled circles)
  const cell = Math.max(2, Math.round(4 * dpr));
  const planetR = minDim * 0.14;
  const cols = Math.floor((planetR * 2) / cell);
  for (let gx = -cols; gx <= cols; gx++) {
    for (let gy = -cols; gy <= cols; gy++) {
      const px = gx * cell;
      const py = gy * cell;
      const dist = Math.hypot(px, py);
      if (dist <= planetR) {
        const edgeFade = dist > planetR - cell * 0.7 ? 0.55 : 0.92;
        ctx.save();
        ctx.globalAlpha = edgeFade;
        ctx.fillRect(Math.round(cx + px - cell * 0.5), Math.round(cy + py - cell * 0.5), cell - dpr * 0.4, cell - dpr * 0.4);
        ctx.restore();
      }
    }
  }

  // Tilted ellipse orbit
  const rx = minDim * 0.38;
  const ry = minDim * 0.14;
  const tilt = -0.38;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 6px square satellite + trailing square breadcrumbs
  const satAngle = u * Math.PI * 2;
  const satSize = 6 * dpr;
  for (let t = 3; t >= 1; t--) {
    const ta = satAngle - t * 0.14;
    const tx = Math.cos(ta) * rx;
    const ty = Math.sin(ta) * ry;
    drawSquarePixel(ctx, tx, ty, satSize * (1 - t * 0.18), 0.35 - t * 0.08);
  }
  const sx = Math.cos(satAngle) * rx;
  const sy = Math.sin(satAngle) * ry;
  drawSquarePixel(ctx, sx, sy, satSize, 1);
  ctx.restore();
}

// Scene 2: Honest provenance
// 4x3 grid of 1px-stroked tag rects cycling VERIFIED, ESTIMATED, SYNTHETIC, UNVERIFIED
function drawScene2(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  u: number,
  monoFont: string,
) {
  const labels = ['VERIFIED', 'ESTIMATED', 'SYNTHETIC', 'UNVERIFIED'];
  const cols = 4;
  const rows = 3;
  const padX = w * 0.09;
  const padY = h * 0.18;
  const gapX = w * 0.025;
  const gapY = h * 0.055;
  const cellW = (w - padX * 2 - gapX * (cols - 1)) / cols;
  const cellH = (h - padY * 2 - gapY * (rows - 1)) / rows;

  const fontSize = Math.max(8, Math.round(10 * dpr));
  ctx.font = `500 ${fontSize}px ${monoFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeStyle = CREAM;
  ctx.fillStyle = CREAM;
  ctx.lineWidth = Math.max(1, 1 * dpr);

  const flipDur = 0.6 / 7; // 0.6s out of 7s
  const slotDur = 1 / 12;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const x = padX + c * (cellW + gapX);
      const y = padY + r * (cellH + gapY);

      const trigger = idx * slotDur;
      const delta = (u - trigger + 1) % 1;
      const isFlipping = delta < flipDur;
      const flipP = isFlipping ? easeCos(delta / flipDur) : 1;

      const baseLabelIdx = (idx + (delta < trigger ? 0 : 1)) % labels.length;
      const prevLabelIdx = (baseLabelIdx + labels.length - 1) % labels.length;
      const activeText = flipP < 0.5 ? labels[prevLabelIdx] : labels[baseLabelIdx];
      const scaleY = isFlipping ? Math.abs(Math.cos(flipP * Math.PI)) : 1;

      ctx.save();
      ctx.globalAlpha = 0.68;
      ctx.strokeRect(Math.round(x), Math.round(y), Math.round(cellW), Math.round(cellH));

      // Clip inside tag rect for vertical wipe flip
      ctx.beginPath();
      ctx.rect(x + 1, y + 1, cellW - 2, cellH - 2);
      ctx.clip();

      ctx.translate(x + cellW * 0.5, y + cellH * 0.5);
      ctx.scale(1, Math.max(0.05, scaleY));
      ctx.globalAlpha = activeText === 'VERIFIED' ? 0.98 : 0.72;
      ctx.fillText(activeText, 0, 0.5 * dpr);
      ctx.restore();
    }
  }
}

// Scene 3: Formal foundations
// 7 NFA nodes (12,50)..(90,72) morphing to 4 DFA nodes (25,40)..(80,62) with curved arrows & square arrowheads
function drawScene3(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  u: number,
) {
  const nfa: Array<[number, number]> = [
    [12, 50],
    [30, 28],
    [32, 72],
    [52, 42],
    [54, 68],
    [74, 30],
    [90, 72],
  ];
  const dfa: Array<[number, number]> = [
    [25, 40],
    [45, 62],
    [62, 36],
    [80, 62],
  ];

  // Ping-pong morph: NFA (0..0.2) -> morph (0.2..0.45) -> DFA (0.45..0.7) -> morph back (0.7..0.95)
  let morph = 0;
  if (u >= 0.2 && u < 0.45) {
    morph = easeCos((u - 0.2) / 0.25);
  } else if (u >= 0.45 && u < 0.7) {
    morph = 1;
  } else if (u >= 0.7 && u < 0.95) {
    morph = 1 - easeCos((u - 0.7) / 0.25);
  }

  const pts = nfa.map(([nx, ny], i) => {
    const [dx, dy] = dfa[i % dfa.length];
    return [lerp(nx, dx, morph) * 0.01 * w, lerp(ny, dy, morph) * 0.01 * h] as [number, number];
  });

  const edges: Array<[number, number, number]> = [
    [0, 1, -18],
    [0, 2, 18],
    [1, 3, -12],
    [2, 4, 12],
    [3, 5, -14],
    [4, 6, 14],
    [3, 4, 10],
  ];

  const strokeW = 1.5 * dpr;
  ctx.strokeStyle = CREAM;
  ctx.fillStyle = CREAM;
  ctx.lineWidth = strokeW;

  for (const [aIdx, bIdx, curve] of edges) {
    const [ax, ay] = pts[aIdx];
    const [bx, by] = pts[bIdx];
    const mx = (ax + bx) * 0.5;
    const my = (ay + by) * 0.5 + curve * (h / 240);

    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(mx, my, bx, by);
    ctx.stroke();

    // Square-pixel arrowhead near target
    const t = 0.78;
    const qx = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * bx;
    const qy = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * by;
    drawSquarePixel(ctx, qx, qy, 4 * dpr, 0.9);
    ctx.restore();
  }

  const nodeR = Math.min(w, h) * 0.048;
  for (let i = 0; i < pts.length; i++) {
    const [px, py] = pts[i];
    const isMerged = morph > 0.85 && i >= dfa.length;
    const alpha = isMerged ? 0 : 0.95;
    if (alpha <= 0.01) continue;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = BG_BOTTOM;
    ctx.beginPath();
    ctx.arc(px, py, nodeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Inner square core
    drawSquarePixel(ctx, px, py, 3.5 * dpr, 0.9);
    ctx.restore();
  }
}

// Scene 4: Explicit permission gates
// Baseline, 2 vertical gate bars at 70%/76% opening to 60%/86%, 6x6px square packets waiting, blinking "yes?" -> static "yes"
function drawScene4(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  u: number,
  monoFont: string,
) {
  const strokeW = 1.5 * dpr;
  ctx.strokeStyle = CREAM;
  ctx.fillStyle = CREAM;
  ctx.lineWidth = strokeW;

  const baseY = h * 0.62;
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, baseY);
  ctx.lineTo(w * 0.92, baseY);
  ctx.stroke();
  ctx.restore();

  // Gate opening phase: closed 0..0.38, opening 0.38..0.52, open 0.52..0.82, closing 0.82..0.96
  let open = 0;
  if (u >= 0.38 && u < 0.52) {
    open = easeCos((u - 0.38) / 0.14);
  } else if (u >= 0.52 && u < 0.82) {
    open = 1;
  } else if (u >= 0.82 && u < 0.96) {
    open = 1 - easeCos((u - 0.82) / 0.14);
  }

  const gateLeftX = lerp(w * 0.7, w * 0.6, open);
  const gateRightX = lerp(w * 0.76, w * 0.86, open);
  const gateTop = h * 0.3;
  const gateBot = h * 0.66;

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(gateLeftX, gateTop);
  ctx.lineTo(gateLeftX, gateBot);
  ctx.moveTo(gateRightX, gateTop);
  ctx.lineTo(gateRightX, gateBot);
  ctx.stroke();
  ctx.restore();

  // 6x6px square packets waiting before gate, then passing through when open
  const pktSize = 6 * dpr;
  const pktCount = 4;
  for (let i = 0; i < pktCount; i++) {
    const startX = w * 0.16 + i * w * 0.12;
    const waitX = w * 0.55 - i * w * 0.08;
    let px = waitX;
    let alpha = 0.9;
    if (u < 0.38) {
      const p = clamp01((u / 0.38) * 1.1 - i * 0.08);
      px = lerp(startX, waitX, easeCos(p));
    } else if (u >= 0.52 && u < 0.85) {
      const passP = clamp01(((u - 0.52) / 0.33) * 1.2 - i * 0.12);
      px = lerp(waitX, w * 0.88, easeCos(passP));
      alpha = passP > 0.85 ? 1 - (passP - 0.85) / 0.15 : 1;
    }
    drawSquarePixel(ctx, px, baseY - pktSize * 0.9, pktSize, alpha);
  }

  // Blinking "yes?" while waiting -> static "yes" when open
  const isApproved = open > 0.65;
  const label = isApproved ? 'yes' : 'yes?';
  const blink = isApproved ? 1 : (Math.sin(u * Math.PI * 16) > -0.2 ? 0.9 : 0.25);

  const fontSize = Math.max(10, Math.round(12 * dpr));
  ctx.font = `500 ${fontSize}px ${monoFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.fillText(label, (gateLeftX + gateRightX) * 0.5, gateTop - 8 * dpr);
  ctx.restore();
}

// Scene 5: Local-first cryptography
// 6x4 data squares + square-cell shackle/body lock closing at u=0.30..0.45 and seeded 0.5s scrambling 0.45..0.95
function drawScene5(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  u: number,
) {
  ctx.fillStyle = CREAM;
  ctx.strokeStyle = CREAM;

  // 6x4 data grid on left
  const cols = 6;
  const rows = 4;
  const cell = Math.max(4, Math.round(Math.min(w, h) * 0.055));
  const gap = Math.max(2, Math.round(cell * 0.45));
  const gridX = w * 0.14;
  const gridY = h * 0.5 - ((rows * (cell + gap) - gap) * 0.5);

  const scrambling = u >= 0.45 && u <= 0.95;
  const step = scrambling ? Math.floor(((u - 0.45) * 7) / 0.5) : 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let hash = (r * 31 + c * 17 + step * 73) % 11;
      const alpha = scrambling ? (hash > 4 ? 0.95 : 0.25) : 0.85;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillRect(
        Math.round(gridX + c * (cell + gap)),
        Math.round(gridY + r * (cell + gap)),
        cell,
        cell,
      );
      ctx.restore();
    }
  }

  // Square-cell lock on right
  const lockCx = w * 0.74;
  const lockCy = h * 0.54;
  const uCell = Math.max(3, Math.round(Math.min(w, h) * 0.038));

  // Shackle closing u = 0.30..0.45
  let closed = 0;
  if (u >= 0.3 && u < 0.45) {
    closed = easeCos((u - 0.3) / 0.15);
  } else if (u >= 0.45 && u < 0.95) {
    closed = 1;
  } else if (u >= 0.95) {
    closed = 1 - easeCos((u - 0.95) / 0.05);
  }

  const shackleLift = (1 - closed) * uCell * 1.4;

  // Lock body (5x4 square cells)
  for (let bx = -2; bx <= 2; bx++) {
    for (let by = 0; by <= 3; by++) {
      const isKeyhole = bx === 0 && (by === 1 || by === 2);
      if (isKeyhole) continue;
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.fillRect(
        Math.round(lockCx + bx * uCell - uCell * 0.5),
        Math.round(lockCy + by * uCell - uCell * 0.5),
        uCell - dpr * 0.5,
        uCell - dpr * 0.5,
      );
      ctx.restore();
    }
  }

  // Lock shackle (square pixels)
  const shacklePts: Array<[number, number]> = [
    [-1.5, -1],
    [-1.5, -2],
    [-1.5, -3],
    [-0.5, -3.5],
    [0.5, -3.5],
    [1.5, -3],
    [1.5, -2],
    [1.5, -1],
  ];
  for (const [sx, sy] of shacklePts) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.fillRect(
      Math.round(lockCx + sx * uCell - uCell * 0.45),
      Math.round(lockCy + sy * uCell - shackleLift - uCell * 0.45),
      uCell * 0.85,
      uCell * 0.85,
    );
    ctx.restore();
  }
}

// Scene 6: Failure notes
// Horizontal line 0.00..0.35, 2% gap at x=60%, 3 diagonal 45° stitch strokes 0.40..0.70, "fixed" fade-in 0.75..0.85
function drawScene6(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  u: number,
  monoFont: string,
) {
  const strokeW = 1.5 * dpr;
  ctx.strokeStyle = CREAM;
  ctx.fillStyle = CREAM;
  ctx.lineWidth = strokeW;

  const y = h * 0.54;
  const startX = w * 0.12;
  const endX = w * 0.88;
  const gapLeft = w * 0.59;
  const gapRight = w * 0.61;

  const lineP = clamp01(u / 0.35);
  const drawnX = lerp(startX, endX, easeCos(lineP));

  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  // Left segment up to gap
  if (drawnX > startX) {
    ctx.moveTo(startX, y);
    ctx.lineTo(Math.min(drawnX, gapLeft), y);
  }
  // Right segment after gap
  if (drawnX > gapRight) {
    ctx.moveTo(gapRight, y);
    ctx.lineTo(drawnX, y);
  }
  ctx.stroke();
  ctx.restore();

  // 3 diagonal 45° stitch strokes across gap during 0.40..0.70
  const stitchP = clamp01((u - 0.4) / 0.3);
  const stitchOffsets = [-6, 0, 6];
  const stitchLen = 9 * dpr;

  for (let i = 0; i < stitchOffsets.length; i++) {
    const localP = clamp01(stitchP * 3 - i);
    if (localP <= 0) continue;
    const sx = w * 0.6 + stitchOffsets[i] * dpr;
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.beginPath();
    ctx.moveTo(sx - stitchLen * 0.5, y - stitchLen * 0.5);
    ctx.lineTo(
      lerp(sx - stitchLen * 0.5, sx + stitchLen * 0.5, localP),
      lerp(y - stitchLen * 0.5, y + stitchLen * 0.5, localP),
    );
    ctx.stroke();
    ctx.restore();
  }

  // "fixed" fade-in 0.75..0.85
  let textAlpha = 0;
  if (u >= 0.75 && u < 0.85) {
    textAlpha = easeCos((u - 0.75) / 0.1);
  } else if (u >= 0.85 && u < 0.96) {
    textAlpha = 1;
  } else if (u >= 0.96) {
    textAlpha = 1 - easeCos((u - 0.96) / 0.04);
  }

  if (textAlpha > 0.01) {
    const fontSize = Math.max(10, Math.round(11 * dpr));
    ctx.font = `500 ${fontSize}px ${monoFont}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.save();
    ctx.globalAlpha = textAlpha * 0.92;
    ctx.fillText('fixed', w * 0.6, y - 14 * dpr);
    ctx.restore();
  }
}

export function drawHabitScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  scene: HabitSceneId,
  u: number,
  noisePattern: CanvasPattern | null,
  monoFont: string,
) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, BG_TOP);
  grad.addColorStop(1, BG_BOTTOM);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  switch (scene) {
    case 1:
      drawScene1(ctx, w, h, dpr, u);
      break;
    case 2:
      drawScene2(ctx, w, h, dpr, u, monoFont);
      break;
    case 3:
      drawScene3(ctx, w, h, dpr, u);
      break;
    case 4:
      drawScene4(ctx, w, h, dpr, u, monoFont);
      break;
    case 5:
      drawScene5(ctx, w, h, dpr, u);
      break;
    case 6:
      drawScene6(ctx, w, h, dpr, u, monoFont);
      break;
  }

  drawFilmGrain(ctx, w, h, noisePattern);
}
