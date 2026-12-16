import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { HOME_LABELS } from './home/content';

const SCROLL_ARROW = [
  [4, 0], [4, 2], [4, 4], [4, 6], [4, 8], [0, 6], [8, 6], [2, 8], [6, 8], [4, 10],
] as const;

/** MN-07: the cue fades in 3000 ms after load. Under reduced motion it is visible at once. */
export function ScrollCue() {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [visible, setVisible] = useState(reduce);
  useEffect(() => {
    if (reduce) return;
    const t = window.setTimeout(() => setVisible(true), 3000);
    return () => window.clearTimeout(t);
  }, [reduce]);
  const onClick = () => {
    const target = document.getElementById('menu-pill');
    if (!target) return;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };
  return (
    <div className="scroll-cue-row">
      <button type="button" aria-label={HOME_LABELS.scroll} data-visible={visible ? 'true' : 'false'} onClick={onClick} className="scroll-cue">
        <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor" aria-hidden="true" className="scroll-arrow">
          {SCROLL_ARROW.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" />
          ))}
        </svg>
      </button>
    </div>
  );
}

/** MN menu row: the Menu pill and the Views disclosure. */
export function MenuRow() {
  return (
    <div className="menu-stage">
      <div className="menu-backdrop" aria-hidden="true" />
      <div className="menu-row">
        <a id="menu-pill" href="/menu" className="menu-pill">
          <span className="menu-pill-label">{HOME_LABELS.menu}</span>
        </a>
      </div>
    </div>
  );
}

/** The site shell: pages render as they are. */
export function MainShell({ children }: { readonly children: ReactNode }) {
  return <Fragment>{children}</Fragment>;
}
