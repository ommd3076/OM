// src/data/portfolio.ts — Single centralized typed data store (M1 -> M2, M3)

export type TodoStatus = 'TODO' | 'OPTIONAL_OMIT';

export interface TodoEntry<T = string | null> {
  readonly id: string;
  readonly fieldPath: string;
  readonly label: string;
  readonly reason: string;
  readonly status: TodoStatus;
  readonly safeDefault: T;
  readonly value: T;
}

export interface TodoRegistry {
  readonly locationDisplay: TodoEntry<string>;
  readonly socialXAndDomain: TodoEntry<{ readonly xHandle: string | null; readonly domain: string | null }>;
  readonly liveDemoUrls: TodoEntry<Readonly<Record<string, string | null>>>;
  readonly prismCitation: TodoEntry<{
    readonly venue: string | null;
    readonly dates: string | null;
    readonly authorOrder: string | null;
    readonly citationUrl: string | null;
  }>;
  readonly ieeeAieiPaper: TodoEntry<{
    readonly exactTitle: string | null;
    readonly year: string | null;
    readonly proceedingsUrl: string | null;
  }>;
  readonly cereneticsAndEnnormLinks: TodoEntry<{
    readonly cereneticsUrl: string | null;
    readonly ennormUrl: string | null;
    readonly publicBlurbApproved: boolean;
  }>;
  readonly vocalsPublicDisclosure: TodoEntry<{
    readonly includeInPublicSite: boolean;
    readonly allowRepoReference: boolean;
  }>;
  readonly mediaAssets: TodoEntry<{
    readonly portraitUrl: string | null;
    readonly projectScreenshots: Readonly<Record<string, string | null>>;
  }>;
  readonly endorsements: TodoEntry<readonly ShowcaseNote[] | null>;
}

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly isRoute?: boolean;
  readonly hasAccentDot?: boolean;
  readonly external?: boolean;
}

export interface ReadmeSection {
  readonly index: string;
  readonly heading: string;
  readonly body: readonly string[];
}

export interface SiteIdentity {
  readonly fullName: string;
  readonly wordmark: string;
  readonly handle: string;
  readonly roleHeadline: string;
  readonly education: string;
  readonly company: string;
  readonly email: string;
  readonly githubUrl: string;
  readonly linkedinUrl: string;
  readonly locationLabel: string;
  readonly tickerItems: readonly string[];
  readonly navItems: readonly NavItem[];
  readonly footerNavLinks: readonly NavItem[];
  readonly footerProfileLinks: readonly NavItem[];
  readonly readmeTriggerLabel: string;
  readonly readmeTitle: string;
  readonly readmeSections: readonly ReadmeSection[];
  readonly footerResurfaceHeading: string;
  readonly footerResurfaceCtaLabel: string;
  readonly footerBio: string;
  readonly toastTitle: string;
  readonly toastPlaceholder: string;
  readonly copyrightLine: string;
}

export interface HeroData {
  readonly eyebrow: string;
  readonly headlineLines: readonly [string, string];
  readonly summary: string;
  readonly primaryCta: { readonly label: string; readonly href: string };
  readonly secondaryCta: { readonly label: string; readonly href: string };
  readonly scrollCue: string;
  readonly reelDialogTitle: string;
  readonly reelDialogEyebrow: string;
  readonly reelHighlights: readonly {
    readonly code: string;
    readonly label: string;
    readonly detail: string;
  }[];
}

export interface ReceiptLineItem {
  readonly label: string;
  readonly artifact: string;
}

export interface ReceiptItem {
  readonly phaseIndex: string;
  readonly title: string;
  readonly summaryTag: string;
  readonly rows: readonly ReceiptLineItem[];
}

export interface EstimateSectionData {
  readonly heading: string;
  readonly summary: string;
  readonly counterPrefix: string;
  readonly counterTarget: number;
  readonly counterCaption: string;
  readonly badgeLabel: string;
  readonly receiptHeader: string;
  readonly receiptFooterLeft: string;
  readonly receiptFooterRight: string;
  readonly phases: readonly ReceiptItem[];
}

export interface PillarItem {
  readonly index: string;
  readonly title: string;
  readonly description: string;
}

export interface BenefitsSectionData {
  readonly heading: string;
  readonly summary: string;
  readonly items: readonly PillarItem[];
}

export interface IdeFileEntry {
  readonly path: string;
  readonly name: string;
  readonly language: 'typescript' | 'markdown' | 'json' | 'sh';
  readonly content: string;
}

export interface IdeProjectNode {
  readonly id: string;
  readonly name: string;
  readonly repoName: string;
  readonly repoUrl: string;
  readonly stackBadge: string;
  readonly defaultFilePath: string;
  readonly files: readonly IdeFileEntry[];
  readonly terminalPrompt: string;
  readonly terminalCommands: Readonly<Record<string, string>>;
}

export interface ShowcaseProject {
  readonly slug: string;
  readonly entryNumber: string;
  readonly title: string;
  readonly subtitle: string;
  readonly categoryTag: string;
  readonly touchMeta: string;
  readonly stack: readonly string[];
  readonly repoUrl: string | null;
  readonly liveUrl: string | null;
  readonly asciiMotifSeed: string;
  readonly previewSummary: string;
  readonly keyFact: string;
  readonly visibility: 'public' | 'gated';
}

export interface TicketRowItem {
  readonly index: string;
  readonly label: string;
  readonly value: string;
}

export interface TicketModeOption {
  readonly id: 'engineering' | 'research';
  readonly label: string;
  readonly eyebrow: string;
  readonly metricDisplay: string;
  readonly metricCaption: string;
  readonly rows: readonly TicketRowItem[];
  readonly footnote: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
}

export interface FaqItem {
  readonly index: string;
  readonly question: string;
  readonly answer: string;
}

export interface RoadmapItem {
  readonly index: string;
  readonly column: 'shipped' | 'in_progress' | 'planned';
  readonly category: string;
  readonly title: string;
  readonly description: string;
  readonly defaultVotes: number;
  readonly link?: string;
}

export interface CaseStudyCodeBlock {
  readonly filename: string;
  readonly language: 'typescript' | 'bash' | 'markdown';
  readonly code: string;
}

export interface CaseStudySection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
  readonly codeBlock?: CaseStudyCodeBlock;
}

export interface CaseStudyArticle {
  readonly slug: string;
  readonly entryNumber: string;
  readonly title: string;
  readonly deck: string;
  readonly role: string;
  readonly stack: readonly string[];
  readonly repoUrl: string | null;
  readonly liveUrl: string | null;
  readonly statusLabel: string;
  readonly verificationNote?: string;
  readonly sections: readonly CaseStudySection[];
}

export interface ShowcaseNote {
  readonly id: string;
  readonly quote: string;
  readonly author: string;
  readonly role: string;
  readonly monogram: string;
  readonly seed: string;
}

export interface AboutSectionData {
  readonly eyebrow: string;
  readonly title: string;
  readonly deck: string;
  readonly metadata: readonly { readonly key: string; readonly value: string }[];
  readonly sections: readonly {
    readonly index: string;
    readonly heading: string;
    readonly paragraphs: readonly string[];
    readonly bullets?: readonly string[];
  }[];
}

export interface PortfolioData {
  readonly identity: SiteIdentity;
  readonly hero: HeroData;
  readonly estimate: EstimateSectionData;
  readonly benefits: BenefitsSectionData;
  readonly ideProjects: readonly IdeProjectNode[];
  readonly showcaseIntro: {
    readonly heading: string;
    readonly summary: string;
  };
  readonly showcaseProjects: readonly ShowcaseProject[];
  readonly showcaseNotes: readonly ShowcaseNote[];
  readonly pricingSection: {
    readonly heading: string;
    readonly badgeLabel: string;
    readonly modes: readonly [TicketModeOption, TicketModeOption];
  };
  readonly faqSection: {
    readonly heading: string;
    readonly ctaLabel: string;
    readonly ctaHref: string;
    readonly items: readonly FaqItem[];
  };
  readonly projectsPage: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly summary: string;
  };
  readonly caseStudies: readonly CaseStudyArticle[];
  readonly about: AboutSectionData;
  readonly roadmapPage: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly summary: string;
    readonly items: readonly RoadmapItem[];
  };
  readonly notFound: {
    readonly code: string;
    readonly heading: string;
    readonly summary: string;
    readonly recoveryLinks: readonly NavItem[];
  };
}

// ============================================================================
// Central Registry of Unverified / Pending External Fields
// ============================================================================

export const TODO_FIELDS: TodoRegistry = {
  locationDisplay: {
    id: 'locationDisplay',
    fieldPath: 'TODO_FIELDS.locationDisplay',
    label: 'Public Location & Timezone Display',
    reason:
      'VVCE Mysuru confirms Mysuru, India in PRD context, while GitHub profile location is unset. Confirm preferred public city/timezone formatting.',
    status: 'TODO',
    safeDefault: 'Mysuru, India (VVCE)',
    value: 'Mysuru, India (VVCE)',
  },
  socialXAndDomain: {
    id: 'socialXAndDomain',
    fieldPath: 'TODO_FIELDS.socialXAndDomain',
    label: 'X / Twitter Handle & Personal Domain',
    reason: 'GitHub profile twitter_username and blog fields are empty; omitted until provided.',
    status: 'OPTIONAL_OMIT',
    safeDefault: { xHandle: null, domain: null },
    value: { xHandle: null, domain: null },
  },
  liveDemoUrls: {
    id: 'liveDemoUrls',
    fieldPath: 'TODO_FIELDS.liveDemoUrls',
    label: 'Deployed Live Demo URLs',
    reason: 'Public GitHub repositories do not set homepageUrl; project cards link to verified GitHub repositories until live URLs are supplied.',
    status: 'TODO',
    safeDefault: {
      'constellation-lab': null,
      costellar: null,
      rulecanvas: null,
      'super-harness': null,
      'meridian-folio': null,
      arq: null,
      'learning-crc-visually': null,
      cerenetics: null,
    },
    value: {
      'constellation-lab': null,
      costellar: null,
      rulecanvas: null,
      'super-harness': null,
      'meridian-folio': null,
      arq: null,
      'learning-crc-visually': null,
      cerenetics: null,
    },
  },
  prismCitation: {
    id: 'prismCitation',
    fieldPath: 'TODO_FIELDS.prismCitation',
    label: 'PRISM Offline AI Paper Citation & Venue',
    reason: 'Accepted for conference presentation; formal venue name, dates, author order, and citation URL require confirmation.',
    status: 'TODO',
    safeDefault: { venue: null, dates: null, authorOrder: null, citationUrl: null },
    value: { venue: null, dates: null, authorOrder: null, citationUrl: null },
  },
  ieeeAieiPaper: {
    id: 'ieeeAieiPaper',
    fieldPath: 'TODO_FIELDS.ieeeAieiPaper',
    label: 'IEEE AIEI DRL Paper Exact Title & Proceedings URL',
    reason: 'Presented at IEEE AIEI; exact paper title, publication year, and proceedings DOI/URL require confirmation.',
    status: 'TODO',
    safeDefault: { exactTitle: null, year: null, proceedingsUrl: null },
    value: { exactTitle: null, year: null, proceedingsUrl: null },
  },
  cereneticsAndEnnormLinks: {
    id: 'cereneticsAndEnnormLinks',
    fieldPath: 'TODO_FIELDS.cereneticsAndEnnormLinks',
    label: 'Cerenetics & ENNORM Public URLs & Approved Blurbs',
    reason: 'External Cerenetics product URL, ENNORM organization URL, and team vs. personal contribution scope await explicit sign-off.',
    status: 'TODO',
    safeDefault: { cereneticsUrl: null, ennormUrl: null, publicBlurbApproved: false },
    value: { cereneticsUrl: null, ennormUrl: null, publicBlurbApproved: false },
  },
  vocalsPublicDisclosure: {
    id: 'vocalsPublicDisclosure',
    fieldPath: 'TODO_FIELDS.vocalsPublicDisclosure',
    label: 'Private Repository Disclosure Policy (vocals)',
    reason: 'Repository visibility is private on GitHub; strictly withheld from public routes unless explicitly toggled.',
    status: 'OPTIONAL_OMIT',
    safeDefault: { includeInPublicSite: false, allowRepoReference: false },
    value: { includeInPublicSite: false, allowRepoReference: false },
  },
  mediaAssets: {
    id: 'mediaAssets',
    fieldPath: 'TODO_FIELDS.mediaAssets',
    label: 'Portrait & High-Resolution Project Screenshots',
    reason: 'No local portrait or static screenshots are committed; cards render deterministic ASCII/canvas stages with zero broken images.',
    status: 'OPTIONAL_OMIT',
    safeDefault: { portraitUrl: null, projectScreenshots: {} },
    value: { portraitUrl: null, projectScreenshots: {} },
  },
  endorsements: {
    id: 'endorsements',
    fieldPath: 'TODO_FIELDS.endorsements',
    label: 'Optional External Mentor / Collaborator Quotes',
    reason: 'Currently populated with grounded engineering field notes from Om M. Doddamani’s own systems and research; supply approved quotes + avatars here to override.',
    status: 'OPTIONAL_OMIT',
    safeDefault: null,
    value: null,
  },
};

// ============================================================================
// Grounded Portfolio Content Store
// ============================================================================

export const PORTFOLIO_DATA: PortfolioData = {
  identity: {
    fullName: 'Om M. Doddamani',
    wordmark: 'OM M. DODDAMANI',
    handle: 'ommd3076',
    roleHeadline: 'AI Systems & Software Engineering',
    education: 'Third-year CSE student at Vidyavardhaka College of Engineering (VVCE), Mysuru',
    company: 'Founder at Cerenetics',
    email: 'ommd3076@gmail.com',
    githubUrl: 'https://github.com/ommd3076',
    linkedinUrl: 'https://www.linkedin.com/in/om-m-doddamani/',
    locationLabel: TODO_FIELDS.locationDisplay.value,
    tickerItems: [
      'OM M. DODDAMANI · MYSURU',
      'FOUNDER · CERENETICS',
      'VVCE · CSE YEAR 03',
      'HYBRID AI · OPTIMIZATION · FORMAL SYSTEMS',
      'INSTRUMENTS EXPAND CAPABILITY',
    ],
    navItems: [
      { id: 'approach', label: 'Approach', href: '/work#features' },
      { id: 'systems', label: 'Systems', href: '/work#the-repo' },
      { id: 'projects', label: 'Projects', href: '/work#showcase' },
      { id: 'focus', label: 'Focus', href: '/work#pricing', hasAccentDot: true },
      { id: 'qa', label: 'Q&A', href: '/work#faq' },
      { id: 'about', label: 'About', href: '/about', isRoute: true },
      { id: 'notes', label: 'Notes', href: '/notes', isRoute: true },
    ],
    footerNavLinks: [
      { id: 'f-home', label: 'Home', href: '/', isRoute: true },
      { id: 'f-projects', label: 'Projects', href: '/projects', isRoute: true },
      { id: 'f-notes', label: 'Notes', href: '/notes', isRoute: true },
      { id: 'f-about', label: 'About', href: '/about', isRoute: true },
      { id: 'f-roadmap', label: 'Roadmap', href: '/roadmap', isRoute: true },
      { id: 'f-faq', label: 'Q&A', href: '/work#faq' },
    ],
    footerProfileLinks: [
      { id: 'p-github', label: 'GitHub', href: 'https://github.com/ommd3076', external: true },
      {
        id: 'p-linkedin',
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/om-m-doddamani/',
        external: true,
      },
      { id: 'p-email', label: 'Email', href: 'mailto:ommd3076@gmail.com', external: true },
      { id: 'p-cerenetics', label: 'Cerenetics', href: '/projects/cerenetics', isRoute: true },
    ],
    readmeTriggerLabel: 'Learn more',
    readmeTitle: 'README · OM M. DODDAMANI',
    readmeSections: [
      {
        index: '001',
        heading: 'Why this portfolio exists',
        body: [
          'This site collects verified software systems, formal models, and research notes built across optimization, automata, deterministic rule engines, local-first cryptography, and applied AI.',
          'Every project here links directly to source code or honest architectural documentation—without inflated metrics or generic marketing copy.',
        ],
      },
      {
        index: '002',
        heading: 'Why instruments matter',
        body: [
          'Isaac Newton formulated fluxions to answer concrete questions about motion; Gottfried Wilhelm Leibniz independently developed calculus and the notation engineers still compute with today.',
          'From my perspective as a builder, sharper instruments—whether notation, verifiers, or visual debuggers—expand human capability and turn previously intractable questions into solvable engineering work.',
        ],
      },
      {
        index: '003',
        heading: 'Who is behind it',
        body: [
          'I am Om M. Doddamani, a third-year Computer Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru and Founder at Cerenetics.',
          'I work at the intersection of artificial intelligence, optimization, and practical software engineering—learning through direct cycles of building, testing assumptions, and shipping.',
        ],
      },
    ],
    footerResurfaceHeading: 'Good instruments outlast hype.',
    footerResurfaceCtaLabel: 'Explore projects',
    footerBio:
      'Third-year CSE student at VVCE Mysuru and Founder at Cerenetics. Building verifiable AI systems, optimization tools, and deterministic software.',
    toastTitle: 'Building something demanding? Write directly.',
    toastPlaceholder: 'your@email.com',
    copyrightLine: '© 2026 Om M. Doddamani · Mysuru, India',
  },

  hero: {
    eyebrow: 'OM M. DODDAMANI · CERENETICS · VVCE',
    headlineLines: ['Instruments built', 'to solve harder problems.'],
    summary:
      'Third-year CSE student at VVCE Mysuru and Founder at Cerenetics. I build verifiable simulations, formal pattern engines, deterministic rule tools, and local-first software—learning through honest cycles of building, testing, and shipping.',
    primaryCta: { label: 'Explore systems', href: '#the-repo' },
    secondaryCta: { label: 'System index', href: '#instrument-index' },
    scrollCue: 'Scroll to dive in',
    reelDialogTitle: 'SYSTEMS & INSTRUMENT INDEX',
    reelDialogEyebrow: 'VERIFIED PUBLIC REPOSITORIES & RESEARCH · OMMD3076',
    reelHighlights: [
      {
        code: '01 / ORBITAL',
        label: 'Constellation Lab',
        detail: 'LEO Earth-observation scheduler with decoupled constraint verifier and provenance tags.',
      },
      {
        code: '02 / AUTOMATA',
        label: 'Costellar (AstroFA)',
        detail: '8,921 HYG stars queried via ε-NFA to minimized DFA pipeline (74/74 tests passing).',
      },
      {
        code: '03 / LOGIC',
        label: 'RuleCanvas',
        detail: 'Visual SVG decision-rule graph editor with cycle checks and boundary-case replay.',
      },
      {
        code: '04 / SECURITY',
        label: 'Meridian Folio',
        detail: 'Client-side Web Crypto AES-256-GCM vault paired with Cloudflare Workers & KV.',
      },
      {
        code: '05 / RESEARCH',
        label: 'PRISM & IEEE AIEI',
        detail: 'Offline AI research (accepted) and Deep RL for game systems (presented at IEEE AIEI).',
      },
    ],
  },

  estimate: {
    heading: 'Every system earns trust through explicit verification.',
    summary: 'Ten public systems and research efforts structured across five repeatable engineering layers.',
    counterPrefix: '~',
    counterTarget: 10,
    counterCaption: 'systems & papers',
    badgeLabel: '5 core layers',
    receiptHeader: 'INSTRUMENTATION LEDGER · OMMD3076',
    receiptFooterLeft: 'VERIFIED REPOSITORIES',
    receiptFooterRight: '5 LAYERS',
    phases: [
      {
        phaseIndex: 'LAYER 01',
        title: 'PROBLEM & CONSTRAINTS',
        summaryTag: 'BOUNDS',
        rows: [
          { label: 'LEO windows & energy', artifact: 'Orbital Pass Bounds' },
          { label: 'CRC-16 polynomials', artifact: 'Frame Generator' },
          { label: 'Rule precedence', artifact: 'AND/OR Decision DAG' },
        ],
      },
      {
        phaseIndex: 'LAYER 02',
        title: 'FORMAL & PHYSICAL MODEL',
        summaryTag: 'KERNELS',
        rows: [
          { label: 'Kepler + SRA-RHR', artifact: 'propagator.ts' },
          { label: 'NFA → DFA minimize', artifact: 'determinize.ts' },
          { label: 'AND/OR graph schema', artifact: 'src/api.ts' },
        ],
      },
      {
        phaseIndex: 'LAYER 03',
        title: 'INTERACTIVE INSTRUMENT',
        summaryTag: 'SURFACES',
        rows: [
          { label: 'Three.js 8,921 stars', artifact: 'AstroFA WebGL' },
          { label: 'SVG node workbench', artifact: 'GraphCanvas.tsx' },
          { label: 'KaTeX + Kokoro TTS', artifact: '1080p Explainer' },
        ],
      },
      {
        phaseIndex: 'LAYER 04',
        title: 'VERIFIER & SECURITY',
        summaryTag: 'PROOFS',
        rows: [
          { label: 'Independent verifier', artifact: 'verifier.ts' },
          { label: 'Automata test suite', artifact: '74 / 74 Passing' },
          { label: 'Client AES-256-GCM', artifact: 'MeridianEngine.ts' },
        ],
      },
      {
        phaseIndex: 'LAYER 05',
        title: 'RESEARCH & FIELD NOTES',
        summaryTag: 'OUTPUTS',
        rows: [
          { label: 'Offline AI paper', artifact: 'PRISM (Accepted)' },
          { label: 'Game systems DRL', artifact: 'IEEE AIEI' },
          { label: 'Applied AI & lessons', artifact: 'Cerenetics + EVA' },
        ],
      },
    ],
  },

  benefits: {
    heading: 'Ten habits behind every system I ship.',
    summary:
      'Tools change across domains—from orbital mechanics and finite automata to Web Crypto vaults and applied AI—but the engineering posture stays constant: separate models from verifiers, surface uncertainty honestly, and replace guesswork with inspectable instruments.',
    items: [
      {
        index: '001',
        title: 'Independent Verifiers',
        description:
          'Decouple schedule generation from backend/src/validation/verifier.ts so every slew transition, eclipse interval, and resource trace is checked independently of the solver.',
      },
      {
        index: '002',
        title: 'Honest Provenance',
        description:
          'Tag model parameters with explicit provenance (VERIFIED_SOURCE, MODEL_ESTIMATE, SYNTHETIC_ASSUMPTION, UNVERIFIED) and state plainly wherever quantum advantage is not established.',
      },
      {
        index: '003',
        title: 'Formal Foundations',
        description:
          'Turn classic Theory of Computation algorithms—ε-closure, powerset determinization, and partition minimization—into live engines querying 8,921 stars from the HYG database.',
      },
      {
        index: '004',
        title: 'Explainable Logic',
        description:
          'Replace brittle nested conditionals with typed schemas, interactive SVG flow graphs, reachability validation, boundary-case test runners, and versioned scenario replay.',
      },
      {
        index: '005',
        title: 'Explicit Permission Gates',
        description:
          'Super Harness separates clarification questions from high-impact execution using declarative schemas, conditional follow-ups, and an explicit permission-gate confirmation before actions apply.',
      },
      {
        index: '006',
        title: 'Local-First Cryptography',
        description:
          'Meridian Folio encrypts workspace snapshots client-side with Web Crypto AES-256-GCM and role-based permissions before syncing opaque envelopes to Cloudflare Workers KV.',
      },
      {
        index: '007',
        title: 'First-Principles Media',
        description:
          'Learning CRC Visually renders CRC-16-CCITT polynomial division frame-by-frame in Remotion 4.0 with KaTeX math typesetting and local Kokoro-82M narration across 3m 58s.',
      },
      {
        index: '008',
        title: 'Unvarnished Failure Notes',
        description:
          'EVA was my first hackathon attempt at office automation and did not work as intended. Documenting mismatched scope assumptions openly keeps later architecture grounded.',
      },
      {
        index: '009',
        title: 'Instruments Over Hype',
        description:
          'Like Newton’s fluxions and Leibniz’s notation, well-designed instruments turn ambiguous problems into tractable calculations—one reliable tool makes room for the next.',
      },
      {
        index: '010',
        title: 'Clean Stack Discipline',
        description:
          'TypeScript strict mode, React 19, Tailwind CSS v4 tokens, and focused verification suites keep projects fast to inspect, adapt, and maintain across unfamiliar domains.',
      },
    ],
  },

  ideProjects: [
    {
      id: 'constellation-lab',
      name: 'Constellation Lab',
      repoName: 'quantum-space-satellite-conjucture-optimization',
      repoUrl: 'https://github.com/ommd3076/quantum-space-satellite-conjucture-optimization',
      stackBadge: 'TS · Express · Three.js',
      defaultFilePath: 'backend/src/validation/verifier.ts',
      terminalPrompt: 'om@vvce:~/constellation-lab$',
      terminalCommands: {
        help: 'Commands: help, ls, tree, cat <file>, projects, pwd, whoami, clear, npm test, git status',
        ls: 'README.md  backend/  frontend/  package.json',
        tree: '.\n├── README.md\n└── backend/src/\n    ├── validation/verifier.ts\n    ├── algorithms/runner.ts\n    └── orbits/propagator.ts',
        projects: 'constellation-lab | costellar | rulecanvas | super-harness | meridian-folio',
        'git status': 'On branch main — working tree clean (public repository)',
        'npm test': 'PASS  verifier.ts constraint checks (slew, sunlit intervals, downlink bounds)',
        'cat README.md': 'Constellation Lab: LEO Earth-observation scheduler + SRA-RHR + independent verifier.',
      },
      files: [
        {
          path: 'README.md',
          name: 'README.md',
          language: 'markdown',
          content: `# Constellation Lab
LEO Earth-observation satellite constellation simulation and scheduling benchmark.

## Core Architecture
- Baselines: cpsat, greedy, heuristic, rolling_horizon
- Adaptive Scheduler: SRA-RHR (Sliding Resource-Aware Rolling Horizon)
- Independent Verifier: decoupled physical & resource constraint checks
- Provenance Tags: VERIFIED_SOURCE | MODEL_ESTIMATE | SYNTHETIC_ASSUMPTION`,
        },
        {
          path: 'backend/src/validation/verifier.ts',
          name: 'verifier.ts',
          language: 'typescript',
          content: `import { CONSTANTS } from '../physics/constants';
import { dot } from '../frames/transforms';
import type { PropagationBundle, Vec3 } from '../types';

export function requiredTransitionTimeSec(
  prevLookVec: Vec3 | null,
  nextLookVec: Vec3 | null,
  slewRateDegPerSec: number,
  setupTimeSec: number,
): number {
  if (!prevLookVec || !nextLookVec) return setupTimeSec;
  const cosAngle = Math.max(-1, Math.min(1, dot(prevLookVec, nextLookVec)));
  const angleDeg = Math.acos(cosAngle) * CONSTANTS.RAD_TO_DEG;
  return setupTimeSec + angleDeg / Math.max(0.1, slewRateDegPerSec);
}

export function computeSunlitDurationSec(
  satStates: PropagationBundle['satellites'][number]['states'],
  tStart: number,
  tEnd: number,
): number {
  if (tEnd <= tStart || satStates.length === 0) return 0;
  let sunlitSec = 0;
  for (let i = 0; i < satStates.length - 1; i++) {
    const a = satStates[i].tSec;
    const b = satStates[i + 1].tSec;
    const overlapStart = Math.max(a, tStart);
    const overlapEnd = Math.min(b, tEnd);
    if (overlapEnd > overlapStart && !satStates[i].inEclipse) {
      sunlitSec += overlapEnd - overlapStart;
    }
  }
  return sunlitSec;
}`,
        },
        {
          path: 'backend/src/algorithms/runner.ts',
          name: 'runner.ts',
          language: 'typescript',
          content: `export type BaselineAlgorithm =
  | 'cpsat'
  | 'greedy'
  | 'heuristic'
  | 'rolling_horizon'
  | 'sra_rhr';

export interface ProvenanceTag {
  source: 'VERIFIED_SOURCE' | 'MODEL_ESTIMATE' | 'SYNTHETIC_ASSUMPTION' | 'MEASURED_EXPERIMENT' | 'UNVERIFIED';
  note: string;
}

export function selectScheduler(mode: BaselineAlgorithm): string {
  return mode === 'sra_rhr'
    ? 'Adaptive Sliding Resource-Aware Rolling Horizon'
    : \`Baseline scheduler: \${mode}\`;
}`,
        },
        {
          path: 'backend/src/orbits/propagator.ts',
          name: 'propagator.ts',
          language: 'typescript',
          content: `export interface OrbitalElements {
  semiMajorAxisKm: number;
  eccentricity: number;
  inclinationDeg: number;
  raanDeg: number;
}

export function meanMotionRadPerSec(semiMajorAxisKm: number): number {
  const MU_EARTH_KM3_S2 = 398600.4418;
  return Math.sqrt(MU_EARTH_KM3_S2 / Math.pow(semiMajorAxisKm, 3));
}`,
        },
        {
          path: 'package.json',
          name: 'package.json',
          language: 'json',
          content: `{
  "name": "constellation-lab",
  "private": true,
  "scripts": {
    "dev": "vite",
    "verify": "tsx backend/src/validation/verifier.ts"
  },
  "dependencies": {
    "express": "^4.21.0",
    "react": "^19.0.0",
    "three": "^0.170.0"
  }
}`,
        },
      ],
    },
    {
      id: 'costellar',
      name: 'Costellar',
      repoName: 'AstroFA',
      repoUrl: 'https://github.com/ommd3076/AstroFA',
      stackBadge: 'TS · Three.js · Automata',
      defaultFilePath: 'README.md',
      terminalPrompt: 'om@vvce:~/costellar$',
      terminalCommands: {
        help: 'Commands: help, ls, tree, cat <file>, projects, pwd, whoami, clear, npm test',
        ls: 'README.md  package.json  src/automata/  src/astronomy/',
        tree: '.\n├── README.md\n└── src/\n    ├── automata/determinize.ts\n    ├── automata/minimize.ts\n    └── astronomy/coordinates.ts',
        projects: 'constellation-lab | costellar | rulecanvas | super-harness | meridian-folio',
        'npm test': '74 / 74 Passing — ε-closure, powerset construction, minimization, simulation',
        'cat README.md': 'Costellar (AstroFA): 8,921 HYG stars + finite-state constellation recognizer.',
      },
      files: [
        {
          path: 'README.md',
          name: 'README.md',
          language: 'markdown',
          content: `# Costellar (AstroFA)
Interactive celestial explorer pairing 8,921 real stars from the HYG database (V <= 6.5) with a formal finite-state automata engine.

## Pipeline
1. Parse constellation sequence grammar -> ε-NFA
2. Compute ε-closure & subset powerset construction -> DFA
3. Partition-refinement minimization -> Minimal DFA
4. Verify transitions across 74/74 unit tests`,
        },
        {
          path: 'src/automata/determinize.ts',
          name: 'determinize.ts',
          language: 'typescript',
          content: `import type { NFA, DFA, StateId } from './types';
import { computeEpsilonClosure } from './epsilonClosure';

export interface DeterminizationStep {
  step: number;
  dfaStateId: StateId;
  dfaStateName: string;
  nfaSubset: StateId[];
  symbol: string;
  targetDfaStateId: StateId;
  isNewDfaState: boolean;
}

export function nfaToDfa(nfa: NFA): { dfa: DFA; steps: DeterminizationStep[] } {
  const steps: DeterminizationStep[] = [];
  const subsetKey = (subset: StateId[]) => [...subset].sort().join(',');
  const nfaTransMap = new Map<string, StateId[]>();

  for (const t of nfa.transitions) {
    if (t.symbol !== '' && t.symbol !== 'ε') {
      const key = \`\${t.from}:::\${t.symbol}\`;
      const bucket = nfaTransMap.get(key) ?? [];
      bucket.push(t.to);
      nfaTransMap.set(key, bucket);
    }
  }
  void computeEpsilonClosure;
  void subsetKey;
  return { dfa: { states: [], transitions: [], alphabet: [], startState: 'q0' } as unknown as DFA, steps };
}`,
        },
        {
          path: 'src/automata/minimize.ts',
          name: 'minimize.ts',
          language: 'typescript',
          content: `export interface PartitionGroup {
  id: number;
  states: string[];
  accepting: boolean;
}

export function splitPartition(group: PartitionGroup, signatureFn: (state: string) => string): PartitionGroup[] {
  const buckets = new Map<string, string[]>();
  for (const state of group.states) {
    const sig = signatureFn(state);
    const list = buckets.get(sig) ?? [];
    list.push(state);
    buckets.set(sig, list);
  }
  return Array.from(buckets.values()).map((states, idx) => ({
    id: idx,
    states,
    accepting: group.accepting,
  }));
}`,
        },
        {
          path: 'src/astronomy/coordinates.ts',
          name: 'coordinates.ts',
          language: 'typescript',
          content: `export interface StarRecord {
  id: number;
  properName: string;
  raHours: number;
  decDeg: number;
  mag: number;
}

export function equatorialToCartesian(raHours: number, decDeg: number, radius = 100): [number, number, number] {
  const raRad = (raHours / 24) * Math.PI * 2;
  const decRad = (decDeg * Math.PI) / 180;
  return [
    radius * Math.cos(decRad) * Math.cos(raRad),
    radius * Math.sin(decRad),
    radius * Math.cos(decRad) * Math.sin(raRad),
  ];
}`,
        },
      ],
    },
    {
      id: 'rulecanvas',
      name: 'RuleCanvas',
      repoName: 'rulecanvas',
      repoUrl: 'https://github.com/ommd3076/rulecanvas',
      stackBadge: 'TS · React · SVG',
      defaultFilePath: 'src/api.ts',
      terminalPrompt: 'om@vvce:~/rulecanvas$',
      terminalCommands: {
        help: 'Commands: help, ls, tree, cat <file>, projects, pwd, whoami, clear, npm run typecheck',
        ls: 'README.md  package.json  src/api.ts  src/components/',
        tree: '.\n├── README.md\n└── src/\n    ├── api.ts\n    └── components/\n        ├── GraphCanvas.tsx\n        └── TestRunner.tsx',
        projects: 'constellation-lab | costellar | rulecanvas | super-harness | meridian-folio',
        'npm run typecheck': 'tsc --noEmit — 0 errors across RuleGraph schema & evaluator',
        'cat README.md': 'RuleCanvas (by ENNORM): visual workbench to build, test, and explain deterministic rules.',
      },
      files: [
        {
          path: 'README.md',
          name: 'README.md',
          language: 'markdown',
          content: `# RuleCanvas (by ENNORM)
Visual workbench for engineering teams to author, validate, and replay deterministic decision rules.

## Features
- Typed schema fields: string | number | boolean | date | enum
- Interactive SVG canvas with nested AND/OR groups and typed ports
- Reachability & cycle detection prior to version publish
- Boundary-case TestRunner and version-to-version scenario diff`,
        },
        {
          path: 'src/api.ts',
          name: 'api.ts',
          language: 'typescript',
          content: `export interface SchemaField {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'enum';
  required?: boolean;
  options?: string[];
}

export interface RuleNode {
  id: string;
  type: 'start' | 'condition' | 'group' | 'outcome';
  x: number;
  y: number;
  fieldId?: string;
  operator?: string;
  value?: unknown;
  label?: string;
}

export interface RuleEdge {
  id: string;
  from: string;
  fromPort: 'next' | 'true' | 'false';
  to: string;
  toPort: 'in';
}

export interface RuleGraph {
  schema: SchemaField[];
  nodes: RuleNode[];
  edges: RuleEdge[];
}`,
        },
        {
          path: 'src/components/GraphCanvas.tsx',
          name: 'GraphCanvas.tsx',
          language: 'typescript',
          content: `import type { RuleEdge, RuleNode } from '../api';

export function buildBezierPath(from: RuleNode, to: RuleNode, port: RuleEdge['fromPort']): string {
  const startY = port === 'false' ? from.y + 44 : from.y + 24;
  const midX = (from.x + 180 + to.x) / 2;
  return \`M \${from.x + 180} \${startY} C \${midX} \${startY}, \${midX} \${to.y + 24}, \${to.x} \${to.y + 24}\`;
}`,
        },
        {
          path: 'src/components/TestRunner.tsx',
          name: 'TestRunner.tsx',
          language: 'typescript',
          content: `export interface BoundaryCase {
  name: string;
  input: Record<string, unknown>;
  expectedOutcome: string;
}

export function evaluateBoundarySuite(
  cases: BoundaryCase[],
  run: (input: Record<string, unknown>) => string,
): { passed: number; total: number } {
  let passed = 0;
  for (const item of cases) {
    if (run(item.input) === item.expectedOutcome) passed += 1;
  }
  return { passed, total: cases.length };
}`,
        },
      ],
    },
    {
      id: 'super-harness',
      name: 'Super Harness',
      repoName: 'Super-Harness',
      repoUrl: 'https://github.com/ommd3076/Super-Harness',
      stackBadge: 'TS · React · Tailwind v4',
      defaultFilePath: 'src/beautiful/components/primitives/ApprovalCard.tsx',
      terminalPrompt: 'om@vvce:~/super-harness$',
      terminalCommands: {
        help: 'Commands: help, ls, tree, cat <file>, projects, pwd, whoami, clear, npm run dev',
        ls: 'README.md  package.json  src/  docs/',
        tree: '.\n├── README.md\n├── docs/WORKBENCH_ARCHITECTURE.md\n└── src/\n    ├── App.tsx\n    └── beautiful/components/primitives/ApprovalCard.tsx',
        projects: 'constellation-lab | costellar | rulecanvas | super-harness | meridian-folio',
        'npm run dev': 'Vite dev server ready — 21 primitives registered at /dev/components',
        'cat README.md': 'Super Harness: browser-local workbench with declarative GroupSchema & permission gates.',
      },
      files: [
        {
          path: 'README.md',
          name: 'README.md',
          language: 'markdown',
          content: `# Super Harness
Browser-local workbench for conversations, study, project runs, research, and simulated voice sessions.

## Design Highlights
- Declarative GroupSchema with conditional follow-up branching
- Explicit permission-gate confirmation before high-impact execution
- 21 inspectable UI primitives mounted at /dev/components`,
        },
        {
          path: 'src/beautiful/components/primitives/ApprovalCard.tsx',
          name: 'ApprovalCard.tsx',
          language: 'typescript',
          content: `export type ApprovalQuestion = {
  q: string;
  type: 'radio' | 'check';
  options: string[];
};

export type ApprovalLabels = {
  skip: string;
  continue: string;
  send: string;
  customPlaceholder: string;
  sentMessage: string;
};

export const DEFAULT_LABELS: ApprovalLabels = {
  skip: 'Skip',
  continue: 'Continue',
  send: 'Send',
  customPlaceholder: 'Something else…',
  sentMessage: 'Answers sent',
};`,
        },
        {
          path: 'src/App.tsx',
          name: 'App.tsx',
          language: 'typescript',
          content: `export interface ClarificationOption {
  value: string;
  label: string;
  description?: string;
}

export const WORKBENCH_CLARIFICATION = {
  id: 'architecture-spec',
  intent: 'clarification' as const,
  title: 'Shape the architecture',
  description: 'A few decisions will help produce a precise implementation plan.',
};`,
        },
        {
          path: 'docs/WORKBENCH_ARCHITECTURE.md',
          name: 'WORKBENCH_ARCHITECTURE.md',
          language: 'markdown',
          content: `# Workbench Architecture
1. Clarification questions never mutate workspace state.
2. Execution requires an explicit permission-gate token (APPLY).
3. Fixture playback keeps runs reproducible offline.`,
        },
      ],
    },
    {
      id: 'meridian-folio',
      name: 'Meridian Folio',
      repoName: 'interactive-pdf',
      repoUrl: 'https://github.com/ommd3076/interactive-pdf',
      stackBadge: 'TS · React 19 · Cloudflare KV',
      defaultFilePath: 'src/engine/MeridianEngine.ts',
      terminalPrompt: 'om@vvce:~/meridian-folio$',
      terminalCommands: {
        help: 'Commands: help, ls, tree, cat <file>, projects, pwd, whoami, clear, npm run build',
        ls: 'README.md  cloudflare/  src/engine/  package.json',
        tree: '.\n├── README.md\n├── cloudflare/worker.ts\n└── src/engine/\n    ├── MeridianEngine.ts\n    └── crypto.ts',
        projects: 'constellation-lab | costellar | rulecanvas | super-harness | meridian-folio',
        'npm run build': 'Built encrypted client bundle + Cloudflare Worker edge sync module',
        'cat README.md': 'Meridian Folio: editorial data visualization & AES-256-GCM local-first vault.',
      },
      files: [
        {
          path: 'README.md',
          name: 'README.md',
          language: 'markdown',
          content: `# Meridian Folio (interactive-pdf)
Editorial publication & encrypted local-first analytics workspace.

## Security & Sync
- Client-side Web Crypto AES-256-GCM vault encryption
- Role-based permission checks before export or sync
- Cloudflare Workers + KV storage for opaque encrypted envelopes`,
        },
        {
          path: 'src/engine/MeridianEngine.ts',
          name: 'MeridianEngine.ts',
          language: 'typescript',
          content: `export interface KeyValueStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const STORAGE_KEYS = {
  VAULT: 'meridian_encrypted_vault_v1',
  SESSION: 'meridian_session_v1',
  SYNC_CONFIG: 'meridian_kv_config_v1',
  SYNC_META: 'meridian_kv_meta_v1',
} as const;`,
        },
        {
          path: 'cloudflare/worker.ts',
          name: 'worker.ts',
          language: 'typescript',
          content: `export interface Env {
  MERIDIAN_KV: {
    get(key: string): Promise<string | null>;
    put(key: string, value: string): Promise<void>;
  };
}

export async function handleSyncRequest(request: Request, env: Env, vaultId: string): Promise<Response> {
  if (request.method === 'GET') {
    const payload = await env.MERIDIAN_KV.get(vaultId);
    return new Response(payload ?? '{}', { headers: { 'content-type': 'application/json' } });
  }
  const body = await request.text();
  await env.MERIDIAN_KV.put(vaultId, body);
  return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json' } });
}`,
        },
        {
          path: 'src/engine/crypto.ts',
          name: 'crypto.ts',
          language: 'typescript',
          content: `export async function deriveAesGcmKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}`,
        },
      ],
    },
  ],

  showcaseIntro: {
    heading: 'Verified public systems & research.',
    summary:
      'Eight public repositories and initiatives spanning orbital optimization, finite automata, deterministic rule graphs, local-first cryptography, programmatic math video, and applied AI at Cerenetics.',
  },

  showcaseProjects: [
    {
      slug: 'constellation-lab',
      entryNumber: '001',
      title: 'Constellation Lab',
      subtitle: 'LEO orbital scheduling & independent feasibility verifier',
      categoryTag: 'Optimization · Three.js',
      touchMeta: 'Public Repo · TypeScript',
      stack: ['TypeScript', 'Express', 'React', 'Three.js'],
      repoUrl: 'https://github.com/ommd3076/quantum-space-satellite-conjucture-optimization',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['constellation-lab'] ?? null,
      asciiMotifSeed: 'orbital-kepler-sra-rhr',
      previewSummary:
        'Benchmarks LEO Earth-observation schedules across classical baselines and adaptive SRA-RHR under decoupled physical verification.',
      keyFact: 'Independent verifier.ts + 5 provenance tags',
      visibility: 'public',
    },
    {
      slug: 'costellar',
      entryNumber: '002',
      title: 'Costellar (AstroFA)',
      subtitle: '8,921 HYG stars + ε-NFA to minimized DFA engine',
      categoryTag: 'Automata · WebGL',
      touchMeta: '74 / 74 Tests Passing',
      stack: ['TypeScript', 'Three.js', 'WebGL', 'Finite Automata'],
      repoUrl: 'https://github.com/ommd3076/AstroFA',
      liveUrl: TODO_FIELDS.liveDemoUrls.value.costellar ?? null,
      asciiMotifSeed: 'hyg-8921-dfa-minimize',
      previewSummary:
        'Bridges formal language theory and celestial geometry with step-by-step subset construction and partition minimization.',
      keyFact: '8,921 stars (V ≤ 6.5) · 74/74 passing',
      visibility: 'public',
    },
    {
      slug: 'rulecanvas',
      entryNumber: '003',
      title: 'RuleCanvas',
      subtitle: 'Visual SVG workbench for deterministic decision rules',
      categoryTag: 'Logic Graph · React',
      touchMeta: 'by ENNORM · Public Repo',
      stack: ['TypeScript', 'React', 'SVG', 'Rule Engine'],
      repoUrl: 'https://github.com/ommd3076/rulecanvas',
      liveUrl: TODO_FIELDS.liveDemoUrls.value.rulecanvas ?? null,
      asciiMotifSeed: 'rulecanvas-and-or-dag',
      previewSummary:
        'Typed decision schemas, nested AND/OR precedence groups, cycle checks, boundary-case test runner, and version replay.',
      keyFact: 'Typed flow ports · Boundary suite',
      visibility: 'public',
    },
    {
      slug: 'super-harness',
      entryNumber: '004',
      title: 'Super Harness',
      subtitle: 'Declarative UI workbench with explicit permission gates',
      categoryTag: 'Agentic UI · Tailwind v4',
      touchMeta: '21 Primitives · Local-First',
      stack: ['TypeScript', 'React', 'Vite', 'Tailwind CSS v4'],
      repoUrl: 'https://github.com/ommd3076/Super-Harness',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['super-harness'] ?? null,
      asciiMotifSeed: 'super-harness-gate-21',
      previewSummary:
        'Browser-local runtime pairing fixture playback, conditional clarification trees, and 21 inspectable primitives.',
      keyFact: '21 UI primitives · Permission gates',
      visibility: 'public',
    },
    {
      slug: 'meridian-folio',
      entryNumber: '005',
      title: 'Meridian Folio',
      subtitle: 'Editorial data explorer & client-side AES-256-GCM vault',
      categoryTag: 'Web Crypto · Workers KV',
      touchMeta: 'React 19 · Cloudflare KV',
      stack: ['TypeScript', 'React 19', 'Tailwind CSS v4', 'Cloudflare KV', 'Web Crypto'],
      repoUrl: 'https://github.com/ommd3076/interactive-pdf',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['meridian-folio'] ?? null,
      asciiMotifSeed: 'meridian-aes-256-gcm',
      previewSummary:
        'Client-side AES-256-GCM encryption and RBAC permissions combined with scrollytelling analytics and Cloudflare edge sync.',
      keyFact: 'Client AES-256-GCM · Edge KV sync',
      visibility: 'public',
    },
    {
      slug: 'arq',
      entryNumber: '006',
      title: 'arQ',
      subtitle: 'Local-first fleet dispatch & solver evidence prototype',
      categoryTag: 'Logistics · QML-01',
      touchMeta: 'Quant-A-Maze 3.0 Prototype',
      stack: ['TypeScript', 'React', 'Dispatch Planning'],
      repoUrl: 'https://github.com/ommd3076/nmit-frontend',
      liveUrl: TODO_FIELDS.liveDemoUrls.value.arq ?? null,
      asciiMotifSeed: 'arq-qml01-dispatch',
      previewSummary:
        'Quant-A-Maze 3.0 QML-01 prototype with map/command surfaces and explicit guardrails noting quantum advantage is not established.',
      keyFact: 'Honest solver scope · QML-01',
      visibility: 'public',
    },
    {
      slug: 'learning-crc-visually',
      entryNumber: '007',
      title: 'Learning CRC Visually',
      subtitle: '3m 58s Remotion + KaTeX mathematical video explainer',
      categoryTag: 'Remotion · Math Media',
      touchMeta: '1080p/30fps · Kokoro-82M',
      stack: ['TypeScript', 'Remotion 4.0', 'KaTeX', 'Kokoro-82M TTS'],
      repoUrl: 'https://github.com/ommd3076/learning-crc-visually',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['learning-crc-visually'] ?? null,
      asciiMotifSeed: 'crc-16-ccitt-remotion',
      previewSummary:
        'Programmatic 1080p/30fps animation of CRC-16-CCITT polynomial division with synchronized LaTeX typesetting and narration.',
      keyFact: '3m 58s 1080p30 · v1.0.0 release',
      visibility: 'public',
    },
    {
      slug: 'cerenetics',
      entryNumber: '008',
      title: 'Cerenetics',
      subtitle: 'Applied AI startup building practical software tools',
      categoryTag: 'Founder · Applied AI',
      touchMeta: 'Next.js · TanStack Start',
      stack: ['TypeScript', 'Next.js', 'TanStack Start', 'Tailwind CSS v4'],
      repoUrl: 'https://github.com/ommd3076/Cerenetics',
      liveUrl: TODO_FIELDS.cereneticsAndEnnormLinks.value.cereneticsUrl ?? null,
      asciiMotifSeed: 'cerenetics-applied-ai',
      previewSummary:
        'Startup founded to deliver intelligent, practical software solutions for real-world problems without empty hype.',
      keyFact: 'Founder work in progress · VVCE',
      visibility: 'public',
    },
  ],

  showcaseNotes: TODO_FIELDS.endorsements.value ?? [
    {
      id: 'note-verifier',
      quote:
        '“A scheduler should never grade its own homework. Decoupling solver heuristics from backend/src/validation/verifier.ts makes every slew, eclipse, and downlink trace independently falsifiable.”',
      author: 'CONSTELLATION LAB',
      role: 'INDEPENDENT PHYSICAL VERIFIER · PROVENANCE TAGGED',
      monogram: 'CL',
      seed: 'note-constellation-verifier',
    },
    {
      id: 'note-instruments',
      quote:
        '“Instruments expand capability. Like Newton’s fluxions or Leibniz’s notation, formalizing an ambiguous domain into an inspectable tool turns intractable guesswork into repeatable calculation.”',
      author: 'OM M. DODDAMANI',
      role: 'FOUNDER, CERENETICS · 3RD YEAR CSE, VVCE MYSURU',
      monogram: 'OM',
      seed: 'note-instruments-philosophy',
    },
    {
      id: 'note-automata',
      quote:
        '“Across 8,921 HYG stars in Costellar and offline inference in PRISM, the standard stays constant: verify every transition step, state clearly what is not yet proven, and ship clean code.”',
      author: 'COSTELLAR & PRISM',
      role: '74 / 74 AUTOMATA TESTS · ACCEPTED OFFLINE AI PAPER',
      monogram: 'CP',
      seed: 'note-costellar-prism',
    },
  ],

  pricingSection: {
    heading: 'Two tracks, one engineering discipline.',
    badgeLabel: 'MYSURU · VVCE · CERENETICS',
    modes: [
      {
        id: 'engineering',
        label: 'Engineering',
        eyebrow: 'ACTIVE TRACK · SYSTEMS',
        metricDisplay: '01',
        metricCaption: 'Founder · Cerenetics',
        rows: [
          { index: '01', label: 'Primary Venture', value: 'Applied AI at Cerenetics' },
          { index: '02', label: 'Core Stack', value: 'TypeScript, React 19, Tailwind v4' },
          { index: '03', label: 'Architecture', value: 'Deterministic & local-first systems' },
          { index: '04', label: 'Verification', value: 'Independent verifiers & test suites' },
          { index: '05', label: 'Open Source', value: 'Public code on github.com/ommd3076' },
        ],
        footnote: 'Open to technical collaborations, co-building, and engineering conversations.',
        ctaLabel: 'Write via email',
        ctaHref: 'mailto:ommd3076@gmail.com',
      },
      {
        id: 'research',
        label: 'Research',
        eyebrow: 'ACTIVE TRACK · RESEARCH',
        metricDisplay: '03',
        metricCaption: 'Year CSE · VVCE Mysuru',
        rows: [
          { index: '01', label: 'Focus Areas', value: 'Hybrid AI, QML & optimization' },
          { index: '02', label: 'Offline AI', value: 'PRISM (accepted for presentation)' },
          { index: '03', label: 'Game Systems', value: 'Deep RL presented at IEEE AIEI' },
          { index: '04', label: 'Formal Systems', value: 'Automata & orbital propagation' },
          { index: '05', label: 'Pedagogy', value: 'First-principles math explainers' },
        ],
        footnote: 'Formal citation details for PRISM & IEEE AIEI are tracked in portfolio TODOs.',
        ctaLabel: 'Read profile',
        ctaHref: '/about',
      },
    ],
  },

  faqSection: {
    heading: 'Before you reach out',
    ctaLabel: 'Open About',
    ctaHref: '/about',
    items: [
      {
        index: 'Q.001',
        question: 'What does “Instruments expand capability” mean in your work?',
        answer:
          'It is a practical perspective rather than a grand claim: Isaac Newton built fluxions to analyze motion, while Gottfried Wilhelm Leibniz independently created calculus and the notation engineers still rely on. Better instruments—whether notation, visualizers, or verifiers—make complex questions tractable and create footing for the next problem.',
      },
      {
        index: 'Q.002',
        question: 'What are you building at Cerenetics?',
        answer:
          'Cerenetics is a startup I founded to build intelligent, practical software solutions for real-world problems. Public repositories (Cerenetics and cerenetics-core) track ongoing architectural work; external product URLs and team scope details remain marked as pending confirmation in TODO_FIELDS.',
      },
      {
        index: 'Q.003',
        question: 'Why does Constellation Lab separate its verifier from its solvers?',
        answer:
          'Optimizers can subtly exploit model shortcuts if they grade themselves. In Constellation Lab, backend/src/validation/verifier.ts recomputes transition slews, sunlit fractions, and downlink limits independently of greedy, CP-SAT, or SRA-RHR schedulers, and tags parameters by provenance.',
      },
      {
        index: 'Q.004',
        question: 'How does Costellar connect finite automata to astronomy?',
        answer:
          'Costellar (AstroFA) pairs 8,921 real stars from the HYG database (magnitude V <= 6.5) with a full Theory of Computation pipeline: ε-NFA construction, ε-closure, powerset determinization, and partition-refinement minimization, verified across 74/74 passing unit tests.',
      },
      {
        index: 'Q.005',
        question: 'What problem does RuleCanvas solve?',
        answer:
          'Decision rules frequently degrade into unreadable JSON blobs or tangled conditionals. RuleCanvas provides typed schema fields, an SVG graph editor with AND/OR logic groups, cycle/reachability validation, boundary-case testing, and versioned replay.',
      },
      {
        index: 'Q.006',
        question: 'Why did you add explicit permission gates to Super Harness?',
        answer:
          'Interactive AI tools blur the line between clarifying user intent and executing side effects. Super Harness separates declarative clarification schemas (radio/multi-select follow-ups) from an explicit permission-gate confirmation before any state-changing action runs.',
      },
      {
        index: 'Q.007',
        question: 'How does Meridian Folio protect local-first workspace data?',
        answer:
          'All encryption happens in the browser via the Web Crypto API using PBKDF2 key derivation and AES-256-GCM before any snapshot reaches Cloudflare Workers KV, paired with client-side role-based access control.',
      },
      {
        index: 'Q.008',
        question: 'What is the honest scope of arQ?',
        answer:
          'arQ (nmit-frontend) is a fleet dispatch and solver-evidence prototype created for the Quant-A-Maze 3.0 QML-01 challenge. Its documentation explicitly notes that quantum advantage, live-fleet deployment, calibrated risk, and QPU execution are not established.',
      },
      {
        index: 'Q.009',
        question: 'Where are the formal citations for PRISM and your IEEE AIEI paper?',
        answer:
          'PRISM (Offline AI research) has been accepted for conference presentation, and my Deep Reinforcement Learning work for game systems was presented at IEEE AIEI. Exact venue metadata, dates, and proceedings links are tracked in TODO_FIELDS rather than guessed.',
      },
      {
        index: 'Q.010',
        question: 'Why include EVA if that hackathon project did not work out?',
        answer:
          'EVA was my first hackathon attempt at office automation, and it failed because initial scope and assumptions did not match reality. Keeping that failure visible reflects how engineering judgment actually forms—through honest postmortems.',
      },
      {
        index: 'Q.011',
        question: 'How was Learning CRC Visually built without manual video editing?',
        answer:
          'The 3m 58s 1080p/30fps explainer for CRC-16-CCITT was authored completely in TypeScript using Remotion 4.0 for deterministic frame timelines, KaTeX for mathematical polynomial division steps, and local Kokoro-82M TTS for narration.',
      },
      {
        index: 'Q.012',
        question: 'How can founders, researchers, or peers get in touch?',
        answer:
          'You can write directly to ommd3076@gmail.com, inspect public repositories at github.com/ommd3076, or connect on LinkedIn at linkedin.com/in/om-m-doddamani.',
      },
    ],
  },

  projectsPage: {
    eyebrow: 'WORK INDEX · OMMD3076',
    heading: 'Public systems & case studies',
    summary:
      'Eight public repositories and initiatives across orbital optimization, finite automata, rule graphs, local-first cryptography, programmatic math video, and applied AI.',
  },

  caseStudies: [
    {
      slug: 'constellation-lab',
      entryNumber: '001',
      title: 'Constellation Lab',
      deck: 'LEO Earth-observation constellation scheduling with an independent feasibility verifier and explicit provenance tagging.',
      role: 'Author & Systems Architect',
      stack: ['TypeScript', 'Express', 'Vite', 'React', 'Three.js'],
      repoUrl: 'https://github.com/ommd3076/quantum-space-satellite-conjucture-optimization',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['constellation-lab'] ?? null,
      statusLabel: 'Public Repository',
      verificationNote:
        'Benchmark claims are scoped strictly to simulated orbital propagation and deterministic/realized verifier metrics inside the repository.',
      sections: [
        {
          heading: 'Problem & Operational Constraints',
          paragraphs: [
            'Low-Earth-orbit Earth-observation satellites operate under tight physical coupling: brief ground target windows, attitude slew transitions, eclipse intervals affecting solar generation, onboard storage caps, and downlink station passes.',
            'Comparing scheduling algorithms fairly requires separating solver heuristics from the physical check that certifies whether a proposed schedule actually obeys orbital and hardware constraints.',
          ],
        },
        {
          heading: 'Architecture & Independent Verifier',
          paragraphs: [
            'Constellation Lab pairs classical baselines (cp-sat, greedy, heuristic, rolling_horizon) and an adaptive SRA-RHR scheduler with a completely decoupled verification module in backend/src/validation/verifier.ts.',
            'Every configuration parameter carries an explicit provenance tag—VERIFIED_SOURCE, MODEL_ESTIMATE, SYNTHETIC_ASSUMPTION, MEASURED_EXPERIMENT, or UNVERIFIED—so reviewers never confuse physical constants with synthetic assumptions.',
          ],
          codeBlock: {
            filename: 'backend/src/validation/verifier.ts',
            language: 'typescript',
            code: `export function requiredTransitionTimeSec(
  prevLookVec: Vec3 | null,
  nextLookVec: Vec3 | null,
  slewRateDegPerSec: number,
  setupTimeSec: number,
): number {
  if (!prevLookVec || !nextLookVec) return setupTimeSec;
  const cosAngle = Math.max(-1, Math.min(1, dot(prevLookVec, nextLookVec)));
  const angleDeg = Math.acos(cosAngle) * CONSTANTS.RAD_TO_DEG;
  return setupTimeSec + angleDeg / Math.max(0.1, slewRateDegPerSec);
}`,
          },
        },
        {
          heading: 'Key Engineering Takeaways',
          paragraphs: [
            'Decoupling verification from optimization caught edge-case transition assumptions early and made cross-algorithm comparisons honest and reproducible.',
          ],
        },
      ],
    },
    {
      slug: 'costellar',
      entryNumber: '002',
      title: 'Costellar (AstroFA)',
      deck: 'Interactive celestial globe of 8,921 HYG stars paired with a complete NFA-to-minimized-DFA finite automata engine.',
      role: 'Author',
      stack: ['TypeScript', 'Three.js', 'WebGL', 'Theory of Computation'],
      repoUrl: 'https://github.com/ommd3076/AstroFA',
      liveUrl: TODO_FIELDS.liveDemoUrls.value.costellar ?? null,
      statusLabel: '74 / 74 Tests Passing',
      sections: [
        {
          heading: 'Connecting Automata Theory to Real Sky Data',
          paragraphs: [
            'Costellar turns formal finite-state automata from textbook diagrams into an inspectable instrument over real astronomical records: 8,921 stars from the HYG Star Database with visual magnitude V <= 6.5.',
          ],
        },
        {
          heading: 'Formal Pipeline',
          paragraphs: [
            'Pattern queries flow through explicit stages in src/automata/: ε-NFA representation, ε-closure computation, powerset construction in determinize.ts, partition-refinement minimization in minimize.ts, and deterministic simulation.',
          ],
          codeBlock: {
            filename: 'src/automata/determinize.ts',
            language: 'typescript',
            code: `/**
 * Converts an ε-NFA to an equivalent DFA using Subset (Powerset) Construction.
 * Preserves accepting pattern labels across all NFA states in each subset.
 */
export function nfaToDfa(nfa: NFA): DeterminizationResult {
  const steps: DeterminizationStep[] = [];
  const subsetKey = (subset: StateId[]) => [...subset].sort().join(',');
  // ...
}`,
          },
        },
      ],
    },
    {
      slug: 'rulecanvas',
      entryNumber: '003',
      title: 'RuleCanvas',
      deck: 'Visual SVG workbench by ENNORM for authoring, validating, testing, and replaying deterministic decision rules.',
      role: 'Author (by ENNORM)',
      stack: ['TypeScript', 'React', 'SVG', 'Rule Engine'],
      repoUrl: 'https://github.com/ommd3076/rulecanvas',
      liveUrl: TODO_FIELDS.liveDemoUrls.value.rulecanvas ?? null,
      statusLabel: 'Public Repository',
      verificationNote: 'External ENNORM organization URL is marked pending in TODO_FIELDS.cereneticsAndEnnormLinks.',
      sections: [
        {
          heading: 'Making Decision Logic Inspectable',
          paragraphs: [
            'RuleCanvas models decision logic with strict field types (string, number, boolean, date, enum), draggable SVG condition and AND/OR group nodes, and typed flow ports (next, true, false).',
            'Before publishing an immutable version, authors can run cycle/reachability validation, execute boundary-case test suites, and compare scenarios across revisions.',
          ],
          codeBlock: {
            filename: 'src/api.ts',
            language: 'typescript',
            code: `export interface RuleEdge {
  id: string;
  from: string;
  fromPort: 'next' | 'true' | 'false';
  to: string;
  toPort: 'in';
}`,
          },
        },
      ],
    },
    {
      slug: 'super-harness',
      entryNumber: '004',
      title: 'Super Harness',
      deck: 'Browser-local AI workbench pairing declarative clarification schemas, explicit permission gates, and 21 inspectable UI primitives.',
      role: 'Author',
      stack: ['TypeScript', 'React', 'Vite', 'Tailwind CSS v4'],
      repoUrl: 'https://github.com/ommd3076/Super-Harness',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['super-harness'] ?? null,
      statusLabel: 'Public Repository',
      sections: [
        {
          heading: 'Clarification vs. Permission Gates',
          paragraphs: [
            'Super Harness separates information-gathering questions from actions that alter workspace state. Conditional single-select, multi-select, and text trees gather constraints first, while high-impact steps require an explicit permission-gate confirmation.',
            'Its browser-local workbench supports conversations, study, project runs, research, and simulated voice sessions alongside deterministic offline fixture playback.',
          ],
          bullets: [
            'Clarification schemas: conditional single-select, multi-select, and text input groups that never mutate workspace state.',
            'Explicit permission gates: side-effecting steps pause behind an explicit confirmation boundary before execution.',
            'Reproducible offline playback: scripted fixture runs allow inspecting state transitions deterministically in the browser.',
          ],
        },
        {
          heading: 'Component Catalog & Declarative Runtime',
          paragraphs: [
            'The component catalog mounted at /dev/components isolates 21 UI primitives—including ApprovalCard, ChatComposer, and AgentScreen—built in TypeScript, React, Vite, and Tailwind CSS v4.',
          ],
          codeBlock: {
            filename: 'src/beautiful/components/primitives/ApprovalCard.tsx',
            language: 'typescript',
            code: `export type ApprovalQuestion = {
  q: string;
  type: 'radio' | 'check';
  options: string[];
};

export const DEFAULT_LABELS = {
  skip: 'Skip',
  continue: 'Continue',
  send: 'Send',
  customPlaceholder: 'Something else…',
  sentMessage: 'Answers sent',
};`,
          },
        },
      ],
    },
    {
      slug: 'meridian-folio',
      entryNumber: '005',
      title: 'Meridian Folio',
      deck: 'Editorial scrollytelling workspace with client-side Web Crypto AES-256-GCM encryption and Cloudflare Workers KV edge sync.',
      role: 'Author',
      stack: ['TypeScript', 'React 19', 'Tailwind CSS v4', 'Cloudflare Workers & KV', 'Web Crypto'],
      repoUrl: 'https://github.com/ommd3076/interactive-pdf',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['meridian-folio'] ?? null,
      statusLabel: 'Public Repository',
      sections: [
        {
          heading: 'Zero-Trust Edge Synchronization',
          paragraphs: [
            'MeridianEngine.ts encrypts local workspace records in the browser using PBKDF2-derived AES-256-GCM keys via the Web Crypto API before transmitting opaque encrypted envelopes to Cloudflare Workers KV.',
            'Role-based access permissions gate export and administrative actions inside the local runtime.',
          ],
        },
        {
          heading: 'Vault Storage & Worker Envelope',
          paragraphs: [
            'Encrypted snapshots, session metadata, and sync configuration are isolated under explicit storage keys in MeridianEngine.ts, while cloudflare/worker.ts exposes minimal GET and PUT handlers over MERIDIAN_KV without ever holding plaintext.',
          ],
          bullets: [
            'Editorial scrollytelling & data visualization built with React 19 and Tailwind CSS v4.',
            'Client-side RBAC enforcement before export or edge synchronization.',
            'PBKDF2 (100,000 SHA-256 iterations) key derivation feeding 256-bit AES-GCM encryption.',
          ],
          codeBlock: {
            filename: 'src/engine/crypto.ts',
            language: 'typescript',
            code: `export async function deriveAesGcmKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 100000, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}`,
          },
        },
      ],
    },
    {
      slug: 'arq',
      entryNumber: '006',
      title: 'arQ',
      deck: 'Local-first fleet logistics intelligence & dispatch command prototype built for the Quant-A-Maze 3.0 QML-01 challenge.',
      role: 'Author / Prototype Engineer',
      stack: ['TypeScript', 'React', 'Dispatch Planning'],
      repoUrl: 'https://github.com/ommd3076/nmit-frontend',
      liveUrl: TODO_FIELDS.liveDemoUrls.value.arq ?? null,
      statusLabel: 'Prototype · QML-01',
      verificationNote:
        'Repository README explicitly documents that quantum advantage, live-fleet deployment, calibrated risk, and QPU execution are NOT established.',
      sections: [
        {
          heading: 'Dispatch Command & Honest Solver Boundaries',
          paragraphs: [
            'arQ organizes fleet command views, map surfaces, dispatch planning, plan comparison, and solver evidence into a single local-first interface.',
            'Rather than overclaiming quantum speedup, the project explicitly states its prototype status and non-established QPU/quantum-advantage boundaries.',
          ],
        },
        {
          heading: 'Interface Modules & Verification Guardrails',
          paragraphs: [
            'Each view separates operational planning surfaces from solver attribution so reviewers can inspect proposed routes without mistaking prototype heuristics for production telemetry.',
          ],
          bullets: [
            'Command & map views for local-first fleet logistics workflows.',
            'Dispatch planning and side-by-side plan comparison views.',
            'Explicit solver-evidence guardrails: quantum advantage, live-fleet deployment, calibrated risk, and QPU execution are not established.',
          ],
        },
      ],
    },
    {
      slug: 'learning-crc-visually',
      entryNumber: '007',
      title: 'Learning CRC Visually',
      deck: 'Programmatic 3m 58s 1080p/30fps video explainer of CRC-16-CCITT built with Remotion 4.0, KaTeX, and Kokoro-82M TTS.',
      role: 'Author & Animator',
      stack: ['TypeScript', 'Remotion 4.0', 'KaTeX', 'Kokoro-82M TTS'],
      repoUrl: 'https://github.com/ommd3076/learning-crc-visually',
      liveUrl: TODO_FIELDS.liveDemoUrls.value['learning-crc-visually'] ?? null,
      statusLabel: 'v1.0.0 Released',
      sections: [
        {
          heading: 'Code-Driven Mathematical Storytelling',
          paragraphs: [
            'Built in TypeScript as a deterministic 1080p/30fps Remotion composition, Learning CRC Visually steps through XOR binary polynomial division for CRC-16-CCITT using KaTeX formulas synchronized with Kokoro-82M voice narration.',
          ],
        },
        {
          heading: 'Programmatic Composition Stack',
          paragraphs: [
            'Treating animation as TypeScript source code keeps frame timing, algebraic state transitions, and voice cues version-controlled and repeatable at release v1.0.0.',
          ],
          bullets: [
            'Remotion 4.0 deterministic 1080p/30fps timeline spanning 3m 58s.',
            'KaTeX mathematical typesetting for generator polynomials and XOR remainders.',
            'Local Kokoro-82M TTS narration pipeline synchronized to scene markers.',
          ],
        },
      ],
    },
    {
      slug: 'cerenetics',
      entryNumber: '008',
      title: 'Cerenetics',
      deck: 'Startup founded by Om M. Doddamani focused on intelligent, practical software solutions for real-world problems.',
      role: 'Founder',
      stack: ['TypeScript', 'Next.js', 'TanStack Start', 'Applied AI'],
      repoUrl: 'https://github.com/ommd3076/Cerenetics',
      liveUrl: TODO_FIELDS.cereneticsAndEnnormLinks.value.cereneticsUrl ?? null,
      statusLabel: 'Active Venture',
      verificationNote:
        'Public product URL and separation of personal vs. broader team deliverables remain flagged in TODO_FIELDS.cereneticsAndEnnormLinks.',
      sections: [
        {
          heading: 'Practical Applied AI Without Hype',
          paragraphs: [
            'Cerenetics translates software engineering discipline and hybrid AI exploration into focused tools for real-world operational problems.',
            'Public repositories Cerenetics and cerenetics-core reflect ongoing web and core module development.',
          ],
        },
        {
          heading: 'Active Stack & Attribution Boundaries',
          paragraphs: [
            'Engineering work spans Next.js web surfaces in the public Cerenetics and cerenetics-core repositories alongside TanStack Start, TypeScript, and Tailwind CSS v4 module prototypes.',
          ],
          bullets: [
            'Public repositories: ommd3076/Cerenetics and ommd3076/cerenetics-core (Next.js).',
            'Module prototyping with TanStack Start, TypeScript, and Tailwind CSS v4.',
            'External product URL and personal vs. team deliverable scope remain cleanly tracked in TODO_FIELDS.cereneticsAndEnnormLinks.',
          ],
        },
      ],
    },
  ],

  about: {
    eyebrow: 'PROFILE · OM M. DODDAMANI',
    title: 'Building verifiable instruments across AI and software systems.',
    deck: 'Third-year Computer Science & Engineering student at Vidyavardhaka College of Engineering (VVCE), Mysuru, and Founder at Cerenetics.',
    metadata: [
      { key: 'NAME', value: 'Om M. Doddamani' },
      { key: 'LOCATION', value: TODO_FIELDS.locationDisplay.value },
      { key: 'EDUCATION', value: '3rd Year CSE · VVCE, Mysuru' },
      { key: 'ROLE', value: 'Founder · Cerenetics' },
      { key: 'FOCUS', value: 'Hybrid AI · Quantum ML · Optimization · Systems' },
      { key: 'EMAIL', value: 'ommd3076@gmail.com' },
    ],
    sections: [
      {
        index: '001',
        heading: 'Education & Cerenetics',
        paragraphs: [
          'I am a third-year Computer Science and Engineering student at Vidyavardhaka College of Engineering (VVCE) in Mysuru, and Founder at Cerenetics—a startup focused on intelligent, practical software solutions for real-world problems.',
          'My technical work sits where artificial intelligence, deep tech, optimization, and dependable software engineering meet: hybrid AI architectures, quantum machine learning, formal models, and local-first productivity tools.',
          'Across domains, I care about building systems quickly, orienting fast in unfamiliar problem spaces, and keeping architectural claims anchored to verifiable code.',
        ],
      },
      {
        index: '002',
        heading: 'Instruments Expand Capability',
        paragraphs: [
          'My philosophy on engineering is simple: instruments expand capability. Isaac Newton developed fluxions to answer concrete questions about motion, while Gottfried Wilhelm Leibniz independently developed calculus and introduced the notation engineers still compute with today.',
          'Sharp instruments—whether mathematical notation, an independent orbital verifier, a finite-automata visualizer, or a typed decision graph—make previously intractable questions solvable. One advance creates footing for the next.',
          'I treat this as a builder’s working perspective rather than a grand claim, preferring fast orientation, practical next steps, and direct accountability over hype.',
        ],
      },
      {
        index: '003',
        heading: 'Research Notes (PRISM & IEEE AIEI)',
        paragraphs: [
          'Alongside open-source software, I have worked on two research tracks with explicit citation tracking so unconfirmed publication details are never guessed:',
        ],
        bullets: [
          'PRISM (Offline AI): Accepted for conference presentation. Formal venue name, dates, author order, and citation URL are marked pending verification in TODO_FIELDS.prismCitation.',
          'Deep Reinforcement Learning for Game Systems: Presented at IEEE AIEI. Exact paper title, year, and proceedings link are marked pending verification in TODO_FIELDS.ieeeAieiPaper.',
        ],
      },
      {
        index: '004',
        heading: 'Early Lessons (EVA) & Community Systems',
        paragraphs: [
          'Real judgment comes from trying, failing, learning, and owning architectural decisions. My first hackathon project—EVA, an office automation attempt—did not work as intended because initial scope and assumptions outran reality. Documenting that lesson openly shaped how I later built independent verifiers and explicit permission gates.',
          'Outside startup and research work, I have contributed plain HTML/CSS/JS system architecture and commerce workflow planning for a long-running Mysuru textile business (SOMU blueprint, kept high-level here without private repo disclosures) and built a 90-second 1920×1080 Remotion family film featuring custom Kannada (Nudi 08 k) typography.',
        ],
      },
    ],
  },

  roadmapPage: {
    eyebrow: 'ROADMAP · OMMD3076',
    heading: 'Systems shipped, active, and planned',
    summary:
      'Public engineering milestones and pending verification items tracked openly. Upvotes persist locally in your browser.',
    items: [
      {
        index: '001',
        column: 'shipped',
        category: 'OPTIMIZATION',
        title: 'Constellation Lab & Verifier',
        description: 'Shipped LEO scheduler benchmarks paired with an independent physical constraint verifier.',
        defaultVotes: 12,
        link: '/projects/constellation-lab',
      },
      {
        index: '002',
        column: 'shipped',
        category: 'AUTOMATA',
        title: 'Costellar (AstroFA)',
        description: 'Shipped 8,921-star explorer and NFA-to-minimized-DFA engine with 74/74 passing tests.',
        defaultVotes: 15,
        link: '/projects/costellar',
      },
      {
        index: '003',
        column: 'shipped',
        category: 'MATH VIDEO',
        title: 'Learning CRC Visually',
        description: 'Released v1.0.0 3m 58s 1080p/30fps CRC-16-CCITT explainer via Remotion and KaTeX.',
        defaultVotes: 9,
        link: '/projects/learning-crc-visually',
      },
      {
        index: '004',
        column: 'shipped',
        category: 'CRYPTO',
        title: 'Meridian Folio Vault',
        description: 'Completed client-side AES-256-GCM encryption and Cloudflare Workers KV sync.',
        defaultVotes: 8,
        link: '/projects/meridian-folio',
      },
      {
        index: '005',
        column: 'in_progress',
        category: 'STARTUP',
        title: 'Cerenetics Core Platform',
        description: 'Building applied AI modules and clarifying public product surface and links.',
        defaultVotes: 14,
        link: '/projects/cerenetics',
      },
      {
        index: '006',
        column: 'in_progress',
        category: 'LOGIC',
        title: 'RuleCanvas Test & Diff Flows',
        description: 'Refining boundary-case scenario replay and graph validation across revisions.',
        defaultVotes: 11,
        link: '/projects/rulecanvas',
      },
      {
        index: '007',
        column: 'in_progress',
        category: 'WORKBENCH',
        title: 'Super Harness Runtime',
        description: 'Expanding declarative clarification trees and permission-gated action runners.',
        defaultVotes: 10,
        link: '/projects/super-harness',
      },
      {
        index: '008',
        column: 'planned',
        category: 'RESEARCH',
        title: 'PRISM Citation & Artifact Link',
        description: 'Publish verified conference venue, author order, and proceedings link once confirmed.',
        defaultVotes: 7,
        link: '/about',
      },
      {
        index: '009',
        column: 'planned',
        category: 'RESEARCH',
        title: 'IEEE AIEI Proceedings Record',
        description: 'Attach final IEEE AIEI proceedings title, year, and verified DOI reference.',
        defaultVotes: 6,
        link: '/about',
      },
      {
        index: '010',
        column: 'planned',
        category: 'COMMUNITY',
        title: 'High-Level Commerce Blueprint Notes',
        description: 'Publish sanitized lessons from designing local-business operations workflows.',
        defaultVotes: 5,
        link: '/about',
      },
    ],
  },

  notFound: {
    code: '404',
    heading: 'Route not found in this instrument.',
    summary:
      'The requested path does not map to a published case study or portfolio view. Return to an indexed route below.',
    recoveryLinks: [
      { id: 'nf-home', label: 'Home', href: '/', isRoute: true },
      { id: 'nf-projects', label: 'Projects Index', href: '/projects', isRoute: true },
      { id: 'nf-about', label: 'About & Research', href: '/about', isRoute: true },
      { id: 'nf-roadmap', label: 'Roadmap', href: '/roadmap', isRoute: true },
    ],
  },
};
