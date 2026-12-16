// Plate material: thin ink lines on black, one drawing per project or research track.
// Every drawing is derived from that item's facts (portfolio.ts keyFact / subtitle and
// content.ts line). No screenshots, no orange, no stock icons. Geometry is deterministic
// (seeded), so renders are repeatable. viewBox 300 x 360 for marquee plates.
// Classes .art, .art-dim, .art-fill and .art-text are defined in main.css.
import type { ReactElement, ReactNode } from 'react';

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const W = 300;
const H = 360;

function Svg({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg className="plate-art" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      {children}
    </svg>
  );
}

// 001 Constellation Lab: orbit rings, a satellite on each, one pass window, a ground station.
export function ArtConstellation() {
  const pts = [0, 1, 2].map((k) => {
    const t = (k * 2.1) + 0.4;
    return { x: 150 + 118 * Math.cos(t), y: 176 + 44 * Math.sin(t) };
  });
  return (
    <Svg label="Orbit rings with satellites and a pass window above a ground station">
      <g className="art">
        <ellipse cx="150" cy="176" rx="118" ry="44" transform="rotate(-14 150 176)" />
        <ellipse cx="150" cy="176" rx="86" ry="72" transform="rotate(18 150 176)" className="art-dim" strokeDasharray="2 4" />
        <circle cx="150" cy="176" r="30" />
        <path d="M 60 176 A 118 44 0 0 1 150 132" transform="rotate(-14 150 176)" className="art-pass" />
        <line x1="150" y1="250" x2="150" y2="332" className="art-dim" strokeDasharray="2 3" />
        <path d="M 138 332 L 162 332 L 150 316 Z" />
      </g>
      <g className="art-fill">
        {pts.map((p) => (
          <rect key={p.x} x={p.x - 2.5} y={p.y - 2.5} width="5" height="5" />
        ))}
      </g>
      <text x="16" y="342" className="art-text">ground station</text>
    </Svg>
  );
}

// 002 Costellar: automaton states (double ring = accepting) and star dots.
export function ArtCostellar() {
  const r = rng(2);
  const states = [
    { x: 46, y: 120 }, { x: 128, y: 78 }, { x: 214, y: 120 }, { x: 128, y: 192 }, { x: 214, y: 262 }, { x: 56, y: 262 },
  ];
  const accept = new Set([2, 4]);
  const edges: [number, number, string][] = [[0, 1, 'a'], [1, 2, 'b'], [0, 3, 'ε'], [3, 4, 'a'], [4, 5, 'b'], [5, 0, 'a'], [2, 3, 'b']];
  const stars = Array.from({ length: 150 }, () => ({ x: r() * W, y: r() * 60 + 4, s: 0.5 + r() * 0.8 }));
  return (
    <Svg label="Automaton states with accepting states and a field of star points">
      <g className="art-fill">
        {stars.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.s} />
        ))}
      </g>
      <g className="art">
        {edges.map(([a, b], i) => {
          const A = states[a], B = states[b];
          return <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} />;
        })}
        {states.map((s, i) => (
          <g key={i}>
            <circle cx={s.x} cy={s.y} r="15" />
            {accept.has(i) && <circle cx={s.x} cy={s.y} r="19" />}
          </g>
        ))}
      </g>
      <g className="art-text">
        {edges.map(([a, b, l], i) => {
          const A = states[a], B = states[b];
          return <text key={i} x={(A.x + B.x) / 2 + 6} y={(A.y + B.y) / 2 - 6}>{l}</text>;
        })}
      </g>
      <text x="16" y="346" className="art-text">ε-NFA to minimized DFA</text>
    </Svg>
  );
}

// 003 RuleCanvas: branching rule graph with AND and OR gates over four inputs.
export function ArtRuleCanvas() {
  return (
    <Svg label="Rule graph: a decision with AND and OR gates over four inputs">
      <g className="art">
        <rect x="110" y="34" width="80" height="34" />
        <rect x="36" y="130" width="72" height="34" />
        <rect x="192" y="130" width="72" height="34" />
        <rect x="24" y="226" width="52" height="28" />
        <rect x="88" y="226" width="52" height="28" />
        <rect x="158" y="226" width="52" height="28" />
        <rect x="222" y="226" width="52" height="28" />
        <rect x="110" y="310" width="80" height="30" className="art-dim" />
        <path d="M 150 68 L 150 92 L 72 92 L 72 130" />
        <path d="M 150 92 L 228 92 L 228 130" />
        <path d="M 72 164 L 72 196 L 50 196 L 50 226" />
        <path d="M 72 196 L 114 196 L 114 226" />
        <path d="M 228 164 L 228 196 L 184 196 L 184 226" />
        <path d="M 228 196 L 248 196 L 248 226" />
        <path d="M 72 164 L 72 178" className="art-dim" />
        <path d="M 150 254 L 150 310" className="art-dim" />
      </g>
      <g className="art-fill">
        <rect x="106" y="30" width="6" height="6" />
        <rect x="188" y="30" width="6" height="6" />
        <rect x="142" y="306" width="6" height="6" />
      </g>
      <g className="art-text">
        <text x="150" y="55" textAnchor="middle">decision</text>
        <text x="72" y="151" textAnchor="middle">AND</text>
        <text x="228" y="151" textAnchor="middle">OR</text>
        <text x="50" y="244" textAnchor="middle">a</text>
        <text x="114" y="244" textAnchor="middle">b</text>
        <text x="184" y="244" textAnchor="middle">c</text>
        <text x="248" y="244" textAnchor="middle">d</text>
        <text x="150" y="329" textAnchor="middle">output</text>
      </g>
      <text x="16" y="352" className="art-text">example rule, not a project output</text>
    </Svg>
  );
}

// 004 Super Harness: a component tree on the left, a permission gate on the right.
export function ArtSuperHarness() {
  const rows = [0, 1, 2, 3, 4, 5, 6];
  return (
    <Svg label="Component tree passing through a permission gate">
      <g className="art">
        {rows.map((i) => {
          const depth = [0, 1, 1, 2, 2, 1, 2][i];
          const x = 22 + depth * 22;
          return <rect key={i} x={x} y={40 + i * 40} width={112 - depth * 22} height="24" />;
        })}
        <line x1="20" y1="28" x2="20" y2="330" className="art-dim" />
        <line x1="190" y1="20" x2="190" y2="150" />
        <line x1="190" y1="210" x2="190" y2="340" />
        <rect x="182" y="150" width="16" height="60" className="art-dim" strokeDasharray="3 3" />
        <rect x="236" y="92" width="40" height="28" />
        <rect x="236" y="220" width="40" height="28" className="art-dim" />
        <path d="M 150 170 L 180 170" className="art-dim" />
      </g>
      <g className="art-fill">
        <rect x="186" y="160" width="8" height="8" />
      </g>
      <g className="art-text">
        <text x="236" y="112" textAnchor="middle">allow</text>
        <text x="236" y="240" textAnchor="middle">deny</text>
      </g>
      <text x="16" y="352" className="art-text">declared UI, gated before it renders</text>
    </Svg>
  );
}

// 005 Meridian Folio: ciphertext blocks on the device, a sync line to the edge store.
export function ArtMeridian() {
  const r = rng(5);
  const cell = (ox: number, oy: number, key: string) => {
    const out: ReactElement[] = [];
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 6; x++) {
        const on = r() > 0.5;
        out.push(
          <rect key={`${key}${x}-${y}`} x={ox + x * 18} y={oy + y * 18} width="16" height="16" className={on ? 'art-fill' : 'art art-dim'} />,
        );
      }
    }
    return out;
  };
  return (
    <Svg label="Ciphertext blocks on the device and at the edge, joined by a sync line">
      <g>{cell(20, 60, 'a')}</g>
      <g>{cell(170, 60, 'b')}</g>
      <g className="art">
        <rect x="16" y="56" width="120" height="162" />
        <rect x="166" y="56" width="120" height="162" />
        <line x1="136" y1="137" x2="166" y2="137" strokeDasharray="3 3" />
        <line x1="136" y1="172" x2="166" y2="172" strokeDasharray="3 3" />
      </g>
      <g className="art-text">
        <text x="16" y="44">local, encrypted</text>
        <text x="166" y="44">edge, ciphertext only</text>
      </g>
      <text x="16" y="346" className="art-text">AES-256-GCM before sync</text>
    </Svg>
  );
}

// 006 arQ: a route over a grid with stops, one unsolved segment.
export function ArtArq() {
  const stops = [[40, 60], [120, 96], [96, 176], [200, 196], [256, 260], [176, 300]];
  const solved = `M ${stops[0][0]} ${stops[0][1]} L 120 96 L 120 176 L 96 176 L ${stops[2][0]} ${stops[2][1]}`;
  return (
    <Svg label="Route through dispatch stops over a grid, with one unsolved segment">
      <g className="art-fill">
        {Array.from({ length: 9 }, (_, i) => Array.from({ length: 10 }, (_, j) => (
          <rect key={`${i}-${j}`} x={20 + i * 30} y={20 + j * 36} width="1.6" height="1.6" />
        )))}
      </g>
      <g className="art">
        <path d={solved} />
        <path d={`M ${stops[2][0]} ${stops[2][1]} L ${stops[3][0]} ${stops[3][1]} L ${stops[4][0]} ${stops[4][1]}`} strokeDasharray="4 4" className="art-dim" />
        <path d={`M ${stops[4][0]} ${stops[4][1]} L ${stops[5][0]} ${stops[5][1]}`} />
      </g>
      <g className="art-fill">
        {stops.map(([x, y], i) => (
          <rect key={i} x={x - 4} y={y - 4} width="8" height="8" />
        ))}
      </g>
      <text x="16" y="346" className="art-text">dashed: not solved yet</text>
    </Svg>
  );
}

// 007 Learning CRC Visually: a 16-bit shift register with XOR taps for 0x1021.
export function ArtCrc() {
  const bits = Array.from({ length: 16 }, (_, i) => i);
  const taps = new Set([0, 5, 12]); // bits set in 0x1021 (x^12, x^5, 1)
  return (
    <Svg label="A 16-bit shift register with XOR taps at the bits of generator 0x1021">
      {[0, 1].map((row) => (
        <g key={row} className="art">
          {bits.slice(row * 8, row * 8 + 8).map((b, k) => {
            const x = 22 + k * 34;
            const y = 96 + row * 96;
            return (
              <g key={b}>
                <rect x={x} y={y} width="26" height="26" className={taps.has(b) ? 'art-fill' : undefined} />
                {taps.has(b) && <circle cx={x + 13} cy={y + 50} r="7" />}
                {taps.has(b) && <path d={`M ${x + 6} ${y + 50} L ${x + 20} ${y + 50} M ${x + 13} ${y + 43} L ${x + 13} ${y + 57}`} />}
              </g>
            );
          })}
        </g>
      ))}
      <path className="art" d="M 22 250 L 282 250" />
      <path className="art" d="M 282 250 L 282 290 L 22 290" />
      <text x="22" y="312" className="art-text">feedback to bits 0, 5 and 12 (XOR)</text>
      <text x="22" y="72" className="art-text">register, 16 bits</text>
      <text x="16" y="346" className="art-text">generator 0x1021</text>
    </Svg>
  );
}

// 008 Cerenetics: joined cells in a hexagonal lattice (active product, founder work).
export function ArtCerenetics() {
  const r = rng(8);
  const cells: { x: number; y: number }[] = [];
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 5; col++) {
      const x = 46 + col * 52 + (row % 2) * 26;
      const y = 50 + row * 42;
      cells.push({ x, y });
    }
  }
  const hex = (x: number, y: number) => {
    const p: string[] = [];
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k + Math.PI / 6;
      p.push(`${(x + 24 * Math.cos(a)).toFixed(1)},${(y + 24 * Math.sin(a)).toFixed(1)}`);
    }
    return `M ${p.join(' L ')} Z`;
  };
  const links = cells.flatMap((c, i) => cells.slice(i + 1).filter((d) => Math.hypot(c.x - d.x, c.y - d.y) < 54 && r() > 0.45).map((d) => [c, d] as const));
  return (
    <Svg label="Hexagonal cells joined by links">
      <g className="art">
        {cells.map((c, i) => (
          <path key={i} d={hex(c.x, c.y)} className={i % 7 === 0 ? 'art-dim' : undefined} />
        ))}
        {links.map(([a, b], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        ))}
      </g>
      <g className="art-fill">
        {cells.filter((_, i) => i % 4 === 1).map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="2.4" />
        ))}
      </g>
      <text x="16" y="346" className="art-text">cells, joined</text>
    </Svg>
  );
}

// Research track 1 (offline conversational AI): dialogue turns and an offline boundary.
export function ArtResearchOffline() {
  const r = rng(9);
  const turns = Array.from({ length: 7 }, (_, i) => ({
    left: i % 2 === 0,
    w: 90 + r() * 110,
    y: 56 + i * 36,
  }));
  return (
    <Svg label="Dialogue turns alternating sides inside an offline boundary">
      <rect x="14" y="30" width="272" height="296" className="art-dim" strokeDasharray="4 4" fill="none" stroke="currentColor" />
      <g className="art">
        {turns.map((t, i) => (
          <rect key={i} x={t.left ? 34 : 266 - t.w} y={t.y} width={t.w} height="18" />
        ))}
      </g>
      <text x="22" y="22" className="art-text">device boundary, no network</text>
    </Svg>
  );
}

// Research track 2 (deep reinforcement learning for game AI): a policy over a grid.
export function ArtResearchRL() {
  const cols = 8;
  const rows = 7;
  const goal = [cols - 1, rows - 1];
  return (
    <Svg label="Policy arrows over a grid world with a goal cell">
      <g className="art">
        {Array.from({ length: rows }, (_, j) => Array.from({ length: cols }, (_, i) => {
          const cx = 26 + i * 34;
          const cy = 40 + j * 42;
          const dx = goal[0] - i;
          const dy = goal[1] - j;
          const ang = Math.atan2(dy, dx);
          const len = 11;
          return (
            <g key={`${i}-${j}`}>
              <rect x={cx - 15} y={cy - 15} width="30" height="30" className="art-dim" />
              {!(i === goal[0] && j === goal[1]) && (
                <line x1={cx - Math.cos(ang) * len} y1={cy - Math.sin(ang) * len} x2={cx + Math.cos(ang) * len} y2={cy + Math.sin(ang) * len} />
              )}
            </g>
          );
        }))}
      </g>
      <g className="art-fill">
        <rect x={26 + goal[0] * 34 - 6} y={40 + goal[1] * 42 - 6} width="12" height="12" />
      </g>
      <text x="16" y="346" className="art-text">policy arrows, goal filled</text>
    </Svg>
  );
}

export const MARQUEE_ART: Record<string, () => ReactElement> = {
  'constellation-lab': ArtConstellation,
  costellar: ArtCostellar,
  rulecanvas: ArtRuleCanvas,
  'super-harness': ArtSuperHarness,
  'meridian-folio': ArtMeridian,
  arq: ArtArq,
  'learning-crc-visually': ArtCrc,
  cerenetics: ArtCerenetics,
  'research-1': ArtResearchOffline,
  'research-2': ArtResearchRL,
};
