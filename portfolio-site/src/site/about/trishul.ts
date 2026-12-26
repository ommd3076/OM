// The trishul that holds the portrait pill, in the proportions of the owner's kolam reference: wider than it
// is tall, tips flung outwards, a pinched neck, a round belly and a deep bowl that dips below its centre.
export type P = [number, number];

/** The pill leaves room on both sides for the horns. */
export const pillWidth = (w: number) => Math.min(w - 2 * Math.max(34, w * 0.18), 960);
/** Half the pill's height, and its lower edge, inside a canvas of this size. */
export const pillHalf = (w: number, h: number) => h * (w < 700 ? 0.36 : 0.35);
export const PILL_FOOT = 14;

export interface Shape { w: number; h: number; horn: string; vein: string; thin: number; spear: string; blade: string; dot: [number, number, number]; disc: [number, number, number]; top: number; bottom: number }

/** Points joined by smooth curves (Catmull and Rom), without the leading M. */
const line = (pts: P[]) => pts.map((p, i) => {
  const f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  if (!i) return f(...p);
  const [a, o, n] = [pts[i - 1], pts[Math.max(0, i - 2)], pts[Math.min(pts.length - 1, i + 1)]];
  return `C${f(a[0] + (p[0] - o[0]) / 6, a[1] + (p[1] - o[1]) / 6)} ${f(p[0] - (n[0] - a[0]) / 6, p[1] - (n[1] - a[1]) / 6)} ${f(...p)}`;
}).join("");

/** A natural cubic spline over chord length, so the horn bends as one stroke of the hand. */
function spline(ts: number[], vs: number[]) {
  const n = ts.length;
  const h = ts.slice(1).map((t, i) => t - ts[i]);
  const [u, z, m] = [new Array(n).fill(0), new Array(n).fill(0), new Array(n).fill(0)];
  for (let i = 1; i < n - 1; i++) {
    const l = 2 * (ts[i + 1] - ts[i - 1]) - h[i - 1] * u[i - 1];
    u[i] = h[i] / l;
    z[i] = (6 * ((vs[i + 1] - vs[i]) / h[i] - (vs[i] - vs[i - 1]) / h[i - 1]) - h[i - 1] * z[i - 1]) / l;
  }
  for (let i = n - 2; i > 0; i--) m[i] = z[i] - u[i] * m[i + 1];
  return (t: number) => {
    let i = 0;
    while (i < n - 2 && t > ts[i + 1]) i++;
    const [a, b] = [ts[i + 1] - t, t - ts[i]];
    return (m[i] * a ** 3 + m[i + 1] * b ** 3) / (6 * h[i]) + (vs[i] / h[i] - (m[i] * h[i]) / 6) * a + (vs[i + 1] / h[i] - (m[i + 1] * h[i]) / 6) * b;
  };
}

/** w and h are the greeting's size; top and bottom are the pill's edges inside it. */
export function build(w: number, h: number, top: number, bottom: number): Shape {
  const phone = w < 700;
  const r = (bottom - top) / 2;
  const a = Math.max(pillWidth(w) / 2, r);
  const H = Math.min(w / 2 - (phone ? 5 : 20), a * 1.54);     // half the trishul's width
  const m = H - a;                                             // the room beside the pill
  const T = phone ? m * 0.58 : m * 0.5;                        // the horn at its thickest
  const lift = phone ? 84 : r * 1.1;                           // how far the curl stands above the pill
  const D = r * (phone ? 1.15 : 1.75);                         // how deep the bowl is below the pill
  const cusp = bottom + D;
  const dip = r * (phone ? 0.32 : 0.5);
  // Half of the horn, from the tip to the centre: distance out from the middle, height, thickness.
  const stops: [number, number, number][] = [
    [H - T * 0.3, top + lift * 0.12, 0.04],
    [a + m * 0.8, top - lift * 0.48, 0.15],
    [a + m * 0.46, top - lift * 0.9, 0.32],
    [a + m * 0.1, top - lift, 0.48],
    [a - r * 0.17, top - lift * 0.66, 0.58],
    [a - r * 0.12, top - lift * 0.1, 0.66],
    [a + m * 0.22, top + r * 0.55, 0.8],
    [a + m * 0.47, top + r * 1.15, 0.94],
    // The belly turns into the bowl along a quarter of an ellipse, so it is round and never pointed.
    ...[8, 34, 60, 88].map((deg): [number, number, number] => {
      const [c, q] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
      return [a * 0.54 + (a * 0.46 + m * 0.53) * c, bottom - r * 0.1 + (D + r * 0.1 + dip * 0.86) * q, 1 - 0.12 * q * q];
    }),
    [a * 0.28, cusp + dip * 0.5, 0.56],
    [0, cusp - dip * 0.6, 0.2],
  ];
  const ts = [0];
  stops.forEach((p, i) => { if (i) ts.push(ts[i - 1] + Math.sqrt(Math.hypot(p[0] - stops[i - 1][0], p[1] - stops[i - 1][1]))); });
  const [X, Y, K] = [0, 1, 2].map((k) => spline(ts, stops.map((p) => p[k])));
  const N = 90;
  const mid: P[] = [];
  const [outer, inner, vein]: P[][] = [[], [], []];
  for (let i = 0; i <= N; i++) { const t = (ts[ts.length - 1] * i) / N; mid.push([w / 2 - X(t), Y(t)]); }
  mid.forEach(([x, y], i) => {
    const [p, q] = [mid[Math.max(0, i - 1)], mid[Math.min(N, i + 1)]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const [nx, ny] = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l];
    const k = (Math.max(0.03, K((ts[ts.length - 1] * i) / N)) * T) / 2;
    outer.push([x + nx * k, y + ny * k]);
    inner.push([x - nx * k, y - ny * k]);
    // The pale line runs nearer the inside edge and fades out before both ends, as in the reference.
    if (i > 16 && i < N - 4) vein.push([x - nx * k * 0.34, y - ny * k * 0.34]);
  });
  // The small spear hanging off the tip, pointing the way the curl points.
  const [tx, ty] = mid[0];
  const d = Math.hypot(tx - mid[3][0], ty - mid[3][1]) || 1;
  const [ux, uy] = [(tx - mid[3][0]) / d, (ty - mid[3][1]) / d];
  const L = T * 0.6;
  const at = (f: number, s: number) => `${(tx + ux * L * f - uy * L * s).toFixed(1)} ${(ty + uy * L * f + ux * L * s).toFixed(1)}`;
  const cx = w / 2;
  const foot = cusp - dip * 0.6 - T * 0.04;
  const head = bottom + (phone ? 18 : 34);
  const b = foot - head;
  const half = b * 0.135;
  const R = phone ? 30 : r * 0.5;
  return {
    disc: [cx, foot + R * 1.34, R],
    w, h, top: top - lift - T, bottom: cusp + dip + T * 0.5,
    horn: `M${line(outer)}L${line(inner.reverse())}Z`,
    vein: `M${line(vein)}`,
    thin: phone ? 1.4 : T * 0.055,
    spear: `M${at(0.12, 0)}Q${at(0.4, 0.05)} ${at(0.52, 0.24)}Q${at(0.86, 0.1)} ${at(1.25, 0)}Q${at(0.86, -0.1)} ${at(0.52, -0.24)}Q${at(0.4, -0.05)} ${at(0.12, 0)}Z`,
    // Needle at the top, widest low down, then a short diamond foot.
    blade: `M${cx} ${head}C${cx + half * 0.3} ${head + b * 0.3} ${cx + half * 0.7} ${head + b * 0.55} ${cx + half} ${head + b * 0.78}L${cx} ${foot}L${cx - half} ${head + b * 0.78}C${cx - half * 0.7} ${head + b * 0.55} ${cx - half * 0.3} ${head + b * 0.3} ${cx} ${head}Z`,
    dot: [cx, head - (phone ? 7 : 15), phone ? 3.6 : 8],
  };
}
