import {
  W, H, PAPER, INK, INK08, INK40, INK60,
  INTER, PIXEL,
  clamp, lerp, seg, easeOutExpo, easeInOutCubic, easeInOutQuart,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare,
  drawHalftone, drawDotStream, drawBar, drawWindow, drawCursor,
  drawText, drawMaskedText, drawMixedMasked, roundRect,
} from '../lib.js';

export const duration = 11.4;
export const poster = 6.35;

const ACCENT = '#ff1f0f';

function palinMark(ctx, size, color) {
  const s = size * 0.24;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.06);
  ctx.beginPath();
  ctx.moveTo(-s * 1.15, -s * 0.55);
  ctx.lineTo(s * 0.55, -s * 0.55);
  ctx.lineTo(s * 0.55, s * 0.55);
  ctx.lineTo(-s * 0.4, s * 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-s * 0.72, s * 0.55, s * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s * 0.55, -s * 0.55, s * 0.24, 0, Math.PI * 2);
  ctx.fill();
}

function drawFormFields(ctx, fx, fy, fw, fills, focusIdx, btnPressed, accent, showSave = true) {
  const fieldX = fx + 48;
  const fieldW = fw - 96;
  const fieldH = 66;
  const gap = 30;
  const startY = fy + 96;

  for (let i = 0; i < 3; i++) {
    const y = startY + i * (fieldH + gap);
    const active = focusIdx === i;
    roundRect(ctx, fieldX, y, fieldW, fieldH, 12);
    ctx.fillStyle = PAPER;
    ctx.fill();
    ctx.lineWidth = active ? 3 : 2;
    ctx.strokeStyle = active ? accent : INK;
    ctx.stroke();

    const p = clamp(fills[i]);
    if (p > 0) {
      drawBar(ctx, fieldX + 20, y + 23, (fieldW - 40) * p * (i === 0 ? 0.62 : i === 1 ? 0.80 : 0.48), 20, active ? accent : INK, 4);
    } else {
      drawBar(ctx, fieldX + 20, y + 25, 160 + i * 32, 16, INK08, 4);
    }
    if (active) {
      const cx = fieldX + 20 + (fieldW - 40) * p * (i === 0 ? 0.62 : i === 1 ? 0.80 : 0.48) + 8;
      ctx.fillStyle = accent;
      ctx.fillRect(cx, y + 18, 4, 30);
    }
  }

  if (showSave) {
    const bx = fieldX + fieldW - 188;
    const by = startY + 3 * (fieldH + gap) + 12;
    const bw = 188;
    const bh = 68;
    roundRect(ctx, bx, by + btnPressed * 3, bw, bh, 12);
    ctx.fillStyle = btnPressed > 0.2 ? INK : accent;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    drawText(ctx, 'Save', bx + bw / 2, by + bh / 2 + 12 + btnPressed * 3, 32, {
      font: INTER,
      weight: 500,
      color: PAPER,
      align: 'center',
    });
  }
}

function drawTraceColumn(ctx, tx, ty, tw, th, visibleCount, litCount, pausedIdx, t, accent) {
  drawWindow(ctx, tx, ty, tw, th, accent, { barH: 48 });

  const pad = 26;
  const areaTop = ty + 70;
  const chipH = 42;
  const gap = 8;

  for (let i = 0; i < 9; i++) {
    const v = clamp(visibleCount - i);
    if (v <= 0) continue;
    const cy = areaTop + i * (chipH + gap);
    const dropY = (1 - easeOutExpo(v)) * -28;
    const isLit = litCount >= i + 1;
    const isPaused = pausedIdx === i + 1;

    ctx.save();
    ctx.translate(0, dropY);
    roundRect(ctx, tx + pad, cy, tw - pad * 2, chipH, 10);
    ctx.fillStyle = isLit ? accent : PAPER;
    ctx.fill();
    ctx.lineWidth = isPaused ? 3 : 2;
    ctx.strokeStyle = isPaused ? accent : isLit ? accent : INK;
    ctx.stroke();

    drawText(ctx, String(i + 1), tx + pad + 20, cy + 31, 28, {
      font: PIXEL,
      color: isLit ? PAPER : INK,
    });

    const barW = (tw - pad * 2 - 86) * (0.45 + ((i * 37) % 45) / 100);
    drawBar(ctx, tx + pad + 62, cy + 14, barW, 14, isLit ? 'rgba(253,252,252,0.72)' : INK40, 3);

    if (isPaused) {
      ctx.fillStyle = accent;
      ctx.fillRect(tx + tw - pad - 24, cy + 11, 5, 20);
      ctx.fillRect(tx + tw - pad - 14, cy + 11, 5, 20);
    }
    ctx.restore();
  }
}

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 64, INK08);

  const sq = 136;
  const sqX = W / 2 - sq / 2;
  const sqY = H / 2 - sq / 2;

  const formX = 140;
  const formY = 230;
  const formW = 860;
  const formH = 540;

  const traceX = 1060;
  const traceY = 230;
  const traceW = 400;
  const traceH = 540;

  const openP = seg(t, 0.55, 1.15, easeInOutQuart);
  const closeP = seg(t, 10.75, 11.25, easeInOutQuart);
  const layoutP = openP * (1 - closeP);

  const gx = [
    lerp(sqX, formX, layoutP),
    lerp(sqX + sq, formX + formW, layoutP),
    lerp(sqX + sq, traceX, layoutP),
    lerp(sqX + sq, traceX + traceW, layoutP),
  ];
  const gy = [
    lerp(sqY, formY, layoutP),
    lerp(sqY + sq, formY + formH, layoutP),
  ];
  drawGuides(ctx, gx, gy, {
    color: 'rgba(11,11,11,0.16)',
    crossColor: INK40,
    cross: 8,
  });

  if (layoutP < 0.02) {
    drawAccentSquare(ctx, sqX, sqY, sq, sq, ACCENT, palinMark, { handleSize: 12 });
    return;
  }

  if (t >= 4.45 && t <= 7.55) {
    const streamIn = seg(t, 4.5, 4.9, easeOutExpo);
    const streamOut = seg(t, 7.25, 7.55, easeInOutCubic);
    ctx.save();
    ctx.globalAlpha = streamIn * (1 - streamOut);
    drawDotStream(ctx, 0, formY - 30, W, formH + 60, t, ACCENT, {
      rows: 16,
      speed: 520,
      seed: 42,
    });
    ctx.restore();
  }

  if (t >= 4.42 && t <= 4.95) {
    const hp = seg(t, 4.42, 4.95, easeInOutCubic);
    ctx.save();
    ctx.globalAlpha = Math.sin(hp * Math.PI) * 0.22;
    drawHalftone(ctx, formX + formW - 140, formY + formH - 80, hp * 1.15, ACCENT, 16);
    ctx.restore();
  }

  const contentAlpha = seg(t, 0.96, 1.24, easeOutExpo) * (1 - seg(t, 10.62, 10.88, easeInOutCubic));

  if (layoutP < 0.99 && contentAlpha < 0.08) {
    const mw = lerp(sq, formW, layoutP);
    const mh = lerp(sq, formH, layoutP);
    const mx = lerp(sqX, formX, layoutP);
    const my = lerp(sqY, formY, layoutP);
    drawAccentSquare(ctx, mx, my, mw, mh, ACCENT, layoutP < 0.35 ? palinMark : null, {
      handleSize: 12 * (1 - layoutP * 0.3),
      r: layoutP * 14,
    });
  }

  if (contentAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = contentAlpha;

    const isBeat1 = t < 4.55;
    const isBeat2 = t >= 4.55 && t < 7.55;
    const isBeat3 = t >= 7.55;

    let fills = [0, 0, 0];
    let focusIdx = -1;
    let btnPressed = 0;
    let visibleChips = 0;
    let litChips = 0;
    let pausedIdx = -1;
    let curX = formX + 260;
    let curY = formY + 125;
    let curRing = 0;

    if (isBeat1) {
      fills = [
        seg(t, 1.55, 2.15, easeOutExpo),
        seg(t, 2.40, 2.95, easeOutExpo),
        seg(t, 3.20, 3.70, easeOutExpo),
      ];
      if (t >= 1.4 && t < 2.25) focusIdx = 0;
      else if (t >= 2.3 && t < 3.05) focusIdx = 1;
      else if (t >= 3.1 && t < 3.85) focusIdx = 2;

      if (t >= 4.08 && t <= 4.35) {
        btnPressed = Math.sin(seg(t, 4.08, 4.35, (v) => v) * Math.PI);
        curRing = seg(t, 4.10, 4.45, easeOutExpo);
      }

      const times = [1.45, 1.75, 2.05, 2.35, 2.65, 2.95, 3.25, 3.55, 4.10];
      for (const ct of times) {
        if (t >= ct) visibleChips += clamp((t - ct) / 0.25);
      }

      if (t < 1.45) {
        const p = seg(t, 1.15, 1.45, easeInOutCubic);
        curX = lerp(formX + 120, formX + 210, p);
        curY = lerp(formY + 80, formY + 128, p);
      } else if (t < 2.35) {
        const p = seg(t, 1.55, 2.15, easeOutExpo);
        curX = lerp(formX + 210, formX + 520, p);
        curY = formY + 128;
      } else if (t < 3.10) {
        const p = seg(t, 2.20, 2.45, easeInOutCubic);
        curX = lerp(formX + 520, formX + 610, seg(t, 2.45, 2.95, easeOutExpo));
        curY = lerp(formY + 128, formY + 224, p);
      } else if (t < 3.82) {
        const p = seg(t, 3.00, 3.25, easeInOutCubic);
        curX = lerp(formX + 610, formX + 430, seg(t, 3.25, 3.70, easeOutExpo));
        curY = lerp(formY + 224, formY + 320, p);
      } else {
        const p = seg(t, 3.80, 4.08, easeInOutCubic);
        curX = lerp(formX + 430, formX + formW - 72, p);
        curY = lerp(formY + 320, formY + 448, p);
      }
    } else if (isBeat2) {
      visibleChips = 9;
      const runP = seg(t, 4.85, 5.55, (v) => v);
      litChips = Math.min(9, Math.floor(runP * 9.99));
      fills = [
        seg(t, 4.90, 5.02, easeOutExpo),
        seg(t, 5.08, 5.20, easeOutExpo),
        seg(t, 5.26, 5.38, easeOutExpo),
      ];
      focusIdx = t < 5.05 ? 0 : t < 5.25 ? 1 : t < 5.45 ? 2 : -1;
      curX = formX + formW - 72;
      curY = formY + 448;
      if (t >= 5.45 && t <= 5.75) {
        btnPressed = Math.sin(seg(t, 5.45, 5.75, (v) => v) * Math.PI);
        curRing = seg(t, 5.48, 5.95, easeOutExpo);
      }
    } else {
      visibleChips = 9;
      const stopP = seg(t, 7.55, 7.95, (v) => v);
      litChips = Math.min(5, Math.floor(stopP * 5.4));
      if (t >= 7.95) pausedIdx = 6;
      fills = [1, 1, 0.35];
      curX = formX + 232;
      curY = formY + 318;
    }

    drawWindow(ctx, formX, formY, formW, formH, ACCENT, { barH: 48 });
    drawFormFields(ctx, formX, formY, formW, fills, focusIdx, btnPressed, ACCENT, true);
    drawTraceColumn(ctx, traceX, traceY, traceW, traceH, visibleChips, litChips, pausedIdx, t, ACCENT);

    if (isBeat3) {
      const dp = seg(t, 7.65, 8.10, easeOutExpo);
      const dw = 560;
      const dh = 264;
      const dx = formX + (formW - dw) / 2;
      const dy = formY + 104 + (1 - dp) * 44;
      ctx.save();
      ctx.globalAlpha = dp * contentAlpha;
      roundRect(ctx, dx, dy, dw, dh, 14);
      ctx.fillStyle = PAPER;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();

      drawBar(ctx, dx + 38, dy + 42, dw - 140, 22, INK, 4);
      drawBar(ctx, dx + 38, dy + 82, dw - 220, 16, INK40, 4);
      drawBar(ctx, dx + 38, dy + 112, dw - 180, 16, INK08, 4);

      const abw = 344;
      const abh = 66;
      const abx = dx + dw - abw - 34;
      const aby = dy + dh - abh - 32;
      roundRect(ctx, abx, aby, abw, abh, 12);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      drawText(ctx, 'Needs your approval', abx + abw / 2, aby + 44, 28, {
        font: INTER,
        weight: 500,
        color: PAPER,
        align: 'center',
      });
      ctx.restore();
    }

    if (isBeat3) {
      ctx.save();
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(curX - 24, curY);
      ctx.lineTo(curX + 24, curY);
      ctx.moveTo(curX, curY - 24);
      ctx.lineTo(curX, curY + 24);
      ctx.stroke();
      ctx.restore();
    }

    drawCursor(ctx, curX, curY, {
      pressed: btnPressed,
      ring: curRing,
      ringColor: ACCENT,
      scale: 1.3,
    });

    drawMixedMasked(ctx, [
      { text: 'Learn it ' },
      { text: 'once.', font: PIXEL, size: 92, color: ACCENT },
    ], formX, 168, 96, t, 1.05, 4.55);

    drawMixedMasked(ctx, [
      { text: 'Then ' },
      { text: 'repeat', font: PIXEL, size: 92, color: ACCENT },
      { text: ' it.' },
    ], formX, 168, 96, t, 4.55, 7.55);

    drawMixedMasked(ctx, [
      { text: 'Not sure? It ' },
      { text: 'asks.', font: PIXEL, size: 92, color: ACCENT },
    ], formX, 168, 96, t, 7.55, 10.72);

    if (t >= 4.6 && t <= 7.52) {
      const swap = seg(t, 5.25, 5.75, easeOutExpo);
      const pillX = formX + 48;
      const pillY = formY + 412;
      const enter = seg(t, 4.6, 5.0, easeOutExpo);
      const exit = seg(t, 7.25, 7.52, easeInOutCubic);
      ctx.save();
      ctx.globalAlpha = enter * (1 - exit) * contentAlpha;
      drawText(ctx, '34.12 s', pillX, pillY + 42, 46, {
        font: PIXEL,
        color: swap > 0.3 ? INK40 : INK,
      });
      if (swap > 0.2) {
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(pillX - 6, pillY + 26);
        ctx.lineTo(pillX + 148 * clamp((swap - 0.2) / 0.4), pillY + 26);
        ctx.stroke();
      }
      const fastX = pillX + 216;
      const fastP = seg(t, 5.42, 5.82, easeOutExpo);
      if (fastP > 0.01) {
        roundRect(ctx, fastX, pillY - 4, 198, 60, 10);
        ctx.fillStyle = ACCENT;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawText(ctx, '0.40 s', fastX + 99, pillY + 42, 46, {
          font: PIXEL,
          color: PAPER,
          align: 'center',
        });
      }
      ctx.restore();
    }

    drawHandles(ctx, formX, formY, formW, formH, 10, INK);
    drawHandles(ctx, traceX, traceY, traceW, traceH, 10, INK);
    ctx.restore();
  }
}
