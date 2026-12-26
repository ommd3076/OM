import {
  W, H, INK, INK08, INK40, PIXEL, clamp, lerp, seg, easeInOutQuart, easeOutExpo,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare, drawMixedMasked, drawText,
} from '../lib.js';

export const duration = 11;
export const poster = 5.2;
const ACCENT = '#ff7ac8';

// The word "om", as one pen path in a 0..1 by 0..1 box. Nothing here is a recording.
const PATH = (() => {
  const p = [];
  const arc = (cx, cy, rx, ry, a, b, n) => { for (let i = 0; i <= n; i++) { const k = a + ((b - a) * i) / n; p.push([cx + Math.cos(k) * rx, cy + Math.sin(k) * ry]); } };
  arc(0.2, 0.5, 0.15, 0.36, -1.2, -1.2 - Math.PI * 2, 60);
  arc(0.36, 0.2, 0.1, 0.12, 2.4, 0.6, 14);
  for (let i = 0; i <= 14; i++) p.push([0.47, 0.2 + (0.66 * i) / 14]);
  arc(0.58, 0.44, 0.11, 0.3, Math.PI, Math.PI * 2, 26);
  for (let i = 0; i <= 12; i++) p.push([0.69, 0.44 + (0.42 * i) / 12]);
  arc(0.8, 0.44, 0.11, 0.3, Math.PI, Math.PI * 2, 26);
  for (let i = 0; i <= 12; i++) p.push([0.91, 0.44 + (0.42 * i) / 12]);
  return p;
})();
const at = (k) => {
  const f = clamp(k) * (PATH.length - 1);
  const i = Math.min(PATH.length - 2, Math.floor(f));
  return [lerp(PATH[i][0], PATH[i + 1][0], f - i), lerp(PATH[i][1], PATH[i + 1][1], f - i)];
};

// 21 hand points, relative to the pen tip, in the order hand trackers use: wrist, then five fingers of four.
const HAND = [
  [400, 190],
  [300, 130], [225, 72], [155, 18], [92, -46],
  [330, -40], [262, -112], [180, -140], [104, -112],
  [362, -4], [296, -58], [212, -62], [138, -28],
  [384, 38], [322, -2], [246, 10], [180, 44],
  [398, 84], [344, 60], [284, 76], [230, 102],
];
const FINGERS = [[17, 18, 19, 20], [13, 14, 15, 16], [9, 10, 11, 12], [5, 6, 7, 8], [0, 1, 2, 3, 4]];
const PALM = [0, 1, 5, 9, 13, 17];

function mark(ctx, size, color) {
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = size * 0.06; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(size * 0.22, -size * 0.24); ctx.lineTo(-size * 0.16, size * 0.16); ctx.stroke();
  ctx.beginPath(); ctx.arc(-size * 0.22, size * 0.22, size * 0.06, 0, 7); ctx.fill();
}

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 56, INK08);
  const open = seg(t, 0.5, 1.15, easeInOutQuart) * (1 - seg(t, 10.2, 10.8, easeInOutQuart));
  const sq = 136;
  const x = lerp(W / 2 - sq / 2, 130, open), y = lerp(H / 2 - sq / 2, 214, open);
  const w = lerp(sq, 1340, open), h = lerp(sq, 600, open);
  drawGuides(ctx, [x, x + w], [y, y + h], { cross: 8 });
  drawAccentSquare(ctx, x, y, w, h, ACCENT, open < 0.02 ? mark : null, { handleSize: 0, markColor: INK });

  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (t > 1.1 && t < 10.3) {
    const k = clamp((t - 1.6) / 4.6);
    const read = seg(t, 6.6, 7.5, easeInOutQuart);
    const box = { x: 240, y: 330, w: 780, h: 330 };
    const pt = (q) => [box.x + q[0] * box.w, box.y + q[1] * box.h];
    const [tx, ty] = pt(at(k));
    // Speed ribbon: the same movement, as numbers over time.
    const dots = Math.floor(k * 90);
    for (let i = 0; i < dots; i++) {
      const [a, b] = [at(i / 90), at((i + 1) / 90)];
      const v = Math.hypot(a[0] - b[0], a[1] - b[1]) * 900;
      ctx.fillStyle = INK;
      ctx.fillRect(170 + i * 14, 790 - Math.min(72, v * 1.5), 7, Math.min(72, v * 1.5));
    }
    // The path is only ever shown as separate samples, never as ink.
    if (read > 0) {
      for (let i = 0; i <= 90; i++) {
        const [a, b] = pt(at(i / 90));
        ctx.globalAlpha = clamp(read * 3 - (i / 90) * 2);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(a, b, 9, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    const inn = seg(t, 1.1, 1.8, easeOutExpo);
    const gone = seg(t, 6.3, 7.1, easeInOutQuart);
    const ox = tx + (1 - inn) * 900 + gone * 1300, oy = ty + gone * 60;
    const breathe = (i) => Math.sin(t * 5 + i) * 2.5;
    const P = HAND.map(([a, b], i) => [ox + a + breathe(i), oy + b + breathe(i + 9)]);
    ctx.lineCap = 'round';
    const chain = (ids, width, color, close) => {
      ctx.beginPath(); ids.forEach((i) => ctx.lineTo(...P[i])); if (close) ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
      if (close) { ctx.fillStyle = color; ctx.fill(); }
    };
    const pen = () => { ctx.strokeStyle = INK; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(ox + 6, oy - 6); ctx.lineTo(ox + 290, oy - 270); ctx.stroke(); };
    FINGERS.slice(0, 3).forEach((f) => { chain(f, 62, INK); chain(f, 56, '#fff'); });
    chain(PALM, 62, INK, true); chain(PALM, 56, '#fff', true);
    pen();
    FINGERS.slice(3).forEach((f) => { chain(f, 62, INK); chain(f, 56, '#fff'); });
    chain(PALM, 50, '#fff', true);
    FINGERS.forEach((f) => chain(f, 3, INK));
    P.forEach((q) => { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(...q, 9, 0, 7); ctx.fill(); });
    const say = seg(t, 7.6, 8.2, easeOutExpo) * (1 - seg(t, 10, 10.25, easeInOutQuart));
    if (say > 0) {
      const bw = 360 * say;
      ctx.fillStyle = '#fff'; ctx.fillRect(1110, 214, bw, 600);
      ctx.save(); ctx.beginPath(); ctx.rect(1110, 214, bw, 600); ctx.clip();
      drawText(ctx, 'om', 1290, 580, 220, { font: PIXEL, weight: 400, align: 'center' });
      ctx.restore();
    }
  }
  ctx.restore();
  drawHandles(ctx, x, y, w, h, 12);

  const head = (word, rest, a, b) => drawMixedMasked(ctx, [{ text: word, font: PIXEL, weight: 400, size: 84 }, { text: ` ${rest}`, size: 76 }], 130, 158, 78, t, a, b, { inDur: 0.6 });
  head('21 points', 'follow the hand.', 1.25, 3.7);
  head('No ink', 'on the page.', 3.9, 6.3);
  head('Only movement,', 'turned into words.', 6.6, 10);
}
