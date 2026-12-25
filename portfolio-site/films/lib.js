export const W = 1600;
export const H = 900;
export const PAPER = '#fdfcfc';
export const INK = '#0b0b0b';
export const INK08 = 'rgba(11,11,11,0.08)';
export const INK40 = 'rgba(11,11,11,0.40)';
export const INK60 = 'rgba(11,11,11,0.60)';

export const INTER = '"Inter Variable", Inter, sans-serif';
export const PIXEL = '"WIN95FA", monospace';

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a));

export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeInExpo = (t) => (t <= 0 ? 0 : Math.pow(2, 10 * clamp(t) - 10));
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOutCubic = (t) => {
  t = clamp(t);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeInOutQuart = (t) => {
  t = clamp(t);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
};

export const seg = (t, a, b, ease = easeOutExpo) => ease(invLerp(a, b, t));

export function windowAlpha(t, start, end, inDur = 0.5, outDur = 0.25) {
  if (t < start || t > end) return { inP: 0, outP: 1, visible: false };
  const inP = seg(t, start, start + inDur, easeOutExpo);
  const outP = t > end - outDur ? seg(t, end - outDur, end, easeInExpo) : 0;
  return { inP, outP, visible: true };
}

export function hash(n) {
  let x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function seedRng(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function roundRect(ctx, x, y, w, h, r = 14) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function fillPaper(ctx) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
}

export function drawGrid(ctx, step = 64, color = INK08) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = step; x < W; x += step) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = step; y < H; y += step) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawGuides(ctx, xs, ys, opts = {}) {
  const color = opts.color || 'rgba(11,11,11,0.16)';
  const crossColor = opts.crossColor || INK40;
  const cross = opts.cross ?? 7;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const x of xs) {
    const px = Math.round(x) + 0.5;
    ctx.moveTo(px, 0);
    ctx.lineTo(px, H);
  }
  for (const y of ys) {
    const py = Math.round(y) + 0.5;
    ctx.moveTo(0, py);
    ctx.lineTo(W, py);
  }
  ctx.stroke();

  if (cross > 0) {
    ctx.strokeStyle = crossColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const x of xs) {
      for (const y of ys) {
        const px = Math.round(x) + 0.5;
        const py = Math.round(y) + 0.5;
        ctx.moveTo(px - cross, py);
        ctx.lineTo(px + cross, py);
        ctx.moveTo(px, py - cross);
        ctx.lineTo(px, py + cross);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHandles(ctx, x, y, w, h, size = 10, color = INK) {
  if (size <= 0.1) return;
  const hs = size / 2;
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - hs, y - hs, size, size);
  ctx.fillRect(x + w - hs, y - hs, size, size);
  ctx.fillRect(x - hs, y + h - hs, size, size);
  ctx.fillRect(x + w - hs, y + h - hs, size, size);
  ctx.restore();
}

export function drawAccentSquare(ctx, x, y, w, h, accent, markFn, opts = {}) {
  const r = opts.r ?? 0;
  const handleSize = opts.handleSize ?? 10;
  ctx.save();
  if (r > 0) {
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = accent;
    ctx.fill();
  } else {
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, w, h);
  }
  if (opts.stroke) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = opts.stroke;
    if (r > 0) {
      roundRect(ctx, x, y, w, h, r);
      ctx.stroke();
    } else {
      ctx.strokeRect(x, y, w, h);
    }
  }
  if (markFn) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    markFn(ctx, Math.min(w, h), opts.markColor || PAPER);
    ctx.restore();
  }
  if (handleSize > 0) {
    drawHandles(ctx, x, y, w, h, handleSize, opts.handleColor || INK);
  }
  ctx.restore();
}

export function drawCockpitFrame(ctx, x, y, w, h, cut = 26, color = INK40, tick = 10) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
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
  ctx.stroke();

  if (tick > 0) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.beginPath();
    for (let i = -4; i <= 4; i++) {
      const tx = cx + i * 28;
      const len = i === 0 ? tick * 1.4 : tick * 0.7;
      ctx.moveTo(tx, y - len * 0.5);
      ctx.lineTo(tx, y + len * 0.5);
      ctx.moveTo(tx, y + h - len * 0.5);
      ctx.lineTo(tx, y + h + len * 0.5);
    }
    for (let i = -2; i <= 2; i++) {
      const ty = cy + i * 28;
      const len = i === 0 ? tick * 1.4 : tick * 0.7;
      ctx.moveTo(x - len * 0.5, ty);
      ctx.lineTo(x + len * 0.5, ty);
      ctx.moveTo(x + w - len * 0.5, ty);
      ctx.lineTo(x + w + len * 0.5, ty);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHalftone(ctx, cx, cy, progress, color, step = 16) {
  if (progress <= 0) return;
  if (progress >= 1) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, W, H);
    return;
  }
  const maxDist = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
  const wave = progress * (maxDist + step * 16);
  const maxR = step * 0.76;
  ctx.save();
  ctx.fillStyle = color;
  for (let y = step / 2; y < H; y += step) {
    for (let x = step / 2; x < W; x += step) {
      const d = Math.hypot(x - cx, y - cy);
      const local = clamp((wave - d) / (step * 12));
      if (local <= 0) continue;
      if (local >= 0.99) {
        ctx.fillRect(x - step / 2, y - step / 2, step + 0.5, step + 0.5);
      } else {
        const r = maxR * local;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

export function drawDotStream(ctx, x, y, w, h, t, accent, opts = {}) {
  const rows = opts.rows ?? 14;
  const speed = opts.speed ?? 180;
  const baseColor = opts.baseColor || INK08;
  const seed = opts.seed ?? 11;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const ry = y + (r + 0.5) * rowH;
    const rSpeed = speed * (0.65 + hash(r * 7 + seed) * 0.8);
    const cols = 18;
    for (let c = 0; c < cols; c++) {
      const hVal = hash(r * 31 + c * 13 + seed);
      if (hVal < 0.32) continue;
      const dashLen = hVal > 0.82 ? 34 + hash(r * 17 + c) * 44 : hVal > 0.58 ? 14 : 4;
      const offset = (c / cols) * (w + 180) + t * rSpeed;
      const dx = x + (offset % (w + 180)) - 90;
      ctx.fillStyle = hVal > 0.88 ? accent : hVal > 0.72 ? INK40 : baseColor;
      ctx.fillRect(dx, ry - 2.5, dashLen, dashLen === 4 ? 4 : 5);
    }
  }
  ctx.restore();
}

export function drawBar(ctx, x, y, w, h, color = INK08, r = 4) {
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function drawWindow(ctx, x, y, w, h, accent, opts = {}) {
  const r = opts.r ?? 14;
  const barH = opts.barH ?? 48;
  ctx.save();
  roundRect(ctx, x, y, w, h, r);
  ctx.fillStyle = opts.bg || PAPER;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = opts.border || INK;
  ctx.stroke();

  if (barH > 0) {
    ctx.beginPath();
    ctx.moveTo(x, y + barH);
    ctx.lineTo(x + w, y + barH);
    ctx.stroke();

    const dotY = y + barH / 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + 26 + i * 20, dotY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? accent : INK08;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    if (opts.title) {
      drawText(ctx, opts.title, x + 92, dotY + 10, 26, {
        font: INTER,
        weight: 500,
        color: INK60,
        tracking: -0.02,
      });
    }
  }
  ctx.restore();
}

export function drawPhone(ctx, x, y, w, h, accent) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 44);
  ctx.fillStyle = PAPER;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = INK;
  ctx.stroke();

  roundRect(ctx, x + 16, y + 16, w - 32, h - 32, 30);
  ctx.strokeStyle = INK08;
  ctx.lineWidth = 2;
  ctx.stroke();

  roundRect(ctx, x + w / 2 - 44, y + 26, 88, 12, 6);
  ctx.fillStyle = INK;
  ctx.fill();

  if (accent) {
    ctx.fillStyle = accent;
    ctx.fillRect(x + w / 2 - 44, y + h - 32, 88, 5);
  }
  ctx.restore();
}

export function drawCursor(ctx, x, y, opts = {}) {
  const scale = opts.scale ?? 1.25;
  const pressed = opts.pressed ?? 0;
  const fill = opts.fill || INK;
  const stroke = opts.stroke || PAPER;
  const s = scale * (1 - pressed * 0.14);
  ctx.save();
  ctx.translate(x, y);
  if (opts.ring > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, 14 + opts.ring * 24, 0, Math.PI * 2);
    ctx.strokeStyle = opts.ringColor || INK;
    ctx.globalAlpha = 1 - opts.ring;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 30);
  ctx.lineTo(7.5, 23);
  ctx.lineTo(13, 35);
  ctx.lineTo(18, 32.5);
  ctx.lineTo(12.5, 20.5);
  ctx.lineTo(22, 20.5);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.restore();
}

export function setFont(ctx, size, family = INTER, weight = 500) {
  const px = Math.max(26, Math.round(size));
  ctx.font = `${weight} ${px}px ${family}`;
  return px;
}

export function measureTracked(ctx, text, size, tracking = -0.03) {
  const px = Math.max(26, size);
  const tr = px * tracking;
  if (!text) return 0;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    total += ctx.measureText(text[i]).width + (i < text.length - 1 ? tr : 0);
  }
  return total;
}

export function drawText(ctx, text, x, y, size, opts = {}) {
  const family = opts.font || INTER;
  const weight = opts.weight ?? 500;
  const tracking = opts.tracking ?? (family === PIXEL ? 0 : -0.03);
  const align = opts.align || 'left';
  const color = opts.color || INK;
  ctx.save();
  const px = setFont(ctx, size, family, weight);
  ctx.fillStyle = color;
  ctx.textBaseline = opts.baseline || 'alphabetic';
  const w = measureTracked(ctx, text, px, tracking);
  let cx = x;
  if (align === 'center') cx = x - w / 2;
  else if (align === 'right') cx = x - w;

  if (tracking === 0) {
    ctx.fillText(text, cx, y);
  } else {
    const tr = px * tracking;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + tr;
    }
  }
  ctx.restore();
  return w;
}

export function drawMaskedText(ctx, text, x, y, size, t, start, end, opts = {}) {
  const w = windowAlpha(t, start, end, opts.inDur ?? 0.5, opts.outDur ?? 0.25);
  if (!w.visible) return;
  const px = Math.max(26, Math.round(size));
  const align = opts.align || 'left';
  const rise = (1 - w.inP) * (px * 1.15) - w.outP * (px * 1.15);
  ctx.save();
  setFont(ctx, px, opts.font || INTER, opts.weight ?? 500);
  const tw = measureTracked(ctx, text, px, opts.tracking ?? -0.03) + 24;
  let rx = x - 12;
  if (align === 'center') rx = x - tw / 2;
  else if (align === 'right') rx = x - tw + 12;
  ctx.beginPath();
  ctx.rect(rx, y - px * 1.15, tw, px * 1.48);
  ctx.clip();
  drawText(ctx, text, x, y + rise, px, { ...opts, align });
  ctx.restore();
}

export function drawMixedMasked(ctx, parts, x, y, size, t, start, end, opts = {}) {
  const w = windowAlpha(t, start, end, opts.inDur ?? 0.5, opts.outDur ?? 0.25);
  if (!w.visible) return;
  const px = Math.max(26, Math.round(size));
  const align = opts.align || 'left';
  const rise = (1 - w.inP) * (px * 1.18) - w.outP * (px * 1.18);

  let total = 0;
  const widths = parts.map((p) => {
    const f = p.font || INTER;
    const tr = p.tracking ?? (f === PIXEL ? 0 : -0.03);
    const sz = p.size ? Math.max(26, p.size) : px;
    setFont(ctx, sz, f, p.weight ?? 500);
    const pw = measureTracked(ctx, p.text, sz, tr);
    total += pw;
    return { pw, sz, f, tr };
  });

  let cx = x;
  if (align === 'center') cx = x - total / 2;
  else if (align === 'right') cx = x - total;

  ctx.save();
  ctx.beginPath();
  ctx.rect(cx - 16, y - px * 1.2, total + 32, px * 1.55);
  ctx.clip();
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    const m = widths[i];
    drawText(ctx, p.text, cx, y + rise, m.sz, {
      font: m.f,
      weight: p.weight ?? 500,
      tracking: m.tr,
      color: p.color || opts.color || INK,
      align: 'left',
    });
    cx += m.pw;
  }
  ctx.restore();
}

export function project3D(pt, rx, ry, scale, cx, cy, fov = 4.2) {
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = pt[0] * cosY + pt[2] * sinY;
  const z1 = -pt[0] * sinY + pt[2] * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = pt[1] * cosX - z1 * sinX;
  const z2 = pt[1] * sinX + z1 * cosX;

  const p = fov / (fov + z2);
  return {
    x: cx + x1 * scale * p,
    y: cy + y2 * scale * p,
    z: z2,
    p,
  };
}
