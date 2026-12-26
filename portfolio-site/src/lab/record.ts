import type { Motion } from "../site/home/cardMotion";
import { T, box, cl, cos, dot, exp, fill, lerp, line, max, range, ring, seg, sin, type P } from "../site/pages/draw";

const K = "#0b0b0b";
const W = "#ffffff";
const oct = (x: number, y: number, r: number): P[] => range(8).map((i) => [x + cos((i + 0.5) * (T / 8)) * r, y + sin((i + 0.5) * (T / 8)) * r]);

/** Palintrace as a record: the first run is cut slowly into it, the replay spins fast, and a failed check lifts the needle. */
export const record: Motion = {
  colors: ["#ff1f0f", "#ff1f0f"], still: 5.4, words: [[0, "record"], [3.4, "replay"], [6.8, "stop"], [9.3, "record"]],
  draw(g, t, w, _h, c, r) {
    const [x, y, R] = [w * 0.5, c, r * 1.02];
    const cut = seg(t, 0.2, 3.2) * (1 - seg(t, 9, 9.6));
    // Slow while it records, fast on the replay, then a hard stop.
    const spin = t < 3.4 ? t * 0.7 : t < 6.8 ? 2.4 + (t - 3.4) ** 2 * 3.2 : 39.4 + 2.2 * (1 - exp(-(t - 6.8) * 6));
    const stop = seg(t, 6.75, 7) - seg(t, 9.1, 9.5);
    dot(g, x, y, R, K);
    const COL = ["#ffe600", W, "#ff7ac8", "#00c2ff", "#ff1f0f", "#ffe600", W];
    range(7).forEach((i) => {
      const k = cl(cut * 7 - i);
      if (k <= 0) return;
      const rr = R * (0.93 - i * 0.082);
      g.strokeStyle = COL[i]; g.lineWidth = R * 0.05; g.lineCap = "round";
      range(3).forEach((j) => { const a = spin * (i % 2 ? 1 : 1.35) + i * 0.8 + (j * T) / 3; g.beginPath(); g.arc(x, y, rr, a, a + (T / 3 - 0.32) * k); g.stroke(); });
    });
    g.lineCap = "butt";
    dot(g, x, y, R * 0.34, "#ff1f0f");
    const s = R * lerp(0.2, 0.62, stop) * (1 + 0.14 * stop * exp(-max(0, t - 7) * 7) * cos((t - 7) * 26));
    if (stop > 0) range(2).forEach((i) => { const k = cl((t - 6.95 - i * 0.16) / 1); if (k > 0 && k < 1) ring(g, x, y, R * (0.7 + k * 0.9), i ? "#ffe600" : W, 12 * (1 - k)); });
    fill(g, oct(x, y, s * 1.12), W); fill(g, oct(x, y, s), K);
    if (stop > 0.1) { box(g, x - s * 0.36, y - s * 0.4, s * 0.24, s * 0.8, W); box(g, x + s * 0.12, y - s * 0.4, s * 0.24, s * 0.8, W); }
    else dot(g, x, y, s * 0.28, W);
    // The arm: it follows the cut inwards, and swings clear on the stop.
    const reach = lerp(0.95, 0.44, t < 3.4 ? cut : t < 6.8 ? 1 - seg(t, 3.3, 3.8) + seg(t, 3.8, 6.6) : 1) + stop * 0.75;
    const tip: P = [x + R * reach * 0.8, y - R * reach * 0.6];
    const pivot: P = [x + R * 1.12, y - R * 1.02];
    line(g, [pivot, tip], W, R * 0.1); dot(g, pivot[0], pivot[1], R * 0.13, W); dot(g, tip[0], tip[1], R * 0.09, "#ffe600");
  },
};
