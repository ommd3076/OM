export const curve = {
  silk: 'cubic-bezier(.22, 1, .36, 1)',
  reel: 'cubic-bezier(.77, 0, .175, 1)',
  sweep: 'cubic-bezier(.65, 0, .35, 1)',
  linear: 'linear',
} as const;

export const dur = {
  swap: 180,
  state: 260,
  route: 320,
  reel: 420,
  open: 1850,
  openCap: 2000,
  gate: 900,
  gateStagger: 120,
  line: 800,
  lineStagger: 80,
  lit: 1400,
  litStart: 600,
  clip: 1100,
  stroke: 1200,
  strokeStagger: 60,
  hair: 800,
  hairStagger: 120,
  aperture: 900,
  sweep: 1800,
  cue: 260,
  cueStart: 3000,
  resolve: 900,
  resolveStagger: 600,
} as const;

export const spring = {
  press: { stiffness: 600, damping: 35 },
  card: { stiffness: 220, damping: 24 },
  pinwheel: { stiffness: 90, damping: 18, dragFriction: 0.95 },
  edge: { stiffness: 60, damping: 20 },
  glow: { stiffness: 100, damping: 20 },
} as const;
