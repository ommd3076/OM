
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Link } from "react-router-dom";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { heroProjects, otherProjects, profile, projects } from "../data/portfolio";
import Heading, { Px } from "../home/Heading";
import Palintrace from "../home/Palintrace";
import Poster from "../home/Poster";
import StoryPills from "../home/StoryPills";
import Tools from "../home/Tools";
import "../home/home.css";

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

const MARKERS = (
  <>
    <span className="frame-marker frame-marker-left" aria-hidden="true" />
    <span className="frame-marker frame-marker-right" aria-hidden="true" />
  </>
);

type GlowMode = "none" | "reduced" | "pointer" | "drift";

export default function HomePage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const giantNameRef = useRef<HTMLParagraphElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const [glowMode, setGlowMode] = useState<GlowMode>("none");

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

          return () => {
            heroScene?.classList.remove("hero-scene-active");
            if (heroText) heroText.style.willChange = "auto";
            tracks.forEach((tr) => {
              tr.style.willChange = "auto";
            });
            if (featuredWindow) featuredWindow.style.willChange = "auto";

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
                    <span className="block">{profile.role}.</span>
                    <span className="block">{profile.tagline}</span>
                  </p>

                  <a href={`mailto:${profile.email}`} className="hero-btn">
                    Email me
                  </a>
                </div>

                {heroProjects.map((project, idx) => {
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
                      key={project.slug}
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
                        <Poster project={project} />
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
                    <p>{profile.name}, {profile.role}</p>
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

      {/* 01 Palintrace */}
      <section id="work" data-section="palintrace" aria-labelledby="heading-palintrace" className="light-band scroll-mt-[52px]">
        <div className="frame">
          {MARKERS}
          <Heading
            num="01"
            label="Palintrace"
            id="heading-palintrace"
            lead={
              <>
                Palintrace records a browser task once, then replays it without calling the model. When the page changes, it
                hands control back. When it can’t verify a step that can’t be undone, it asks a human.{" "}
                <Link to="/projects/palintrace" className="text-link">See how it works</Link>
              </>
            }
          >
            Agents that know <Px>when to stop.</Px>
          </Heading>
          <Palintrace />
        </div>
      </section>

      {/* 02 Selected work */}
      <section data-section="work" aria-labelledby="heading-work" className="light-band">
        <div className="frame">
          {MARKERS}
          <Heading
            num="02"
            label="Selected work"
            id="heading-work"
            lead={<Link to="/projects" className="text-link">See all projects</Link>}
          >
            <Px>Five more</Px> things I built.
          </Heading>
          <div className="showcase-pad">
            <div data-marquee className="marquee">
              <div data-marquee-track className="marquee-track">
                <div className="marquee-set">
                  {otherProjects.map((project) => (
                    <Link key={project.slug} to={`/projects/${project.slug}`} className="marquee-item">
                      <div className="marquee-card">
                        <Poster project={project} />
                      </div>
                      <p className="marquee-caption">{project.category}</p>
                    </Link>
                  ))}
                </div>
                <div data-marquee-duplicate aria-hidden="true" inert={true} className="marquee-set">
                  {otherProjects.map((project) => (
                    <Link key={project.slug} to={`/projects/${project.slug}`} className="marquee-item" tabIndex={-1}>
                      <div className="marquee-card">
                        <Poster project={project} />
                      </div>
                      <p className="marquee-caption">{project.category}</p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03 Story */}
      <section data-section="story" aria-labelledby="heading-story" className="light-band">
        <div className="frame">
          {MARKERS}
          <Heading num="03" label="My story" id="heading-story">
            How I <Px>got here.</Px>
          </Heading>
          <StoryPills />
        </div>
      </section>

      {/* 04 Tools */}
      <section data-section="tools" aria-labelledby="heading-tools" className="dark-band">
        <div className="frame">
          {MARKERS}
          <Heading num="04" label="How I work" id="heading-tools">
            The AI tools <Px>I build with.</Px>
          </Heading>
          <Tools />
        </div>
      </section>

      {/* 05 Cerenetics */}
      <section data-section="cerenetics" aria-labelledby="heading-cerenetics" className="light-band">
        <div className="frame">
          {MARKERS}
          <Heading num="05" label="Cerenetics" id="heading-cerenetics">
            I founded Cerenetics. Then I shut it down, <Px>on purpose.</Px>
          </Heading>
          <div className="closing">
            <p>I still had more to learn, so I closed it and went back to building.</p>
            <p>The next one gets a better engineer.</p>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section data-section="cta" aria-labelledby="heading-cta" className="dark-band">
        <div className="frame">
          {MARKERS}
          <div className="cta-band">
            <h2 id="heading-cta" className="cta-heading display">
              Building something <Px>with AI?</Px>
            </h2>
            <p className="cta-line">{profile.email}</p>
            <a href={`mailto:${profile.email}`} className="cta-btn">Email me</a>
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
                {profile.footerLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className="end-footer-link"
                  >
                    {item.label}
                  </a>
                ))}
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
