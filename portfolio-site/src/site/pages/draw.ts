// Shared drawing helpers for the project scenes.
export const SW = 1600;
export const SH = 1000;
export type G = CanvasRenderingContext2D;
export type P = [number, number];
export interface Pointer { x: number; y: number; on: boolean }
/** `still` is the moment shown when motion is reduced. */
export interface SceneDef { still: number; /** Sheet height, SH unless set. */ h?: number; draw: (g: G, t: number, dt: number, p: Pointer) => void }

export const K = "#0b0b0b";
export const W = "#ffffff";
export const T = Math.PI * 2;
export const { sin, cos, min, max, floor, hypot, abs, exp, atan2 } = Math;
export const cl = (v: number, a = 0, b = 1) => min(b, max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const io = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2);
/** Eased 0 to 1 between two moments. */
export const seg = (t: number, a: number, b: number) => io(cl((t - a) / (b - a)));
export const seeded = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const mix = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export const dot = (g: G, x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, max(0, r), 0, T); g.fill(); };
export const ring = (g: G, x: number, y: number, r: number, c: string, w: number) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, max(0, r), 0, T); g.stroke(); };
export const box = (g: G, x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const path = (g: G, pts: P[], close = false) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
export const line = (g: G, pts: P[], c: string, w: number, close = false) => { g.strokeStyle = c; g.lineWidth = w; path(g, pts, close); g.stroke(); };
export const fill = (g: G, pts: P[], c: string) => { g.fillStyle = c; path(g, pts, true); g.fill(); };
/** The first k (0 to 1) of a polyline, by length. */
export const part = (pts: P[], k: number): P[] => {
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
export const last = (p: P[]) => p[p.length - 1];
export const alpha = (g: G, a: number, f: () => void) => { const was = g.globalAlpha; g.globalAlpha = was * cl(a); f(); g.globalAlpha = was; };
