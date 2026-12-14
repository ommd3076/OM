import { type CSSProperties, useEffect, useRef, useState } from 'react';

const TOOLS = [
  'TypeScript',
  'React',
  'Three.js',
  'Express',
  'Vite',
  'Tailwind CSS v4',
] as const;

export default function ToolsStrip() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    if (revealed) return;
    const el = sectionRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [revealed]);

  return (
    <section
      ref={sectionRef}
      aria-label="Languages and tools"
      className="amogha-section amogha-tools-section"
    >
      <div className="amogha-frame-light">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />

        <div className="strip-wrap">
          <div className={`strip-grid ${revealed ? 'is-revealed' : ''}`.trim()}>
            {TOOLS.map((tool, idx) => (
              <div
                key={tool}
                className="strip-cell"
                style={{ '--cell-i': idx } as CSSProperties}
              >
                {tool}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
