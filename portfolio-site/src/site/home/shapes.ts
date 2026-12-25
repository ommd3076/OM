// One 3D dot shape per project, drawn by FieldScreen. Units are roughly -1 to 1, y points down.
export interface Shape {
  /** x, y, z triplets */
  p: Float32Array;
  /** 1 where the dot takes the project's colour */
  hot: Uint8Array;
}

type Dot = [x: number, y: number, z: number, hot?: boolean];
type Draw = (i: number, n: number, r: () => number) => Dot;

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const TAU = Math.PI * 2;
const between = (r: () => number, a: number, b: number) => a + (b - a) * r();

/** Point on a line from a to b, with a little thickness. */
const line = (r: () => number, a: number[], b: number[], thick: number, hot = false): Dot => {
  const t = r();
  return [
    a[0] + (b[0] - a[0]) * t + between(r, -thick, thick),
    a[1] + (b[1] - a[1]) * t + between(r, -thick, thick),
    between(r, -0.09, 0.09),
    hot,
  ];
};

// A replay loop around a pause sign.
const palintrace: Draw = (i, n, r) => {
  if (i / n < 0.68) {
    const a = r() * TAU;
    const b = r() * TAU;
    const R = 0.92 + 0.11 * Math.cos(b);
    return [R * Math.cos(a), R * Math.sin(a), 0.11 * Math.sin(b)];
  }
  const side = r() < 0.5 ? -1 : 1;
  return [side * 0.21 + between(r, -0.085, 0.085), between(r, -0.4, 0.4), between(r, -0.1, 0.1), true];
};

// A phone, with a voice wave on its screen.
const tact: Draw = (i, n, r) => {
  const w = 0.5;
  const h = 0.98;
  const k = i / n;
  if (k < 0.62) {
    const z = r() < 0.5 ? -0.08 : 0.08;
    const t = r() * (2 * w + 2 * h);
    const j = between(r, -0.018, 0.018);
    if (t < w) return [between(r, -w, w), -h + j, z];
    if (t < 2 * w) return [between(r, -w, w), h + j, z];
    return [(r() < 0.5 ? -w : w) + j, between(r, -h, h), z];
  }
  if (k < 0.72) return [between(r, -w, w) * 0.92, between(r, -h, h) * 0.95, 0.08];
  const bar = Math.floor(r() * 9);
  const tall = [0.12, 0.26, 0.44, 0.3, 0.56, 0.34, 0.46, 0.22, 0.1][bar];
  return [(bar - 4) * 0.095 + between(r, -0.022, 0.022), between(r, -tall, tall), 0.1, true];
};

// 21 panels, one for each interface component.
const harness: Draw = (i, _n, r) => {
  const t = i % 21;
  const col = t % 7;
  const row = Math.floor(t / 7);
  const x = (col - 3) * 0.34 + between(r, -0.135, 0.135);
  return [x, (row - 1) * 0.56 + between(r, -0.225, 0.225), 0.5 - x * x * 0.42, t === 3 || t === 9 || t === 18];
};

// Earth, three orbits, three satellites.
const TILT = [0.35, 1.25, -0.8];
const orbit = (o: number, a: number, R: number): [number, number, number] => {
  const x = R * Math.cos(a);
  const y = R * Math.sin(a) * Math.cos(TILT[o] + 1.1);
  const z = R * Math.sin(a) * Math.sin(TILT[o] + 1.1);
  const c = Math.cos(TILT[o]);
  const s = Math.sin(TILT[o]);
  return [x * c - y * s, x * s + y * c, z];
};
const constellation: Draw = (i, n, r) => {
  const k = i / n;
  if (k < 0.55) {
    const m = n * 0.55;
    const y = 1 - (2 * (i + 0.5)) / m;
    const q = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    return [0.6 * q * Math.cos(a), 0.6 * y, 0.6 * q * Math.sin(a)];
  }
  const o = i % 3;
  if (k < 0.86) return orbit(o, r() * TAU, 1.02);
  const [x, y, z] = orbit(o, 0.9 + o * 2.1, 1.02);
  const j = 0.055;
  return [x + between(r, -j, j), y + between(r, -j, j), z + between(r, -j, j), true];
};

// A decision tree with one broken branch.
const NODES = [[-1, 0], [-0.35, -0.46], [-0.35, 0.46], [0.35, -0.74], [0.35, -0.2], [0.35, 0.46], [1, -0.46], [1, 0.46]];
const EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [3, 6], [4, 6]];
const rules: Draw = (i, n, r) => {
  const k = i / n;
  if (k < 0.5) {
    const [x, y] = NODES[i % NODES.length];
    return [x + between(r, -0.13, 0.13), y + between(r, -0.085, 0.085), between(r, -0.07, 0.07), i % NODES.length === 7];
  }
  if (k < 0.92) {
    const [a, b] = EDGES[i % EDGES.length];
    return line(r, NODES[a], NODES[b], 0.012);
  }
  return line(r, NODES[5], [0.62, 0.46], 0.012, true);
};

// A command prompt.
const zencmd: Draw = (i, n, r) => {
  const k = i / n;
  if (k < 0.36) return line(r, [-0.85, -0.62], [-0.12, 0], 0.085);
  if (k < 0.72) return line(r, [-0.12, 0], [-0.85, 0.62], 0.085);
  return [between(r, 0.12, 0.92), between(r, 0.5, 0.67), between(r, -0.09, 0.09), true];
};

const DRAW: Record<string, Draw> = {
  palintrace,
  tact,
  "super-harness": harness,
  "constellation-lab": constellation,
  rulecanvas: rules,
  zencmd,
};

export function makeShape(slug: string, n: number): Shape {
  const draw = DRAW[slug] ?? palintrace;
  const r = seeded(7919);
  const p = new Float32Array(n * 3);
  const hot = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const [x, y, z, h] = draw(i, n, r);
    p[i * 3] = x;
    p[i * 3 + 1] = y;
    p[i * 3 + 2] = z;
    hot[i] = h ? 1 : 0;
  }
  return { p, hot };
}
