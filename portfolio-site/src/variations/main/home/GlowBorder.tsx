// Canonical recipe: docs/ultra-plan/_work/glow_reference.html (lead ruling R1).
// The square light wheel is stretched to the box (--w/--h set by ResizeObserver),
// so corners sit at 45 degrees. Only transform is animated (the pointer turn).
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { stepSpring, type SpringState } from '../../../motion/spring';
import { spring } from '../../../motion/tokens';

const MAX_TURN = 40;

export interface GlowBorderProps {
  radius: number;
  ring: number;
  bloomWide: number;
  bloomTight: number;
  phase: number;
  className?: string;
  children: ReactNode;
}

export function GlowBorder({ radius, ring, bloomWide, bloomTight, phase, className = '', children }: GlowBorderProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      el.style.setProperty('--w', String(Math.round(width)));
      el.style.setProperty('--h', String(Math.round(height)));
    });
    ro.observe(el);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      return () => ro.disconnect();
    }

    let state: SpringState = { position: 0, velocity: 0 }; // current turn (degrees) and velocity (degrees per second)
    let target = 0;
    let raf = 0;
    let last = 0;
    let running = false;
    let visible = true;

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      state = stepSpring(state, target, spring.glow, dt);
      if (Math.abs(state.position - target) < 0.01 && Math.abs(state.velocity) < 0.01) {
        state = { position: target, velocity: 0 };
        el.style.setProperty('--turn', `${state.position}deg`);
        running = false;
        return;
      }
      el.style.setProperty('--turn', `${state.position.toFixed(3)}deg`);
      raf = requestAnimationFrame(step);
    };

    const kick = () => {
      if (running || !visible) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      target = Math.max(-MAX_TURN, Math.min(MAX_TURN, ((e.clientX - cx) / (r.width / 2)) * MAX_TURN));
      kick();
    };
    const onLeave = () => {
      target = 0;
      kick();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
      else {
        cancelAnimationFrame(raf);
        running = false;
      }
    });
    io.observe(el);

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const style = {
    '--r': `${radius}px`,
    '--ring': `${ring}px`,
    '--b1': `${bloomWide}px`,
    '--b2': `${bloomTight}px`,
    '--phase': `${phase}deg`,
    '--w': 1,
    '--h': 1,
  } as CSSProperties;

  return (
    <div ref={root} className={`glow ${className}`.trim()} style={style}>
      <div className="glow__l glow__l--wide" aria-hidden="true">
        <div className="glow__clip">
          <div className="glow__wheel" />
        </div>
      </div>
      <div className="glow__l glow__l--tight" aria-hidden="true">
        <div className="glow__clip">
          <div className="glow__wheel" />
        </div>
      </div>
      <div className="glow__l" aria-hidden="true">
        <div className="glow__clip">
          <div className="glow__wheel" />
        </div>
      </div>
      <div className="glow__fill" aria-hidden="true" />
      <div className="glow__c">{children}</div>
    </div>
  );
}
