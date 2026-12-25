import {
  W, H, PAPER, INK, INK08, INK40, INK60,
  INTER, PIXEL,
  clamp, lerp, seg, easeOutExpo, easeInOutCubic, easeInOutQuart,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare,
  drawCockpitFrame, drawDotStream, drawBar, drawText, drawMixedMasked, roundRect,
} from '../lib.js';

export const duration = 11.0;
export const poster = 7.4;

const ACCENT = '#ff5a00';

function zenMark(ctx, size, color) {
  const s = size * 0.24;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(5, size * 0.075);
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(-s * 1.1, -s * 0.7);
  ctx.lineTo(-s * 0.15, 0);
  ctx.lineTo(-s * 1.1, s * 0.7);
  ctx.moveTo(s * 0.15, s * 0.7);
  ctx.lineTo(s * 1.15, s * 0.7);
  ctx.stroke();
}

function drawTerm(ctx, x, y, w, h, unfoldP, t, showCmd) {
  const cut = 22;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.lineTo(x + w, y + cut);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x + cut, y + h);
  ctx.lineTo(x, y + h - cut);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = INK08;
  ctx.fillRect(x, y, w, 44);
  ctx.beginPath();
  ctx.arc(x + 30, y + 23, 5, 0, Math.PI * 2);
  ctx.fillStyle = ACCENT;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 50, y + 23, 5, 0, Math.PI * 2);
  ctx.fillStyle = INK40;
  ctx.fill();

  if (showCmd) {
    drawText(ctx, 'curl ... | sh', x + 26, y + 92, 28, {
      font: PIXEL,
      color: ACCENT,
    });
  }

  const lines = Math.floor((h - 130) / 28);
  for (let i = 0; i < lines; i++) {
    const lp = clamp(unfoldP * lines - i);
    if (lp <= 0) continue;
    const lw = (w - 64) * (0.35 + ((i * 29) % 58) / 100) * lp;
    drawBar(ctx, x + 26, y + 118 + i * 28, lw, 12, i % 4 === 0 ? INK : i % 3 === 0 ? INK40 : INK08, 3);
  }
  ctx.restore();
  drawCockpitFrame(ctx, x, y, w, h, cut, INK, 8);
}

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 64, INK08);

  const sq = 136;
  const sqX = W / 2 - sq / 2;
  const sqY = H / 2 - sq / 2;

  const openP = seg(t, 0.55, 1.15, easeInOutQuart);
  const closeP = seg(t, 10.35, 10.85, easeInOutQuart);
  const layoutP = openP * (1 - closeP);

  const gx = [
    lerp(sqX, 120, layoutP),
    lerp(sqX + sq, 1480, layoutP),
  ];
  const gy = [
    lerp(sqY, 240, layoutP),
    lerp(sqY + sq, 760, layoutP),
  ];
  drawGuides(ctx, gx, gy, { color: 'rgba(11,11,11,0.16)', crossColor: INK40, cross: 8 });

  if (layoutP < 0.02) {
    drawAccentSquare(ctx, sqX, sqY, sq, sq, ACCENT, zenMark, { handleSize: 12 });
    return;
  }

  const contentAlpha = seg(t, 0.96, 1.24, easeOutExpo) * (1 - seg(t, 10.22, 10.48, easeInOutCubic));

  if (layoutP < 0.99 && contentAlpha < 0.08) {
    const mw = lerp(sq, 1000, layoutP);
    const mh = lerp(sq, 480, layoutP);
    const mx = lerp(sqX, 300, layoutP);
    const my = lerp(sqY, 250, layoutP);
    drawAccentSquare(ctx, mx, my, mw, mh, ACCENT, layoutP < 0.35 ? zenMark : null, {
      handleSize: 12 * (1 - layoutP * 0.3),
      r: layoutP * 14,
    });
  }

  if (contentAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = contentAlpha;

    drawDotStream(ctx, 0, 210, W, 590, t, ACCENT, {
      rows: 16,
      speed: 260,
      seed: 19,
    });

    if (t < 5.0) {
      const foldP = seg(t, 2.55, 3.65, easeInOutQuart);
      const boxW = lerp(920, 480, foldP);
      const boxH = lerp(470, 96, foldP);
      const boxX = W / 2 - boxW / 2;
      const boxY = 500 - boxH / 2;

      drawCockpitFrame(ctx, boxX, boxY, boxW, boxH, 24, INK, 10);
      roundRect(ctx, boxX + 2, boxY + 2, boxW - 4, boxH - 4, 10);
      ctx.fillStyle = foldP > 0.7 ? ACCENT : PAPER;
      ctx.fill();

      if (foldP < 0.65) {
        ctx.save();
        ctx.globalAlpha = (1 - foldP / 0.65) * contentAlpha;
        for (let i = 0; i < 11; i++) {
          const lp = seg(t, 1.15 + i * 0.08, 1.45 + i * 0.08, easeOutExpo);
          const lw = (boxW - 100) * (0.3 + ((i * 37) % 62) / 100) * lp;
          drawBar(ctx, boxX + 44, boxY + 46 + i * 36, lw, 16, i % 4 === 0 ? ACCENT : i % 2 === 0 ? INK : INK40, 4);
        }
        ctx.restore();
      }

      if (foldP > 0.55) {
        const tp = seg(foldP, 0.55, 1.0, easeOutExpo);
        ctx.save();
        ctx.globalAlpha = tp * contentAlpha;
        drawText(ctx, 'curl ... | sh', W / 2, boxY + boxH / 2 + 16, 46, {
          font: PIXEL,
          color: PAPER,
          align: 'center',
        });
        ctx.restore();
      }
      drawHandles(ctx, boxX, boxY, boxW, boxH, 10, INK);
    } else {
      const slideP = seg(t, 5.0, 5.65, easeOutExpo);
      const unfoldP = seg(t, 6.2, 7.6, easeOutExpo);
      const showCmd = t >= 5.7;

      const t1 = { x: 120 - (1 - slideP) * 160, y: 268, w: 480, h: 250 };
      const t2 = { x: 640, y: 248 + (1 - slideP) * 120, w: 360, h: 500 };
      const t3 = { x: 1040 + (1 - slideP) * 160, y: 318, w: 440, h: 360 };

      drawTerm(ctx, t1.x, t1.y, t1.w, t1.h, unfoldP, t, showCmd);
      drawTerm(ctx, t2.x, t2.y, t2.w, t2.h, unfoldP, t, showCmd);
      drawTerm(ctx, t3.x, t3.y, t3.w, t3.h, unfoldP, t, showCmd);
    }

    drawMixedMasked(ctx, [
      { text: 'One', font: PIXEL, size: 92, color: ACCENT },
      { text: ' command.' },
    ], 120, 168, 96, t, 1.05, 5.0);

    drawMixedMasked(ctx, [
      { text: 'Any', font: PIXEL, size: 92, color: ACCENT },
      { text: ' terminal.' },
    ], 120, 168, 96, t, 5.0, 10.30);

    ctx.restore();
  }
}
