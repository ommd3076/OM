// The six main projects, on a 1600 by 900 sheet. Each one acts out what the product really does.
import { K, W, T, SW, sin, cos, min, max, floor, hypot, abs, cl, lerp, io, seg, seeded, range, mix, dot, ring, box, line, fill, part, last, alpha, type G, type P, type SceneDef } from "./draw";

const H = 900;
const arrow = (g: G, x: number, y: number, s = 1, c = K, edge = W) => {
  const pts = ([[0, 0], [0, 66], [17, 51], [31, 82], [44, 76], [30, 46], [52, 45]] as P[]).map(([a, b]): P => [x + a * s, y + b * s]);
  line(g, pts, edge, 12 * s, true);
  fill(g, pts, c);
};
const round = (g: G, x: number, y: number, w: number, h: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, max(0, w), max(0, h), r); g.fill(); };
/** Eased value through [time, ...values] stops. */
const keys = (t: number, k: number[][]): number[] => {
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const e = io((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[i].slice(1).map((v, j) => lerp(k[i - 1][j + 1], v, e)); }
  return k[k.length - 1].slice(1);
};

/** Learn nine steps slowly, replay them in a real 0.40 s, stop when one step has changed, wait for a person. */
const palintrace = (): SceneDef => {
  const C: P[] = [[280, 170], [800, 170], [1320, 170], [1320, 450], [800, 450], [280, 450], [280, 730], [800, 730], [1320, 730]];
  const [BW, BH, ODD] = [390, 176, 5];
  const glyph = (g: G, i: number, f: number, c: string, bg: string) => {
    const e = io(f);
    const kind = [0, 0, 1, 2, 3, 4, 0, 5, 6][i];
    if (kind === 0) { box(g, -150, -14, 6, 30, c); box(g, -150, -14, (150 + ((i * 53) % 130)) * e, 30, c); }
    if (kind === 1) { g.strokeStyle = c; g.lineWidth = 12; g.beginPath(); g.roundRect(-85, -46, 170, 92, 46); g.stroke(); dot(g, lerp(-39, 39, e), 0, 28, c); }
    if (kind === 2) { line(g, [[-140, 0], [140, 0]], c, 10); dot(g, lerp(-110, 80, e), 0, 34, c); dot(g, lerp(-110, 80, e), 0, 14, bg); }
    if (kind === 3) range(3).forEach((n) => { alpha(g, n === 1 ? 1 : 1 - e * 0.65, () => box(g, -140, -52 + n * 42, n === 1 ? lerp(180, 280, e) : 180, 20, c)); });
    if (kind === 4) { g.strokeStyle = c; g.lineWidth = 12; g.strokeRect(-140, -40, 80, 80); if (e) line(g, part([[-122, 0], [-104, 20], [-76, -20]], e), c, 13); box(g, -30, -12, 170, 24, c); }
    if (kind === 5) range(3).forEach((n) => { ring(g, -100 + n * 100, 0, 32, c, 10); if (n === 2) dot(g, 100, 0, 17 * e, c); });
    if (kind === 6) { g.strokeStyle = c; g.lineWidth = 12; g.strokeRect(-110, -44, 220, 88); line(g, [[-50, 0], [40, 0]], c, 12); line(g, [[14, -24], [40, 0], [14, 24]], c, 12); }
  };
  return {
    still: 11.2, h: H,
    draw(g, t) {
      const c = t % 14.4;
      const STEP = 0.62;
      const runs = [6.9, 7.9, 8.9];
      const learn = (c - 0.5) / STEP;
      let done = min(9, learn); // Steps finished, with the fraction of the one being done.
      let head = -1;
      for (const r of runs) if (c > r - 0.36) { done = c < r ? 9 * (1 - seg(c, r - 0.36, r - 0.06)) : ((c - r) / 0.4) * 9; head = c > r && c < r + 0.4 ? done : -1; }
      const [STOP, YES] = [10.4, 12.3];
      const part1 = (ODD / 9) * 0.4;
      if (c > STOP - 0.36) done = c < STOP ? 9 * (1 - seg(c, STOP - 0.36, STOP - 0.06)) : c < YES + 0.15 ? min(ODD, ((c - STOP) / 0.4) * 9) : ODD + ((c - YES - 0.15) / 0.4) * 9;
      if (c > STOP && done < 9) head = done;
      done = cl(done, 0, 9);
      const waiting = c > STOP + part1 && c < YES + 0.15;
      const odd = seg(c, 9.5, 10) - seg(c, 13.7, 14.3);
      if (c > 13.7) done = 9 * (1 - seg(c, 13.7, 14.3));
      const at = (k: number): P => { const i = floor(cl(k, 0, 8)); return mix(C[i], C[min(8, i + 1)], cl(k, 0, 8) - i); };
      const walk = c < 6.6 ? cl(floor(learn) + io(cl((learn % 1) * 1.9)) - 1 + 0, 0, 8) : 8;
      line(g, C, "rgba(11,11,11,.22)", 12);
      const reach = c < 6.6 ? walk : max(0, done - (done >= 9 ? 1 : 0));
      if (c > 0.5) line(g, [...C.slice(0, floor(reach) + 1), at(reach)], c < 6.6 ? K : W, c < 6.6 ? 14 : 30);
      C.forEach(([x, y], i) => {
        const f = cl(done - i);
        const moved = i === ODD ? odd : 0;
        const now = c < 6.6 && floor(learn) === i ? 1 - abs(cl((learn % 1) * 1.4) - 0.5) * 2 : 0;
        g.save();
        g.translate(x, y);
        g.rotate(moved * -0.16);
        g.scale(1 + now * 0.05, 1 + now * 0.05);
        const on = f > 0.45 || (f > 0 && c > 6.6);
        box(g, -BW / 2, -BH / 2, BW, BH, W);
        if (on) box(g, -BW / 2, -BH / 2, BW * (c < 6.6 ? io(cl((f - 0.45) * 2)) : 1), BH, K);
        const lit = on && (c > 6.6 || f > 0.7);
        if (moved > 0.5) { const s = (moved - 0.5) * 2; ring(g, 0, 0, 52 * s, lit ? W : K, 14); line(g, [[0, -24 * s], [0, 6 * s]], lit ? W : K, 14); dot(g, 0, 28 * s, 8 * s, lit ? W : K); }
        else glyph(g, i, f, lit ? W : K, lit ? K : W);
        g.restore();
      });
      if (head >= 0 && !waiting) { const p = at(head); dot(g, p[0], p[1], 30, W); }
      if (waiting) {
        const [x, y] = C[ODD];
        range(3).forEach((n) => { const q = ((c - STOP) * 0.7 + n / 3) % 1; g.strokeStyle = W; g.lineWidth = 9 * (1 - q); g.strokeRect(x - BW / 2 - q * 70, y - BH / 2 - q * 70, BW + q * 140, BH + q * 140); });
      }
      // The model's cursor while learning; a person's hand at the stop.
      if (c < 7) { const p = at(walk); const a = seg(c, 6.2, 6.8); arrow(g, p[0] + 60 + a * 500, p[1] + 20 + a * 260, 1.15); }
      if (c > 11 && c < 13.6) { const a = seg(c, 11.1, 12) - seg(c, 12.7, 13.4); const press = seg(c, 12.1, 12.25) - seg(c, 12.3, 12.45); arrow(g, lerp(700, C[ODD][0] + 50, a), lerp(1010, C[ODD][1] + 20, a), 1.5 - press * 0.25, W, K); }
    },
  };
};

/** A phone on its side. Simple taps land at once; the one that sends stops above the glass until you say yes. */
function tact(): SceneDef {
  const [PW, PH, ANG, S, Q] = [400, 800, -1.02, 1.42, 0.62];
  const [cx, cy] = [780, 480];
  const [ca, sa] = [cos(ANG), sin(ANG)];
  const pj = (u: number, v: number, h = 0): P => [cx + (u * ca - v * sa) * S, cy + (u * sa + v * ca) * S * Q - h];
  const plane = (g: G, h: number, f: () => void) => { g.save(); g.transform(S * ca, S * Q * sa, -S * sa, S * Q * ca, cx, cy - h); f(); g.restore(); };
  const tile = (i: number) => [-160 + (i % 2) * 166, -210 + floor(i / 2) * 142, 154, 130];
  const SEND: P = [112, 268];
  const YES: P = [96, 20];
  const NO: P = [-96, 20];
  const finger = (g: G, u: number, v: number, h: number, c: string, edge: string) => {
    plane(g, 0, () => alpha(g, 0.24 - min(0.14, h / 2400), () => { g.fillStyle = K; g.beginPath(); g.ellipse(u + h * 0.25, v + h * 0.12, 48 + h * 0.06, 48 + h * 0.06, 0, 0, T); g.fill(); }));
    const [x, y] = pj(u, v, h + 44);
    line(g, [[x, y], [x + 420, y - 900]], edge, 104);
    line(g, [[x, y], [x + 420, y - 900]], c, 88);
  };
  return {
    still: 8, h: H,
    draw(g, t) {
      const c = t % 12;
      for (let h = -54; h < 0; h += 3) plane(g, h, () => round(g, -PW / 2 - 14, -PH / 2 - 14, PW + 28, PH + 28, 70, h < -48 ? "#000" : "#2a2a2a"));
      plane(g, 0, () => {
        round(g, -PW / 2 - 14, -PH / 2 - 14, PW + 28, PH + 28, 70, K);
        g.save();
        g.beginPath(); g.roundRect(-PW / 2, -PH / 2, PW, PH, 58); g.clip();
        box(g, -PW / 2, -PH / 2, PW, PH, W);
        // The voice: a line of bars that settles once it is understood.
        const talk = seg(c, 0.1, 0.4) * (1 - seg(c, 1.2, 1.6)) + seg(c, 3.9, 4.1) * (1 - seg(c, 4.4, 4.7));
        range(15).forEach((i) => { const b = 8 + talk * abs(sin(i * 1.7 + t * 9) * cos(i * 0.6 - t * 5)) * 92; round(g, -154 + i * 21, -290 - b / 2, 11, b, 5, K); });
        range(8).forEach((i) => { const [x, y, w, h] = tile(i); round(g, x, y, w, h, 26, i % 3 === 1 ? K : i % 3 === 2 ? "#ffe600" : "#e4e4e4"); });
        const open = (i: number, k: number, bg: string, f: () => void) => {
          if (k <= 0) return;
          const [x, y, w, h] = tile(i);
          g.save();
          g.beginPath(); g.roundRect(lerp(x, -PW / 2, k), lerp(y, -PH / 2, k), lerp(w, PW, k), lerp(h, PH, k), lerp(26, 58, k)); g.clip();
          box(g, -PW / 2, -PH / 2, PW, PH, bg);
          alpha(g, (k - 0.5) * 2, f);
          g.restore();
        };
        open(4, seg(c, 2.05, 2.6) - seg(c, 3.5, 4), "#ffe600", () => {
          dot(g, 0, 0, 160, K);
          range(12).forEach((i) => { const a = (i / 12) * T; line(g, [[cos(a) * 124, sin(a) * 124], [cos(a) * 142, sin(a) * 142]], W, 8); });
          line(g, [[0, 0], [cos(c - 2.6) * 74, sin(c - 2.6) * 74]], W, 15);
          line(g, [[0, 0], [cos(c * 4) * 112, sin(c * 4) * 112]], "#ffe600", 9);
          dot(g, 0, 0, 14, W);
        });
        open(1, seg(c, 4.95, 5.5) - seg(c, 11, 11.6), W, () => {
          round(g, -168, -300, 230, 84, 30, "#e4e4e4"); round(g, -168, -200, 170, 70, 30, "#e4e4e4");
          const sent = seg(c, 9.75, 10.4);
          const [x, y, w] = [lerp(-168, -72, sent), lerp(210, -100, sent), lerp(220, 240, sent)];
          round(g, -176, 200, 236, 136, 34, "#e4e4e4");
          round(g, x, y, w, 116, 30, K);
          range(3).forEach((i) => box(g, x + 26, y + 26 + i * 26, (i === 2 ? 90 : w - 52) * cl((c - 5.7 - i * 0.4) / 0.4), 11, W));
          dot(g, SEND[0], SEND[1], 58, "#ffe600");
          line(g, [[SEND[0], SEND[1] + 24], [SEND[0], SEND[1] - 24]], K, 11); line(g, [[SEND[0] - 21, SEND[1] - 4], [SEND[0], SEND[1] - 25], [SEND[0] + 21, SEND[1] - 4]], K, 11);
          if (c > 7.2 && c < 9.4) range(2).forEach((i) => { const q = ((c - 7.2) * 0.9 + i / 2) % 1; ring(g, SEND[0], SEND[1], 58 + q * 80, K, 8 * (1 - q)); });
        });
        g.restore();
      });
      const [u, v, h] = keys(c, [[0, 300, 300, 520], [1.3, 300, 300, 520], [1.95, -83, 139, 0], [2.1, -83, 139, 0], [2.7, 250, 260, 300], [4.2, 250, 260, 300], [4.85, 83, -145, 0], [5, 83, -145, 0], [5.6, 250, 260, 260], [6.5, 250, 260, 260], [7.1, SEND[0], SEND[1], 84], [9.35, SEND[0], SEND[1], 84], [9.6, SEND[0], SEND[1], 0], [9.75, SEND[0], SEND[1], 0], [10.6, 320, 320, 560]]);
      // The question floats up between the finger and the glass.
      const ask = seg(c, 7.3, 7.9) - seg(c, 9.05, 9.45);
      const press = seg(c, 8.75, 8.9);
      if (ask > 0) for (const [p, yes] of [[NO, false], [YES, true]] as [P, boolean][]) {
        const lift = 120 * ask - (yes ? press * 60 : 0);
        plane(g, 0, () => alpha(g, 0.2 * ask, () => dot(g, p[0] + 26, p[1] + 14, 78, K)));
        for (let q = -18; q <= 0; q += 3) plane(g, lift + q, () => dot(g, p[0], p[1], 82 * min(1, ask * 1.4), yes ? "#b8a600" : "#555"));
        plane(g, lift, () => {
          const s = min(1, ask * 1.4);
          dot(g, p[0], p[1], 82 * s, yes ? "#ffe600" : W); ring(g, p[0], p[1], 82 * s, K, 8);
          g.translate(p[0], p[1]); g.rotate(-ANG); g.translate(-p[0], -p[1]);
          if (yes) line(g, [[p[0] - 34 * s, p[1]], [p[0] - 8 * s, p[1] + 28 * s], [p[0] + 38 * s, p[1] - 28 * s]], K, 16);
          else { line(g, [[p[0] - 26 * s, p[1] - 26 * s], [p[0] + 26 * s, p[1] + 26 * s]], K, 16); line(g, [[p[0] + 26 * s, p[1] - 26 * s], [p[0] - 26 * s, p[1] + 26 * s]], K, 16); }
        });
      }
      finger(g, u, v, h, K, "#ffe600");
      if (c > 7.9 && c < 9.9) { const [a, b, d] = keys(c, [[7.9, -260, -330, 640], [8.75, YES[0], YES[1], 122], [8.9, YES[0], YES[1], 62], [9.05, YES[0], YES[1], 62], [9.8, -260, -330, 640]]); const [x, y] = pj(a, b, d + 40); line(g, [[x, y], [x - 380, y - 900]], K, 104); line(g, [[x, y], [x - 380, y - 900]], W, 88); }
    },
  };
}

/** Questions pass straight through the wall. Actions wait at the gate; each yes lets one build the bench: 21 parts. */
function superHarness(): SceneDef {
  const MAP = ["AABCCD", "AAEFFD", "GHHIJJ", "GKLLMM", "NNOPQQ", "RSSTUU"];
  const [CELL, X0, Y0, WALL] = [128, 780, 66, 610];
  const parts = range(21).map((n) => {
    const id = String.fromCharCode(65 + n);
    const at = MAP.flatMap((r, y) => [...r].map((q, x) => ({ q, x, y }))).filter((q) => q.q === id);
    const [x0, y0] = [min(...at.map((q) => q.x)), min(...at.map((q) => q.y))];
    return { x: X0 + x0 * CELL, y: Y0 + y0 * CELL, w: (max(...at.map((q) => q.x)) - x0 + 1) * CELL - 14, h: (max(...at.map((q) => q.y)) - y0 + 1) * CELL - 14 };
  });
  const r = seeded(17);
  const order = range(21).map((i) => [r(), i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
  const EVERY = 0.52;
  const glyph = (g: G, i: number, w: number, h: number, c: string, t: number) => {
    const [x, y] = [w / 2, h / 2];
    const wide = w > h * 1.4;
    if (i === 0) { range(7).forEach((n) => { const b = (0.35 + 0.3 * sin(n * 1.3 + t * 2) + 0.25) * h * 0.7; box(g, 28 + n * 28, h - 28 - b, 17, b, c); }); return; }
    const k = i % 6;
    if (wide && k < 2) { round(g, 26, y - 26, 104, 52, 26, c); dot(g, sin(t * 1.4 + i) > 0 ? 104 : 52, y, 17, c === W ? K : W); box(g, 150, y - 8, w - 178, 16, c); }
    else if (wide && k < 4) { dot(g, 56, y, 28, c); box(g, 102, y - 22, w - 132, 15, c); box(g, 102, y + 8, (w - 132) * 0.6, 15, c); }
    else if (wide) { line(g, [[30, y], [w - 30, y]], c, 9); dot(g, lerp(48, w - 48, 0.5 + 0.5 * sin(t + i)), y, 22, c); }
    else if (h > w * 1.4) range(5).forEach((n) => box(g, 26, 30 + n * 40, n % 2 ? w - 66 : w - 52, 17, c));
    else if (k === 0) { ring(g, x, y, 27, c, 10); dot(g, x, y, 11, c); }
    else if (k === 1) line(g, [[x - 25, y], [x - 6, y + 19], [x + 27, y - 21]], c, 13);
    else if (k === 2) range(3).forEach((n) => dot(g, x - 26 + n * 26, y + 7 * sin(t * 4 - n), 9, c));
    else if (k === 3) { line(g, [[x - 25, y], [x + 25, y]], c, 13); line(g, [[x, y - 25], [x, y + 25]], c, 13); }
    else if (k === 4) { g.strokeStyle = c; g.lineWidth = 11; g.strokeRect(x - 24, y - 24, 48, 48); }
    else range(9).forEach((n) => box(g, x - 31 + (n % 3) * 24, y - 31 + floor(n / 3) * 24, 14, 14, c));
  };
  return {
    still: 6.4, h: H,
    draw(g, t) {
      const c = t % 16;
      const t0 = 0.9;
      const k = (c - t0) / EVERY;
      const out = seg(c, 14.9, 15.8);
      const gate = c > t0 && k < 21 ? io(cl(1 - abs((k % 1) - 0.3) / 0.3)) : 0;
      // Slots waiting to be filled.
      for (const p of parts) { g.strokeStyle = "rgba(11,11,11,.3)"; g.lineWidth = 4; g.strokeRect(p.x, p.y, p.w, p.h); }
      // Questions, free to come and go.
      range(12).forEach((i) => {
        const lane = [110, 215, 690, 795][i % 4];
        const q = (t * (0.13 + (i % 3) * 0.03) + i * 0.29) % 1;
        const x = i % 2 ? lerp(-60, 1660, q) : lerp(1660, -60, q);
        dot(g, x, lane, 27, W); ring(g, x, lane, 27, K, 7);
      });
      box(g, WALL - 14, 0, 28, 350, K); box(g, WALL - 14, 550, 28, 350, K);
      box(g, WALL - 14, 350 - gate * 190, 28, 200, W);
      alpha(g, 1 - out, () => {
        for (let n = 20; n >= 0; n--) {
          const i = order[n];
          const p = parts[i];
          const f = cl((k - n - 0.12) / 1.5);
          const c1 = i % 2 ? W : K;
          const wait = n - max(0, k) + (k > 0 ? cl(1 - (k % 1) * 2.4) * 0 : 0);
          const slot = max(0, floor(wait) + 1 - io(cl(1 - (wait - floor(wait))) * 1));
          const qx = WALL - 96 - slot * 104;
          if (f <= 0) { if (qx > -80) box(g, qx - 41, 450 - 41, 82, 82, c1); continue; }
          const m = io(cl(f * 1.15 - 0.15));
          const w = lerp(82, p.w, m);
          const h = lerp(82, p.h, m);
          const x = f < 0.22 ? lerp(WALL - 96, WALL + 60, f / 0.22) : lerp(WALL + 60, p.x + p.w / 2, io(cl((f - 0.15) / 0.85)));
          const y = lerp(450, p.y + p.h / 2, m);
          g.save();
          g.translate(x - w / 2, y - h / 2);
          box(g, 0, 0, w, h, c1);
          if (f > 0.8) alpha(g, (f - 0.8) * 5, () => glyph(g, i, p.w, p.h, c1 === W ? K : W, t));
          g.restore();
        }
      });
      // Somebody has to press for each one.
      dot(g, WALL, 632, 50, K); dot(g, WALL, 632, 40 - gate * 9, gate > 0.4 ? W : "#ff0a8a");
      const gone = seg(c, t0 + 21 * EVERY, t0 + 21 * EVERY + 0.8) - seg(c, 15.2, 15.9);
      arrow(g, WALL + 6 - gone * 150, 640 + gone * 330, 1.25 - gate * 0.16, W, K);
    },
  };
}

/** Orbits decide when each satellite can see a target. One pass plans round the dial, a second one checks it. */
function constellation(): SceneDef {
  const [CX, CY, R, HZ, N] = [800, 450, 196, 12, 5];
  const sats = range(N).map((i) => ({ inc: 0.55 + (i % 3) * 0.42, node: i * 1.31, ph: i * 2.1, w: T / (6.4 + i * 0.35) }));
  type V = [number, number, number];
  const pos = (s: (typeof sats)[0], t: number): V => { const a = s.ph + s.w * t; const [x, y] = [cos(a), sin(a)]; return [x * cos(s.node) - y * cos(s.inc) * sin(s.node), y * sin(s.inc), x * sin(s.node) + y * cos(s.inc) * cos(s.node)]; };
  const r = seeded(12);
  const aim = range(24).map((): V => { const y = r() * 1.5 - 0.75; const a = r() * T; const q = Math.sqrt(1 - y * y); return [cos(a) * q, y, sin(a) * q]; });
  const spin = (p: V, t: number): V => { const a = t * 0.12; return [p[0] * cos(a) + p[2] * sin(a), p[1], p[2] * cos(a) - p[0] * sin(a)]; };
  // Real access windows: the target is within 24 degrees of the point under the satellite.
  const wins: { s: number; a: number; b: number; q: number }[] = [];
  sats.forEach((s, i) => aim.forEach((q, j) => { let from = -1; for (let t = 0.3; t < HZ - 0.2; t += 0.04) { const [p, o] = [pos(s, t), spin(q, t)]; const see = p[0] * o[0] + p[1] * o[1] + p[2] * o[2] > cos(0.42); if (see && from < 0) from = t; if (!see && from >= 0) { if (t - from > 0.45) wins.push({ s: i, a: from, b: t, q: j }); from = -1; } } }));
  // Greedy by finishing time: one picture per target, with time to turn between two pictures.
  const [LONG, SLEW] = [0.42, 0.34];
  const free = range(N).map(() => 0);
  const used = new Set<number>();
  const plan: { s: number; q: number; at: number; bad: number }[] = [];
  for (const w of [...wins].sort((a, b) => a.b - b.b)) { const at = max(w.a, free[w.s]); if (used.has(w.q) || at + LONG > w.b) continue; used.add(w.q); free[w.s] = at + LONG + SLEW; plan.push({ s: w.s, q: w.q, at, bad: at }); }
  // The planner's draft puts two pictures too close to the one before. The checker catches both.
  plan.sort((a, b) => a.at - b.at);
  let spoilt = 0;
  plan.forEach((p, i) => { const prev = plan.slice(0, i).filter((q) => q.s === p.s).pop(); if (spoilt < 2 && i > 3 + spoilt * 4 && prev && p.at - prev.at < 3) { p.bad = prev.at + LONG * 0.55; spoilt++; } });
  const ang = (t: number) => (t / HZ) * T - T / 4;
  const rad = (s: number) => 292 + s * 32;
  const arc = (g: G, q: number, a: number, b: number, c: string, w: number) => { g.lineCap = "butt"; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(CX, CY, q, ang(a), ang(b)); g.stroke(); g.lineCap = "round"; };
  const stars = range(150).map(() => [r() * SW, r() * H, 1.5 + r() ** 4 * 5]).filter((s) => hypot(s[0] - CX, s[1] - CY) > 455);
  const land = range(520).map((i): V => { const y = 1 - (i + 0.5) / 260; const q = Math.sqrt(1 - y * y); const a = i * 2.39996; return [cos(a) * q, y, sin(a) * q]; });
  return {
    still: 9.2, h: H,
    draw(g, t) {
      const CYC = 19;
      const c = t % CYC;
      const now = c - 5; // Time on the dial. The first five seconds are planning.
      const check = now + 1.5;
      const out = seg(c, 18, 18.8);
      const tilt = 0.36;
      const pj = (p: V, m = 1): [number, number, number] => [CX + p[0] * R * m, CY - (p[1] * cos(tilt) - p[2] * sin(tilt)) * R * m, p[1] * sin(tilt) + p[2] * cos(tilt)];
      for (const [x, y, s] of stars) dot(g, x, y, s, W);
      const hid = (p: [number, number, number]) => p[2] < 0 && hypot(p[0] - CX, p[1] - CY) < R;
      dot(g, CX, CY, R, K);
      for (const p of land) { const q = pj(spin(p, now)); if (q[2] > 0) dot(g, q[0], q[1], 1.2 + q[2] * 2.2, "rgba(255,255,255,.5)"); }
      alpha(g, 1 - out, () => {
        range(N).forEach((s) => arc(g, rad(s), 0, HZ * seg(c, 0.2 + s * 0.12, 1.4 + s * 0.12), "rgba(255,255,255,.28)", 3));
        // When a picture is possible, then the ones that were picked.
        for (const w of wins) if (c * 9 - 9 > w.a) arc(g, rad(w.s), w.a, w.b, "rgba(255,255,255,.3)", 22);
        plan.forEach((p, i) => {
          const f = io(cl((c - 3 - i * 0.07) / 0.45));
          if (!f) return;
          const hit = p.bad !== p.at ? check - p.bad : 9;
          const at = lerp(p.bad, p.at, io(cl((hit - 0.55) / 0.6)));
          const wrong = hit > 0 && hit < 0.95;
          const mid = at + LONG / 2;
          arc(g, rad(p.s), mid - (LONG / 2) * f, mid + (LONG / 2) * f, wrong ? "#ff2e1f" : W, wrong ? 40 : 26);
          if (check > mid && !wrong && (p.bad === p.at || hit > 1.15)) dot(g, CX + cos(ang(mid)) * rad(p.s), CY + sin(ang(mid)) * rad(p.s), 6.5, K);
        });
        const hand = (v: number, c1: string, w: number) => { if (v < 0) return; const a = ang(min(HZ, v)); line(g, [[CX + cos(a) * 268, CY + sin(a) * 268], [CX + cos(a) * 442, CY + sin(a) * 442]], c1, w); };
        hand(check, K, 9);
        hand(now, W, 7);
      });
      aim.forEach((q) => { const p = pj(spin(q, now)); if (p[2] > 0.05) ring(g, p[0], p[1], 7, W, 3); });
      sats.forEach((s, i) => {
        const trail = range(26).map((n) => pj(pos(s, now - n * 0.045), 1.24));
        for (let n = 1; n < trail.length; n++) if (!hid(trail[n])) alpha(g, 1 - n / 26, () => line(g, [trail[n - 1], trail[n]].map((q): P => [q[0], q[1]]), W, 5));
        const p = trail[0];
        const job = plan.find((q) => q.s === i && now >= q.at && now <= q.at + LONG);
        if (job && !out) { const o = pj(spin(aim[job.q], now)); if (o[2] > 0 && !hid(p)) { fill(g, [[p[0], p[1]], [o[0] - 17, o[1]], [o[0] + 17, o[1]]], "rgba(255,255,255,.75)"); dot(g, o[0], o[1], 15, W); } }
        if (!hid(p)) { box(g, p[0] - 27, p[1] - 5, 54, 10, W); box(g, p[0] - 11, p[1] - 11, 22, 22, W); box(g, p[0] - 5, p[1] - 5, 10, 10, K); }
      });
    },
  };
}

/** Decisions run through a drawn rule. Four faults lose them; each is found and fixed, then the rule is locked. */
function rulecanvas(): SceneDef {
  type E = "in" | "aTop" | "aBot" | "gap" | "loop" | "bUp" | "bMid" | "midOut" | "cOut" | "cStub" | "cMid";
  const curve = (a: P, b: P, bend = 0.5): P[] => range(29).map((i) => { const u = i / 28; const x = (1 - u) ** 3 * a[0] + 3 * (1 - u) ** 2 * u * lerp(a[0], b[0], bend) + 3 * (1 - u) * u * u * lerp(b[0], a[0], bend) + u ** 3 * b[0]; return [x, lerp(a[1], b[1], u * u * (3 - 2 * u))]; });
  const loop: P[] = range(41).map((i) => { const u = i / 40; const q = 1 - u; return [q ** 3 * 840 + 3 * q * q * u * 960 + 3 * q * u * u * 330 + u ** 3 * 400, q ** 3 * 150 + 3 * q * q * u * -8 + 3 * q * u * u * -8 + u ** 3 * 290]; });
  const L: Record<E, P[]> = {
    in: [[-40, 450], [330, 450]], aTop: curve([470, 360], [770, 225]), aBot: curve([470, 540], [770, 675]), gap: [[330, 450], [640, 450]],
    loop, bUp: curve([910, 205], [1370, 170]), bMid: curve([910, 245], [1070, 430]), midOut: curve([1200, 450], [1370, 450]),
    cOut: curve([910, 695], [1370, 730]), cStub: curve([910, 655], [1040, 560]), cMid: curve([910, 655], [1070, 470]),
  };
  const len = Object.fromEntries(Object.entries(L).map(([k, p]) => [k, p.slice(1).reduce((s, q, i) => s + hypot(q[0] - p[i][0], q[1] - p[i][1]), 0)])) as Record<E, number>;
  const FIX = { gap: 5.2, loop: 6.6, miss: 8, dead: 9.4 };
  const LOCK = 13;
  const END = 16;
  let toks: { e: E | "fall"; d: number; v: number; x: number; y: number; vy: number }[] = [];
  let [sim, next, n] = [0, 0, 0];
  const go = (tok: (typeof toks)[0], c: number) => {
    const { v } = tok;
    const to = (e: E) => { tok.e = e; tok.d = 0; };
    const drop = () => { tok.e = "fall"; tok.vy = 0; };
    switch (tok.e) {
      case "in": return v < 0.42 ? to("aTop") : v > 0.58 ? to("aBot") : c < FIX.gap ? to("gap") : to(v < 0.5 ? "aTop" : "aBot");
      case "loop": return to("aTop");
      case "aTop": return (v * 100) % 2 < 1 ? to("bUp") : to(c < FIX.loop ? "loop" : "bMid");
      case "aBot": return (v * 100) % 2 < 1 ? to("cOut") : to(c < FIX.miss ? "cStub" : "cMid");
      case "bMid": case "cMid": return to("midOut");
      case "gap": case "cStub": return drop();
      default: tok.d = 1e9;
    }
  };
  const step = (dt: number) => {
    sim += dt;
    const c = sim % END;
    if (c < dt) { toks = []; next = 0; }
    next -= dt;
    if (next <= 0 && c < 14.6) { next = 0.17; n++; toks.push({ e: "in", d: 0, v: (n * 0.618034) % 1, x: -40, y: 450, vy: 0 }); }
    for (const q of toks) {
      if (q.e === "fall") { q.vy += 1900 * dt; q.y += q.vy * dt; q.x += 60 * dt; if (q.y > 1000) q.d = 1e9; continue; }
      q.d += 430 * dt;
      if (q.d >= len[q.e]) { go(q, c); }
      if ((q.e as string) !== "fall" && q.d < 1e8) [q.x, q.y] = last(part(L[q.e as E], q.d / len[q.e as E]));
    }
    toks = toks.filter((q) => q.d < 1e8);
  };
  return {
    still: 4.8, h: H,
    draw(g, t) {
      while (sim < t) step(1 / 60);
      const c = t % END;
      const inn = (d: number) => io(cl((c - d) / 0.5));
      const wire = (e: E, k: number, col = K) => { if (k > 0) line(g, part(L[e], k), col, 9); };
      const [gap, un, miss, dead] = [seg(c, FIX.gap - 0.4, FIX.gap + 0.2), seg(c, FIX.loop - 0.5, FIX.loop + 0.1), seg(c, FIX.miss - 0.5, FIX.miss + 0.1), seg(c, FIX.dead - 0.4, FIX.dead + 0.5)];
      const out = 1 - seg(c, 15.4, 15.9);
      const lock = seg(c, LOCK, LOCK + 0.6);
      alpha(g, out, () => {
        wire("in", inn(0)); wire("aTop", inn(0.3)); wire("aBot", inn(0.3)); wire("bUp", inn(0.6)); wire("cOut", inn(0.6)); wire("midOut", inn(0.8));
        wire("loop", inn(0.6) * (1 - un)); wire("bMid", un); wire("cMid", miss); if (miss < 1) alpha(g, 1 - miss, () => wire("cStub", inn(0.6)));
        for (const q of toks) dot(g, q.x, q.y, 11 + q.v * 9, K);
        const node = (x: number, y: number, w: number, h: number, d: number, f: (s: number) => void) => { const s = inn(d); if (s) { g.save(); g.translate(x, y); g.scale(s, s); box(g, -w / 2, -h / 2, w, h, W); g.strokeStyle = K; g.lineWidth = 9; g.strokeRect(-w / 2, -h / 2, w, h); f(s); g.restore(); } };
        // A splits by a number. Between its halves is a gap that no rule covers.
        const o = lerp(92, 66, gap);
        for (const s of [-1, 1]) node(400, 450 + s * (o + 4), 150, lerp(118, 138, gap), 0.1, () => { range(4).forEach((i) => box(g, -48, -34 + i * 20, (s < 0 ? 28 + i * 18 : 82 - i * 18), 9, K)); });
        const fork = () => { line(g, [[-38, 0], [0, 0], [32, -30]], K, 10); line(g, [[0, 0], [32, 30]], K, 10); };
        node(840, 225, 140, 140, 0.4, fork); node(840, 675, 140, 140, 0.4, fork);
        node(1135, 450, 130, 130, 0.6, () => { line(g, [[-32, -30], [0, 0], [32, 0]], K, 10); line(g, [[-32, 30], [0, 0]], K, 10); });
        // Nothing ever leads here: a dead rule.
        const s = inn(0.7);
        if (s && dead < 1) { g.save(); g.translate(1140, 760 + 60 + dead * dead * 420); g.rotate(dead * 0.7); g.scale(s, s); box(g, -55, -45, 110, 90, W); g.strokeStyle = K; g.lineWidth = 9; g.setLineDash([16, 14]); g.strokeRect(-55, -45, 110, 90); g.setLineDash([]); g.restore(); }
        [170, 450, 730].forEach((y, i) => { const k = inn(0.7 + i * 0.1); if (k) { g.save(); g.translate(1450, y); g.scale(k, k); box(g, -80, -80, 160, 160, K); if (i === 0) line(g, [[-32, 2], [-8, 26], [36, -26]], W, 15); if (i === 1) { ring(g, 0, 0, 32, W, 13); dot(g, 0, 0, 9, W); } if (i === 2) { line(g, [[-26, -26], [26, 26]], W, 15); line(g, [[26, -26], [-26, 26]], W, 15); } g.restore(); } });
        // The checker frames each fault, then moves on.
        const [x, y, r] = keys(c, [[3.4, 800, 450, 1100], [4.2, 440, 450, 120], [5.5, 440, 450, 120], [5.9, 620, 130, 130], [6.9, 620, 130, 130], [7.3, 1010, 590, 125], [8.3, 1010, 590, 125], [8.7, 1140, 820, 105], [9.9, 1140, 820, 105], [10.7, 800, 450, 1100]]);
        ring(g, x, y, r, W, 16);
        // Published: nothing can change any more.
        if (lock) { g.strokeStyle = K; g.lineWidth = 44 * lock; g.strokeRect(0, 0, SW, H); const z = lock; g.save(); g.translate(800, 450); g.scale(z, z); g.strokeStyle = K; g.lineWidth = 26; g.beginPath(); g.arc(0, -52 - 34 * (1 - seg(c, LOCK + 0.6, LOCK + 0.85)), 52, Math.PI, T); g.stroke(); line(g, [[-52, -52], [-52, 0]], K, 26); line(g, [[52, -52 - 34 * (1 - seg(c, LOCK + 0.6, LOCK + 0.85))], [52, 0]], K, 26); box(g, -92, -30, 184, 150, K); dot(g, 0, 32, 20, "#2bff00"); line(g, [[0, 34], [0, 70]], "#2bff00", 14); g.restore(); }
      });
    },
  };
}

/** A block of code folds into one line, and the line unfolds in every terminal, wrapped to fit each one. */
function zencmd(): SceneDef {
  const r = seeded(44);
  const words = range(46).map((i) => ({ w: 34 + r() * 96, br: i % 7 === 6, hot: r() > 0.84 }));
  const LINE = 40;
  /** Wrap the same words to a width, the way a terminal does. */
  const wrap = (w: number) => { let [x, y] = [0, 0]; return words.map((q) => { if (x > 0 && x + q.w > w) { x = 0; y++; } const at = { x, y, w: min(q.w, w) }; x += q.w + 18; if (q.br) { x = 0; y++; } return at; }); };
  const pane = (g: G, x: number, y: number, w: number, h: number, k: number, cmd: number, t: number) => {
    if (w < 8 || h < 8) return;
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    box(g, x, y, w, h, K);
    const [px, py] = [x + 38, y + 40];
    // The command, then everything it brings.
    line(g, [[px, py], [px + 13, py + 11], [px, py + 22]], "#ff5a00", 7);
    round(g, px + 32, py + 2, min(250, w - 116) * cmd, 19, 4, "#ff5a00");
    if (cmd < 1 || k <= 0) { if (t % 0.9 < 0.55 || cmd < 1) box(g, px + 42 + min(250, w - 116) * cmd, py - 5, 15, 33, W); }
    let end: P = [px, py + 52];
    wrap(w - 76).forEach((q, i) => { const f = cl(k * words.length - i); if (!f) return; round(g, px + q.x, py + 56 + q.y * LINE, q.w * f, 17, 4, words[i].hot ? "#ff5a00" : W); end = [px + q.x + q.w * f + 12, py + 48 + q.y * LINE]; });
    if (k > 0 && (k < 1 || t % 0.9 < 0.55)) box(g, end[0], end[1], 15, 33, W);
    g.restore();
  };
  return {
    still: 9, h: H,
    draw(g, t) {
      const c = t % 14;
      const fold = seg(c, 2.3, 3.5);
      if (c < 4.6) {
        // One window, one block of code, closing like a concertina.
        const typed = cl((c + 0.5) / 2);
        const shut = seg(c, 3.4, 4);
        const [w, h] = [lerp(1040, 380, shut), lerp(690, 96, fold)];
        const grow = seg(c, 4, 4.6);
        const [ww, hh] = [lerp(w, SW - 80, grow), lerp(h, H - 80, grow)];
        const [x, y] = [800 - ww / 2, 450 - hh / 2];
        box(g, x, y, ww, hh, K);
        g.save();
        g.beginPath(); g.rect(x, y, ww, hh); g.clip();
        const at = wrap(940);
        const rows = at[at.length - 1].y;
        const deep = lerp((690 - 100) / rows, 0, fold);
        alpha(g, 1 - shut, () => at.forEach((q, i) => { const f = cl(typed * words.length - i); if (f) round(g, x + 50 + q.x, y + lerp(42, 39, fold) + q.y * deep, q.w * f, 18, 4, words[i].hot || fold > 0.9 ? "#ff5a00" : W); }));
        if (shut) alpha(g, shut * (1 - grow), () => { line(g, [[x + 38, y + 37], [x + 51, y + 48], [x + 38, y + 59]], "#ff5a00", 7); round(g, x + 72, y + 39, 250, 19, 4, "#ff5a00"); });
        g.restore();
        return;
      }
      // The window splits, and splits again. The dividers never stop, so the text keeps re-wrapping.
      const [a, b, d] = [seg(c, 4.6, 5.3), seg(c, 5, 5.7), seg(c, 5.4, 6.1)];
      const shut = seg(c, 12.7, 13.5);
      const G0 = 40;
      const [IW, IH] = [SW - G0 * 2, H - G0 * 2];
      const sway = seg(c, 6.5, 8);
      const x1 = lerp(IW, IW * (0.36 + 0.11 * sin(t * 0.9) * sway), a * (1 - shut));
      const y1 = lerp(IH, IH * (0.56 + 0.13 * sin(t * 0.7 + 1) * sway), b * (1 - shut));
      const x2 = lerp(IW - x1, (IW - x1) * (0.6 + 0.14 * cos(t * 0.8) * sway), d * (1 - shut));
      const y2 = lerp(IH, IH * (0.3 + 0.08 * cos(t * 0.6) * sway), b * (1 - shut));
      const gap = (k: number) => 22 * k * (1 - shut);
      const kk = (i: number) => cl((c - 7.1 - i * 0.22) / 1.5) * (1 - seg(c, 12.2, 12.7));
      const cmd = (i: number) => io(cl((c - 6.1 - i * 0.16) / 0.6));
      pane(g, G0, G0, x1 - gap(a) / 2, y1 - gap(b) / 2, kk(0), cmd(0), t);
      pane(g, G0, G0 + y1 + gap(b) / 2, x1 - gap(a) / 2, IH - y1 - gap(b) / 2, kk(1), cmd(1), t);
      const X = G0 + x1 + gap(a) / 2;
      const WW = IW - x1 - gap(a) / 2;
      pane(g, X, G0, min(WW, x2) - gap(d) / 2, IH, kk(2), cmd(2), t);
      pane(g, X + x2 + gap(d) / 2, G0, WW - x2 - gap(d) / 2, y2 - gap(b) / 2, kk(3), cmd(3), t);
      pane(g, X + x2 + gap(d) / 2, G0 + y2 + gap(b) / 2, WW - x2 - gap(d) / 2, IH - y2 - gap(b) / 2, kk(4), cmd(4), t);
    },
  };
}

export const MAIN: Record<string, () => SceneDef> = { palintrace, tact, "super-harness": superHarness, "constellation-lab": constellation, rulecanvas, zencmd };
