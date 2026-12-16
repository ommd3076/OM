import './ease';
import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import { EASE_EXPO_OUT } from './ease';
import { LANDING } from './landingContent';

type GlowMode = 'none' | 'reduced' | 'drift' | 'pointer';

export function HomeFooter({ ready }: { readonly ready: boolean }) {
  const footerRef = useRef<HTMLElement>(null);
  const giantNameRef = useRef<HTMLParagraphElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const [glowMode, setGlowMode] = useState<GlowMode>('none');

  useEffect(() => {
    if (!ready) return;
    const root = footerRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const giantClip = root.querySelector<HTMLElement>('[data-giant-clip]');
        const giantName = root.querySelector<HTMLElement>('[data-giant-name]');

        if (giantClip && giantName) {
          gsap.fromTo(
            giantName,
            { yPercent: 40 },
            {
              yPercent: 0,
              duration: 0.85,
              ease: EASE_EXPO_OUT,
              clearProps: 'willChange',
              onStart: () => {
                giantName.style.willChange = 'transform';
              },
              onComplete: () => {
                giantName.style.willChange = 'auto';
              },
              scrollTrigger: {
                trigger: giantClip,
                start: 'top 92%',
                once: true,
              },
            },
          );
        }
      });
    }, footerRef);

    return () => {
      ctx.revert();
    };
  }, [ready]);

  useEffect(() => {
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const noHoverMq = window.matchMedia('(hover: none)');

    const updateMode = () => {
      if (reducedMq.matches) {
        setGlowMode('reduced');
      } else if (noHoverMq.matches) {
        setGlowMode('drift');
      } else {
        setGlowMode('pointer');
      }
    };

    updateMode();
    reducedMq.addEventListener('change', updateMode);
    noHoverMq.addEventListener('change', updateMode);

    return () => {
      reducedMq.removeEventListener('change', updateMode);
      noHoverMq.removeEventListener('change', updateMode);
    };
  }, []);

  useEffect(() => {
    if (glowMode !== 'pointer' && glowMode !== 'drift') return;

    const nameEl = giantNameRef.current;
    const glowEl = glowRef.current;
    const footerEl = footerRef.current;
    if (!nameEl || !glowEl || !footerEl) return;

    const glowText = glowEl.firstElementChild as HTMLElement | null;

    let rafId = 0;
    let hovering = false;
    let seen = false;
    let inView = false;
    let cx = 0;
    let cy = 0;
    let targetX = 0;
    let targetY = 0;
    let v = 0;
    let lastTime = performance.now();
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const t = (now - startTime) / 1000;
      const w = nameEl.offsetWidth;
      const h = nameEl.offsetHeight;
      const k = Math.min(1.2, Math.max(0.35, w / 1254));

      if (glowMode === 'drift') {
        if (!inView) {
          rafId = 0;
          return;
        }
        cx = w * 0.35 * Math.sin(t * 0.12);
        cy = h * 0.3 * Math.sin(t * 0.17 + 1);
        v = 0.7;
      } else {
        const posAlpha = 1 - Math.pow(1 - 0.12, dt * 60);
        const vAlpha = 1 - Math.pow(1 - 0.1, dt * 60);
        cx += (targetX - cx) * posAlpha;
        cy += (targetY - cy) * posAlpha;
        v += ((hovering ? 1 : 0) - v) * vAlpha;
        if (!hovering && v < 0.002) {
          v = 0;
          glowEl.style.opacity = '0';
          rafId = 0;
          return;
        }
      }

      const r = t * 0.18;
      const s = k * (0.75 + 0.25 * v) * (1 + 0.05 * Math.sin(t * 1.3));
      glowEl.style.transform = `translate3d(${cx}px, ${cy}px, 0) rotate(${r}rad) scale(${s})`;
      if (glowText) {
        glowText.style.transform = `scale(${1 / s}) rotate(${-r}rad) translate3d(${-cx}px, ${-cy}px, 0)`;
      }
      glowEl.style.opacity = String(v);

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

    if (glowMode === 'drift') {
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
        { rootMargin: '100px 0px' },
      );
      observer.observe(footerEl);

      return () => {
        stopLoop();
        observer.disconnect();
      };
    }

    const updateTarget = (e: PointerEvent) => {
      const rect = nameEl.getBoundingClientRect();
      targetX = e.clientX - rect.left - rect.width / 2;
      targetY = e.clientY - rect.top - rect.height / 2;
      if (!seen) {
        seen = true;
        cx = targetX;
        cy = targetY;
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

    nameEl.addEventListener('pointerenter', onPointerEnter);
    nameEl.addEventListener('pointermove', onPointerMove);
    nameEl.addEventListener('pointerleave', onPointerLeave);

    return () => {
      stopLoop();
      nameEl.removeEventListener('pointerenter', onPointerEnter);
      nameEl.removeEventListener('pointermove', onPointerMove);
      nameEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [glowMode]);

  return (
    <footer
      ref={footerRef}
      data-section="end"
      aria-label={LANDING.footer.ariaLabel}
      className="dark-band"
    >
      <div className="frame frame-footer">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />

        <div className="end-inner">
          <div className="end-top-row">
            <span>{LANDING.footer.copyright}</span>

            <div className="end-links">
              {LANDING.footer.links.map((link) => {
                const isMail = link.href.startsWith('mailto:');
                return isMail ? (
                  <a
                    key={link.label}
                    href={link.href}
                    className="end-footer-link"
                  >
                    {link.label}
                  </a>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="end-footer-link"
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>

          </div>

          <div data-giant-clip className="end-giant-clip">
            <p
              ref={giantNameRef}
              data-giant-name
              className="end-giant-name"
            >
              {LANDING.footer.name}

              {glowMode === 'pointer' || glowMode === 'drift' ? (
                <span ref={glowRef} aria-hidden="true" className="end-glow">
                  <span className="end-glow-text">{LANDING.footer.name}</span>
                </span>
              ) : null}
              {glowMode === 'reduced' ? (
                <span
                  aria-hidden="true"
                  className="end-giant-glow end-giant-glow-reduced"
                >
                  {LANDING.footer.name}
                </span>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
