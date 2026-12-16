
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import SpiralClock from "../refs/SpiralClock";
import CapsuleStack from "../refs/CapsuleStack";
import PillCarousel from "../refs/PillCarousel";
import { PORTFOLIO_DATA } from "../../data/portfolio";
import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { heroCards, profile, projects } from "../data/portfolio";

gsap.registerPlugin(ScrollTrigger);

function cubicBezierEase(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleDX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) break;
      const dx = sampleDX(t);
      if (Math.abs(dx) < 1e-6) break;
      t -= err / dx;
    }
    return sampleY(Math.min(1, Math.max(0, t)));
  };
}

const EASE_EXPO_OUT = cubicBezierEase(0.16, 1, 0.3, 1);

interface StorySegment {
  words: string[];
  mark?: boolean;
}

interface StoryChapter {
  num: string;
  title: string;
  fullText: string;
  segments: StorySegment[];
  panel: "paper" | "code" | "done";
}

// Split a sentence into plain and marked runs (AMOGHA's word-by-word ink reveal).
function chapter(num: string, title: string, fullText: string, marks: string[], panel: StoryChapter["panel"]): StoryChapter {
  const segments: StorySegment[] = [];
  let rest = fullText;
  for (const m of marks) {
    const i = rest.indexOf(m);
    if (i < 0) continue;
    const before = rest.slice(0, i).trim();
    if (before) segments.push({ words: before.split(/\s+/) });
    segments.push({ words: m.split(/\s+/), mark: true });
    rest = rest.slice(i + m.length);
  }
  if (rest.trim()) segments.push({ words: rest.trim().split(/\s+/) });
  return { num, title, fullText, segments, panel };
}

// Om's Constellation Lab case study, word for word (src/data/portfolio.ts, caseStudies).
const STORY_CHAPTERS: StoryChapter[] = [
  chapter(
    "01",
    "Problem & Operational Constraints",
    "Comparing scheduling algorithms fairly requires separating solver heuristics from the physical check that certifies whether a proposed schedule actually obeys orbital and hardware constraints.",
    ["separating solver heuristics", "physical check"],
    "paper",
  ),
  chapter(
    "02",
    "Architecture & Independent Verifier",
    "Every configuration parameter carries an explicit provenance tag—VERIFIED_SOURCE, MODEL_ESTIMATE, SYNTHETIC_ASSUMPTION, MEASURED_EXPERIMENT, or UNVERIFIED—so reviewers never confuse physical constants with synthetic assumptions.",
    ["explicit provenance tag", "synthetic assumptions."],
    "code",
  ),
  chapter(
    "03",
    "Key Engineering Takeaways",
    "Decoupling verification from optimization caught edge-case transition assumptions early and made cross-algorithm comparisons honest and reproducible.",
    ["Decoupling verification", "honest and reproducible."],
    "done",
  ),
];

const CODE_BAR_WIDTHS = [
  "52%",
  "78%",
  "44%",
  "68%",
  "34%",
  "80%",
  "58%",
  "40%",
  "64%",
] as const;

const ABOUT_CARDS = [
  {
    title: "Education",
    mediaLabel: "",
    body: "Third-year ISE student at VVCE, Mysuru.",
  },
  {
    title: "Papers",
    mediaLabel: "",
    body: "A few papers are under review. One is accepted at Elsevier and not yet published.",
  },
  {
    title: "Cerenetics",
    mediaLabel: "",
    body: "Founder at Cerenetics.",
  },
] as const;


type GlowMode = "none" | "reduced" | "pointer" | "drift";

export default function HomePage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const giantNameRef = useRef<HTMLParagraphElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const [glowMode, setGlowMode] = useState<GlowMode>("none");

  const marqueeCards = useMemo(() => {
    if (heroCards.length >= 5) {
      return [
        heroCards[2],
        heroCards[1],
        heroCards[3],
        heroCards[0],
        heroCards[4],
      ];
    }
    return heroCards;
  }, []);

  // Main GSAP scroll scenes (Hero sticky wave + Story sticky chapters + Footer giant name entrance)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let disposed = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const giantClip = root.querySelector<HTMLElement>("[data-giant-clip]");
        const giantName = root.querySelector<HTMLElement>("[data-giant-name]");

        if (giantClip && giantName) {
          gsap.fromTo(
            giantName,
            { yPercent: 40 },
            {
              yPercent: 0,
              duration: 0.85,
              ease: EASE_EXPO_OUT,
              clearProps: "willChange",
              onStart: () => {
                giantName.style.willChange = "transform";
              },
              onComplete: () => {
                giantName.style.willChange = "auto";
              },
              scrollTrigger: {
                trigger: giantClip,
                start: "top 92%",
                once: true,
              },
            }
          );
        }
      });

      mm.add(
        "(min-width: 900px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)",
        () => {
          // Section 0: Hero scroll scene
          const heroScene = root.querySelector<HTMLElement>("[data-hero-scene]");
          const heroText = root.querySelector<HTMLElement>("[data-hero-text]");
          const tracks = gsap.utils.toArray<HTMLElement>(
            "[data-hero-card-track]",
            root
          );
          const featuredWindow = root.querySelector<HTMLElement>(
            "[data-featured-window]"
          );

          if (heroScene) {
            heroScene.classList.add("hero-scene-active");

            const heroTl = gsap.timeline({
              scrollTrigger: {
                trigger: heroScene,
                start: "top 52px",
                end: "bottom bottom",
                scrub: 1.2,
                invalidateOnRefresh: true,
                onToggle: (self) => {
                  const wc = self.isActive ? "transform" : "auto";
                  if (heroText) {
                    heroText.style.willChange = self.isActive
                      ? "transform, opacity"
                      : "auto";
                  }
                  tracks.forEach((tr) => {
                    tr.style.willChange = wc;
                  });
                  if (featuredWindow) {
                    featuredWindow.style.willChange = wc;
                  }
                },
              },
            });

            // Owner's order (2026-12-16): all five cards rise fully into view, hold,
            // spread apart and leave, then the window rises small and expands, hold.
            const canvas = root.querySelector<HTMLElement>(".hero-canvas");
            const lift = () => {
              if (!canvas) return 0;
              const lowest = Math.max(
                ...tracks.map((t) => t.offsetTop + t.offsetHeight)
              );
              return Math.max(0, lowest - (canvas.clientHeight - 32));
            };

            if (heroText) {
              heroTl.fromTo(
                heroText,
                { opacity: 1, y: 0 },
                { opacity: 0, y: -40, duration: 0.4, ease: "none" },
                0
              );
            }

            tracks.forEach((track) => {
              const k = Number(track.dataset.heroCardTrack || "0");
              const dist = Math.abs(k);

              // 1. rise until every card is fully visible
              heroTl.fromTo(
                track,
                { y: 0 },
                { y: () => -lift(), duration: 0.55, ease: "power1.inOut" },
                0
              );

              // 2. hold (0.55 to 0.8), 3. spread apart
              heroTl.fromTo(
                track,
                { x: 0, rotation: 0 },
                {
                  x: () => k * 0.16 * window.innerWidth,
                  rotation: k * 5,
                  duration: 0.55,
                  ease: "power2.inOut",
                },
                0.8
              );

              // 4. drop out, outer cards first
              heroTl.to(
                track,
                {
                  y: () => window.innerHeight + 80,
                  duration: 0.5,
                  ease: "power2.in",
                },
                1.05 + (2 - dist) * 0.08
              );
            });

            if (featuredWindow) {
              // 5. window rises small, then expands to full size
              heroTl.fromTo(
                featuredWindow,
                { y: () => window.innerHeight * 0.9, scale: 0.55, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" },
                1.45
              );
              heroTl.to(
                featuredWindow,
                { scale: 1, duration: 0.5, ease: "power2.inOut" },
                1.8
              );
              // 6. hold the open window before the next section
              heroTl.to({}, { duration: 0.35 }, 2.3);
            }
          }

          // Section 9: Story sticky scroll chapters
          const storyEl = root.querySelector<HTMLElement>("[data-story]");
          const storyChapters = gsap.utils.toArray<HTMLElement>(
            "[data-story-chapter]",
            root
          );
          const storyPanels = gsap.utils.toArray<HTMLElement>(
            "[data-story-panel]",
            root
          );
          const storyNodes = gsap.utils.toArray<HTMLElement>(
            "[data-story-node]",
            root
          );

          const chapterWords = storyChapters.map((ch) =>
            gsap.utils.toArray<HTMLElement>("[data-story-word]", ch)
          );
          const chapterMarks = storyChapters.map((ch) =>
            gsap.utils
              .toArray<HTMLElement>("[data-story-mark]", ch)
              .map((markEl) => ({
                markEl,
                lastWordIndex: Number(markEl.dataset.lastWordIndex ?? "-1"),
              }))
          );

          const applyStoryProgress = (p: number) => {
            const activeIdx = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;

            storyChapters.forEach((ch, idx) => {
              ch.setAttribute("data-active", idx === activeIdx ? "true" : "false");
            });
            storyPanels.forEach((panel, idx) => {
              panel.setAttribute(
                "data-active",
                idx === activeIdx ? "true" : "false"
              );
            });
            storyNodes.forEach((node, idx) => {
              node.setAttribute(
                "data-active",
                idx === activeIdx ? "true" : "false"
              );
            });

            storyChapters.forEach((_, cIdx) => {
              const cStart = cIdx === 0 ? 0 : cIdx === 1 ? 0.33 : 0.66;
              const cEnd = cIdx === 0 ? 0.33 : cIdx === 1 ? 0.66 : 1.0;
              let lp = 0;
              if (cIdx < activeIdx) {
                lp = 1;
              } else if (cIdx === activeIdx) {
                lp = Math.max(0, Math.min(1, (p - cStart) / (cEnd - cStart)));
              }

              const words = chapterWords[cIdx];
              const total = words.length || 1;
              const wordProgresses: number[] = [];

              words.forEach((wordEl, wIdx) => {
                const wStart = (wIdx / total) * 0.78;
                const wEnd = wStart + 0.14;
                const wProg = Math.max(
                  0,
                  Math.min(1, (lp - wStart) / (wEnd - wStart))
                );
                wordProgresses.push(wProg);
                wordEl.style.setProperty(
                  "--w-op",
                  (0.32 + 0.68 * wProg).toFixed(3)
                );
              });

              chapterMarks[cIdx].forEach(({ markEl, lastWordIndex }) => {
                const isLit =
                  lastWordIndex >= 0 &&
                  (wordProgresses[lastWordIndex] ?? 0) >= 0.99;
                if (isLit) {
                  markEl.setAttribute("data-lit", "true");
                } else {
                  markEl.removeAttribute("data-lit");
                }
              });
            });
          };

          if (storyEl && storyChapters.length === 3) {
            storyEl.classList.add("story-motion");
            applyStoryProgress(0);

            const storyState = { p: 0 };
            gsap.to(storyState, {
              p: 1,
              ease: "none",
              scrollTrigger: {
                trigger: storyEl,
                start: "top 52px",
                end: "bottom bottom",
                scrub: 1,
                invalidateOnRefresh: true,
                onUpdate: () => applyStoryProgress(storyState.p),
              },
              onUpdate: () => applyStoryProgress(storyState.p),
            });
          }

          return () => {
            heroScene?.classList.remove("hero-scene-active");
            if (heroText) heroText.style.willChange = "auto";
            tracks.forEach((tr) => {
              tr.style.willChange = "auto";
            });
            if (featuredWindow) featuredWindow.style.willChange = "auto";

            storyEl?.classList.remove("story-motion");
            storyChapters.forEach((ch) => ch.removeAttribute("data-active"));
            storyPanels.forEach((p) => p.removeAttribute("data-active"));
            storyNodes.forEach((n) => n.removeAttribute("data-active"));
            chapterWords.forEach((words) => {
              words.forEach((w) => w.style.removeProperty("--w-op"));
            });
            chapterMarks.forEach((marks) => {
              marks.forEach(({ markEl }) => markEl.removeAttribute("data-lit"));
            });
          };
        }
      );
    }, rootRef);

    ScrollTrigger.refresh();

    const routeRevealTimer = window.setTimeout(() => {
      if (!disposed) {
        ScrollTrigger.refresh();
      }
    }, 380);

    const handleResize = () => {
      if (!disposed) {
        ScrollTrigger.refresh();
      }
    };

    window.addEventListener("resize", handleResize);

    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed) {
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      disposed = true;
      window.clearTimeout(routeRevealTimer);
      window.removeEventListener("resize", handleResize);
      ctx.revert();
    };
  }, []);

  // Section 2: Projects Marquee (Web Animations API + scroll velocity boost + offscreen pause)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMq.matches) return;

    const workSection = root.querySelector<HTMLElement>('[data-section="work"]');
    const marqueeEl = root.querySelector<HTMLElement>("[data-marquee]");
    const trackEl = root.querySelector<HTMLElement>("[data-marquee-track]");
    const duplicateSet = root.querySelector<HTMLElement>(
      "[data-marquee-duplicate]"
    );

    if (!workSection || !marqueeEl || !trackEl || !duplicateSet) return;

    marqueeEl.classList.add("marquee-on");

    let anim: Animation | null = null;
    let rafId = 0;
    let inView = false;
    let currentBoost = 0;
    let lastScrollTs = 0;

    const velTrigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: () => {
        lastScrollTs = performance.now();
      },
    });

    const buildAnimation = () => {
      const prevProgress =
        anim && anim.effect
          ? Number(anim.effect.getComputedTiming().progress ?? 0)
          : 0;
      anim?.cancel();

      const loopDistance =
        duplicateSet.offsetLeft > 0
          ? duplicateSet.offsetLeft
          : trackEl.scrollWidth / 2;
      if (loopDistance <= 0) return;

      const speed = window.innerWidth < 700 ? 90 : 140;
      const durationMs = (loopDistance / speed) * 1000;

      anim = trackEl.animate(
        [
          { transform: "translate3d(0, 0, 0)" },
          { transform: `translate3d(-${loopDistance}px, 0, 0)` },
        ],
        {
          duration: durationMs,
          iterations: Infinity,
          easing: "linear",
        }
      );

      if (prevProgress > 0 && Number.isFinite(prevProgress)) {
        anim.currentTime = prevProgress * durationMs;
      }

      if (!inView) {
        anim.pause();
      }
    };

    const tick = () => {
      if (!inView || !anim) {
        rafId = 0;
        return;
      }

      const now = performance.now();
      const rawVel =
        now - lastScrollTs > 100 ? 0 : Math.abs(velTrigger.getVelocity());
      const targetBoost = Math.min(3, Math.max(0, rawVel / 600));
      currentBoost += (targetBoost - currentBoost) * 0.08;
      if (currentBoost < 0.001 && targetBoost === 0) {
        currentBoost = 0;
      }
      anim.playbackRate = 1 + currentBoost;

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inView) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    buildAnimation();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView) {
          anim?.play();
          startLoop();
        } else {
          anim?.pause();
          stopLoop();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(workSection);

    const mobileMq = window.matchMedia("(max-width: 699px)");
    const onBreakpointChange = () => {
      buildAnimation();
    };
    mobileMq.addEventListener("change", onBreakpointChange);

    return () => {
      stopLoop();
      observer.disconnect();
      mobileMq.removeEventListener("change", onBreakpointChange);
      velTrigger.kill();
      anim?.cancel();
      marqueeEl.classList.remove("marquee-on");
    };
  }, []);

  // Section 8: Featured monitor off-screen pause
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const monitorEl = root.querySelector<HTMLElement>(
      "[data-featured-monitor]"
    );
    if (!monitorEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        monitorEl.classList.toggle("is-visible", entry.isIntersecting);
      },
      { rootMargin: "150px 0px" }
    );
    observer.observe(monitorEl);

    return () => {
      observer.disconnect();
      monitorEl.classList.remove("is-visible");
    };
  }, []);

  // Section 13: Determine glow mode client-side (SSR renders grey base name only)
  useEffect(() => {
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const noHoverMq = window.matchMedia("(hover: none)");

    const updateMode = () => {
      if (reducedMq.matches) {
        setGlowMode("reduced");
      } else if (noHoverMq.matches) {
        setGlowMode("drift");
      } else {
        setGlowMode("pointer");
      }
    };

    updateMode();
    reducedMq.addEventListener("change", updateMode);
    noHoverMq.addEventListener("change", updateMode);

    return () => {
      reducedMq.removeEventListener("change", updateMode);
      noHoverMq.removeEventListener("change", updateMode);
    };
  }, []);

  // Section 13: footer name glow (Melius-style radial spotlight mask).
  // Stationary #0062ff gradient text revealed by a smooth radial-gradient mask
  // whose (x, y) lerps behind the cursor and radius expands on enter / decays on leave.
  useEffect(() => {
    if (glowMode !== "pointer" && glowMode !== "drift") return;

    const nameEl = giantNameRef.current;
    const glowEl = glowRef.current;
    const footerEl = rootRef.current?.querySelector<HTMLElement>(
      '[data-section="end"]'
    );
    if (!nameEl || !glowEl || !footerEl) return;

    let rafId = 0;
    let hovering = false;
    let seen = false;
    let inView = false;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let r = 0;
    let lastTime = performance.now();
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = (now - startTime) / 1000;
      const w = nameEl.offsetWidth;
      const h = nameEl.offsetHeight;
      const maxR = Math.min(200, Math.max(95, w * 0.145));

      if (glowMode === "drift") {
        if (!inView) {
          rafId = 0;
          return;
        }
        x = w * 0.5 + w * 0.32 * Math.sin(t * 0.16);
        y = h * 0.45 + h * 0.14 * Math.sin(t * 0.24 + 1);
        r = maxR * 0.9;
      } else {
        const posAlpha = 1 - Math.pow(1 - 0.085, dt * 60);
        const rAlpha = hovering
          ? 1 - Math.pow(1 - 0.09, dt * 60)
          : 1 - Math.pow(1 - 0.055, dt * 60);

        if (hovering) {
          x += (targetX - x) * posAlpha;
          y += (targetY - y) * posAlpha;
        }
        r += ((hovering ? maxR : 0) - r) * rAlpha;

        if (!hovering && r < 0.25) {
          r = 0;
          glowEl.style.opacity = "0";
          glowEl.style.webkitMaskImage = "none";
          glowEl.style.maskImage = "none";
          rafId = 0;
          return;
        }
      }

      const mask = `radial-gradient(${r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, #000 0%, #000 34%, rgba(0, 0, 0, 0.65) 58%, rgba(0, 0, 0, 0.2) 76%, transparent 88%)`;
      glowEl.style.webkitMaskImage = mask;
      glowEl.style.maskImage = mask;
      glowEl.style.opacity = String(Math.min(1, r / (maxR * 0.25)));

      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startLoop = () => {
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    if (glowMode === "drift") {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          inView = entry.isIntersecting;
          if (inView) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: "100px 0px" }
      );
      observer.observe(footerEl);

      return () => {
        stopLoop();
        observer.disconnect();
      };
    }

    const updateTarget = (e: PointerEvent) => {
      const rect = nameEl.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      if (!seen || r < 1) {
        seen = true;
        x = targetX;
        y = targetY;
      }
    };

    const onPointerEnter = (e: PointerEvent) => {
      hovering = true;
      updateTarget(e);
      startLoop();
    };

    const onPointerMove = (e: PointerEvent) => {
      hovering = true;
      updateTarget(e);
      startLoop();
    };

    const onPointerLeave = () => {
      hovering = false;
      startLoop();
    };

    nameEl.addEventListener("pointerenter", onPointerEnter);
    nameEl.addEventListener("pointermove", onPointerMove);
    nameEl.addEventListener("pointerleave", onPointerLeave);

    return () => {
      stopLoop();
      nameEl.removeEventListener("pointerenter", onPointerEnter);
      nameEl.removeEventListener("pointermove", onPointerMove);
      nameEl.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [glowMode]);

  const nameParts = profile.name.trim().split(/\s+/);
  const firstName = nameParts[0] || profile.name;
  const lastName = nameParts.slice(1).join(" ");

  const skillCells = [
    ...Array.from({ length: 3 }, (_, idx) => ({
      value: profile.languages[idx]?.trim() || "",
      placeholder: `language ${idx + 1}`,
    })),
    ...Array.from({ length: 3 }, (_, idx) => ({
      value: profile.tools[idx]?.trim() || "",
      placeholder: `tool ${idx + 1}`,
    })),
  ];

  return (
    <div ref={rootRef}>
      <noscript>
        <style>{`.hero-name,.hero-desc,.hero-btn,.hero-card{animation:none !important;}`}</style>
      </noscript>

      {/* Section 0: Hero & Scroll Scene */}
      <section
        data-section="hero"
        aria-label="Introduction"
        className="light-band hero-section"
      >
        <div className="frame frame-hero">
          <div data-hero-scene className="hero-scene">
            <div className="hero-stage">
              <div className="hero-canvas">
                <div data-hero-text className="hero-text">
                  <h1 className="hero-name">
                    {firstName}
                    {lastName ? (
                      <>
                        {" "}
                        <span className="hero-name-second">{lastName}</span>
                      </>
                    ) : null}
                  </h1>

                  <p className="hero-desc">
                    <span className="block">Third-year ISE student at VVCE, Mysuru.</span>
                    <span data-slot="name-sentence" className="block">
                      I like beginning with the friction people have learned to work around.
                    </span>
                  </p>

                  <a href="#work" className="hero-btn">
                    See my work
                  </a>
                </div>

                {heroCards.map((card, idx) => {
                  const k = idx - 2;
                  const dist = Math.abs(k);
                  const topDesktop =
                    dist === 0 ? "418px" : dist === 1 ? "478px" : "538px";
                  const topMobile =
                    dist === 0 ? "388px" : dist === 1 ? "448px" : "508px";
                  const delay =
                    dist === 0 ? "300ms" : dist === 1 ? "390ms" : "480ms";
                  const zIndex = dist === 0 ? 3 : dist === 1 ? 2 : 1;

                  return (
                    <div
                      key={card.label}
                      data-hero-card-track={k}
                      className="hero-card-track"
                      style={
                        {
                          "--k": k,
                          "--card-top-desktop": topDesktop,
                          "--card-top-mobile": topMobile,
                          "--card-z": zIndex,
                        } as CSSProperties
                      }
                    >
                      <div
                        data-hero-card={k}
                        className="hero-card"
                        style={{ "--card-delay": delay } as CSSProperties}
                      >
                        {card.image ? (
                          <img
                            src={card.image}
                            alt=""
                            className="block h-full w-full object-cover"
                          />
                        ) : (
                          <p className="hero-card-caption">
                            <span className="ph">{card.label}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="hero-window-layer">
                <div data-featured-window className="featured-window hero-terminal">
                  <div className="hero-terminal-bar" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="hero-terminal-body">
                    <p><span className="hero-terminal-prompt">$</span> whoami</p>
                    <p>{profile.name}, {profile.studying}</p>
                    <p><span className="hero-terminal-prompt">$</span> ls projects</p>
                    {projects.map((p) => (
                      <p key={p.slug}>
                        {p.title}  <span className="hero-terminal-dim">{p.category}</span>
                      </p>
                    ))}
                    <p><span className="hero-terminal-prompt">$</span> <span className="hero-terminal-caret" /></p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Languages and tools strip */}
      <section
        data-section="tools"
        aria-label="Languages and tools"
        className="light-band"
      >
        <div className="frame">
          <span
            className="frame-marker frame-marker-left"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right"
            aria-hidden="true"
          />
          <div className="strip-wrap">
            <div className="strip-grid">
              {skillCells.map((cell) => (
                <div key={cell.placeholder} className="strip-cell">
                  {cell.value ? (
                    <span>{cell.value}</span>
                  ) : (
                    <span className="ph">{cell.placeholder}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Selected projects marquee */}
      <section
        id="work"
        data-section="work"
        aria-labelledby="heading-work"
        className="light-band scroll-mt-[52px]"
      >
        <div className="frame">
          <span
            className="frame-marker frame-marker-left"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right"
            aria-hidden="true"
          />

          <div className="intro-block">
            <div className="intro-header">
              <div className="intro-copy">
                <span className="intro-tag" aria-hidden="true">
                  [01]
                </span>
                <h2 id="heading-work" className="intro-heading">
                  Selected projects
                </h2>
                <p className="intro-caption">
                  {profile.bioParagraphs[0]}
                </p>
              </div>

              <Link
                to="/projects"
                className="helin-arrow-link inline-flex items-baseline gap-1.5 text-[14px] leading-[1.4] text-[var(--ink-primary)] whitespace-nowrap"
              >
                <span>All projects</span>
                <span aria-hidden="true" className="helin-arrow">
                  →
                </span>
              </Link>
            </div>
          </div>

          <div className="showcase-pad">
            <div data-marquee className="marquee">
              <div data-marquee-track className="marquee-track">
                <div className="marquee-set">
                  {marqueeCards.map((card) => (
                    <div key={`set1-${card.label}`} className="marquee-item">
                      <div
                        className={`marquee-card ${
                          card.image ? "marquee-card-has-img" : ""
                        }`}
                      >
                        {card.image ? (
                          <img
                            src={card.image}
                            alt=""
                            className="block h-full w-full object-cover object-top"
                          />
                        ) : (
                          <span className="ph text-[14px] leading-[21px]">
                            {card.label}
                          </span>
                        )}
                      </div>
                      <p className="marquee-caption">{card.label}</p>
                    </div>
                  ))}
                </div>

                <div
                  data-marquee-duplicate
                  aria-hidden="true"
                  inert={true}
                  className="marquee-set"
                >
                  {marqueeCards.map((card) => (
                    <div key={`set2-${card.label}`} className="marquee-item">
                      <div
                        className={`marquee-card ${
                          card.image ? "marquee-card-has-img" : ""
                        }`}
                      >
                        {card.image ? (
                          <img
                            src={card.image}
                            alt=""
                            className="block h-full w-full object-cover object-top"
                          />
                        ) : (
                          <span className="ph text-[14px] leading-[21px]">
                            {card.label}
                          </span>
                        )}
                      </div>
                      <p className="marquee-caption">{card.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Empty framed spacer, light (241px) */}
      <div
        data-section="spacer-light"
        aria-hidden="true"
        className="light-band"
      >
        <div className="frame spacer-light">
          <span
            className="frame-marker frame-marker-left"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Section 7: Dark band (Studying, Looking for, Right now) */}
      <section
        data-section="now"
        aria-labelledby="heading-now"
        className="dark-band"
      >
        <div className="frame">
          <span
            className="frame-marker frame-marker-left frame-marker-seam-l2d"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right frame-marker-seam-l2d"
            aria-hidden="true"
          />

          <div className="intro-block">
            <div className="intro-copy">
              <span className="intro-tag" aria-hidden="true">
                [02]
              </span>
              <h2 id="heading-now" className="intro-heading">
                Where I am now
              </h2>
            </div>
          </div>

          <div className="now-grid">
            <div className="now-card">
              <h3 className="now-card-title">Studying</h3>
              <p className="now-card-body">
                {profile.studying.trim() || (
                  <span className="ph">college, degree and year</span>
                )}
              </p>
            </div>

            <div className="now-card">
              <h3 className="now-card-title">Right now</h3>
              <p className="now-card-body">
                Refining boundary-case scenario replay and graph validation across revisions.
              </p>
            </div>

            <div className="now-card now-card-clock">
              <h3 className="now-card-title">Based in</h3>
              <p className="now-card-body">{profile.location}</p>
              <div className="now-clock">
                <SpiralClock />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Featured project frame */}
      <section
        data-section="featured"
        aria-labelledby="heading-featured"
        className="light-band"
      >
        <div className="frame">
          <span
            className="frame-marker frame-marker-left frame-marker-seam-d2l"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right frame-marker-seam-d2l"
            aria-hidden="true"
          />

          <div className="intro-block">
            <div className="intro-copy">
              <span className="intro-tag" aria-hidden="true">
                [03]
              </span>
              <h2 id="heading-featured" className="intro-heading">
                Featured project
              </h2>
            </div>
          </div>

          <div className="showcase-pad">
            <div data-featured-monitor className="featured-monitor featured-monitor-reel">
              <PillCarousel projects={PORTFOLIO_DATA.showcaseProjects.filter((p) => p.slug !== "cerenetics")} />
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: Story ("How a project goes") */}
      <section
        data-section="story"
        aria-labelledby="heading-story"
        className="light-band"
      >
        <div className="frame">
          <span
            className="frame-marker frame-marker-left"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right"
            aria-hidden="true"
          />

          <div className="intro-block">
            <div className="intro-copy">
              <span className="intro-tag" aria-hidden="true">
                [04]
              </span>
              <h2 id="heading-story" className="intro-heading">
                How a project goes
              </h2>
            </div>
          </div>

          <div data-story className="story">
            <div className="story-stage">
              <div className="story-rail" aria-hidden="true">
                <span className="story-rail-line" />
                {STORY_CHAPTERS.map((ch, idx) => (
                  <span
                    key={ch.num}
                    data-story-node={idx}
                    data-active={idx === 0 ? "true" : "false"}
                    className="story-rail-node"
                  >
                    <span className="story-rail-fill" />
                  </span>
                ))}
              </div>

              <div className="story-visual-frame" aria-hidden="true" />

              {STORY_CHAPTERS.map((ch, chIdx) => {
                let runningWordIdx = 0;

                return (
                  <Fragment key={ch.num}>
                    <div
                      data-story-chapter={chIdx}
                      className="story-chapter"
                    >
                      <span className="story-num">{ch.num}</span>
                      <h3 className="story-title">{ch.title}</h3>
                      <p className="story-para" aria-label={ch.fullText}>
                        {ch.segments.map((seg, sIdx) => {
                          const startWordIdx = runningWordIdx;
                          runningWordIdx += seg.words.length;
                          const lastWordIdx = runningWordIdx - 1;

                          const wordNodes = seg.words.map((word, wIdx) => (
                            <Fragment key={`${sIdx}-${wIdx}`}>
                              {wIdx > 0 ? " " : null}
                              <span
                                data-story-word={startWordIdx + wIdx}
                                className="story-word"
                              >
                                {word}
                              </span>
                            </Fragment>
                          ));

                          return (
                            <Fragment key={sIdx}>
                              {sIdx > 0 ? " " : null}
                              {seg.mark ? (
                                <mark
                                  aria-hidden="true"
                                  data-story-mark
                                  data-last-word-index={lastWordIdx}
                                  className="story-mark"
                                >
                                  {wordNodes}
                                </mark>
                              ) : (
                                <span aria-hidden="true">{wordNodes}</span>
                              )}
                            </Fragment>
                          );
                        })}
                      </p>
                    </div>

                    <div
                      data-story-panel={chIdx}
                      className="story-panel-slot"
                    >
                      <div className="story-visual">
                        {ch.panel === "paper" ? (
                          <div className="story-paper">
                            <div
                              className="story-paper-lines"
                              aria-hidden="true"
                            >
                              {Array.from({ length: 8 }, (_, lineIdx) => (
                                <div
                                  key={lineIdx}
                                  className="story-paper-line"
                                />
                              ))}
                            </div>
                          </div>
                        ) : ch.panel === "code" ? (
                          <div className="story-code" aria-hidden="true">
                            {CODE_BAR_WIDTHS.map((width, barIdx) => (
                              <div
                                key={barIdx}
                                className="story-code-bar"
                                style={
                                  {
                                    width,
                                    "--bar-i": barIdx,
                                  } as CSSProperties
                                }
                              />
                            ))}
                          </div>
                        ) : (
                          <div className="story-done">
                            <div className="story-done-card">
                              <CapsuleStack items={PORTFOLIO_DATA.benefits.items.filter((b) => !/instrument/i.test(b.title + b.description)).slice(0, 5)} palette="amogha" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Three about cards */}
      <section
        data-section="about"
        aria-label="About Om"
        className="light-band"
      >
        <div className="frame">
          <span
            className="frame-marker frame-marker-left"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right"
            aria-hidden="true"
          />

          <div className="about-grid">
            {ABOUT_CARDS.map((card) => (
              <Link
                key={card.title}
                to="/about"
                className="about-card"
              >
                <div className="about-card-media">
                  <span className="ph text-[14px]">{card.mediaLabel}</span>
                </div>
                <h2 className="about-card-title">{card.title}</h2>
                <p className="about-card-body">
                  {card.body}
                </p>
                <span className="about-card-link">Read more →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 11: Empty framed spacer (161px) */}
      <div
        data-section="spacer-pre-cta"
        aria-hidden="true"
        className="light-band"
      >
        <div className="frame spacer-pre-cta">
          <span
            className="frame-marker frame-marker-left"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Section 12: Say hello (dark, centred) */}
      <section
        data-section="cta"
        aria-labelledby="heading-cta"
        className="dark-band"
      >
        <div className="frame">
          <span
            className="frame-marker frame-marker-left frame-marker-seam-l2d"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right frame-marker-seam-l2d"
            aria-hidden="true"
          />

          <div className="cta-band">
            <h2 id="heading-cta" className="cta-heading">
              Say hello
            </h2>
            <p className="cta-line">
              Write to me at {profile.email}.
            </p>
            <Link to="/contact" className="cta-btn">
              Contact me
            </Link>
          </div>
        </div>
      </section>

      {/* Section 13: Footer with giant name */}
      <footer data-section="end" className="dark-band">
        <div className="frame frame-footer">
          <span
            className="frame-marker frame-marker-left"
            aria-hidden="true"
          />
          <span
            className="frame-marker frame-marker-right"
            aria-hidden="true"
          />

          <div className="end-inner">
            <div className="end-top-row">
              <span>{profile.copyright}</span>

              <div className="end-links">
                {profile.footerLinks.length > 0 ? (
                  profile.footerLinks.map((item) =>
                    item.external ? (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="end-footer-link"
                      >
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        key={item.label}
                        to={item.href}
                        className="end-footer-link"
                      >
                        {item.label}
                      </Link>
                    )
                  )
                ) : (
                  <>
                    <span className="ph end-footer-link">link 1</span>
                    <span className="ph end-footer-link">link 2</span>
                    <span className="ph end-footer-link">link 3</span>
                  </>
                )}
              </div>
            </div>

            <div data-giant-clip className="end-giant-clip">
              <p
                ref={giantNameRef}
                data-giant-name
                className="end-giant-name"
              >
                {profile.name}

                {glowMode === "pointer" || glowMode === "drift" ? (
                  <span
                    ref={glowRef}
                    aria-hidden="true"
                    className="end-glow"
                  >
                    <span className="end-glow-text">{profile.name}</span>
                  </span>
                ) : null}
                {glowMode === "reduced" ? (
                  <span
                    aria-hidden="true"
                    className="end-giant-glow end-giant-glow-reduced"
                  >
                    {profile.name}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
