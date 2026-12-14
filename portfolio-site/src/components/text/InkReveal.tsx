import { useEffect, useMemo, useRef, useState } from 'react';

interface InkRevealProps {
  text: string;
  className?: string;
}

export default function InkReveal({ text, className }: InkRevealProps) {
  const [isReduced, setIsReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  const wrapperRef = useRef<HTMLParagraphElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const tokens = useMemo(() => text.split(/(\s+)/), [text]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setIsReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isReduced) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    let rafId: number | null = null;
    let isIntersecting = true;
    let destroyed = false;

    const update = () => {
      rafId = null;
      if (destroyed) return;

      const vh = window.innerHeight;
      const startY = vh; // 100% of viewport height
      const endY = vh * 0.75; // 75% of viewport height
      const span = startY - endY || 1;

      const spans = wordRefs.current;
      const tops = new Float32Array(spans.length);

      // Batch DOM reads before DOM writes to avoid layout thrashing
      for (let i = 0; i < spans.length; i++) {
        const el = spans[i];
        tops[i] = el ? el.getBoundingClientRect().top : startY;
      }

      for (let i = 0; i < spans.length; i++) {
        const el = spans[i];
        if (!el) continue;
        const progress = Math.min(1, Math.max(0, (startY - tops[i]) / span));
        el.style.opacity = String(0.18 + progress * 0.82);
      }
    };

    const scheduleUpdate = () => {
      if (destroyed || !isIntersecting || rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isIntersecting = entries[0]?.isIntersecting ?? false;
        if (isIntersecting) {
          scheduleUpdate();
        }
      },
      { rootMargin: '100px 0px 100px 0px' },
    );
    io.observe(wrapper);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    scheduleUpdate();

    return () => {
      destroyed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      io.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isReduced, tokens]);

  if (isReduced) {
    return <p className={className}>{text}</p>;
  }

  let wordIdx = 0;

  return (
    <p ref={wrapperRef} className={className} aria-label={text}>
      {tokens.map((token, i) => {
        if (/^\s+$/.test(token)) {
          return (
            <span key={i} aria-hidden="true">
              {token}
            </span>
          );
        }
        const currentWordIdx = wordIdx++;
        return (
          <span
            key={i}
            ref={(el) => {
              wordRefs.current[currentWordIdx] = el;
            }}
            aria-hidden="true"
            style={{ opacity: 0.18 }}
          >
            {token}
          </span>
        );
      })}
    </p>
  );
}
