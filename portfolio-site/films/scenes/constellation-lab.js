import {
  W, H, PAPER, INK, INK08, INK40, INK60,
  INTER, PIXEL,
  clamp, lerp, seg, easeOutExpo, easeInOutCubic, easeInOutQuart,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare,
  drawText, drawMixedMasked, roundRect, project3D,
} from '../lib.js';

export const duration = 11.8;
export const poster = 2.8;

const ACCENT = '#1400ff';

function constMark(ctx, size, color) {
  const s = size * 0.25;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(4, size * 0.055);
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 1.45, s * 0.45, -0.45, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s * 1.15, -s * 0.45, s * 0.24, 0, Math.PI * 2);
  ctx.fill();
}

const GLOBE_PTS = [];
for (let lat = -70; lat <= 70; lat += 14) {
  const la = (lat * Math.PI) / 180;
  const r = Math.cos(la);
  const count = Math.max(6, Math.round(r * 28));
  for (let i = 0; i < count; i++) {
    const lo = (i / count) * Math.PI * 2;
    GLOBE_PTS.push([r * Math.cos(lo), Math.sin(la), r * Math.sin(lo)]);
  }
}

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 56, INK08);

  const sq = 136;
  const sqX = W / 2 - sq / 2;
  const sqY = H / 2 - sq / 2;

  const bx = 130;
  const by = 228;
  const bw = 1340;
  const bh = 540;

  const openP = seg(t, 0.55, 1.15, easeInOutQuart);
  const closeP = seg(t, 11.15, 11.65, easeInOutQuart);
  const layoutP = openP * (1 - closeP);

  const gx = [
    lerp(sqX, bx, layoutP),
    lerp(sqX + sq, bx + bw, layoutP),
  ];
  const gy = [
    lerp(sqY, by, layoutP),
    lerp(sqY + sq, by + bh, layoutP),
  ];
  drawGuides(ctx, gx, gy, { color: 'rgba(11,11,11,0.16)', crossColor: INK40, cross: 8 });

  if (layoutP < 0.02) {
    drawAccentSquare(ctx, sqX, sqY, sq, sq, ACCENT, constMark, { handleSize: 12 });
    return;
  }

  const contentAlpha = seg(t, 0.96, 1.24, easeOutExpo) * (1 - seg(t, 11.02, 11.28, easeInOutCubic));

  if (layoutP < 0.99 && contentAlpha < 0.08) {
    const mw = lerp(sq, bw, layoutP);
    const mh = lerp(sq, bh, layoutP);
    const mx = lerp(sqX, bx, layoutP);
    const my = lerp(sqY, by, layoutP);
    drawAccentSquare(ctx, mx, my, mw, mh, ACCENT, layoutP < 0.35 ? constMark : null, {
      handleSize: 12 * (1 - layoutP * 0.3),
      r: layoutP * 14,
    });
  }

  if (contentAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = contentAlpha;

    const toBoard = seg(t, 4.45, 5.15, easeInOutQuart);

    if (toBoard < 0.99) {
      ctx.save();
      ctx.globalAlpha = (1 - toBoard) * contentAlpha;
      const gcx = W / 2 + toBoard * -180;
      const gcy = 505;
      const gScale = 215 * (1 - toBoard * 0.25);
      const ry = t * 0.55;
      const rx = 0.28;

      for (const pt of GLOBE_PTS) {
        const p = project3D(pt, rx, ry, gScale, gcx, gcy, 4.4);
        const front = p.z < 0;
        ctx.fillStyle = front ? INK : INK08;
        ctx.beginPath();
        ctx.arc(p.x, p.y, front ? 3.4 : 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      const targetPt = [0.62, -0.25, 0.74];
      const tp = project3D(targetPt, rx, ry, gScale, gcx, gcy, 4.4);
      if (tp.z < 0.1) {
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = ACCENT;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, 20, 0, Math.PI * 2);
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      const orbits = [
        { tilt: 0.42, rad: 1.48, speed: 1.15, ph: 0.2 },
        { tilt: -0.58, rad: 1.62, speed: 0.9, ph: 2.1 },
        { tilt: 0.95, rad: 1.56, speed: 1.05, ph: 4.0 },
      ];
      for (const ob of orbits) {
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const ox = Math.cos(a) * ob.rad;
          const oy = Math.sin(a) * Math.sin(ob.tilt) * ob.rad;
          const oz = Math.sin(a) * Math.cos(ob.tilt) * ob.rad;
          const p = project3D([ox, oy, oz], rx, ry * 0.25, gScale, gcx, gcy, 4.4);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = INK40;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        const sa = ob.ph + t * ob.speed;
        const arcStart = sa - 0.55;
        ctx.beginPath();
        for (let i = 0; i <= 18; i++) {
          const a = lerp(arcStart, sa, i / 18);
          const ox = Math.cos(a) * ob.rad;
          const oy = Math.sin(a) * Math.sin(ob.tilt) * ob.rad;
          const oz = Math.sin(a) * Math.cos(ob.tilt) * ob.rad;
          const p = project3D([ox, oy, oz], rx, ry * 0.25, gScale, gcx, gcy, 4.4);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 4.5;
        ctx.stroke();

        const sx = Math.cos(sa) * ob.rad;
        const sy = Math.sin(sa) * Math.sin(ob.tilt) * ob.rad;
        const sz = Math.sin(sa) * Math.cos(ob.tilt) * ob.rad;
        const sp = project3D([sx, sy, sz], rx, ry * 0.25, gScale, gcx, gcy, 4.4);
        ctx.fillStyle = ACCENT;
        ctx.fillRect(sp.x - 8, sp.y - 8, 16, 16);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.strokeRect(sp.x - 8, sp.y - 8, 16, 16);
      }
      ctx.restore();
    }

    if (toBoard > 0.15) {
      ctx.save();
      ctx.globalAlpha = seg(t, 4.65, 5.15, easeOutExpo) * contentAlpha;
      roundRect(ctx, bx, by, bw, bh, 14);
      ctx.fillStyle = PAPER;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();

      const rowH = 112;
      const startY = by + 98;
      const labelW = 140;
      const trackX = bx + labelW;
      const trackW = bw - labelW - 56;

      for (let i = 0; i < 3; i++) {
        const y = startY + i * (rowH + 22);
        roundRect(ctx, trackX, y, trackW, rowH, 12);
        ctx.fillStyle = PAPER;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = INK08;
        ctx.stroke();
        drawText(ctx, `S${i + 1}`, bx + 48, y + rowH / 2 + 12, 34, {
          font: PIXEL,
          color: INK,
        });
      }

      const packP = seg(t, 5.1, 6.2, easeOutExpo);
      const isCheck = t >= 7.65;
      const sweepP = seg(t, 7.75, 9.65, easeInOutCubic);
      const sweepX = lerp(trackX + trackW, trackX, sweepP);
      const moveFix = seg(t, 9.0, 9.75, easeOutExpo);

      const bars = [
        { r: 0, x: 0.06, w: 0.22 },
        { r: 0, x: 0.42, w: 0.18 },
        { r: 0, x: 0.72, w: 0.18 },
        { r: 1, x: 0.16, w: 0.25 },
        { r: 1, x: 0.56, w: 0.20, conflict: true },
        { r: 2, x: 0.04, w: 0.16 },
        { r: 2, x: 0.34, w: 0.26 },
        { r: 2, x: 0.76, w: 0.18 },
      ];

      for (const b of bars) {
        const y = startY + b.r * (rowH + 22) + 20;
        const h = rowH - 40;
        const shift = b.conflict ? moveFix * 0.18 : 0;
        const barX = trackX + (b.x + shift) * trackW;
        const barW = b.w * trackW * packP;
        const passed = isCheck && sweepX <= barX + barW * 0.5;
        const isBad = b.conflict && passed && moveFix < 0.5;

        roundRect(ctx, barX, y, Math.max(8, barW), h, 10);
        ctx.fillStyle = isBad ? PAPER : b.conflict && moveFix >= 0.5 ? ACCENT : ACCENT;
        ctx.fill();
        ctx.lineWidth = isBad ? 3 : 2;
        ctx.strokeStyle = isBad ? ACCENT : INK;
        ctx.stroke();

        if (passed) {
          ctx.save();
          ctx.strokeStyle = isBad ? ACCENT : PAPER;
          ctx.lineWidth = 4;
          const cx = barX + barW / 2;
          const cy = y + h / 2;
          ctx.beginPath();
          if (isBad) {
            ctx.moveTo(cx - 12, cy - 12);
            ctx.lineTo(cx + 12, cy + 12);
            ctx.moveTo(cx + 12, cy - 12);
            ctx.lineTo(cx - 12, cy + 12);
          } else {
            ctx.moveTo(cx - 14, cy);
            ctx.lineTo(cx - 3, cy + 11);
            ctx.lineTo(cx + 16, cy - 10);
          }
          ctx.stroke();
          ctx.restore();
        }
      }

      if (isCheck) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sweepX, by + 40);
        ctx.lineTo(sweepX, by + bh - 40);
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.fillRect(sweepX - 8, by + 26, 16, 16);
      }

      drawHandles(ctx, bx, by, bw, bh, 10, INK);
      ctx.restore();
    }

    drawMixedMasked(ctx, [
      { text: 'Short ' },
      { text: 'windows.', font: PIXEL, size: 92, color: ACCENT },
    ], bx, 168, 96, t, 1.05, 4.65);

    drawMixedMasked(ctx, [
      { text: 'One', font: PIXEL, size: 92, color: ACCENT },
      { text: ' solver plans.' },
    ], bx, 168, 96, t, 4.65, 7.65);

    drawMixedMasked(ctx, [
      { text: 'Another one ' },
      { text: 'checks.', font: PIXEL, size: 92, color: ACCENT },
    ], bx, 168, 96, t, 7.65, 11.12);

    ctx.restore();
  }
}
