// Every visible string on the AMOGHA replica of Home, with Om's content.
// Sources: docs/briefs/T12b-content.md (sections A to G), QUESTIONS.md (2026-12-13 rulings 5, 6, 7, 11),
// and the live strings in portfolio-site/src/data/portfolio.ts (read only).
// Source layout strings come from docs/reference/amogha/*.tsx (file:line in the comments).

export const LANDING = {
  skip: 'Skip to content', // AMOGHA layout.tsx:111
  counter: '0', // intro counter start, numerals only (layout.tsx:107)
  header: {
    navLabel: 'Primary navigation', // FloatingNavPill.tsx:31
    wordmark: 'Om M Doddamani', // content.ts NAME_FULL; portfolio.ts identity.fullName
    home: 'Home', // FloatingNavPill.tsx:9
    work: 'Work', // FloatingNavPill.tsx:10, owner menu; ruling 4
    about: 'About', // FloatingNavPill.tsx:11
    menu: 'Menu', // header 4th slot, as AMOGHA's FloatingNavPill
    email: 'Email', // ruling 3; portfolio.ts identity.footerProfileLinks p-email
  },
  hero: {
    ariaLabel: 'Introduction', // page.tsx:845 (GEN, verified)
    first: 'Om', // split of the name (page.tsx:821)
    last: 'M Doddamani', // split of the name
    line1: 'Third-year ISE student at VVCE, Mysuru.', // owner-confirmed fact (ruling 5; runbook facts)
    line2: 'I like beginning with the friction people have learned to work around.', // content.ts HERO.sentence
    cta: 'See the work', // content.ts HERO.label
    ctaHref: '/work', // content.ts HERO.href
  },
  tools: {
    ariaLabel: 'Languages and tools', // page.tsx:937 (GEN)
    // Six cells: the source grid has six cells (strip-grid, 6 columns at 700px+). The approved list
    // (QUESTIONS ruling 11) has eight; the first six are used here. Next.js and Cloudflare KV are not shown.
    cells: ['TypeScript', 'React 19', 'Tailwind CSS v4', 'Three.js', 'Vite', 'Remotion 4.0'], // portfolio.ts stacks, lines 1199, 1263, 1247, 1295
  },
  // Plates for the hero cards and the marquee: slug (plateArt.tsx MARQUEE_ART key), title and line (content.ts PLATES lines 23-27, 29)
  plates: [
    { slug: 'constellation-lab', title: 'Constellation Lab', line: 'LEO orbital scheduling and an independent feasibility verifier.' },
    { slug: 'costellar', title: 'Costellar (AstroFA)', line: '8,921 HYG stars and an ε-NFA to minimized DFA engine.' },
    { slug: 'rulecanvas', title: 'RuleCanvas', line: 'Visual SVG workbench for deterministic decision rules. By ENNORM.' },
    { slug: 'super-harness', title: 'Super Harness', line: 'Declarative UI workbench with explicit permission gates.' },
    { slug: 'meridian-folio', title: 'Meridian Folio', line: 'Encrypted local-first workspace with Cloudflare sync.' },
  ],
  work: {
    tag: '[01]', // page.tsx:986 (GEN)
    heading: 'Selected projects', // page.tsx:989 (GEN)
    link: 'All projects', // page.tsx:1000 (GEN); href /work (ruling 4)
    linkHref: '/work',
  },
  now: {
    tag: '[02]', // page.tsx:1108 (GEN)
    heading: 'Where I am now', // page.tsx:1111 (GEN)
    cards: [
      { title: 'Studying', body: 'Third-year ISE student at Vidyavardhaka College of Engineering (VVCE), Mysuru' }, // portfolio.ts identity.education, line 419
      { title: 'Right now', body: 'Refining boundary-case scenario replay and graph validation across revisions.' }, // portfolio.ts roadmap item 006, line 1907
      { title: 'Based in', body: 'Mysuru, India' }, // QUESTIONS ruling 11 (location, portfolio.ts TODO_FIELDS.locationDisplay, line 315)
    ],
  },
  featured: {
    tag: '[03]', // page.tsx:1164 (GEN)
    heading: 'Featured project', // page.tsx:1167 (GEN)
    plate: 'constellation-lab', // ruling 11
    label: 'Constellation Lab', // aria-label of the monitor
  },
  story: {
    tag: '[04]', // page.tsx:1203 (GEN)
    heading: 'How a project goes', // page.tsx:1206 (GEN)
    chapters: [
      {
        num: '01', // page.tsx:61 (structure, kept)
        title: 'Problem & Operational Constraints', // portfolio.ts line 1495 (case study heading)
        text: 'Comparing scheduling algorithms fairly requires separating solver heuristics from the physical check that certifies whether a proposed schedule actually obeys orbital and hardware constraints.', // portfolio.ts line 1498
        mark: 'Comparing scheduling algorithms fairly', // highlighted words (presentation choice)
      },
      {
        num: '02',
        title: 'Architecture & Independent Verifier', // portfolio.ts line 1502
        text: 'Every configuration parameter carries an explicit provenance tag—VERIFIED_SOURCE, MODEL_ESTIMATE, SYNTHETIC_ASSUMPTION, MEASURED_EXPERIMENT, or UNVERIFIED—so reviewers never confuse physical constants with synthetic assumptions.', // portfolio.ts line 1505
        mark: 'explicit provenance tag',
      },
      {
        num: '03',
        title: 'Key Engineering Takeaways', // portfolio.ts line 1524
        text: 'Decoupling verification from optimization caught edge-case transition assumptions early and made cross-algorithm comparisons honest and reproducible.', // portfolio.ts line 1526
        mark: 'made cross-algorithm comparisons honest and reproducible',
      },
    ],
  },
  about: {
    ariaLabel: 'About Om M Doddamani', // page.tsx:1338 (AM)
    link: 'Read more', // page.tsx:1365 (GEN), arrow drawn as SVG, not text
    linkHref: '/about',
    cards: [
      { title: 'Education', body: '3rd Year ISE, VVCE, Mysuru' }, // portfolio.ts about.metadata EDUCATION, line 1805; middle dot replaced by a comma (copy rule), title in sentence case
      { title: 'Instruments Expand Capability', body: 'One advance creates footing for the next.' }, // portfolio.ts line 1822 heading, line 1825 final sentence
      { title: 'Early Lessons (EVA) & Community Systems', body: 'Real judgment comes from trying, failing, learning, and owning architectural decisions.' }, // portfolio.ts line 1842 heading, line 1844
    ],
  },
  cta: {
    heading: 'Say hello', // page.tsx:1408 (GEN)
    line: 'Good instruments outlast hype.', // portfolio.ts line 485 (footerResurfaceHeading)
    button: 'Email', // ruling 3; portfolio.ts line 454
    href: 'mailto:ommd3076@gmail.com', // content.ts LINKS.email (F-007); portfolio.ts line 454
  },
  footer: {
    ariaLabel: 'Footer', // page.tsx:1421 has no aria; kept as a label of the footer element
    name: 'Om M Doddamani', // page.tsx:1475 (AM)
    copyright: '© 2026 Om M Doddamani, Mysuru, India', // portfolio.ts line 491 with the middle dot replaced by a comma (copy rule)
    links: [
      { label: 'GitHub', href: 'https://github.com/ommd3076' }, // content.ts LINKS.github, F-008
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/om-m-doddamani/' }, // content.ts LINKS.linkedin, F-009
      { label: 'Email', href: 'mailto:ommd3076@gmail.com' }, // content.ts LINKS.email, F-007
    ],
  },
} as const;
