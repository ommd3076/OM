import {
  W, H, PAPER, INK, INK08, INK40, INK60,
  INTER, PIXEL,
  clamp, lerp, seg, easeOutExpo, easeInOutCubic, easeInOutQuart,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare,
  drawText, drawMixedMasked, roundRect,
} from '../lib.js';

export const duration = 11.6;
export const poster = 6.2;

const ACCENT = '#2bff00';
const CHECKS = ['Dead rules', 'Loops', 'Missing paths', 'Gaps'];

function ruleMark(ctx, size, color) {
  const s = size * 0.24;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.06);
  ctx.beginPath();
  ctx.moveTo(-s * 1.1, 0);
  ctx.lineTo(s * 0.9, -s * 0.65);
  ctx.moveTo(-s * 1.1, 0);
  ctx.lineTo(s * 0.9, s * 0.65);
  ctx.stroke();
  for (const [nx, ny] of [[-s * 1.1, 0], [s * 0.9, -s * 0.65], [s * 0.9, s * 0.65]]) {
    ctx.beginPath();
    ctx.arc(nx, ny, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHighlightWord(ctx, text, x, y, size, t, start, end) {
  if (t < start || t > end) return;
  const p = seg(t, start, start + 0.4, easeOutExpo) * (1 - seg(t, end - 0.25, end, easeInOutCubic));
  if (p <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = p;
  ctx.font = `400 ${size}px ${PIXEL}`;
  const tw = ctx.measureText(text).width;
  roundRect(ctx, x - 12, y - size * 0.78, tw + 24, size * 0.96, 8);
  ctx.fillStyle = ACCENT;
  ctx.fill();
  drawText(ctx, text, x, y, size, { font: PIXEL, color: INK });
  ctx.restore();
}

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 64, INK08);

  const sq = 136;
  const sqX = W / 2 - sq / 2;
  const sqY = H / 2 - sq / 2;

  const bx = 120;
  const by = 228;
  const bw = 960;
  const bh = 540;

  const cxPanel = 1120;
  const cwPanel = 360;

  const openP = seg(t, 0.55, 1.15, easeInOutQuart);
  const closeP = seg(t, 10.95, 11.45, easeInOutQuart);
  const layoutP = openP * (1 - closeP);

  const gx = [
    lerp(sqX, bx, layoutP),
    lerp(sqX + sq, bx + bw, layoutP),
    lerp(sqX + sq, cxPanel, layoutP),
    lerp(sqX + sq, cxPanel + cwPanel, layoutP),
  ];
  const gy = [
    lerp(sqY, by, layoutP),
    lerp(sqY + sq, by + bh, layoutP),
  ];
  drawGuides(ctx, gx, gy, { color: 'rgba(11,11,11,0.16)', crossColor: INK40, cross: 8 });

  if (layoutP < 0.02) {
    drawAccentSquare(ctx, sqX, sqY, sq, sq, ACCENT, ruleMark, {
      markColor: INK,
      handleSize: 12,
    });
    return;
  }

  const contentAlpha = seg(t, 0.78, 1.12, easeOutExpo) * (1 - seg(t, 10.82, 11.08, easeInOutCubic));

  if (layoutP < 0.99 && contentAlpha < 0.25) {
    const mw = lerp(sq, bw, layoutP);
    const mh = lerp(sq, bh, layoutP);
    const mx = lerp(sqX, bx, layoutP);
    const my = lerp(sqY, by, layoutP);
    drawAccentSquare(ctx, mx, my, mw, mh, ACCENT, layoutP < 0.35 ? ruleMark : null, {
      markColor: INK,
      handleSize: 12 * (1 - layoutP * 0.3),
      r: layoutP * 14,
    });
  }

  if (contentAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = contentAlpha;

    roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    roundRect(ctx, cxPanel, by, cwPanel, bh, 14);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();

    const nodes = [
      { x: bx + 115, y: by + 270, w: 124, h: 76 },
      { x: bx + 360, y: by + 150, w: 144, h: 82 },
      { x: bx + 360, y: by + 380, w: 144, h: 82 },
      { x: bx + 615, y: by + 270, w: 136, h: 82 },
      { x: bx + 845, y: by + 270, w: 124, h: 76 },
    ];

    const isLoopFound = t >= 4.7 && t < 7.9;
    const isFixed = t >= 7.9;

    const wires = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ];
    for (let i = 0; i < wires.length; i++) {
      const p = seg(t, 1.45 + i * 0.22, 2.05 + i * 0.22, easeOutExpo);
      if (p <= 0) continue;
      const a = nodes[wires[i][0]];
      const b = nodes[wires[i][1]];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(a.x + a.w / 2, a.y);
      ctx.lineTo(lerp(a.x + a.w / 2, b.x - b.w / 2, p), lerp(a.y, b.y, p));
      ctx.stroke();
    }

    const fixP = seg(t, 7.9, 8.5, easeInOutQuart);
    if (fixP < 0.99 && t >= 2.2) {
      const n3 = nodes[3];
      const n1 = nodes[1];
      ctx.save();
      ctx.globalAlpha = (1 - fixP) * contentAlpha;
      ctx.strokeStyle = isLoopFound ? INK : INK40;
      ctx.lineWidth = isLoopFound ? 4 : 3;
      ctx.beginPath();
      ctx.moveTo(n3.x, n3.y - n3.h / 2);
      ctx.quadraticCurveTo(n3.x - 10, n1.y - 125, n1.x, n1.y - n1.h / 2);
      ctx.stroke();
      ctx.restore();
    }

    if (fixP > 0.01) {
      const n3 = nodes[3];
      const n4 = nodes[4];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(n3.x + n3.w / 2, n3.y);
      ctx.lineTo(lerp(n3.x + n3.w / 2, n4.x - n4.w / 2, fixP), n4.y);
      ctx.stroke();
    }

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const np = seg(t, 1.05 + i * 0.12, 1.55 + i * 0.12, easeOutExpo);
      if (np <= 0) continue;
      const ny = n.y - (1 - np) * 32;
      const highlight = (i === 3 && isLoopFound) || (i === 4 && isFixed && t >= 9.05);
      roundRect(ctx, n.x - n.w / 2, ny - n.h / 2, n.w, n.h, 14);
      ctx.fillStyle = highlight ? ACCENT : PAPER;
      ctx.fill();
      ctx.lineWidth = highlight ? 3 : 2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      ctx.fillStyle = highlight ? INK : INK40;
      roundRect(ctx, n.x - n.w * 0.28, ny - 8, n.w * 0.56, 16, 4);
      ctx.fill();
    }

    if (t >= 3.9 && t < 7.9) {
      const pp = seg(t, 3.9, 4.9, easeInOutCubic);
      const pxPos = lerp(nodes[0].x, nodes[3].x, pp);
      const pyPos = pp < 0.5 ? lerp(nodes[0].y, nodes[1].y, pp * 2) : lerp(nodes[1].y, nodes[3].y, (pp - 0.5) * 2);
      ctx.beginPath();
      ctx.arc(pxPos, pyPos, 15, 0, Math.PI * 2);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    } else if (t >= 8.3 && t <= 9.2) {
      const pp = seg(t, 8.3, 9.15, easeOutExpo);
      const pxPos = lerp(nodes[0].x, nodes[4].x, pp);
      ctx.beginPath();
      ctx.arc(pxPos, nodes[0].y, 15, 0, Math.PI * 2);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }

    if (t >= 9.05) {
      const lp = seg(t, 9.05, 9.5, easeOutExpo);
      const lx = nodes[4].x;
      const ly = nodes[4].y - 98;
      ctx.save();
      ctx.globalAlpha = lp * contentAlpha;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(lx, ly - 10, 14, Math.PI, 0);
      ctx.stroke();
      roundRect(ctx, lx - 22, ly - 10, 44, 34, 6);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < CHECKS.length; i++) {
      const ry = by + 98 + i * 106;
      const ticked = t >= 4.75 + i * 0.42;
      const isBad = i === 1 && isLoopFound;

      roundRect(ctx, cxPanel + 24, ry - 32, cwPanel - 48, 68, 12);
      ctx.fillStyle = isBad ? ACCENT : ticked ? PAPER : PAPER;
      ctx.fill();
      ctx.lineWidth = isBad ? 3 : 2;
      ctx.strokeStyle = ticked ? INK : INK08;
      ctx.stroke();

      drawText(ctx, CHECKS[i], cxPanel + 44, ry + 12, 28, {
        font: INTER,
        weight: 500,
        color: ticked ? INK : INK40,
      });

      if (ticked) {
        const tx = cxPanel + cwPanel - 62;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        if (isBad) {
          ctx.moveTo(tx - 9, ry - 9);
          ctx.lineTo(tx + 9, ry + 9);
          ctx.moveTo(tx + 9, ry - 9);
          ctx.lineTo(tx - 9, ry + 9);
        } else {
          ctx.moveTo(tx - 10, ry);
          ctx.lineTo(tx - 2, ry + 8);
          ctx.lineTo(tx + 12, ry - 8);
        }
        ctx.stroke();
      }
    }

    drawMixedMasked(ctx, [{ text: 'Draw the rules.' }], bx, 168, 96, t, 1.05, 4.65);
    drawMixedMasked(ctx, [{ text: 'Catch the broken ones.' }], bx, 168, 86, t, 4.65, 7.9);
    drawMixedMasked(ctx, [{ text: 'Then ' }], bx, 168, 96, t, 7.9, 10.92);
    drawHighlightWord(ctx, 'publish.', bx + 258, 168, 92, t, 8.0, 10.92);

    drawHandles(ctx, bx, by, bw, bh, 10, INK);
    drawHandles(ctx, cxPanel, by, cwPanel, bh, 10, INK);
    ctx.restore();
  }
}
