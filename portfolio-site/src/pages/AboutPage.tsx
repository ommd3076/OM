import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { AboutPortrait } from '../components/about/AboutPortrait';
import { MenuPill } from '../components/menu/MenuPill';
import { PORTFOLIO_DATA, type NavItem, type ShowcaseProject } from '../data/portfolio';
import '../styles/about.css';

const BUILDING_SLUGS = [
  'constellation-lab',
  'costellar',
  'rulecanvas',
  'super-harness',
  'meridian-folio',
  'arq',
  'learning-crc-visually',
  'cerenetics',
] as const;

const CONTACT_ORDER = ['p-linkedin', 'p-github', 'p-email'] as const;

type ChapterKey =
  | 'now'
  | 'research'
  | 'building'
  | 'how-i-work'
  | 'beyond-code'
  | 'elsewhere';

const BELOW_FOLD_CHAPTERS: readonly ChapterKey[] = [
  'research',
  'building',
  'how-i-work',
  'beyond-code',
  'elsewhere',
];

function checkReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.getAttribute('data-motion') === 'reduce'
  );
}

function ChapterLabel({ children }: { readonly children: string }) {
  return (
    <h2
      className="m-0 flex items-center font-normal uppercase"
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        lineHeight: 1.25,
        letterSpacing: '0.08em',
        color: 'rgba(240, 237, 232, 0.55)',
      }}
    >
      <span
        aria-hidden="true"
        className="mr-8 inline-block size-[2px] shrink-0 bg-[#ffffff]"
      />
      <span>{children}</span>
    </h2>
  );
}

const BODY_STYLE: CSSProperties = {
  fontFamily: 'var(--font-serif)',
  fontSize: '18px',
  lineHeight: '29px',
};

const SUBTITLE_STYLE: CSSProperties = {
  fontFamily: 'var(--font-serif)',
  fontSize: '15px',
  lineHeight: '24px',
  color: 'rgba(240, 237, 232, 0.6)',
};

export function AboutPage() {
  const { identity, showcaseProjects } = PORTFOLIO_DATA;
  const [reducedMotion, setReducedMotion] = useState<boolean>(checkReducedMotion);

  // Default all chapters visible so content never stays hidden if observer fails
  const [chapterFade, setChapterFade] = useState<
    Record<ChapterKey, 'visible' | 'hidden'>
  >({
    now: 'visible',
    research: 'visible',
    building: 'visible',
    'how-i-work': 'visible',
    'beyond-code': 'visible',
    elsewhere: 'visible',
  });

  const chapterRefs = useRef<Partial<Record<ChapterKey, HTMLElement | null>>>({});

  const orderedProjects = useMemo<readonly ShowcaseProject[]>(() => {
    const bySlug = new Map(showcaseProjects.map((p) => [p.slug, p]));
    return BUILDING_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (p): p is ShowcaseProject => Boolean(p),
    );
  }, [showcaseProjects]);

  const contactLinks = useMemo<readonly NavItem[]>(() => {
    const byId = new Map(identity.footerProfileLinks.map((l) => [l.id, l]));
    return CONTACT_ORDER.map((id) => byId.get(id)).filter(
      (l): l is NavItem => Boolean(l),
    );
  }, [identity.footerProfileLinks]);

  useEffect(() => {
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.documentElement.style.backgroundColor = '#000000';
    document.body.style.backgroundColor = '#000000';

    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setReducedMotion(checkReducedMotion());
    };
    sync();
    media.addEventListener('change', sync);
    const attrObserver = new MutationObserver(sync);
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });
    return () => {
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
      media.removeEventListener('change', sync);
      attrObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setChapterFade({
        now: 'visible',
        research: 'visible',
        building: 'visible',
        'how-i-work': 'visible',
        'beyond-code': 'visible',
        elsewhere: 'visible',
      });
      return;
    }

    try {
      const toHide: ChapterKey[] = [];
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const key = entry.target.getAttribute('data-chapter') as ChapterKey | null;
              if (key) {
                setChapterFade((prev) =>
                  prev[key] === 'visible' ? prev : { ...prev, [key]: 'visible' },
                );
              }
              observer.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.08 },
      );

      for (const key of BELOW_FOLD_CHAPTERS) {
        const el = chapterRefs.current[key];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top >= window.innerHeight * 0.92) {
          toHide.push(key);
          observer.observe(el);
        }
      }

      if (toHide.length > 0) {
        setChapterFade((prev) => {
          const next = { ...prev };
          for (const key of toHide) {
            next[key] = 'hidden';
          }
          return next;
        });
      }

      return () => observer.disconnect();
    } catch {
      setChapterFade({
        now: 'visible',
        research: 'visible',
        building: 'visible',
        'how-i-work': 'visible',
        'beyond-code': 'visible',
        elsewhere: 'visible',
      });
    }
  }, [reducedMotion]);

  return (
    <div
      className="quiet-about min-h-svh bg-[#000000] pt-[max(10vh,56px)] pb-128 text-[#F0EDE8]"
      data-animate={reducedMotion ? 'false' : 'true'}
    >
      <main className="mx-auto w-[480px] max-w-[calc(100%-48px)] text-left">
        <AboutPortrait
          reducedMotion={reducedMotion}
          className="quiet-enter"
          style={{ ['--enter-delay' as string]: '0ms' }}
        />

        <h1
          className="quiet-enter mt-32 mb-0 font-normal italic text-[#F0EDE8]"
          style={{
            fontFamily: "'Instrument Serif', Georgia, serif",
            fontSize: '24px',
            lineHeight: '29px',
            ['--enter-delay' as string]: '80ms',
          }}
        >
          Om M Doddamani
        </h1>

        <p
          className="quiet-enter mt-32 mb-0 font-normal text-[#F0EDE8]"
          style={{
            ...BODY_STYLE,
            ['--enter-delay' as string]: '160ms',
          }}
        >
          Third-year Information Science &amp; Engineering student at Vidyavardhaka
          College of Engineering (VVCE), Mysuru, and Founder at Cerenetics.
        </p>

        {/* Chapter 1: NOW */}
        <section
          ref={(el) => {
            chapterRefs.current.now = el;
          }}
          data-chapter="now"
          className="quiet-enter mt-64"
          style={{ ['--enter-delay' as string]: '240ms' }}
        >
          <ChapterLabel>NOW</ChapterLabel>
          <div className="mt-16 flex flex-col gap-20">
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              I am the founder of Cerenetics, where I work on software for the
              systems behind real world organisations.
            </p>
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              I am still early in the work. I am studying computer science while
              building, researching and learning what it takes to turn a useful
              technical idea into something that can operate in the real world.
            </p>
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              Hybrid AI · Quantum ML · Optimization · Systems
            </p>
          </div>
        </section>

        {/* Chapter 2: RESEARCH */}
        <section
          ref={(el) => {
            chapterRefs.current.research = el;
          }}
          data-chapter="research"
          data-fade={chapterFade.research}
          className="quiet-chapter mt-64"
        >
          <ChapterLabel>RESEARCH</ChapterLabel>
          <div className="mt-16 flex flex-col gap-20">
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              Alongside open-source software, I have worked on two research
              tracks:
            </p>
            <ul
              className="m-0 flex list-none flex-col gap-12 p-0 font-normal text-[#F0EDE8]"
              style={BODY_STYLE}
            >
              <li>
                Offline conversational AI, presented at ICIDTSM 2026 (IIT Madras).
              </li>
              <li>
                Deep reinforcement learning for game AI, presented at IEEE AIEI
                2026.
              </li>
            </ul>
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              A few papers are under review. One is accepted at Elsevier and not
              yet published.
            </p>
          </div>
        </section>

        {/* Chapter 3: BUILDING */}
        <section
          ref={(el) => {
            chapterRefs.current.building = el;
          }}
          data-chapter="building"
          data-fade={chapterFade.building}
          className="quiet-chapter mt-64"
        >
          <ChapterLabel>BUILDING</ChapterLabel>
          <ol className="mt-16 mb-0 flex list-none flex-col gap-20 p-0">
            {orderedProjects.map((project) => (
              <li key={project.slug}>
                <Link
                  to={`/projects/${project.slug}`}
                  className="quiet-link block no-underline"
                >
                  <span
                    className="quiet-link-line font-normal text-[#F0EDE8]"
                    style={BODY_STYLE}
                  >
                    {project.title}
                  </span>
                  <span className="block font-normal" style={SUBTITLE_STYLE}>
                    {project.subtitle}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        {/* Chapter 4: HOW I WORK */}
        <section
          ref={(el) => {
            chapterRefs.current['how-i-work'] = el;
          }}
          data-chapter="how-i-work"
          data-fade={chapterFade['how-i-work']}
          className="quiet-chapter mt-64"
        >
          <ChapterLabel>HOW I WORK</ChapterLabel>
          <div className="mt-16 flex flex-col gap-20">
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              My philosophy on engineering is simple: instruments expand
              capability. Isaac Newton developed fluxions to answer concrete
              questions about motion, while Gottfried Wilhelm Leibniz
              independently developed calculus and introduced the notation
              engineers still compute with today.
            </p>
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              My first hackathon project, EVA, an office automation attempt, did
              not work as intended because initial scope and assumptions outran
              reality. Documenting that lesson openly shaped how I later built
              independent verifiers and explicit permission gates.
            </p>
          </div>
        </section>

        {/* Chapter 5: BEYOND CODE */}
        <section
          ref={(el) => {
            chapterRefs.current['beyond-code'] = el;
          }}
          data-chapter="beyond-code"
          data-fade={chapterFade['beyond-code']}
          className="quiet-chapter mt-64"
        >
          <ChapterLabel>BEYOND CODE</ChapterLabel>
          <div className="mt-16 flex flex-col gap-20">
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              I have contributed plain HTML/CSS/JS system architecture and
              commerce workflow planning for a long-running Mysuru textile
              business.
            </p>
            <p className="m-0 font-normal text-[#F0EDE8]" style={BODY_STYLE}>
              I built a 90-second 1920×1080 Remotion family film featuring custom
              Kannada (Nudi 08 k) typography.
            </p>
          </div>
        </section>

        {/* Chapter 6: ELSEWHERE */}
        <section
          ref={(el) => {
            chapterRefs.current.elsewhere = el;
          }}
          data-chapter="elsewhere"
          data-fade={chapterFade.elsewhere}
          className="quiet-chapter mt-64"
        >
          <ChapterLabel>ELSEWHERE</ChapterLabel>
          <ul className="mt-16 mb-0 flex list-none flex-wrap gap-x-24 gap-y-8 p-0">
            {contactLinks.map((link) => {
              const isMailto = link.href.startsWith('mailto:');
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target={isMailto ? undefined : '_blank'}
                    rel={isMailto ? undefined : 'noopener noreferrer'}
                    className="quiet-link inline-block no-underline"
                  >
                    <span
                      className="quiet-link-line font-normal text-[#F0EDE8]"
                      style={BODY_STYLE}
                    >
                      {link.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      <MenuPill withBackdrop className="mt-160" />
    </div>
  );
}
