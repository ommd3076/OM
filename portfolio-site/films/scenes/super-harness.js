import {
  W, H, PAPER, INK, INK08, INK40, INK60,
  INTER, PIXEL,
  clamp, lerp, seg, easeOutExpo, easeInOutCubic, easeInOutQuart,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare,
  drawHalftone, drawBar, drawWindow, drawText, drawMixedMasked, roundRect,
} from '../lib.js';

export const duration = 11.4;
export const poster = 8.4;

const ACCENT = '#ff0a8a';
const PANELS = ['Conversations', 'Study', 'Project runs', 'Research', 'Voice'];

function harnessMark(ctx, size, color) {
  const s = size * 0.25;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.06);
  ctx.strokeRect(-s * 1.15, -s * 0.85, s * 2.3, s * 1.7);
  ctx.fillRect(-s * 0.35, -s * 0.85, s * 0.16, s * 1.7);
  ctx.fillRect(s * 0.35, -s * 0.35, s * 0.45, s * 0.7);
}

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 64, INK08);

  const sq = 136;
  const sqX = W / 2 - sq / 2;
  const sqY = H / 2 - sq / 2;

  const wx = 120;
  const wy = 230;
  const ww = 1360;
  const wh = 540;

  const openP = seg(t, 0.55, 1.15, easeInOutQuart);
  const closeP = seg(t, 10.75, 11.25, easeInOutQuart);
  const layoutP = openP * (1 - closeP);

  const gx = [
    lerp(sqX, wx, layoutP),
    lerp(sqX + sq, wx + 290, layoutP),
    lerp(sqX + sq, wx + ww, layoutP),
  ];
  const gy = [
    lerp(sqY, wy, layoutP),
    lerp(sqY + sq, wy + wh, layoutP),
  ];
  drawGuides(ctx, gx, gy, { color: 'rgba(11,11,11,0.16)', crossColor: INK40, cross: 8 });

  if (layoutP < 0.02) {
    drawAccentSquare(ctx, sqX, sqY, sq, sq, ACCENT, harnessMark, { handleSize: 12 });
    return;
  }

  const contentAlpha = seg(t, 0.78, 1.12, easeOutExpo) * (1 - seg(t, 10.62, 10.88, easeInOutCubic));

  if (layoutP < 0.99 && contentAlpha < 0.25) {
    const mw = lerp(sq, ww, layoutP);
    const mh = lerp(sq, wh, layoutP);
    const mx = lerp(sqX, wx, layoutP);
    const my = lerp(sqY, wy, layoutP);
    drawAccentSquare(ctx, mx, my, mw, mh, ACCENT, layoutP < 0.35 ? harnessMark : null, {
      handleSize: 12 * (1 - layoutP * 0.3),
      r: layoutP * 14,
    });
  }

  if (t >= 3.8 && t <= 4.35) {
    const hp = seg(t, 3.8, 4.35, easeInOutCubic);
    ctx.save();
    ctx.globalAlpha = Math.sin(hp * Math.PI) * 0.18;
    drawHalftone(ctx, W / 2, H / 2, hp * 1.1, ACCENT, 16);
    ctx.restore();
  }

  if (contentAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = contentAlpha;

    const snapP = seg(t, 3.85, 4.55, easeInOutQuart);

    if (snapP < 0.99) {
      const cols = [
        { x: 120, y: 245, w: 420, h: 245 },
        { x: 575, y: 245, w: 420, h: 245 },
        { x: 1030, y: 245, w: 450, h: 245 },
        { x: 260, y: 525, w: 500, h: 235 },
        { x: 800, y: 525, w: 500, h: 235 },
      ];
      for (let i = 0; i < 5; i++) {
        const enter = seg(t, 1.1 + i * 0.14, 1.65 + i * 0.14, easeOutExpo);
        const target = {
          x: wx + 22,
          y: wy + 70 + i * 86,
          w: 248,
          h: 72,
        };
        const cx = lerp(cols[i].x, target.x, snapP);
        const cy = lerp(cols[i].y + (1 - enter) * 40, target.y, snapP);
        const cw = lerp(cols[i].w, target.w, snapP);
        const ch = lerp(cols[i].h, target.h, snapP);

        ctx.save();
        ctx.globalAlpha = enter * contentAlpha * (1 - snapP * 0.25);
        roundRect(ctx, cx, cy, cw, ch, 14);
        ctx.fillStyle = PAPER;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = i === 0 ? ACCENT : INK;
        ctx.stroke();

        drawText(ctx, PANELS[i], cx + 22, cy + 46, 28, {
          font: INTER,
          weight: 500,
          color: i === 0 ? ACCENT : INK,
        });
        if (snapP < 0.35) {
          drawBar(ctx, cx + 22, cy + 88, cw - 78, 16, INK08, 4);
          drawBar(ctx, cx + 22, cy + 122, cw - 140, 16, INK08, 4);
          drawBar(ctx, cx + 22, cy + 156, cw - 108, 16, INK40, 4);
        }
        ctx.restore();
      }
    }

    if (snapP > 0.25) {
      const wp = seg(t, 4.15, 4.6, easeOutExpo);
      ctx.save();
      ctx.globalAlpha = wp * contentAlpha;
      drawWindow(ctx, wx, wy, ww, wh, ACCENT, { barH: 48 });

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(wx + 290, wy + 48);
      ctx.lineTo(wx + 290, wy + wh);
      ctx.stroke();

      for (let i = 0; i < 5; i++) {
        const ty = wy + 80 + i * 86;
        roundRect(ctx, wx + 22, ty, 246, 68, 12);
        ctx.fillStyle = i === 0 ? ACCENT : PAPER;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = i === 0 ? ACCENT : INK08;
        ctx.stroke();
        drawText(ctx, PANELS[i], wx + 44, ty + 44, 26, {
          font: INTER,
          weight: 500,
          color: i === 0 ? PAPER : INK,
        });
      }

      const midY = wy + 48 + (wh - 48) / 2;
      ctx.strokeStyle = INK08;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(wx + 340, midY);
      ctx.lineTo(wx + ww - 50, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      const isGate = t >= 7.15;
      if (!isGate) {
        const runP = seg(t, 4.75, 6.65, easeInOutCubic);
        const pxPos = lerp(wx + 390, wx + ww - 120, runP);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wx + 340, midY);
        ctx.lineTo(pxPos, midY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pxPos, midY, 28, 0, Math.PI * 2);
        ctx.fillStyle = INK;
        ctx.fill();
        drawText(ctx, '?', pxPos, midY + 12, 34, {
          font: PIXEL,
          color: PAPER,
          align: 'center',
        });

        drawBar(ctx, wx + 360, wy + 112, 520, 18, INK08, 4);
        drawBar(ctx, wx + 360, wy + 148, 380, 18, INK08, 4);
        drawBar(ctx, wx + 360, wy + wh - 110, 440, 18, INK08, 4);
      } else {
        const gateX = wx + 860;
        const gateP = seg(t, 7.15, 7.55, easeOutExpo);
        const actionP = seg(t, 7.35, 8.25, easeOutExpo);
        const ax = lerp(wx + 390, gateX - 58, actionP);

        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(wx + 340, midY);
        ctx.lineTo(ax, midY);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(ax, midY, 28, 0, Math.PI * 2);
        ctx.fillStyle = ACCENT;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawText(ctx, '!', ax, midY + 12, 34, {
          font: PIXEL,
          color: PAPER,
          align: 'center',
        });

        const gh = 300 * gateP;
        roundRect(ctx, gateX - 18, midY - gh / 2, 36, gh, 8);
        ctx.fillStyle = ACCENT;
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = INK;
        ctx.stroke();

        const btnP = seg(t, 8.0, 8.45, easeOutExpo);
        if (btnP > 0.01) {
          const pulse = 1 + Math.sin(t * 7) * 0.05;
          ctx.save();
          ctx.translate(gateX + 190, midY);
          ctx.scale(pulse, pulse);
          roundRect(ctx, -110, -40, 220, 80, 14);
          ctx.fillStyle = PAPER;
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = ACCENT;
          ctx.stroke();
          drawText(ctx, 'YES', 0, 14, 38, {
            font: PIXEL,
            color: ACCENT,
            align: 'center',
          });
          ctx.restore();
        }
      }
      ctx.restore();
    }

    drawMixedMasked(ctx, [
      { text: 'One', font: PIXEL, size: 92, color: ACCENT },
      { text: ' workbench.' },
    ], wx, 168, 96, t, 1.05, 4.35);

    drawMixedMasked(ctx, [
      { text: 'Asking is ' },
      { text: 'free.', font: PIXEL, size: 92, color: ACCENT },
    ], wx, 168, 96, t, 4.35, 7.15);

    drawMixedMasked(ctx, [
      { text: 'Acting needs a ' },
      { text: 'yes.', font: PIXEL, size: 92, color: ACCENT },
    ], wx, 168, 96, t, 7.15, 10.72);

    drawHandles(ctx, wx, wy, ww, wh, 10, INK);
    ctx.restore();
  }
}
