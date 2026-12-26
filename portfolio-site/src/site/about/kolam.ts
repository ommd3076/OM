// A kolam is one line that loops around a grid of dots. Neighbouring dots share a crossing;
// where a dot has no neighbour the line turns back round it.
export interface Dot { x: number; y: number }

const SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const; // north, east, south, west

/** Closed lines, as SVG paths, for a set of grid cells `size` apart. */
export function kolam(cells: readonly (readonly [number, number])[], size: number) {
  const has = new Set(cells.map(([c, r]) => `${c},${r}`));
  const done = new Set<string>();
  const n = (v: number) => (v * size).toFixed(1);
  const paths: string[] = [];
  for (const [c0, r0] of cells) for (let a0 = 0; a0 < 4; a0++) {
    if (done.has(`${c0},${r0},${a0}`)) continue;
    let [c, r, a, turn] = [c0, r0, a0, 1];
    let d = "";
    do {
      const b = (a + turn + 4) % 4;
      done.add(`${c},${r},${turn === 1 ? a : b}`);
      const [A, B] = [SIDES[a], SIDES[b]];
      const crossA = has.has(`${c + A[0]},${r + A[1]}`);
      const crossB = has.has(`${c + B[0]},${r + B[1]}`);
      const [p, q] = [crossA ? 0.5 : 0.47, crossB ? 0.5 : 0.47];
      const diag = [(B[0] - A[0]) * 0.22, (B[1] - A[1]) * 0.22];
      const out = crossA ? diag : [B[0] * 0.28, B[1] * 0.28];
      const into = crossB ? diag : [-A[0] * 0.28, -A[1] * 0.28];
      const [ax, ay, bx, by] = [c + A[0] * p, r + A[1] * p, c + B[0] * q, r + B[1] * q];
      if (!d) d = `M${n(ax)} ${n(ay)}`;
      d += `C${n(ax + out[0])} ${n(ay + out[1])} ${n(bx - into[0])} ${n(by - into[1])} ${n(bx)} ${n(by)}`;
      if (crossB) { c += B[0]; r += B[1]; a = (b + 2) % 4; turn = -turn; } else a = b;
    } while (!done.has(`${c},${r},${turn === 1 ? a : (a + turn + 4) % 4}`));
    paths.push(`${d}Z`);
  }
  return paths;
}
