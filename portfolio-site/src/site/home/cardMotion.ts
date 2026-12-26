import { T, abs, box, cl, cos, dot, exp, fill, hypot, io, lerp, line, max, min, part, range, ring, seeded, seg, sin, type G, type P } from "../pages/draw";

// One loop of motion graphics per hero card. Flat, fully saturated, and each about what the project does.
// Coordinates are card px. The graphic centres on (w / 2, c) and fits a radius of r.
export const LOOP = 10;
export interface Motion { colors: [string, string]; still: number; /** Big words along the bottom, and when each one arrives. */ words?: [number, string][]; draw: (g: G, t: number, w: number, h: number, c: number, r: number) => void }
const K = "#0b0b0b";
const W = "#ffffff";

const sq = (g: G, x: number, y: number, s: number, a: number, c: string) => {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, s * 0.22); g.fill(); g.restore();
};

/** Tact: a phone's nine apps are tapped, stop to ask, then become the yes. */
const ASK: P[] = [[1, 0], [2, 0], [3, 0], [0, 1], [4, 1], [4, 2], [3, 3], [2, 4], [2, 6]];
const YES: P[] = [[-0.6, 3], [0.3, 3.9], [1.2, 4.8], [2.1, 3.9], [3, 3], [3.9, 2.1], [4.8, 1.2], [1.2, 3.9], [2.1, 4.8]];
const TAPS = [4, 2, 6, 5];
const tact: Motion = {
  colors: ["#ffe600", "#ff5a00"], still: 4.2, words: [[0, "tap"], [2.7, "ask?"], [5.3, "yes"], [9, "tap"]],
  draw(g, t, w, h, c, r) {
    g.beginPath(); g.rect(0, 84, w, h); g.clip();
    const [x0, u, v] = [w / 2, r * 0.6, r * 0.265];
    const [ask, yes, back] = [seg(t, 2.6, 3.4), seg(t, 5.2, 5.9), seg(t, 8.9, 9.8)];
    const at = (i: number): P => {
      const grid: P = [x0 + ((i % 3) - 1) * u, c + (Math.floor(i / 3) - 1) * u];
      const q: P = [x0 + (ASK[i][0] - 2) * v, c + (ASK[i][1] - 3) * v];
      const y: P = [x0 + (YES[i][0] - 2.1) * v, c + (YES[i][1] - 3) * v];
      const l = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      return l(l(l(grid, q, ask), y, yes), grid, back);
    };
    TAPS.forEach((n, i) => {
      const k = t - i * 0.6 - 0.15;
      if (k < 0 || k > 1.5) return;
      const p = at(n);
      ring(g, p[0], p[1], k * r * 1.7, W, 9 * (1 - k / 1.5));
    });
    if (yes > 0 && back < 1) range(3).forEach((i) => { const k = cl((t - 5.6 - i * 0.22) / 1.6); if (k > 0 && k < 1) ring(g, x0, c, r * (0.5 + k * 1.9), "#ffe600", 16 * (1 - k)); });
    range(9).forEach((i) => {
      const tap = TAPS.reduce((m, n, j) => (n === i ? max(m, Math.exp(-(((t - j * 0.6 - 0.2) / 0.13) ** 2))) : m), 0);
      const p = at(i);
      const small = max(ask, yes) * (1 - back);
      const beat = ask > 0.99 && yes < 0.01 ? 1 + 0.14 * max(0, sin((t - 3.4) * 7 - i * 0.55)) : 1;
      sq(g, p[0], p[1], lerp(u * 0.82, v * 0.9, small) * (1 - tap * 0.24) * beat, (ask + yes + back) * T * 0.25, tap > 0.4 ? W : K);
    });
  },
};

/** Super Harness: every tool window turns round one spine, then they all shut into a single bench. */
const FAN = ["#0b0b0b", "#ffffff", "#ffe600", "#0062ff", "#ff5a00", "#2bff00"];
const harness: Motion = {
  colors: ["#ff0a8a", "#ffb300"], still: 1.2, words: [[0, "many"], [4, "one"], [7.8, "many"]],
  draw(g, t, w, _h, c, r) {
    const n = 18;
    const shut = seg(t, 3.6, 4.7) - seg(t, 7.4, 8.6);
    const turn = (t / LOOP) * T * 2;
    const [hw, hh, d] = [r * 1.05, r * 0.62, r * 3.4];
    const leaf = range(n).map((i) => {
      const a = (i / n) * T + turn;
      const wave = sin(a * 2 + t * 1.3) * r * 0.3;
      return { i, a, wave, z: lerp(sin(a), i / n - 0.5, shut) };
    }).sort((p, q) => p.z - q.z);
    for (const { i, a, wave } of leaf) {
      const pt = (x: number, y: number): P => { const z = sin(a) * x; const s = d / (d - z); return [w / 2 + cos(a) * x * s, c + (y + wave) * s]; };
      const k = (i / n - 0.5) * shut;
      const flat = (x: number, y: number): P => [w / 2 + x * 0.8 - k * r * 0.62, c + y * 1.05 + k * r * 0.95];
      const q = ([[0.1, -1], [1, -1], [1, 1], [0.1, 1]] as P[]).map(([x, y]) => {
        const [A, B] = [pt(x * hw, y * hh * 0.62), flat(((x - 0.1) / 0.9 * 2 - 1) * hw * 0.8, y * hh)];
        return [lerp(A[0], B[0], shut), lerp(A[1], B[1], shut)] as P;
      });
      const col = FAN[i % FAN.length];
      fill(g, q, col);
      const m = (u: number, v: number): P => [lerp(lerp(q[0][0], q[1][0], u), lerp(q[3][0], q[2][0], u), v), lerp(lerp(q[0][1], q[1][1], u), lerp(q[3][1], q[2][1], u), v)];
      const ink = col === K || col === "#0062ff" ? W : K;
      line(g, [m(0, 0.2), m(1, 0.2)], ink, 1.5);
      const top = i === n - 1 ? shut : 0;
      range(3).forEach((j) => line(g, [m(0.1, 0.4 + j * 0.18), m(0.1 + (0.35 + ((i * 7 + j * 5) % 5) * 0.1) * (top ? cl((t - 4.6 - j * 0.35) / 0.5) : 1), 0.4 + j * 0.18)], ink, 3));
    }
  },
};

/** Palintrace: one line is learned slowly, stop by stop. Then the same path is replayed at full speed, until a check fails. */
const oct = (x: number, y: number, r: number, a: number): P[] => range(8).map((i) => [x + cos(a + (i + 0.5) * (T / 8)) * r, y + sin(a + (i + 0.5) * (T / 8)) * r]);
const LANES = [["#ffe600", -2], [W, -1], [K, 0], ["#ff7ac8", 1], ["#1400ff", 2]] as const;
const palin: Motion = {
  colors: ["#ff1f0f", "#ff1f0f"], still: 5.6, words: [[0, "learn"], [3.3, "replay"], [6.7, "stop"], [9.3, "learn"]],
  draw(g, t, w, _h, c, r) {
    const u = r * 0.43;                                   // half the height of a turn
    const lane = u * 0.235;
    const [xl, xr] = [w * 0.5 - r * 0.5, w * 0.5 + r * 0.5];
    const [top, end] = [c - u * 2, w * 0.5 + u * 0.2];
    // The path goes right, left, right. `o` moves a lane sideways, so all five stay parallel.
    const legs = (o: number) => [xr + 40, Math.PI * (u - o), xr - xl, Math.PI * (u + o), end - xl];
    const route = (o: number) => {
      g.beginPath();
      g.moveTo(-40, top + o); g.lineTo(xr, top + o);
      g.arc(xr, top + u, u - o, -Math.PI / 2, Math.PI / 2);
      g.lineTo(xl, top + 2 * u - o);
      g.arc(xl, top + 3 * u, u + o, -Math.PI / 2, Math.PI / 2, true);
      g.lineTo(end, top + 4 * u + o);
    };
    const len = (o: number) => legs(o).reduce((a, b) => a + b, 0);
    const at = (d: number): [number, number, number] => {
      const L = legs(0);
      if (d < L[0]) return [d - 40, top, 0];
      d -= L[0];
      if (d < L[1]) { const a = d / u - Math.PI / 2; return [xr + cos(a) * u, top + u + sin(a) * u, a + Math.PI / 2]; }
      d -= L[1];
      if (d < L[2]) return [xr - d, top + 2 * u, Math.PI];
      d -= L[2];
      if (d < L[3]) { const a = -Math.PI / 2 - d / u; return [xl + cos(a) * u, top + 3 * u + sin(a) * u, a - Math.PI / 2]; }
      return [xl + d - L[3], top + 4 * u, 0];
    };
    const span = (o: number, a: number, b: number, color: string, width: number) => {
      if (b - a < 0.5) return;
      g.strokeStyle = color; g.lineWidth = width; g.lineCap = "butt";
      g.setLineDash([b - a, 9999]); g.lineDashOffset = -a;
      route(o); g.stroke(); g.setLineDash([]);
    };
    const all = len(0);
    const STOPS = [0.2, 0.45, 0.7, 1];
    const learn = STOPS.reduce((k, s, i) => k + seg(t, 0.15 + i * 0.75, 0.75 + i * 0.75) * (s - (STOPS[i - 1] ?? 0)), 0);
    const out = seg(t, 9, 9.7);
    const halt = seg(t, 6.6, 6.85);
    LANES.forEach(([color, i]) => {
      const o = i * lane;
      const n = len(o);
      const run = i === 0 ? learn : seg(t, 3.4 + abs(i) * 0.16 + (i > 0 ? 0.08 : 0), 4.2 + abs(i) * 0.16);
      span(o, out * n, run * n, color, lane + 1);
    });
    // Replays: short bright runs that chase each other down the lanes and all freeze together.
    if (t > 4.1 && out < 1) range(5).forEach((i) => {
      const o = LANES[i % 5][1] * lane;
      const n = len(o);
      const k = ((min(t, 6.75) - 4.1) * 0.95 + i * 0.27) % 1.25 - 0.12;
      const [a, b] = [max(out, k), min(1, k + 0.2)];
      if (b > a && t > 4.1 + (i % 5) * 0.1) span(o, a * n, b * n, i % 5 === 1 ? "#ff1f0f" : W, lane * 0.36);
    });
    STOPS.slice(0, 3).forEach((s, i) => {
      const k = seg(t, 0.7 + i * 0.75, 0.95 + i * 0.75) * (1 - out);
      const [x, y] = at(s * all);
      if (k > 0) { dot(g, x, y, lane * 1.35 * k, K); dot(g, x, y, lane * 0.8 * k, W); }
    });
    if (t < 3.6) {                                       // the hand that teaches it
      const [x, y] = at(learn * all);
      const s = u * 0.82 * (1 - seg(t, 3.25, 3.6));
      const press = STOPS.reduce((m, _, i) => max(m, exp(-(((t - 0.82 - i * 0.75) / 0.09) ** 2))), 0);
      g.save(); g.translate(x, y); g.scale(1 - press * 0.18, 1 - press * 0.18);
      const hand: P[] = [[0, 0], [0, s], [s * 0.26, s * 0.76], [s * 0.44, s * 1.16], [s * 0.62, s * 1.08], [s * 0.45, s * 0.7], [s * 0.76, s * 0.7]];
      g.lineJoin = "round"; line(g, hand, W, lane * 0.9, true); fill(g, hand, K); g.restore();
    }
    if (halt > 0 && out < 1) {
      const [x, y] = [end, top + 4 * u];
      const since = t - 6.75;
      range(3).forEach((i) => { const k = cl((since - i * 0.14) / 1.1); if (k > 0 && k < 1) { g.lineJoin = "miter"; line(g, oct(x, y, u * (1.3 + k * 3), 0), i % 2 ? "#ffe600" : W, 14 * (1 - k), true); } });
      const s = u * 1.5 * halt * (1 - out) * (1 + 0.16 * exp(-max(0, since) * 7) * cos(since * 26));
      fill(g, oct(x, y, s * 1.13, 0), W);
      fill(g, oct(x, y, s, 0), K);
      box(g, x - s * 0.36, y - s * 0.4, s * 0.24, s * 0.8, W);
      box(g, x + s * 0.12, y - s * 0.4, s * 0.24, s * 0.8, W);
    }
  },
};

/** Constellation Lab: satellites pass over a turning Earth. Every contact is ringed twice, because it is checked twice. */
const rnd = seeded(7);
const LAND = range(9).map(() => [rnd() * T, rnd() * 1.7 - 0.85] as P);
const constel: Motion = {
  colors: ["#1400ff", "#7a00ff"], still: 2.4, words: [[0, "check"], [2.5, "again"], [5, "check"], [7.5, "again"]],
  draw(g, t, w, _h, c, r) {
    const spin = (t / LOOP) * T;
    const R = r * 0.74;
    const put = (lon: number, lat: number, k = 1): [number, number, number] => {
      const x = cos(lat) * sin(lon) * k, z = cos(lat) * cos(lon) * k, y = -sin(lat) * k;
      return [w / 2 + x * R, c + (y * cos(0.38) - z * sin(0.38)) * R, z * cos(0.38) + y * sin(0.38)];
    };
    const sats = range(3).map((o) => {
      const at = (a: number): [number, number, number] => {
        const [x, y] = [cos(a) * 1.38, sin(a) * 1.38];
        const tilt = [0.5, -0.75, 1.35][o];
        const [X, Y, Z] = [x * cos(tilt) - y * 0.34 * sin(tilt), x * sin(tilt) + y * 0.34 * cos(tilt), y];
        return [w / 2 + X * R, c + Y * R, Z];
      };
      return { at, a: spin * [2, 3, 2][o] + o * 2.1, col: ["#ffe600", "#ff0a8a", "#2bff00"][o] };
    });
    const orbit = (front: boolean) => sats.forEach(({ at, a, col }) => {
      g.strokeStyle = col; g.lineWidth = front ? 3.5 : 2; g.beginPath();
      let pen = false;
      range(97).forEach((i) => { const [x, y, z] = at((i / 96) * T); if (z >= 0 === front) { if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true; } else pen = false; });
      g.stroke();
      const [x, y, z] = at(a);
      if (z >= 0 !== front) return;
      const s = r * (0.085 + 0.03 * z);
      g.save(); g.translate(x, y); g.rotate(a);
      box(g, -s * 2.4, -s * 0.55, s * 4.8, s * 1.1, col); box(g, -s * 0.8, -s, s * 1.6, s * 2, W);
      g.restore();
    });
    orbit(false);
    dot(g, w / 2, c, R, K);
    for (let i = -5; i <= 5; i++) {
      const lat = (i / 6) * 1.5;
      const n = Math.round(34 * cos(lat));
      range(n).forEach((j) => { const [x, y, z] = put((j / n) * T + spin, lat); if (z > 0.02) dot(g, x, y, 0.7 + 1.9 * z, W); });
    }
    LAND.forEach(([lon, lat], i) => {
      const [x, y, z] = put(lon + spin, lat);
      if (z < 0.15) return;
      const s = sats[i % 3];
      const p = s.at(s.a);
      if (p[2] > 0 && hypot(p[0] - x, p[1] - y) < R * 1.15) {
        line(g, [[x, y], [p[0], p[1]]], s.col, 2.5);
        range(2).forEach((j) => { const k = (t * 1.1 + i * 0.3 + j * 0.28) % 1; ring(g, x, y, k * R * 0.36, s.col, 3 * (1 - k)); });
      }
      dot(g, x, y, r * 0.05, s.col);
    });
    orbit(true);
  },
};

/** RuleCanvas: signals run through a drawn rule. One link snaps, they fall out of it, and it is mended. */
const rule: Motion = {
  colors: ["#2bff00", "#00e5ff"], still: 5, words: [[0, "holds"], [3, "breaks"], [7.1, "holds"]],
  draw(g, t, w, h, c, r) {
    const x = w / 2;
    const [top, mid, low] = [c - r * 0.92, c - r * 0.12, c + r * 0.82];
    const [L, R] = [x - r * 0.66, x + r * 0.66];
    const left: P[] = [[x, top], [x, mid], [L, mid], [L, low]];
    const right: P[] = [[x, top], [x, mid], [R, mid], [R, low]];
    const pipe = r * 0.2;
    const snap = io(cl((t - 3) / 0.25)) - seg(t, 7, 7.35);
    const cut: P = [R, mid + r * 0.2];
    g.lineJoin = "round"; g.lineCap = "butt";
    line(g, left, K, pipe);
    line(g, [[x, mid], [R, mid], cut], K, pipe);
    line(g, [[R, low], [R, mid + r * 0.62]], K, pipe);
    g.save();
    g.translate(R, mid + r * 0.41);
    g.rotate(snap * (1.15 + 0.1 * sin(t * 6)));
    g.translate(snap * r * 0.1, snap * r * 0.08);
    box(g, -pipe / 2, -r * 0.215, pipe, r * 0.43, snap > 0.02 ? "#ff0a8a" : K);
    g.restore();
    const burst = [3, 7.2].map((a) => cl((t - a) / 0.7));
    burst.forEach((k, i) => { if (k > 0 && k < 1) range(12).forEach((j) => { const a = (j / 12) * T; const [p, q] = [r * (0.2 + 0.55 * k), r * (0.2 + 0.55 * min(1, k * 1.6))]; line(g, [[R + cos(a) * p, mid + r * 0.41 + sin(a) * p], [R + cos(a) * q, mid + r * 0.41 + sin(a) * q]], i ? W : "#ff0a8a", 6 * (1 - k)); }); });
    range(14).forEach((i) => {
      const k = (t / LOOP * 5 + i / 14) % 1;
      const way = i % 2 ? right : left;
      const pt = part(way, k).at(-1)!;
      if (i % 2 && snap > 0.5 && pt[0] > R - 1 && pt[1] > cut[1]) {
        const f = (pt[1] - cut[1]) / (low - cut[1]);
        dot(g, R + f * r * 0.5 * sin(i * 3), cut[1] + f * f * (h - cut[1]) * 1.1 + f * 10, pipe * 0.3, "#ff0a8a");
      } else dot(g, pt[0], pt[1], pipe * 0.27, W);
    });
    const pop = (o: number) => 1 + 0.1 * max(0, sin(t * 5 - o));
    dot(g, x, top, r * 0.24 * pop(0), K); dot(g, x, top, r * 0.1, "#ffe600");
    const d = r * 0.36 * pop(1.4);
    fill(g, [[x, mid - d], [x + d, mid], [x, mid + d], [x - d, mid]], K);
    const e = r * 0.15;
    fill(g, [[x, mid - e], [x + e, mid], [x, mid + e], [x - e, mid]], W);
    sq(g, L, low, r * 0.46 * pop(2.6), 0, K);
    line(g, [[L - r * 0.1, low], [L - r * 0.02, low + r * 0.08], [L + r * 0.11, low - r * 0.08]], W, r * 0.055);
    sq(g, R, low, r * 0.46 * (snap > 0.5 ? 1 : pop(2.6)), 0, K);
    if (snap > 0.5) { const s = r * 0.085; line(g, [[R - s, low - s], [R + s, low + s]], "#ff0a8a", r * 0.055); line(g, [[R + s, low - s], [R - s, low + s]], "#ff0a8a", r * 0.055); }
    else line(g, [[R - r * 0.1, low], [R - r * 0.02, low + r * 0.08], [R + r * 0.11, low - r * 0.08]], W, r * 0.055);
  },
};

export const MOTION: Record<string, Motion> = { tact, "super-harness": harness, palintrace: palin, "constellation-lab": constel, rulecanvas: rule };

/** The ground changes colour twice a loop, in slats. `top` is where the title ends. */
export function drawMotion(g: G, m: Motion, t: number, w: number, h: number, top: number) {
  const [a, b] = m.colors;
  const n = 7;
  const flip = (at: number, over: string) => range(n).forEach((i) => {
    const k = seg(t, at + i * 0.05, at + 0.4 + i * 0.05);
    if (k > 0) box(g, (i * w) / n - 0.5, h * (1 - k), w / n + 1, h * k + 1, over);
  });
  box(g, 0, 0, w, h, a);
  if (a !== b) { flip(4.9, b); if (t > 9.2) flip(9.2, a); }
  const r = min(w * 0.42, abs(h) * 0.34);
  g.save();
  m.draw(g, t, w, h, top + r * 1.16, r);
  g.restore();
  if (!m.words || h < w * 1.9) return;
  const i = m.words.filter((q) => t >= q[0]).length - 1;
  const k = i ? seg(t, m.words[i][0], m.words[i][0] + 0.45) : 1;
  const size = w * 0.36;
  g.save();
  g.beginPath(); g.rect(0, h - size * 1.12, w, size * 1.12); g.clip();
  g.fillStyle = m === constel ? W : K;
  g.font = `500 ${size}px "Inter Variable", sans-serif`;
  g.letterSpacing = `${-size * 0.065}px`;
  g.textBaseline = "alphabetic";
  const say = (word: string, dy: number) => { const s = min(1, (w * 0.88) / g.measureText(word).width); g.save(); g.translate(w * 0.055, h - size * 0.3 + dy); g.scale(s, 1); g.fillText(word, 0, 0); g.restore(); };
  if (k < 1) say(m.words[i - 1][1], -k * size * 1.2);
  say(m.words[i][1], (1 - k) * size * 1.2);
  g.restore();
}
