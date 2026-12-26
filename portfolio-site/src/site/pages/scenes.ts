// One small drawing per project. Black, white and the poster's own colour; no words, no logos.
// Each factory returns a fresh scene, so leaving and coming back starts it again.
export const SW = 1600;
export const SH = 1000;
type G = CanvasRenderingContext2D;
type P = [number, number];
export interface Pointer { x: number; y: number; on: boolean }
/** `still` is the moment shown when motion is reduced. */
export interface SceneDef { still: number; draw: (g: G, t: number, dt: number, p: Pointer) => void }

const K = "#0b0b0b";
const W = "#ffffff";
const T = Math.PI * 2;
const { sin, cos, min, max, floor, hypot, abs, exp, atan2 } = Math;
const cl = (v: number, a = 0, b = 1) => min(b, max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const io = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2);
/** Eased 0 to 1 between two moments. */
const seg = (t: number, a: number, b: number) => io(cl((t - a) / (b - a)));
const seeded = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const mix = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

const dot = (g: G, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, max(0, r), 0, T); g.fill(); };
const ring = (g: G, x: number, y: number, r: number, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, max(0, r), 0, T); g.stroke(); };
const box = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const path = (g: G, pts: P[], close = false) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
const line = (g: G, pts: P[], c: string, w: number, close = false) => { g.strokeStyle = c; g.lineWidth = w; path(g, pts, close); g.stroke(); };
const fill = (g: G, pts: P[], c: string) => { g.fillStyle = c; path(g, pts, true); g.fill(); };
/** The first k (0 to 1) of a polyline, by length. */
const part = (pts: P[], k: number): P[] => {
  const d = pts.slice(1).map((p, i) => hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = d.reduce((a, b) => a + b, 0) * cl(k);
  const out: P[] = [pts[0]];
  for (let i = 0; i < d.length; i++) {
    if (left <= d[i]) { out.push(mix(pts[i], pts[i + 1], d[i] ? left / d[i] : 0)); break; }
    out.push(pts[i + 1]);
    left -= d[i];
  }
  return out;
};
const last = (p: P[]) => p[p.length - 1];
const alpha = (g: G, a: number, f: () => void) => { const was = g.globalAlpha; g.globalAlpha = was * cl(a); f(); g.globalAlpha = was; };

/** Robots reserve cells in space and time before moving, so two never want the same one. Flat first, then 3D. */
function fleet(): SceneDef {
  const [CW, CH] = [19, 10];
  const rack = (x: number, y: number) => y % 3 !== 0 && x % 6 !== 0;
  const free: P[] = range(CW * CH).map((i): P => [i % CW, floor(i / CW)]).filter(([x, y]) => !rack(x, y));
  const r = seeded(11);
  const taken = new Set<string>();
  const key = (x: number, y: number, s: number) => `${x},${y},${s}`;
  const bots = range(10).map((i) => ({ from: 0, way: [free[floor((i + 0.5) * free.length / 10)]] as P[] }));
  const plan = (b: (typeof bots)[0], now: number) => {
    const at = last(b.way);
    for (let tries = 0; tries < 6; tries++) {
      const goal = free[floor(r() * free.length)];
      type N = { x: number; y: number; s: number; up?: N; f: number };
      const open: N[] = [{ x: at[0], y: at[1], s: now, f: 0 }];
      const seen = new Set<string>();
      while (open.length) {
        let j = 0;
        for (let i = 1; i < open.length; i++) if (open[i].f < open[j].f) j = i;
        const n = open.splice(j, 1)[0];
        const id = key(n.x, n.y, n.s);
        if (seen.has(id)) continue;
        seen.add(id);
        if (n.x === goal[0] && n.y === goal[1] && n.s > now + 4 && !taken.has(key(n.x, n.y, n.s + 1))) {
          const way: P[] = [];
          for (let q: N | undefined = n; q; q = q.up) way.unshift([q.x, q.y]);
          b.way = way;
          b.from = now;
          way.forEach(([x, y], i) => taken.add(key(x, y, now + i)));
          taken.add(key(n.x, n.y, n.s + 1));
          return;
        }
        if (n.s - now > 44) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) {
          const [x, y, s] = [n.x + dx, n.y + dy, n.s + 1];
          if (x < 0 || y < 0 || x >= CW || y >= CH || rack(x, y) || taken.has(key(x, y, s))) continue;
          if (taken.has(key(x, y, n.s)) && taken.has(key(n.x, n.y, s))) continue; // no swapping places
          open.push({ x, y, s, up: n, f: s - now + abs(goal[0] - x) + abs(goal[1] - y) });
        }
      }
    }
    b.way = [at, at];
    b.from = now;
  };
  let clock = -1;
  return {
    still: 13,
    draw(g, t) {
      const beat = t / 0.36;
      while (clock < floor(beat)) { clock++; for (const b of bots) if (clock >= b.from + b.way.length - 1) plan(b, clock); }
      const c = t % 22;
      const m = seg(c, 6.5, 8.6) - seg(c, 19.5, 21.6);
      const turn = lerp(0, -0.62 + sin(t * 0.12) * 0.12, m);
      const s = lerp(78, 74, m);
      const pj = (x: number, y: number, z = 0): P => {
        const [u, v] = [x - (CW - 1) / 2, y - (CH - 1) / 2];
        return [SW / 2 + (u * cos(turn) - v * sin(turn)) * s, SH / 2 + (u * sin(turn) + v * cos(turn)) * s * lerp(1, 0.62, m) - z * s * m + 40 * m];
      };
      const block = (x: number, y: number, r2: number, h: number, top: string, side: string) => {
        const q = ([[-r2, -r2], [r2, -r2], [r2, r2], [-r2, r2]] as P[]).map(([a, b]): P => [x + a, y + b]);
        if (m > 0.01) fill(g, [pj(...q[0]), pj(...q[1], h), pj(...q[1]), pj(...q[2]), pj(...q[3]), pj(...q[3], h)], side), fill(g, [pj(...q[1]), pj(...q[2]), pj(...q[2], h), pj(...q[1], h)], side), fill(g, [pj(...q[3]), pj(...q[2]), pj(...q[2], h), pj(...q[3], h)], side);
        fill(g, q.map((p) => pj(p[0], p[1], h)), top);
      };
      const pos = bots.map((b): P => { const k = cl(beat - b.from, 0, b.way.length - 1); const i = min(floor(k), b.way.length - 1); return mix(b.way[i], b.way[min(i + 1, b.way.length - 1)], io(k - i)); });
      // The cells each robot has booked.
      bots.forEach((b, i) => {
        const k = max(0, floor(beat - b.from));
        const ahead = [pos[i], ...b.way.slice(k + 1, k + 9)].map((p) => pj(p[0], p[1]));
        if (ahead.length > 1) line(g, ahead, K, lerp(16, 11, m));
        const end = last(ahead);
        ring(g, end[0], end[1], 12, K, 5);
      });
      // Version one: neighbours talking to each other, with nobody in charge.
      alpha(g, 1 - m * 1.6, () => { g.setLineDash([3, 13]); pos.forEach((a, i) => pos.slice(i + 1).forEach((b) => { if (hypot(a[0] - b[0], a[1] - b[1]) < 5.6) line(g, [pj(...a), pj(...b)], W, 5); })); g.setLineDash([]); });
      const things = [
        ...range(CW * CH).map((i): P => [i % CW, floor(i / CW)]).filter(([x, y]) => rack(x, y)).map((p) => ({ p, bot: false })),
        ...pos.map((p) => ({ p, bot: true })),
      ].sort((a, b) => (a.p[0] * sin(turn) + a.p[1] * cos(turn)) - (b.p[0] * sin(turn) + b.p[1] * cos(turn)));
      for (const { p, bot } of things) bot ? block(p[0], p[1], lerp(0.36, 0.42, m), 0.5, K, "#3a3a3a") : block(p[0], p[1], 0.46, 0.42, W, "#cfcfcf");
    },
  };
}

/** Trace a constellation, then the same stars line up as the states of a small machine that reads it. */
function costellar(): SceneDef {
  const FIG: { s: P[]; e: P[] }[] = [
    { s: [[0, 0.3], [0.2, 0.14], [0.36, 0.2], [0.55, 0.28], [0.6, 0.62], [0.93, 0.66], [1, 0.3]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
    { s: [[0, 0.22], [0.24, 0.78], [0.5, 0.42], [0.74, 0.92], [1, 0.3]], e: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { s: [[0.3, 0.02], [0.7, 0.08], [0.58, 0.46], [0.5, 0.5], [0.42, 0.54], [0.32, 0.98], [0.76, 0.92]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [4, 5], [5, 6], [6, 2]] },
  ];
  const r = seeded(5);
  const sky = range(420).map(() => [r() * 2200, r() * 1500, 1.6 + r() ** 5 * 9, r() * T]);
  return {
    still: 3.4,
    draw(g, t) {
      const a = t * 0.012;
      for (const [x, y, s, f] of sky) {
        const [u, v] = [x - 1100, y - 750];
        alpha(g, 0.55 + 0.4 * sin(t * 1.6 + f), () => dot(g, SW / 2 + u * cos(a) - v * sin(a), SH / 2 + u * sin(a) + v * cos(a), s, W));
      }
      const D = 9.5;
      const { s, e } = FIG[floor(t / D) % FIG.length];
      const c = t % D;
      const [draw, m, out] = [cl((c - 0.5) / 3) * e.length, seg(c, 4, 5.6), seg(c, 8.7, 9.4)];
      const node = s.map((p, i): P => mix([290 + p[0] * 1020, 150 + p[1] * 700], [220 + (i * 1160) / (s.length - 1), 500], m));
      alpha(g, 1 - out, () => {
        e.forEach(([i, j], n) => {
          const k = cl(draw - n);
          if (!k) return;
          const [p, q] = [node[i], node[j]];
          const bend = m * (abs(j - i) === 1 ? 0 : (j > i ? -1 : 1) * (120 + 55 * abs(j - i)));
          const pts = range(25).map((z): P => { const u = z / 24; return [lerp(p[0], q[0], u), lerp(p[1], q[1], u) + bend * 4 * u * (1 - u) * 0.62]; });
          line(g, part(pts, k), W, 10);
          if (k < 1) { const h = last(part(pts, k)); ring(g, h[0], h[1], 26, W, 5); }
        });
        // Read the edges in order: a token walks from state to state.
        const walk = cl((c - 5.8) / 2.4) * e.length;
        node.forEach((p, i) => {
          const lit = e.findIndex((q) => q[0] === i || q[1] === i) <= draw - 0.2;
          dot(g, p[0], p[1], lerp(lit ? 24 : 15, 46, m), W);
          dot(g, p[0], p[1], 37 * m, K);
          if (i === s.length - 1) ring(g, p[0], p[1], 58 * m, W, 5 * m);
        });
        if (m > 0.99) { const n = min(e.length - 1, floor(walk)); const p = mix(node[e[n][0]], node[e[n][1]], io(cl(walk - n))); dot(g, p[0], p[1], 22, "#ffe600"); }
      });
    },
  };
}

/** Twenty-four tide lines. A surge crosses them, and the part above the usual tide turns white. */
const seasify = (): SceneDef => ({
  still: 4,
  draw(g, t) {
    const N = 24;
    for (let i = 0; i < N; i++) {
      const y = 250 + i * 31;
      const mid = ((t * 0.16 + 0.1) % 1.5) * 1900 - 250 + (i - 12) * 34;
      const tide = (x: number) => sin(x * 0.011 + i * 0.55 + t * 0.9) * 13 + sin(x * 0.0047 - i * 0.3 + t * 0.5) * 17;
      const surge = (x: number) => 200 * exp(-(((x - mid) / 105) ** 2)) * exp(-(((i - 12) / 8.5) ** 2));
      const xs = range(134).map((n) => n * 12.1);
      const pts = xs.map((x): P => [x, y - tide(x) - surge(x)]);
      fill(g, [...pts, [SW + 10, y + 60], [0, y + 60]], "#00d084");
      line(g, pts, K, 5);
      const hot = pts.filter((_, n) => surge(xs[n]) > 22);
      if (hot.length > 1) line(g, hot, W, 9);
    }
  },
});

/** A tangled route, improved swap by swap (2-opt), then driven. */
function arq(): SceneDef {
  const r = seeded(21);
  let [pts, tour, wait, van, hot]: [P[], number[], number, number, number[]] = [[], [], 0, -1, []];
  const fresh = () => {
    pts = [];
    while (pts.length < 26) { const p: P = [130 + r() * 1340, 120 + r() * 760]; if (pts.every((q) => hypot(p[0] - q[0], p[1] - q[1]) > 120)) pts.push(p); }
    tour = range(26);
    [wait, van, hot] = [0, -1, []];
  };
  fresh();
  const d = (a: number, b: number) => hypot(pts[a][0] - pts[b][0], pts[a][1] - pts[b][1]);
  const improve = () => {
    const n = tour.length;
    let [best, bi, bj] = [1, 0, 0];
    for (let i = 0; i < n - 1; i++) for (let j = i + 2; j < n - (i ? 0 : 1); j++) {
      const gain = d(tour[i], tour[i + 1]) + d(tour[j], tour[(j + 1) % n]) - d(tour[i], tour[j]) - d(tour[i + 1], tour[(j + 1) % n]);
      if (gain > best) [best, bi, bj] = [gain, i, j];
    }
    if (best <= 1) return false;
    tour = [...tour.slice(0, bi + 1), ...tour.slice(bi + 1, bj + 1).reverse(), ...tour.slice(bj + 1)];
    hot = [bi, bj];
    return true;
  };
  return {
    still: 0,
    draw(g, _t, dt) {
      if (!dt) while (improve());
      wait += dt;
      if (van < 0 && wait > 0.2) { wait = 0; if (!improve()) [van, hot] = [0, []]; }
      const loop = [...tour, tour[0]].map((i) => pts[i]);
      line(g, loop, K, 11);
      for (const i of hot) line(g, [loop[i], loop[i + 1]], W, 15);
      if (van >= 0) {
        van += dt / 5.5;
        const done = part(loop, io(cl(van)));
        line(g, done, W, 15);
        const h = last(done);
        for (const p of pts) dot(g, p[0], p[1], 17, K);
        dot(g, h[0], h[1], 34, W); dot(g, h[0], h[1], 16, K);
        if (van > 1.25) fresh();
      } else for (const p of pts) dot(g, p[0], p[1], 17, K);
    },
  };
}

/** Twenty agents reach for one message. One gets it. */
const agentPlane = (): SceneDef => ({
  still: 2.2,
  draw(g, t) {
    const n = floor(t / 3.6);
    const c = t % 3.6;
    const win = (n * 7 + 3) % 20;
    const at = (i: number, r: number): P => [800 + cos((i / 20) * T - T / 4) * r, 500 + sin((i / 20) * T - T / 4) * r];
    const [reach, back, take, home] = [seg(c, 0.3, 1.2), seg(c, 1.35, 1.9), seg(c, 1.5, 2.3), seg(c, 3.0, 3.6)];
    for (let i = 0; i < 20; i++) {
      const mine = i === win;
      const r = lerp(390, 118, reach * (1 - (mine ? home : back)));
      line(g, [at(i, 390), at(i, r)], mine ? W : K, mine ? 13 : 7);
      const p = at(i, 390);
      dot(g, p[0], p[1], mine ? 30 + 12 * take * (1 - home) : 30, mine && take > 0.5 && home < 0.5 ? W : K);
    }
    const p = mix([800, 500], at(win, 390), take);
    const s = 86 * (1 - take * 0.62) * (take > 0.99 ? 0 : 1);
    box(g, p[0] - s, p[1] - s * 0.68, s * 2, s * 1.36, W);
    if (s) line(g, [[p[0] - s, p[1] - s * 0.68], [p[0], p[1] + s * 0.1], [p[0] + s, p[1] - s * 0.68]], K, 7);
    const s2 = 86 * home;
    if (s2) { box(g, 800 - s2, 500 - s2 * 0.68, s2 * 2, s2 * 1.36, W); line(g, [[800 - s2, 500 - s2 * 0.68], [800, 500 + s2 * 0.1], [800 + s2, 500 - s2 * 0.68]], K, 7); }
  },
});

/** Many jobs at once on one board: each fills, turns, and makes room for the next. */
function studio(): SceneDef {
  const r = seeded(9);
  const jobs = range(60).map(() => ({ off: r() * 9, len: 3 + r() * 5 }));
  return {
    still: 6,
    draw(g, t) {
      jobs.forEach((j, i) => {
        const [x, y] = [100 + (i % 10) * 142, 85 + floor(i / 10) * 142];
        const c = (t + j.off) % (j.len + 1.6);
        const k = cl(c / j.len);
        const flip = seg(c, j.len, j.len + 0.7);
        const gone = seg(c, j.len + 0.9, j.len + 1.6);
        const s = 122 * (1 - gone);
        const o = (122 - s) / 2;
        const w = s * abs(cos(flip * Math.PI));
        const q = (s - w) / 2;
        box(g, x + o + q, y + o, w, s, flip > 0.5 ? K : W);
        if (flip < 0.5) box(g, x + o + q, y + o + s * (1 - k), w, s * k, K);
        else { const m = s * 0.2; line(g, [[x + 61 - m * w / 122, y + 61], [x + 61 - m * 0.2, y + 61 + m * 0.7], [x + 61 + m * 1.2 * w / 122, y + 61 - m * 0.8]], W, 9 * (1 - gone)); }
      });
    },
  };
}

/** A run breaks halfway, then picks up at the last step it saved. */
const agyMux = (): SceneDef => ({
  still: 7.4,
  draw(g, t) {
    const pts: P[] = range(15).map((i) => { const row = floor(i / 5); const col = row % 2 ? 4 - (i % 5) : i % 5; return [240 + col * 280, 220 + row * 280]; });
    const c = t % 11;
    const STOP = 7.55;
    const head = c < 5.6 ? min(STOP, (c - 0.5) * 1.75) : lerp(7, 14, io(cl((c - 5.9) / 3.4)));
    const broke = c > 4.85 && c < 5.9;
    const out = seg(c, 10.2, 10.9);
    const at = (k: number): P => { const i = floor(cl(k, 0, 14)); return mix(pts[i], pts[min(14, i + 1)], cl(k, 0, 14) - i); };
    line(g, pts, "rgba(11,11,11,.25)", 12);
    alpha(g, 1 - out, () => {
      const upto = max(0, head);
      const saved = [...pts.slice(0, floor(upto) + 1), at(upto)];
      line(g, saved, K, 24);
      const shake = broke ? sin(c * 70) * 12 * (1 - cl((c - 4.85) / 0.7)) : 0;
      pts.forEach((p, i) => { const on = upto >= i; box(g, p[0] - 40, p[1] - 40, 80, 80, on ? K : W); if (on) line(g, [[p[0] - 17, p[1] + 1], [p[0] - 4, p[1] + 15], [p[0] + 19, p[1] - 14]], W, 9); });
      const h = at(upto);
      if (broke) { line(g, [[h[0] - 46 + shake, h[1] - 46], [h[0] + 46 + shake, h[1] + 46]], W, 20); line(g, [[h[0] + 46 + shake, h[1] - 46], [h[0] - 46 + shake, h[1] + 46]], W, 20); }
      else if (upto < 14) { dot(g, h[0], h[1], 30, W); dot(g, h[0], h[1], 13, K); }
      if (c > 5.6 && c < 6.9) ring(g, pts[7][0], pts[7][1], 60 + 120 * seg(c, 5.6, 6.9), W, 12 * (1 - seg(c, 5.6, 6.9)));
    });
  },
});

/** Five different signals settle into one line. */
const vocals = (): SceneDef => ({
  still: 3,
  draw(g, t) {
    for (let i = 0; i < 5; i++) {
      const y0 = 180 + i * 160;
      const pts = range(201).map((n): P => {
        const x = n * 8;
        const join = io(cl((x - 520) / 760));
        const own = sin(x * (0.012 + i * 0.009) - t * (2.2 + i * 0.5)) * sin(x * 0.0043 + t * 0.7 + i) * 74;
        const one = sin(x * 0.014 - t * 3) * 40;
        return [x, lerp(y0 + own, 500 + one, join)];
      });
      line(g, pts, i === 2 ? W : K, i === 2 ? 22 : 16);
    }
  },
});

/** A hand of 21 tracked points writes with a dry pen; the word is rebuilt from the movement alone. */
function pensight(): SceneDef {
  const HAND: P[] = [[400, 190], [300, 130], [225, 72], [155, 18], [92, -46], [330, -40], [262, -112], [180, -140], [104, -112], [362, -4], [296, -58], [212, -62], [138, -28], [384, 38], [322, -2], [246, 10], [180, 44], [398, 84], [344, 60], [284, 76], [230, 102]];
  const word: P[] = [];
  const arc = (cx: number, cy: number, rx: number, ry: number, a: number, b: number) => { for (let i = 0; i <= 26; i++) { const k = lerp(a, b, i / 26); word.push([cx + cos(k) * rx, cy + sin(k) * ry]); } };
  arc(0.18, 0.52, 0.15, 0.4, -1.2, -1.2 - T);
  arc(0.34, 0.2, 0.09, 0.1, 2.4, 0.4);
  word.push([0.45, 0.92]);
  arc(0.57, 0.44, 0.11, 0.32, Math.PI, T); word.push([0.68, 0.92]);
  arc(0.8, 0.44, 0.11, 0.32, Math.PI, T); word.push([0.91, 0.92]);
  const big = word.map(([x, y]): P => [150 + x * 1300, 190 + y * 620]);
  return {
    still: 6,
    draw(g, t) {
      const c = t % 9.5;
      const k = cl((c - 0.4) / 5);
      const pen = last(part(big, k));
      const show = seg(c, 5.6, 6.6) - seg(c, 8.7, 9.3);
      alpha(g, show, () => line(g, big, W, 58));
      // The movement, as samples in time.
      const n = floor(k * 110);
      for (let i = 0; i < n; i++) { const p = last(part(big, i / 110)); dot(g, p[0], p[1], 7, K); }
      const away = seg(c, 5.4, 6.4);
      const at = HAND.map(([x, y], i): P => [pen[0] + x * 1.05 + sin(t * 3 + i) * 3 + away * 900, pen[1] + y * 1.05 + 10]);
      alpha(g, 1 - away, () => {
        fill(g, [0, 1, 5, 9, 13, 17].map((i) => at[i]), W);
        line(g, [[pen[0] + away * 900, pen[1]], [pen[0] + 215 + away * 900, pen[1] - 290]], K, 20);
        for (const f of [[17, 18, 19, 20], [13, 14, 15, 16], [9, 10, 11, 12], [5, 6, 7, 8], [0, 1, 2, 3, 4]]) line(g, f.map((i) => at[i]), W, 56);
        for (const f of [[0, 17, 18, 19, 20], [13, 14, 15, 16], [9, 10, 11, 12], [0, 5, 6, 7, 8], [0, 1, 2, 3, 4], [5, 9, 13, 17]]) line(g, f.map((i) => at[i]), K, 5);
        for (const p of at) dot(g, p[0], p[1], 11, K);
      });
    },
  };
}

/** One moving form, printed three ways: dots, lines, crosses. */
const wxll = (): SceneDef => ({
  still: 2,
  draw(g, t) {
    const S = 34;
    const [a, b] = [t * 0.5, t * 0.33];
    const sweep = (t * 0.17) % 3;
    for (let j = 0; j < 30; j++) for (let i = 0; i < 48; i++) {
      const [x, y] = [i * S + (j % 2) * S / 2, j * S + 8];
      // Brightness of a lit torus, by marching a few steps through it.
      const [u, v] = [(x - 800) / 330, (y - 500) / 330];
      let [z, lum] = [-2.2, 0];
      for (let s = 0; s < 13; s++) {
        const [x1, z1] = [u * cos(a) - z * sin(a), u * sin(a) + z * cos(a)];
        const [y1, z2] = [v * cos(b) - z1 * sin(b), v * sin(b) + z1 * cos(b)];
        const q = hypot(x1, y1) - 0.98;
        const d = hypot(q, z2) - 0.42;
        if (d < 0.03) { lum = 0.25 + 0.75 * cl((z2 / 0.42) * 0.35 + (q / 0.42) * 0.3 + 0.55); break; }
        z += d;
        if (z > 2.2) break;
      }
      const mode = floor((x / SW < sweep % 1 ? floor(sweep) + 1 : floor(sweep)) % 3);
      const r = 2.5 + (lum ? 1.05 - lum * 0.62 : 0) * S * 0.62;
      const c = lum > 0.8 ? W : K;
      if (mode === 0) dot(g, x, y, r * 0.86, c);
      else if (mode === 1) box(g, x - S / 2, y - r * 0.62, S + 1, r * 1.24, c);
      else { line(g, [[x - r * 0.8, y - r * 0.8], [x + r * 0.8, y + r * 0.8]], c, 2 + r * 0.36); line(g, [[x + r * 0.8, y - r * 0.8], [x - r * 0.8, y + r * 0.8]], c, 2 + r * 0.36); }
    }
  },
});

/** Two fingertips part and a way through opens between them. */
const portal = (): SceneDef => ({
  still: 3.4,
  draw(g, t, _dt, p) {
    const open = 0.5 - 0.5 * cos(t * 0.75);
    const a = -0.42 + sin(t * 0.5) * 0.22;
    const r = lerp(30, 430, io(open));
    const [cx, cy] = [800, 500];
    g.save();
    g.beginPath(); g.arc(cx, cy, r, 0, T); g.clip();
    box(g, 0, 0, SW, SH, K);
    const [dx, dy] = p.on ? [(p.x - cx) * 0.14, (p.y - cy) * 0.14] : [sin(t * 0.8) * 60, cos(t * 0.6) * 40];
    for (let i = 0; i < 16; i++) {
      const z = ((i - t * 1.3) % 16 + 16) % 16;
      const s = (430 / (0.3 + z * 0.42)) * 0.62;
      const w = a + z * 0.13;
      const k = 1 - 1 / (1 + z * 0.3);
      line(g, range(4).map((q): P => [cx + dx * k * 4 + cos(w + (q * T) / 4) * s, cy + dy * k * 4 + sin(w + (q * T) / 4) * s]), W, cl(26 / (0.6 + z), 1.5, 26), true);
    }
    g.restore();
    ring(g, cx, cy, r, W, 10);
    for (const s of [-1, 1]) { const [x, y] = [cx + cos(a) * r * s, cy + sin(a) * r * s]; dot(g, x, y, 44, W); dot(g, x, y, 26, K); }
  },
});

/** An eye visits nine points. It follows your pointer if you give it one. A blink is a click. */
function eye(): SceneDef {
  const spots: P[] = range(9).map((i) => [180 + (i % 3) * 620, 130 + floor(i / 3) * 370]);
  const look: P = [800, 500];
  return {
    still: 1,
    draw(g, t, dt, p) {
      const n = floor(t / 1.5) % 9;
      const c = t % 1.5;
      const goal = p.on ? [p.x, p.y] : spots[(n * 4) % 9];
      const e = 1 - exp(-dt * 7);
      look[0] += (goal[0] - look[0]) * e;
      look[1] += (goal[1] - look[1]) * e;
      const lid = 1 - (c > 1.08 && c < 1.4 ? sin(((c - 1.08) / 0.32) * Math.PI) : 0);
      spots.forEach((s, i) => { if (i !== 4) dot(g, s[0], s[1], 13, K); });
      const h = 250 * lid + 6;
      const lens = () => { g.beginPath(); g.moveTo(370, 500); g.bezierCurveTo(560, 500 - h * 1.3, 1040, 500 - h * 1.3, 1230, 500); g.bezierCurveTo(1040, 500 + h * 1.3, 560, 500 + h * 1.3, 370, 500); };
      lens(); g.fillStyle = W; g.fill();
      g.save(); lens(); g.clip();
      const [x, y] = [800 + (look[0] - 800) * 0.24, 500 + (look[1] - 500) * 0.2];
      dot(g, x, y, 158, K);
      for (let i = 0; i < 48; i++) { const a = (i / 48) * T; line(g, [[x + cos(a) * 84, y + sin(a) * 84], [x + cos(a) * 140, y + sin(a) * 140]], "#1fb6ff", 5); }
      dot(g, x + 46, y - 50, 24, W);
      g.restore();
      lens(); g.strokeStyle = K; g.lineWidth = 18; g.stroke();
      if (c > 1.2 && !p.on) ring(g, look[0], look[1], 40 + (c - 1.2) * 200, W, 12 * (1 - (c - 1.2) / 0.3));
      fill(g, [[0, 0], [0, 66], [17, 51], [31, 82], [44, 76], [30, 46], [52, 45]].map(([a, b]): P => [look[0] + a, look[1] + b]), W);
    },
  };
}

/** A real CRC division: the message, one XOR at a time, down to its four-bit remainder. */
function crc(): SceneDef {
  const poly = [1, 0, 0, 1, 1];
  const rows: { bits: number[]; at: number }[] = [];
  let bits = [1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0];
  rows.push({ bits, at: -1 });
  for (let i = 0; i < 10; i++) if (bits[i]) { bits = bits.map((b, j) => (j >= i && j < i + 5 ? b ^ poly[j - i] : b)); rows.push({ bits, at: i }); }
  const S = 98;
  return {
    still: 8,
    draw(g, t) {
      const c = t % 10;
      const now = (c - 0.5) / 0.95;
      const oy = (SH - rows.length * S) / 2;
      const ox = (SW - 14 * S) / 2;
      rows.forEach(({ bits: b, at }, i) => {
        const k = cl(now - i + 1);
        if (!k) return;
        b.forEach((v, j) => {
          const touched = at < 0 || (j >= at && j < at + 5);
          const e = io(cl(k * 2.2 - (at < 0 ? j / 14 : (j - at) / 5)));
          if (at > j) return;
          const y = oy + (i - (touched && at >= 0 ? 1 - e : 0)) * S;
          const s = (S - 10) * (touched ? 1 : k);
          alpha(g, touched ? e : k, () => {
            const end = i === rows.length - 1 && j >= 10;
            box(g, ox + j * S + (S - s) / 2, y + (S - s) / 2, s, s, end ? (v ? K : W) : v ? K : "rgba(255,255,255,.3)");
            if (end) { g.strokeStyle = W; g.lineWidth = 10; g.strokeRect(ox + j * S + 5, y + 5, S - 10, S - 10); }
          });
        });
      });
    },
  };
}

/** Code is shown, hidden, then written back from memory and compared with the original. */
function lognitive(): SceneDef {
  const r = seeded(31);
  const rows = [0, 1, 1, 2, 2, 3, 2, 1, 0].map((ind, i) => ({ y: 116 + i * 90, x: 200 + ind * 100, w: range(i === 8 ? 1 : 2 + floor(r() * 3)).map(() => 90 + r() * 210) }));
  const words = rows.flatMap((o) => { let x = o.x; return o.w.map((w) => { const q = { x, y: o.y, w }; x += w + 26; return q; }); });
  return {
    still: 6,
    draw(g, t) {
      const c = t % 11;
      const hide = seg(c, 1.4, 2.6);
      const n = ((c - 2.8) / 5.4) * words.length;
      const ok = seg(c, 8.5, 9.4);
      const out = seg(c, 10.3, 10.9);
      words.forEach((o, i) => {
        alpha(g, (1 - out) * lerp(1, 0.16, hide), () => box(g, o.x, o.y, o.w, 50, W));
        const slip = i === 11 && n < 13.4;
        const k = cl(n - i);
        if (k) alpha(g, 1 - out, () => box(g, o.x, o.y, o.w * io(k) * (slip ? 0.55 : 1), 50, slip && n > 12.2 ? "#ff3d2e" : ok > o.y / 1000 ? W : K));
      });
      if (n > 0 && n < words.length) { const o = words[floor(n)]; box(g, o.x + o.w * io(n % 1) + 10, o.y - 10, 9, 70, W); }
    },
  };
}

/** A bar chart bends round and shuts like the door of a safe. */
function meridian(): SceneDef {
  const N = 40;
  const v = range(N).map((i) => 0.62 + 0.3 * sin(i * 0.52) + 0.2 * sin(i * 1.7 + 1)).map((q) => q * 0.88);
  return {
    still: 5.2,
    draw(g, t) {
      const c = t % 10;
      const k = max(0.0001, seg(c, 2, 4.4) - seg(c, 8, 9.8));
      const lock = seg(c, 4.6, 5.3) - seg(c, 7.2, 7.9);
      const spin = (seg(c, 4.9, 6.2) * 1.5 - seg(c, 6.2, 7) * 0.7) * k;
      const L = 1400;
      const R = L / (T * k);
      const lift = lerp(840, 500 - 222, k);
      for (let i = 0; i < N; i++) {
        const grow = io(cl(c * 1.6 - i * 0.025));
        const phi = ((i + 0.5) / N - 0.5) * T * k;
        const h = lerp(v[i] * 640 * (0.94 + 0.06 * sin(t * 2 + i)), lerp(v[i] * 210, 150, lock), k) * (c < 2 ? grow : 1);
        const [x, y] = [800 + R * sin(phi), lift + 2 * R * sin(phi / 2) ** 2];
        g.save();
        g.translate(800, 500); g.rotate(spin); g.translate(-800, -500);
        g.translate(x, y); g.rotate(phi);
        box(g, -12, -h, 24, h, i % 8 === 3 ? W : K);
        g.restore();
      }
      if (k > 0.6) {
        const s = seg(k, 0.6, 1);
        g.save(); g.translate(800, 500); g.rotate(spin * 2); g.scale(s, s);
        dot(g, 0, 0, 176, W); ring(g, 0, 0, 120, K, 16);
        for (let i = 0; i < 3; i++) { const a = (i / 3) * T; line(g, [[cos(a) * 34, sin(a) * 34], [cos(a) * 176, sin(a) * 176]], K, 24); }
        dot(g, 0, 0, 40, K);
        g.restore();
      }
    },
  };
}

/** Every branch is weighed; one line of reasoning wins. */
function decision(): SceneDef {
  const at = (d: number, i: number): P => [150 + d * 325, 500 + ((i + 0.5) / 2 ** d - 0.5) * 860];
  return {
    still: 2.6,
    draw(g, t) {
      const n = floor(t / 3.4);
      const c = t % 3.4;
      const pick = [5, 11, 2, 14, 8, 0][n % 6];
      const out = 1 - seg(c, 3, 3.4);
      for (let d = 0; d < 4; d++) for (let i = 0; i < 2 ** (d + 1); i++) {
        const [a, b] = [at(d, i >> 1), at(d + 1, i)];
        const pts = range(21).map((z): P => { const u = z / 20; return [lerp(a[0], b[0], u), lerp(a[1], b[1], io(u))]; });
        line(g, pts, K, 6);
        const scan = cl(c / 1.5 * 4 - d);
        if (scan > 0 && scan < 1) { const p = last(part(pts, scan)); dot(g, p[0], p[1], 12, W); }
        if (pick >> (3 - d) === i && c > 1.5) alpha(g, out, () => line(g, part(pts, cl((c - 1.5) * 3.4 - d)), W, 24));
      }
      for (let d = 0; d <= 4; d++) for (let i = 0; i < 2 ** d; i++) {
        const p = at(d, i);
        const on = pick >> (4 - d) === i && (c - 1.5) * 3.4 >= d && c > 1.5;
        dot(g, p[0], p[1], on ? 30 : 17, on && out > 0.5 ? W : K);
        if (on && out > 0.5) dot(g, p[0], p[1], 12, K);
      }
    },
  };
}

/** Two players, one ball. */
function arcade(): SceneDef {
  let [x, y, vx, vy, a, b, hit] = [800, 500, 760, 430, 500, 500, 0];
  const trail: P[] = [];
  return {
    still: 0,
    draw(g, t, dt) {
      x += vx * dt; y += vy * dt; hit = max(0, hit - dt * 3);
      if (y < 50 || y > 950) { vy = abs(vy) * (y < 50 ? 1 : -1); y = cl(y, 50, 950); }
      const aim = 1 - exp(-dt * 8);
      if (vx < 0) a += (y + sin(t * 3) * 60 - a) * aim; else b += (y + cos(t * 2.3) * 60 - b) * aim;
      a = cl(a, 130, 870); b = cl(b, 130, 870);
      if (x < 160 && vx < 0) { vx = -vx; vy = (y - a) * 5 + (vy > 0 ? 160 : -160); hit = 1; }
      if (x > 1440 && vx > 0) { vx = -vx; vy = (y - b) * 5 + (vy > 0 ? 160 : -160); hit = 1; }
      if (dt) { trail.push([x, y]); if (trail.length > 26) trail.shift(); }
      for (let i = 0; i < 13; i++) box(g, 790, 25 + i * 76, 20, 40, K);
      trail.forEach((p, i) => alpha(g, i / 40, () => box(g, p[0] - 30, p[1] - 30, 60, 60, W)));
      box(g, 80, a - 110, 48, 220, K); box(g, 1472, b - 110, 48, 220, K);
      const s = 36 + hit * 12;
      box(g, x - s, y - s, s * 2, s * 2, W);
    },
  };
}

/** Bills fill in line by line and join the stack. */
const ledger = (): SceneDef => ({
  still: 2.4,
  draw(g, t) {
    const D = 3.2;
    const n = floor(t / D);
    const c = t % D;
    const page = (x: number, y: number, a: number, k: number, seed: number) => {
      g.save(); g.translate(x, y); g.rotate(a);
      box(g, -248, -351, 496, 702, W); // A4 proportions
      g.strokeStyle = K; g.lineWidth = 5; g.strokeRect(-248, -351, 496, 702);
      const r = seeded(seed + 3);
      box(g, -200, -300, 150 * cl(k * 8), 46, K);
      for (let i = 0; i < 7; i++) { const q = cl(k * 11 - 1.4 - i); box(g, -200, -190 + i * 54, (150 + r() * 110) * q, 15, K); box(g, 200 - 76 * q, -190 + i * 54, 76 * q, 15, K); }
      box(g, -200, 210, 400 * cl(k * 11 - 9), 6, K);
      const s = cl(k * 11 - 10); box(g, 200 - 170 * s, 240, 170 * s, 56, "#e6007e");
      g.restore();
    };
    for (let i = min(n, 6); i >= 1; i--) { const q = n - i; page(1130 + sin(q * 9) * 16, 540 - (min(n, 6) - i) * 9, sin(q * 5.3) * 0.07, 1, q); }
    const go = seg(c, 2.4, 3.2);
    const come = seg(c, 0, 0.5);
    page(lerp(lerp(-300, 470, come), 1130 + sin(n * 9) * 16, go), 500 + 40 * go - 60 * sin(go * Math.PI), lerp(0, sin(n * 5.3) * 0.07, go), cl((c - 0.4) / 1.9), n);
  },
});

/** Papers move freely inside; nothing leaves the frame. */
function vault(): SceneDef {
  const r = seeded(4);
  const s = range(13).map((i) => ({ x: 400 + r() * 800, y: 300 + r() * 400, vx: (r() - 0.5) * 420, vy: (r() - 0.5) * 360, a: r() * T, va: (r() - 0.5) * 1.1, k: i % 3 }));
  const [L, R, U, D] = [210, 1390, 120, 880];
  let glow = [0, 0, 0, 0];
  return {
    still: 0,
    draw(g, _t, dt) {
      glow = glow.map((v) => max(0, v - dt * 2.2));
      for (const p of s) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
        const m = 82;
        if (p.x < L + m) { p.x = L + m; p.vx = abs(p.vx); glow[0] = 1; }
        if (p.x > R - m) { p.x = R - m; p.vx = -abs(p.vx); glow[1] = 1; }
        if (p.y < U + m) { p.y = U + m; p.vy = abs(p.vy); glow[2] = 1; }
        if (p.y > D - m) { p.y = D - m; p.vy = -abs(p.vy); glow[3] = 1; }
        g.save(); g.translate(p.x, p.y); g.rotate(p.a);
        box(g, -52, -70, 104, 140, p.k ? W : K);
        g.strokeStyle = K; g.lineWidth = 6; g.strokeRect(-52, -70, 104, 140);
        for (let i = 0; i < 4; i++) box(g, -32, -42 + i * 25, i === 3 ? 34 : 64, 8, p.k ? K : W);
        g.restore();
      }
      const e: [P, P][] = [[[L, U], [L, D]], [[R, U], [R, D]], [[L, U], [R, U]], [[L, D], [R, D]]];
      e.forEach(([a, b], i) => line(g, [a, b], K, 20 + glow[i] * 22));
    },
  };
}

/** Four separate things click together into one. */
const personal = (): SceneDef => ({
  still: 3.2,
  draw(g, t) {
    const c = t % 7;
    const k = seg(c, 0.8, 2.4) - seg(c, 5.2, 6.8);
    const S = 300;
    ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as P[]).forEach(([sx, sy], i) => {
      const a = t * 0.35 + (i * T) / 4 + T / 8 + T / 2;
      const [x, y] = [lerp(800 + cos(a) * 560, 800 + sx * (S / 2 + 8), k), lerp(500 + sin(a) * 330, 500 + sy * (S / 2 + 8), k)];
      const s = lerp(210, S, k);
      g.save(); g.translate(x, y); g.rotate(lerp(sin(t + i) * 0.5, 0, k)); g.scale(s / 300, s / 300);
      box(g, -150, -150, 300, 300, i % 2 ? K : W);
      const q = i % 2 ? W : K;
      if (i === 0) range(3).forEach((n) => { box(g, -95, -86 + n * 66, 40, 40, q); box(g, -36, -74 + n * 66, 128, 16, q); });
      if (i === 1) range(16).forEach((n) => { if (n > 1) box(g, -94 + (n % 4) * 50, -92 + floor(n / 4) * 50, 34, 34, n === 9 ? "#00c2a8" : q); });
      if (i === 2) { box(g, -70, -96, 140, 192, q); range(4).forEach((n) => box(g, -44, -60 + n * 36, n === 3 ? 46 : 88, 12, W)); }
      if (i === 3) { ring(g, -16, -16, 58, q, 22); line(g, [[28, 28], [82, 82]], q, 26); }
      g.restore();
    });
  },
});

/** A shirt pattern, sewn in one running stitch. */
function stitch(): SceneDef {
  const half: P[] = [[0, 250], [55, 246], [105, 215], [140, 165], [270, 205], [470, 390], [365, 505], [275, 430], [275, 860], [0, 860]];
  const all: P[] = [...half.map(([x, y]): P => [800 + x, y - 10]), ...half.slice(0, -1).reverse().map(([x, y]): P => [800 - x, y - 10])];
  return {
    still: 5,
    draw(g, t) {
      const c = t % 9;
      const k = io(cl((c - 0.2) / 6));
      const done = seg(c, 6.2, 7);
      const out = seg(c, 8.3, 8.9);
      alpha(g, 1 - out, () => {
        if (done) { g.save(); path(g, all, true); g.clip(); box(g, 0, 1000 - 900 * done, SW, 900, W); g.restore(); }
        g.setLineDash([4, 20]); line(g, all, "rgba(11,11,11,.5)", 6); g.setLineDash([]);
        const sewn = part(all, k);
        g.lineCap = "butt"; g.setLineDash([36, 18]); line(g, sewn, K, 16); g.setLineDash([]); g.lineCap = "round";
        if (k < 1) {
          const [p, q] = [last(sewn), sewn[max(0, sewn.length - 2)]];
          const a = atan2(p[1] - q[1], p[0] - q[0]) + sin(t * 14) * 0.16;
          const e: P = [p[0] + cos(a) * 170, p[1] + sin(a) * 170];
          line(g, [p, e], W, 15); ring(g, p[0], p[1], 15, W, 8);
        }
        if (done) range(4).forEach((i) => dot(g, 800, 370 + i * 125, 17 * done, K));
      });
    },
  };
}

/** Seven rules. Most ideas stop at one of them. */
function tribunal(): SceneDef {
  const r = seeded(8);
  const gap = range(7).map((i) => 500 + sin(i * 2.1) * 270);
  const ideas = range(26).map(() => ({ x: -r() * 1600, y: 100 + r() * 800, pass: 0, dead: 0, sure: false }));
  ideas[0].sure = ideas[13].sure = true;
  const gx = (i: number) => 260 + i * 190;
  const step = (dt: number) => {
    for (const p of ideas) {
      if (p.dead) { p.dead += dt; if (p.dead > 1.4) Object.assign(p, { x: -60 - r() * 700, y: 100 + r() * 800, pass: 0, dead: 0 }); continue; }
      p.x += 230 * dt;
      const i = p.pass;
      if (i < 7) {
        const near = p.sure ? 1 : i < 1 ? 0.75 : 0.42;
        if (p.x > gx(i) - 170) p.y += (gap[i] - p.y) * (1 - exp(-dt * 3.4 * near));
        if (p.x > gx(i) - 22) { if (p.sure) { p.y = lerp(p.y, gap[i], 0.6); p.pass++; } else if (abs(p.y - gap[i]) < 52) p.pass++; else { p.x = gx(i) - 26; p.dead = 0.01; } }
      }
      if (p.x > 1680) Object.assign(p, { x: -60 - r() * 700, y: 100 + r() * 800, pass: 0 });
    }
  };
  for (let i = 0; i < 300; i++) step(1 / 30);
  return {
    still: 0,
    draw(g, _t, dt) {
      step(dt);
      gap.forEach((y, i) => { box(g, gx(i) - 8, 0, 16, y - 74, K); box(g, gx(i) - 8, y + 74, 16, SH, K); });
      for (const p of ideas) alpha(g, p.dead ? 1 - p.dead / 1.4 : 1, () => dot(g, p.x, p.y, p.sure ? 26 : 19, p.sure ? W : K));
    },
  };
}

/** An open book whose pages keep turning. */
const digitalBook = (): SceneDef => ({
  still: 1.1,
  draw(g, t) {
    const [cx, base, PW, PH] = [800, 800, 520, 600];
    const D = 2.6;
    const n = floor(t / D);
    const rows = (seed: number, edge: (u: number, v: number) => P) => {
      const r = seeded(seed);
      for (let i = 0; i < 11; i++) {
        const v = 0.13 + i * 0.071;
        const end = i % 4 === 3 ? 0.35 + r() * 0.3 : 0.88;
        if (i === 0) { line(g, range(7).map((q) => edge(lerp(0.12, 0.55, q / 6), v)), K, 20); continue; }
        line(g, range(9).map((q) => edge(lerp(0.12, end, q / 8), v + 0.02)), K, 6);
      }
    };
    // A page at angle a, from flat right (0) to flat left (pi), curling as it lifts.
    const sheet = (a: number) => (u: number, v: number): P => {
      const curl = sin(a) * 0.5 * sin(u * Math.PI * 0.9);
      const q = a + curl;
      const rise = 26 * sin(u * Math.PI) * abs(cos(a)) + sin(a) * u * 250;
      return [cx + cos(q) * u * PW * (1 + sin(a) * 0.06), base - (1 - v) * PH - rise];
    };
    const draw = (a: number, seed: number) => {
      const e = sheet(a);
      const s = range(15).map((i) => i / 14);
      const out = [...s.map((u) => e(u, 0)), ...s.map((u) => e(1 - u, 1))];
      fill(g, out, W);
      line(g, out, K, 6, true);
      if (abs(cos(a)) > 0.2) rows(seed, a > Math.PI / 2 ? (u, v) => e(1 - u, v) : e);
    };
    for (let i = 5; i > 0; i--) { g.save(); g.translate(0, i * 8); for (const a of [0, Math.PI]) { const e = sheet(a); const s = range(15).map((q) => q / 14); line(g, s.map((u) => e(u, 1)), W, 7); } g.restore(); }
    draw(0, n + 2); draw(Math.PI, n);
    const k = seg(t % D, 0.5, 2.1);
    draw(k * Math.PI, n + 1);
  },
});

export const SCENES: Record<string, () => SceneDef> = {
  "digital-book": digitalBook,
  fleetio: fleet, costellar, seasify, arq,
  "agent-plane": agentPlane, "studio-command-centre": studio, "agy-mux": agyMux, vocals,
  pensight, "wxll-hx": wxll, "ar-portal": portal, eyemouse: eye,
  "learning-crc-visually": crc, lognitive, "meridian-folio": meridian, "lognitive-ai": decision,
  arcadeo: arcade, "somu-ledger": ledger, vaultdocs: vault, "personal-os": personal, "somu-website": stitch, "ai-tribunal": tribunal,
};
