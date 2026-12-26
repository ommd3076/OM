import {
  W, H, INK, INK08, INK40, PAPER, PIXEL, clamp, lerp, seg, easeInOutQuart, easeOutExpo,
  fillPaper, drawGrid, drawGuides, drawHandles, drawAccentSquare, drawMixedMasked, drawText, drawCursor,
} from '../lib.js';

export const duration = 11.5;
export const poster = 6.0;
const ACCENT = '#7a5cff';

function mark(ctx, size, color) {
  const [a, b] = [size * 0.3, size * 0.18];
  ctx.strokeStyle = color; ctx.lineWidth = size * 0.055;
  ctx.strokeRect(-a, -b, a * 2, b * 2);
  ctx.beginPath(); ctx.moveTo(-a, -b); ctx.lineTo(0, size * 0.05); ctx.lineTo(a, -b); ctx.stroke();
}
const box = (ctx, x, y, w, h, fill = PAPER, stroke = INK) => {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.strokeRect(x, y, w, h);
};
const label = (ctx, s, x, y, size = 30, o = {}) => drawText(ctx, s, x, y, size, o);

export function draw(ctx, t) {
  fillPaper(ctx);
  drawGrid(ctx, 56, INK08);
  const open = seg(t, 0.5, 1.15, easeInOutQuart) * (1 - seg(t, 10.7, 11.3, easeInOutQuart));
  const sq = 136;
  const x = lerp(W / 2 - sq / 2, 130, open), y = lerp(H / 2 - sq / 2, 214, open);
  const w = lerp(sq, 1340, open), h = lerp(sq, 600, open);
  drawGuides(ctx, [x, x + w], [y, y + h], { cross: 8 });
  drawAccentSquare(ctx, x, y, w, h, ACCENT, open < 0.02 ? mark : null, { handleSize: 0, markColor: '#fff' });

  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (t > 1.05 && t < 10.8) {
    const out = seg(t, 10.3, 10.75, easeInOutQuart);
    ctx.translate(0, out * 640);
    // One: a signed ticket, printed line by line.
    const move = seg(t, 3.9, 4.7, easeInOutQuart);
    const tx = lerp(570, 190, move), ty = 284, tw = 460, th = 460;
    const up = seg(t, 1.1, 1.8, easeOutExpo);
    ctx.save(); ctx.translate(0, (1 - up) * 620);
    box(ctx, tx, ty, tw, th);
    label(ctx, 'Ticket', tx + 32, ty + 74, 60, { font: PIXEL, weight: 400 });
    [['Inbox', 'one'], ['Can', 'read, claim'], ['Opens', '1'], ['Signed', 'Ed25519']].forEach(([a, b], i) => {
      const k = seg(t, 1.8 + i * 0.28, 2.2 + i * 0.28, easeOutExpo);
      const ly = ty + 164 + i * 74;
      ctx.fillStyle = INK08; ctx.fillRect(tx + 32, ly + 22, (tw - 64) * k, 2);
      ctx.globalAlpha = k;
      label(ctx, a, tx + 32, ly, 32, { color: 'rgba(11,11,11,0.6)' });
      label(ctx, b, tx + tw - 32, ly, 32, { align: 'right' });
      ctx.globalAlpha = 1;
    });
    ctx.restore();
    // Two: twenty agents reach for one message. One gets it.
    const race = seg(t, 4.6, 5.6, easeInOutQuart);
    const calm = seg(t, 7.0, 7.5, easeInOutQuart);
    if (move > 0) {
      const mx = 1310, my = 514;
      ctx.globalAlpha = move * (1 - calm);
      for (let i = 0; i < 20; i++) {
        const sx = 730, sy = 250 + i * 27.6;
        const won = i === 12;
        const reach = won ? race : Math.min(race, 0.8 - Math.abs(i - 10) * 0.012);
        ctx.strokeStyle = won ? '#fff' : 'rgba(255,255,255,0.42)'; ctx.lineWidth = won ? 6 : 2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(lerp(sx, mx - 60, reach), lerp(sy, my, reach)); ctx.stroke();
        ctx.fillStyle = won ? '#fff' : INK; ctx.fillRect(sx - 10, sy - 9, 18, 18);
      }
      ctx.save(); ctx.translate(mx, my); box(ctx, -70, -48, 140, 96, race > 0.98 ? '#fff' : PAPER);
      ctx.beginPath(); ctx.moveTo(-70, -48); ctx.lineTo(0, 10); ctx.lineTo(70, -48); ctx.stroke(); ctx.restore();
      ctx.globalAlpha = 1;
    }
    // Three: a risky action waits for a person.
    const ask = seg(t, 7.3, 8.0, easeOutExpo);
    if (ask > 0) {
      const ax = 730, ay = 284 + (1 - ask) * 560;
      box(ctx, ax, ay, 660, 460);
      label(ctx, 'Risky action', ax + 40, ay + 76, 60, { font: PIXEL, weight: 400 });
      label(ctx, 'Held until a person decides', ax + 40, ay + 132, 34, { color: 'rgba(11,11,11,0.6)' });
      const yes = t > 9.35;
      box(ctx, ax + 40, ay + 324, 270, 92, yes ? ACCENT : INK);
      label(ctx, yes ? 'Approved' : 'Approve', ax + 175, ay + 382, 36, { align: 'center', color: '#fff' });
      box(ctx, ax + 350, ay + 324, 270, 92);
      label(ctx, 'Refuse', ax + 485, ay + 382, 36, { align: 'center' });
      const c = seg(t, 8.4, 9.2, easeInOutQuart);
      drawCursor(ctx, lerp(1330, ax + 210, c), lerp(780, ay + 372, c), { scale: 1.7, pressed: clamp(1 - Math.abs(t - 9.35) * 6) });
    }
  }
  ctx.restore();
  drawHandles(ctx, x, y, w, h, 12);
  const head = (word, rest, a, b) => drawMixedMasked(ctx, [{ text: word, font: PIXEL, weight: 400, size: 84 }, { text: ` ${rest}`, size: 76 }], 130, 158, 78, t, a, b, { inDur: 0.6 });
  head('One ticket', 'says what an agent may do.', 1.25, 4.1);
  head('20 agents', 'ask. One gets it.', 4.4, 7.0);
  head('Anything risky', 'waits for you.', 7.3, 10.4);
}
