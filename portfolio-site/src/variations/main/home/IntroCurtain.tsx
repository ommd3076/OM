import { useEffect, useRef, useState } from 'react';
import { LANDING } from './landingContent';

export function shouldPlayIntro(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    if (sessionStorage.getItem('intro-played')) return false;
  } catch {
    return false;
  }
  return true;
}

interface IntroCurtainProps {
  active: boolean;
  onDone: () => void;
}

export function IntroCurtain({ active, onDone }: IntroCurtainProps) {
  const curtainRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState<string>(LANDING.counter);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    if (!active) return;

    try {
      sessionStorage.setItem('intro-played', '1');
    } catch {
      // Ignore storage errors
    }

    const curtain = curtainRef.current;
    if (!curtain) return;

    let done = false;
    let cleaned = false;
    let rafId = 0;
    let liftTimer = 0;
    const start = performance.now();
    const duration = 1200;

    setCount(LANDING.counter);

    const completeLift = () => {
      if (cleaned) return;
      cleaned = true;
      curtain.removeEventListener('transitionend', onTransitionEnd);
      window.clearTimeout(liftTimer);
      onDoneRef.current();
    };

    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target === curtain && e.propertyName === 'transform') {
        completeLift();
      }
    };

    const finish = () => {
      if (done) return;
      done = true;
      setCount('100');
      curtain.addEventListener('transitionend', onTransitionEnd);
      curtain.classList.add('is-lifting');
      liftTimer = window.setTimeout(completeLift, 560);
    };

    const tick = (now: number) => {
      if (done) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(String(Math.round(eased * 100)));
      if (t >= 1) {
        finish();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    const failsafeTimer = window.setTimeout(finish, 1280);

    return () => {
      done = true;
      cleaned = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(failsafeTimer);
      window.clearTimeout(liftTimer);
      curtain.removeEventListener('transitionend', onTransitionEnd);
      curtain.classList.remove('is-lifting');
    };
  }, [active]);

  if (!active) return null;

  return (
    <div ref={curtainRef} className="intro-curtain" aria-hidden="true">
      <span className="intro-counter">{count}</span>
    </div>
  );
}
