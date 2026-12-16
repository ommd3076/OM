import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { LANDING } from '../home/landingContent';

export const EXCLUDED_SLUGS = ['cerenetics'] as const;

export const GRID_SLUGS = [
  'constellation-lab',
  'costellar',
  'rulecanvas',
  'super-harness',
  'meridian-folio',
  'arq',
  'learning-crc-visually',
] as const;

export function filterOf(categoryTag: string): string {
  return categoryTag.split('·')[0]?.trim() ?? '';
}

export function plain(s: string): string {
  return s.replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim();
}

const BANNED_PARAGRAPH_RE =
  /PRISM|IEEE|AIEI|ICIDTSM|Cerenetics|ENNORM|CSE|Founder|Computer Science/i;

export function visibleParagraphs(paragraphs: readonly string[]): string[] {
  return paragraphs.filter((p) => !BANNED_PARAGRAPH_RE.test(p));
}

export interface ShowcaseCardData {
  readonly slug: string;
  readonly entryNumber: string;
  readonly title: string;
  readonly subtitle: string;
  readonly categoryTag: string;
  readonly filter: string;
  readonly stack: readonly string[];
  readonly repoUrl: string | null;
}

export function getShowcaseCard(slug: string): ShowcaseCardData | null {
  if ((EXCLUDED_SLUGS as readonly string[]).includes(slug)) return null;
  const item = PORTFOLIO_DATA.showcaseProjects.find((p) => p.slug === slug);
  if (!item) return null;
  return {
    slug: item.slug,
    entryNumber: item.entryNumber,
    title: item.title,
    subtitle: plain(item.subtitle),
    categoryTag: plain(item.categoryTag),
    filter: filterOf(item.categoryTag),
    stack: item.stack,
    repoUrl: item.repoUrl,
  };
}

export interface CaseStudySectionData {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface CaseStudyData {
  readonly slug: string;
  readonly eyebrow: string;
  readonly title: string;
  readonly deck: string;
  readonly role: string;
  readonly stack: string;
  readonly repoUrl: string | null;
  readonly sections: readonly CaseStudySectionData[];
}

export function getCaseStudy(slug: string): CaseStudyData | null {
  if ((EXCLUDED_SLUGS as readonly string[]).includes(slug)) return null;
  const study = PORTFOLIO_DATA.caseStudies.find((c) => c.slug === slug);
  if (!study) return null;
  return {
    slug: study.slug,
    eyebrow: `${study.entryNumber}, ${study.statusLabel}`,
    title: study.title,
    deck: plain(study.deck),
    role: plain(study.role),
    stack: study.stack.join(', '),
    repoUrl: study.repoUrl,
    sections: study.sections.map((sec) => ({
      heading: sec.heading,
      paragraphs: visibleParagraphs(sec.paragraphs),
      bullets: sec.bullets,
    })),
  };
}

export const PAGES = {
  work: {
    eyebrow: 'Selected work', // Plan section 3 (owner-approved label)
    heading: LANDING.work.heading, // home/landingContent.ts
    lead: plain(PORTFOLIO_DATA.projectsPage.summary), // portfolio.ts line 1476
    featuredLabel: LANDING.featured.heading, // home/landingContent.ts
    featuredSlug: LANDING.featured.plate, // home/landingContent.ts
    storyHeading: LANDING.story.heading, // home/landingContent.ts
    storyChapters: LANDING.story.chapters, // home/landingContent.ts
  },
  projects: {
    eyebrow: 'Projects', // Label
    heading: PORTFOLIO_DATA.projectsPage.heading, // portfolio.ts line 1475
    description: plain(PORTFOLIO_DATA.projectsPage.summary), // portfolio.ts line 1476
    emptyFilter: 'Nothing matches this filter.', // Non-source empty state
  },
  filterLabel: 'Filter projects', // Non-source label
  filterAll: 'All', // Label
  detail: {
    notFound: 'Not found', // main/copy.ts routes.notFound.heading
    allProjects: LANDING.work.link, // home/landingContent.ts
    allProjectsHref: LANDING.work.linkHref, // '/work'
    repo: LANDING.footer.links[0].label, // 'GitHub'
  },
  about: {
    eyebrow: 'Profile', // Label
    title: PORTFOLIO_DATA.about.title, // portfolio.ts line 1799
    bio: LANDING.hero.line2, // home/landingContent.ts
    pill: LANDING.work.link, // 'All projects'
    pillHref: LANDING.work.linkHref, // '/work'
    cards: [
      {
        title: LANDING.now.cards[0].title, // 'Studying'
        body: 'Third-year ISE student at VVCE, Mysuru', // portfolio.ts line 419 with ISE
      },
      {
        title: LANDING.now.cards[2].title, // 'Based in'
        body: LANDING.now.cards[2].body, // 'Mysuru, India'
      },
    ],
    narrative: PORTFOLIO_DATA.about.sections
      .filter((sec) => sec.index === '002' || sec.index === '004')
      .map((sec) => ({
        index: sec.index,
        heading: sec.heading,
        paragraphs: visibleParagraphs(sec.paragraphs),
      })),
    toolsAriaLabel: LANDING.tools.ariaLabel, // home/landingContent.ts
    tools: LANDING.tools.cells, // home/landingContent.ts
    description: PORTFOLIO_DATA.about.title, // portfolio.ts line 1799
  },
} as const;
