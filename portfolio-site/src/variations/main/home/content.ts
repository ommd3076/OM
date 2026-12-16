// Copy and facts for the main Home prototype. Every string is taken from the
// owner's live text (HomePage.tsx), portfolio.ts, or the fact ledger in 09 (F-ids).

export const NAME_FULL = 'Om M Doddamani'; // R13: the hero name has no period (T12b-7)

// Hero (DIRECTION 5 item 1): one sentence taken word for word from the existing Home text.
export const HERO = {
  sentence: 'I like beginning with the friction people have learned to work around.',
  label: 'See the work',
  href: '/work',
};

export const LINKS = {
  email: 'mailto:ommd3076@gmail.com', // F-007
  emailAddress: 'ommd3076@gmail.com',
  github: 'https://github.com/ommd3076', // F-008
  linkedin: 'https://www.linkedin.com/in/om-m-doddamani/', // F-009
};

// Marquee plates: one per project or research track. No project has an image in
// portfolio-site/public, so each plate is typographic and built from real facts.
export const PLATES: readonly { slug: string; title: string; line: string; href: string }[] = [
  { slug: 'constellation-lab', title: 'Constellation Lab', line: 'LEO orbital scheduling and an independent feasibility verifier.', href: '/projects/constellation-lab' },
  { slug: 'costellar', title: 'Costellar (AstroFA)', line: '8,921 HYG stars and an ε-NFA to minimized DFA engine.', href: '/projects/costellar' },
  { slug: 'rulecanvas', title: 'RuleCanvas', line: 'Visual SVG workbench for deterministic decision rules. By ENNORM.', href: '/projects/rulecanvas' },
  { slug: 'super-harness', title: 'Super Harness', line: 'Declarative UI workbench with explicit permission gates.', href: '/projects/super-harness' },
  { slug: 'meridian-folio', title: 'Meridian Folio', line: 'Encrypted local-first workspace with Cloudflare sync.', href: '/projects/meridian-folio' },
  { slug: 'arq', title: 'arQ', line: 'Local-first fleet dispatch and solver evidence prototype.', href: '/projects/arq' },
  { slug: 'learning-crc-visually', title: 'Learning CRC Visually', line: '3m 58s Remotion and KaTeX mathematical video explainer.', href: '/projects/learning-crc-visually' },
  { slug: 'cerenetics', title: 'Cerenetics', line: 'Active. Founded by Om; public code on GitHub.', href: '/projects/cerenetics' },
  { slug: 'research-1', title: 'Research track 1', line: 'Offline conversational AI, presented at ICIDTSM 2026 (IIT Madras).', href: '/about' },
  { slug: 'research-2', title: 'Research track 2', line: 'Deep reinforcement learning for game AI, presented at IEEE AIEI 2026.', href: '/about' },
];

// Sticky stack (08 MN-03). Facts: content.ts line plus the keyFact of portfolio.ts, split at its separator.
export const STACK: readonly { slug: string; title: string; line: string; facts: readonly string[] }[] = [
  { slug: 'constellation-lab', title: 'Constellation Lab', line: 'LEO orbital scheduling and an independent feasibility verifier.', facts: ['Independent verifier.ts', '5 provenance tags'] },
  { slug: 'rulecanvas', title: 'RuleCanvas', line: 'Visual SVG workbench for deterministic decision rules. By ENNORM.', facts: ['Typed flow ports', 'Boundary suite'] },
  { slug: 'learning-crc-visually', title: 'Learning CRC Visually', line: '3m 58s Remotion and KaTeX mathematical video explainer.', facts: ['3m 58s 1080p30', 'v1.0.0 release'] },
];

export const HOME_LABELS = {
  scroll: 'Scroll to dive in',
  menu: 'Menu',
  pause: 'Pause screenshots',
  play: 'Play screenshots',
  platesLabels: 'Constellation Lab, RuleCanvas, Learning CRC Visually',
} as const;
