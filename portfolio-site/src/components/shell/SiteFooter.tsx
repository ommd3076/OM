import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import FooterHelix from '../footer/FooterHelix';

const FOOTER_LINK_LABELS = new Set(['GitHub', 'LinkedIn', 'Email']);

export default function SiteFooter() {
  const { identity } = PORTFOLIO_DATA;
  const giantNameRef = useRef<HTMLParagraphElement | null>(null);
  const glowRef = useRef<HTMLSpanElement | null>(null);

  const [entered, setEntered] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isReduced, setIsReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [canHover, setCanHover] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(hover: hover)').matches : false,
  );

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqHover = window.matchMedia('(hover: hover)');
    const onReduced = (e: MediaQueryListEvent) => {
      setIsReduced(e.matches);
      if (e.matches) setEntered(true);
    };
    const onHover = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mqReduced.addEventListener('change', onReduced);
    mqHover.addEventListener('change', onHover);
    return () => {
      mqReduced.removeEventListener('change', onReduced);
      mqHover.removeEventListener('change', onHover);
    };
  }, []);

  useEffect(() => {
    if (isReduced || entered) return;
    const el = giantNameRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setEntered(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [isReduced, entered]);

  useEffect(() => {
    if (isReduced || !canHover) return;
    const nameEl = giantNameRef.current;
    const glowEl = glowRef.current;
    if (!nameEl || !glowEl) return;

    const glowText = glowEl.firstElementChild as HTMLElement | null;

    let rafId = 0;
    let hovering = false;
    let seen = false;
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
      const k = Math.min(1.2, Math.max(0.35, w / 1254));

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
  }, [isReduced, canHover]);

  const footerLinks = identity.footerProfileLinks.filter((link) =>
    FOOTER_LINK_LABELS.has(link.label),
  );

  return (
    <footer className="amogha-footer">
      <div className="amogha-frame">
        <div className="amogha-footer-inner">
          <div className="amogha-footer-top">
            <span>{identity.copyrightLine}</span>
            <div className="amogha-footer-links">
              {footerLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className="amogha-footer-link"
                  target={link.href.startsWith('http') ? '_blank' : undefined}
                  rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="amogha-footer-helix-row">
            <FooterHelix palette="dark" />
          </div>

          <div className="amogha-giant-clip">
            <p
              ref={giantNameRef}
              className={`amogha-giant ${entered ? 'is-entered' : ''}`.trim()}
            >
              {identity.fullName}

              {!isReduced && canHover ? (
                <span ref={glowRef} aria-hidden="true" className="amogha-end-glow">
                  <span className="amogha-end-glow-text">{identity.fullName}</span>
                </span>
              ) : null}

              {isReduced ? (
                <span aria-hidden="true" className="amogha-end-glow-reduced">
                  {identity.fullName}
                </span>
              ) : null}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
