import {
  W, H, PAPER, INK, INK08, INK40, INK60,
  INTER, PIXEL,
  clamp, lerp, seg, easeOutExpo, easeInOutCubic, easeInOutQuart,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare,
  drawHalftone, drawBar, drawPhone, drawText, drawMixedMasked, roundRect,
} from '../lib.js';

export const duration = 11.0;
export const poster = 8.4;

const ACCENT = '#ffe600';

function tactMark(ctx, size, color) {
  const s = size * 0.24;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.06);
  ctx.beginPath();
  ctx.arc(0, 0, s * 1.1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
  ctx.fill();
}

function drawVoiceWave(ctx, cx, cy, w, t, active, accent) {
  const bars = 13;
  const gap = w / (bars - 1);
  ctx.save();
  for (let i = 0; i < bars; i++) {
    const dist = Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
    const env = 1 - dist * 0.55;
    const wave = active
      ? 0.35 + 0.65 * Math.abs(Math.sin(t * 7.5 + i * 0.7))
      : 0.14;
    const h = 10 + 46 * env * wave;
    const bx = cx - w / 2 + i * gap - 4;
    roundRect(ctx, bx, cy - h / 2, 8, h, 4);
    ctx.fillStyle = active ? (i % 2 === 0 ? accent : INK) : INK40;
    ctx.fill();
  }
  ctx.restore();
}

function drawClockUI(ctx, cx, cy, r, t) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = ACCENT;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = INK;
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18));
    ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
    ctx.stroke();
  }

  const mAng = -Math.PI / 2 + t * 2.4;
  const hAng = -Math.PI / 2 + 0.9 + t * 0.2;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hAng) * (r * 0.45), cy + Math.sin(hAng) * (r * 0.45));
  ctx.stroke();

  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(mAng) * (r * 0.68), cy + Math.sin(mAng) * (r * 0.68));
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();
}

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 64, INK08);

  const sq = 136;
  const sqX = W / 2 - sq / 2;
  const sqY = H / 2 - sq / 2;

  const pw = 390;
  const ph = 700;
  const px = W / 2 - pw / 2;
  const py = 100;

  const openP = seg(t, 0.55, 1.15, easeInOutQuart);
  const closeP = seg(t, 10.35, 10.85, easeInOutQuart);
  const layoutP = openP * (1 - closeP);

  const gx = [
    lerp(sqX, px, layoutP),
    lerp(sqX + sq, px + pw, layoutP),
    lerp(sqX, 110, layoutP),
    lerp(sqX + sq, 1490, layoutP),
  ];
  const gy = [
    lerp(sqY, py, layoutP),
    lerp(sqY + sq, py + ph, layoutP),
  ];
  drawGuides(ctx, gx, gy, { color: 'rgba(11,11,11,0.16)', crossColor: INK40, cross: 8 });

  if (layoutP < 0.02) {
    drawAccentSquare(ctx, sqX, sqY, sq, sq, ACCENT, tactMark, {
      markColor: INK,
      handleSize: 12,
    });
    return;
  }

  const contentAlpha = seg(t, 0.96, 1.24, easeOutExpo) * (1 - seg(t, 10.22, 10.48, easeInOutCubic));

  if (layoutP < 0.99 && contentAlpha < 0.08) {
    const mw = lerp(sq, pw, layoutP);
    const mh = lerp(sq, ph, layoutP);
    const mx = lerp(sqX, px, layoutP);
    const my = lerp(sqY, py, layoutP);
    drawAccentSquare(ctx, mx, my, mw, mh, ACCENT, layoutP < 0.35 ? tactMark : null, {
      markColor: INK,
      handleSize: 12 * (1 - layoutP * 0.3),
      r: layoutP * 40,
    });
  }

  if (t >= 4.45 && t <= 5.05) {
    const hp = seg(t, 4.45, 5.05, easeInOutCubic);
    ctx.save();
    ctx.globalAlpha = Math.sin(hp * Math.PI) * 0.25;
    drawHalftone(ctx, W / 2, H / 2, hp * 1.1, ACCENT, 16);
    ctx.restore();
  }

  if (contentAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = contentAlpha;

    drawPhone(ctx, px, py, pw, ph, ACCENT);
    drawHandles(ctx, px, py, pw, ph, 10, INK);

    const sx = px + 34;
    const sw = pw - 68;

    const isClock = t < 4.75;
    if (isClock) {
      drawVoiceWave(ctx, W / 2, py + 110, 220, t, t >= 1.2 && t < 2.6, ACCENT);
      if (t >= 1.25) {
        const vp = seg(t, 1.25, 1.65, easeOutExpo);
        ctx.save();
        ctx.globalAlpha = vp * contentAlpha;
        drawText(ctx, 'Open Clock', W / 2, py + 190, 32, {
          font: INTER,
          weight: 500,
          color: INK,
          align: 'center',
        });
        ctx.restore();
      }
      if (t >= 2.2) {
        const cp = seg(t, 2.2, 2.65, easeOutExpo);
        ctx.save();
        ctx.globalAlpha = cp * contentAlpha;
        drawClockUI(ctx, W / 2, py + 430, 118 * (0.85 + 0.15 * cp), t);
        ctx.restore();
      }
    } else {
      drawVoiceWave(ctx, W / 2, py + 102, 210, t, t >= 4.95 && t < 6.2, ACCENT);
      if (t >= 4.95) {
        drawText(ctx, 'Send the message', W / 2, py + 174, 28, {
          font: INTER,
          weight: 500,
          color: INK,
          align: 'center',
        });
      }

      const typeP = seg(t, 5.45, 6.45, easeOutExpo);
      roundRect(ctx, sx, py + 220, sw, 118, 14);
      ctx.fillStyle = PAPER;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawBar(ctx, sx + 18, py + 248, (sw - 40) * typeP * 0.85, 18, INK, 4);
      drawBar(ctx, sx + 18, py + 280, (sw - 40) * clamp((typeP - 0.35) / 0.65) * 0.62, 18, INK40, 4);

      const sendX = sx + sw - 126;
      const sendY = py + 362;
      roundRect(ctx, sendX, sendY, 126, 54, 12);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawText(ctx, 'Send', sendX + 63, sendY + 37, 28, {
        font: INTER,
        weight: 500,
        color: INK,
        align: 'center',
      });

      const fingerP = seg(t, 6.25, 7.05, easeOutExpo);
      const fx = lerp(sx + 90, sendX - 30, fingerP);
      const fy = lerp(py + 480, sendY + 26, fingerP);
      ctx.save();
      ctx.beginPath();
      ctx.arc(fx, fy, 22, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(11,11,11,0.16)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
      ctx.restore();

      if (t >= 7.15) {
        const sp = seg(t, 7.15, 7.65, easeOutExpo);
        const shH = 228;
        const shY = py + ph - 52 - shH + (1 - sp) * 160;
        ctx.save();
        ctx.globalAlpha = sp * contentAlpha;
        roundRect(ctx, px + 24, shY, pw - 48, shH, 24);
        ctx.fillStyle = PAPER;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = INK;
        ctx.stroke();

        drawText(ctx, 'Send this?', W / 2, shY + 68, 38, {
          font: INTER,
          weight: 500,
          color: INK,
          align: 'center',
        });

        const bw = (pw - 108) / 2;
        const by = shY + 122;
        roundRect(ctx, px + 44, by, bw, 62, 12);
        ctx.fillStyle = PAPER;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawText(ctx, 'No', px + 44 + bw / 2, by + 42, 30, {
          font: INTER,
          weight: 500,
          color: INK,
          align: 'center',
        });

        roundRect(ctx, px + 64 + bw, by, bw, 62, 12);
        ctx.fillStyle = ACCENT;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawText(ctx, 'Yes', px + 64 + bw + bw / 2, by + 42, 30, {
          font: INTER,
          weight: 500,
          color: INK,
          align: 'center',
        });
        ctx.restore();
      }
    }

    drawMixedMasked(ctx, [{ text: 'Simple things' }], 110, 380, 74, t, 1.15, 4.75);
    drawMixedMasked(ctx, [
      { text: 'just ' },
      { text: 'run.', font: PIXEL, size: 78, color: INK },
    ], 110, 466, 74, t, 1.30, 4.75);

    if (t >= 1.25 && t <= 4.75) {
      const p = seg(t, 1.3, 1.8, easeOutExpo) * (1 - seg(t, 4.5, 4.75, easeInOutCubic));
      ctx.save();
      ctx.globalAlpha = p * contentAlpha;
      ctx.fillStyle = ACCENT;
      ctx.fillRect(110, 488, 280 * p, 10);
      ctx.restore();
    }

    drawMixedMasked(ctx, [{ text: 'It asks' }], 110, 380, 82, t, 4.85, 10.30);
    drawMixedMasked(ctx, [{ text: 'first.', font: PIXEL, size: 86, color: INK }], 110, 474, 82, t, 5.00, 10.30);
    if (t >= 4.95 && t <= 10.30) {
      const p = seg(t, 5.0, 5.5, easeOutExpo) * (1 - seg(t, 10.05, 10.30, easeInOutCubic));
      ctx.save();
      ctx.globalAlpha = p * contentAlpha;
      ctx.fillStyle = ACCENT;
      ctx.fillRect(110, 496, 220 * p, 10);
      ctx.restore();
    }

    drawHandles(ctx, px, py, pw, ph, 10, INK);
    ctx.restore();
  }
}
