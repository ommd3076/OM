// Shared film for projects that have real screenshots: the accent square opens into a window,
// real app screens slide through it under a short line, then it closes back to the square.
// Screenshots come from the projects' own GitHub repositories.
import {
  W, H, INK08, INK40, PIXEL, lerp, seg, easeInOutQuart, easeOutExpo,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare, drawMixedMasked,
} from './lib.js';

const [BX, BY, BW, BH] = [130, 214, 1340, 600];
const EACH = 3.3;
const T0 = 1.15;

const load = async (src) => {
  const im = new Image();
  im.src = src;
  await im.decode();
  return im;
};

/** shots: { src, from: [x, y, w], to: [x, y, w], text: [pixelWord, rest] }; crops are fractions of the picture's width. */
export async function makeShots({ accent, mark, shots, markColor }) {
  const pics = await Promise.all(shots.map((s) => load(s.src)));
  const end = T0 + shots.length * EACH;
  const duration = end + 0.75;

  function draw(ctx, t) {
    fillPaper(ctx);
    drawGrid(ctx, 56, INK08);
    const sq = 136;
    const open = seg(t, 0.55, T0, easeInOutQuart) * (1 - seg(t, end, end + 0.55, easeInOutQuart));
    const x = lerp(W / 2 - sq / 2, BX, open);
    const y = lerp(H / 2 - sq / 2, BY, open);
    const w = lerp(sq, BW, open);
    const h = lerp(sq, BH, open);
    drawGuides(ctx, [x, x + w], [y, y + h], { color: 'rgba(11,11,11,0.16)', crossColor: INK40, cross: 8 });
    drawAccentSquare(ctx, x, y, w, h, accent, open < 0.02 ? mark : null, { handleSize: 0, markColor });

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    shots.forEach((s, i) => {
      const a = T0 - 0.1 + i * EACH;
      const wipe = seg(t, a, a + 0.75, easeInOutQuart);
      const gone = i === shots.length - 1 ? seg(t, end - 0.45, end, easeInOutQuart) : 0;
      if (wipe <= 0 || gone >= 1) return;
      const k = seg(t, a, a + EACH + 0.7, (v) => 1 - Math.pow(1 - v, 2));
      const im = pics[i];
      const [cx, cy, cw] = s.from.map((v, j) => lerp(v, s.to[j], k) * im.width);
      ctx.save();
      ctx.beginPath();
      ctx.rect(BX + BW * (1 - wipe), BY, BW * wipe * (1 - gone), BH);
      ctx.clip();
      ctx.drawImage(im, cx, cy, cw, (cw * BH) / BW, BX, BY, BW, BH);
      ctx.restore();
    });
    ctx.restore();
    drawHandles(ctx, x, y, w, h, 12);

    shots.forEach((s, i) => {
      const a = T0 + 0.1 + i * EACH;
      drawMixedMasked(
        ctx,
        [{ text: s.text[0], font: PIXEL, weight: 400, size: 84, color: '#0b0b0b' }, { text: ` ${s.text[1]}`, size: 76 }],
        BX, 158, 78, t, a, a + EACH - 0.2, { inDur: 0.6, outDur: 0.25 },
      );
    });
  }
  return { duration, poster: T0 + 1.9, draw };
}

/** Marks for the opening square, drawn from plain strokes. */
const line = (ctx, size, color) => {
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(5, size * 0.06);
};
export const marks = {
  wave(ctx, size, color) {
    line(ctx, size, color);
    for (const dy of [-0.12, 0.12]) {
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) ctx.lineTo((i / 40 - 0.5) * size * 0.6, dy * size + Math.sin((i / 40) * Math.PI * 4) * size * 0.06);
      ctx.stroke();
    }
  },
  chart(ctx, size, color) {
    line(ctx, size, color);
    [0.18, 0.32, 0.46].forEach((h, i) => ctx.fillRect((i * 0.18 - 0.25) * size, 0.24 * size - h * size, size * 0.12, h * size));
  },
  route(ctx, size, color) {
    line(ctx, size, color);
    const p = [[-0.24, 0.2], [-0.24, -0.08], [0.22, -0.08], [0.22, -0.24]].map((q) => q.map((v) => v * size));
    ctx.beginPath();
    p.forEach((q) => ctx.lineTo(...q));
    ctx.stroke();
    for (const q of [p[0], p[3]]) { ctx.beginPath(); ctx.arc(...q, size * 0.075, 0, 7); ctx.fill(); }
  },
  dice(ctx, size, color) {
    line(ctx, size, color);
    const r = size * 0.27;
    ctx.strokeRect(-r, -r, r * 2, r * 2);
    for (const [a, b] of [[-1, -1], [1, 1], [0, 0], [-1, 1], [1, -1]]) { ctx.beginPath(); ctx.arc(a * r * 0.5, b * r * 0.5, size * 0.04, 0, 7); ctx.fill(); }
  },
  stars(ctx, size, color) {
    line(ctx, size, color);
    const p = [[-0.28, 0.12], [-0.12, -0.1], [0.06, 0.02], [0.26, -0.2]].map((q) => q.map((v) => v * size));
    ctx.lineWidth *= 0.5;
    ctx.beginPath();
    p.forEach((q) => ctx.lineTo(...q));
    ctx.stroke();
    p.forEach((q) => { ctx.beginPath(); ctx.arc(...q, size * 0.05, 0, 7); ctx.fill(); });
  },
};
