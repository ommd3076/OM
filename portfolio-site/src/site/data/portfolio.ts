import { PORTFOLIO_DATA } from "../../data/portfolio";
// ============================================================================
// Portfolio data in AMOGHA's shape, filled with Om's facts.
// ============================================================================

export type ShowcaseVisualType =
  | "quorum-kv"
  | "tensor-graph"
  | "lattice-sync"
  | "kestrel-trace"
  | "aether-dsp"
  | "riscv-pipeline"
  | "chronicle-ast"
  | "shard-router";

export interface ProjectBenchmark {
  metric: string;
  baseline: string;
  achieved: string;
  delta: string;
}

export interface PortfolioProject {
  slug: string;
  title: string;
  category: string;
  org: string;
  year: string;
  displayUrl: string;
  href: string;
  visualType: ShowcaseVisualType;
  overview: string[];
  architecture: string[];
  benchmarks: ProjectBenchmark[];
  stack: string[];
}

export interface ExperienceRow {
  id: string;
  rolePrefix: string;
  organization: string;
  location: string;
  period: string;
  monogram: string;
  accentBg: string;
  accentFg: string;
}

export interface EndorsementItem {
  id: string;
  name: string;
  role: string;
  initials: string;
  paragraphs: string[];
  date: string;
}

export interface DeskBook {
  title: string;
  short: string;
  spineColor: string;
  textColor: string;
}

export interface EngineeringNote {
  slug: string;
  index: string;
  title: string;
  topic: string;
  date: string;
  readTime: string;
  excerpt: string;
  body: string[];
}

export interface FooterLink {
  label: string;
  href: string;
  external: boolean;
}

export interface HeroCard {
  label: string;
  image?: string;
}

export interface ProfileData {
  name: string;
  rolePrefix: string;
  currentlyPrefix: string;
  currentOrg: string;
  location: string;
  timezoneLabel: string;
  availabilityNote: string;
  email: string;
  github: string;
  linkedin: string;
  studying: string;
  languages: string[];
  tools: string[];
  lookingFor: string;
  avatarSrc: string;
  copyright: string;
  bioGreeting: string;
  bioParagraphs: string[];
  footerLinks: FooterLink[];
}

// ----------------------------------------------------------------------------
// Om's facts. Every value comes from src/data/portfolio.ts (the owner's data).
// ----------------------------------------------------------------------------
const OM = PORTFOLIO_DATA.identity;

export const profile: ProfileData = {
  name: OM.fullName,
  rolePrefix: "Third-year ISE student",
  currentlyPrefix: "",
  currentOrg: "Cerenetics",
  location: "Mysuru, India",
  timezoneLabel: "IST",
  availabilityNote: "",
  email: OM.email,
  github: OM.githubUrl,
  linkedin: OM.linkedinUrl,
  studying: OM.education,
  languages: ["TypeScript", "React 19", "Tailwind CSS v4"],
  tools: ["Three.js", "Vite", "Remotion 4.0"],
  lookingFor: "",
  avatarSrc: "",
  copyright: "© 2026 Om M Doddamani, Mysuru, India",
  bioGreeting: "",
  bioParagraphs: [PORTFOLIO_DATA.showcaseIntro.summary],
  footerLinks: [
    { label: "GitHub", href: OM.githubUrl, external: true },
    { label: "LinkedIn", href: OM.linkedinUrl, external: true },
    { label: "Email", href: `mailto:${OM.email}`, external: true },
  ],
};

// The five projects shown on Home (hero cards and the marquee), in AMOGHA's slot order.
export const HOME_SLUGS = ["constellation-lab", "costellar", "rulecanvas", "super-harness", "meridian-folio"] as const;

// ----------------------------------------------------------------------------
// 2. PORTFOLIO PROJECTS
// ----------------------------------------------------------------------------
const SHOWN = PORTFOLIO_DATA.showcaseProjects.filter((p) => p.slug !== "cerenetics");

export const projects: PortfolioProject[] = SHOWN.map((p) => {
  const study = PORTFOLIO_DATA.caseStudies.find((c) => c.slug === p.slug);
  const sections = study?.sections ?? [];
  return {
    slug: p.slug,
    title: p.title,
    category: p.categoryTag.split("·")[0]?.trim() ?? "",
    org: "",
    year: "",
    displayUrl: p.repoUrl ? p.repoUrl.replace(/^https?:\/\//, "") : "",
    href: p.repoUrl ?? "",
    visualType: "quorum-kv",
    overview: sections[0]?.paragraphs.slice() ?? [p.previewSummary],
    architecture: sections[1]?.paragraphs.slice() ?? [],
    benchmarks: [],
    stack: p.stack.slice(),
  };
});

const byTitle = (slug: string) => projects.find((p) => p.slug === slug)?.title ?? slug;

// Hero cards in AMOGHA's order: k = -2, -1, 0, +1, +2 (Project 4, 2, 1, 3, 5).
export const heroCards: HeroCard[] = [
  { label: byTitle(HOME_SLUGS[3]) },
  { label: byTitle(HOME_SLUGS[1]) },
  { label: byTitle(HOME_SLUGS[0]) },
  { label: byTitle(HOME_SLUGS[2]) },
  { label: byTitle(HOME_SLUGS[4]) },
];

// ----------------------------------------------------------------------------
// 3. ABOUT ME PAGE DATA
// ----------------------------------------------------------------------------
export const experienceRows: ExperienceRow[] = [];

export const deskBooks: DeskBook[] = [];

export const endorsements: EndorsementItem[] = [];

// ----------------------------------------------------------------------------
// 4. ENGINEERING NOTES
// ----------------------------------------------------------------------------
export const notes: EngineeringNote[] = [];
