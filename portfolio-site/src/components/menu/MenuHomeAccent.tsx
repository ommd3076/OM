import { useEffect, useState } from 'react';
import '../../styles/menu.css';

export interface MenuHomeAccentProps {
  targetId?: string;
  className?: string;
}

export function MenuHomeAccent({
  targetId = 'menu-pill',
  className = '',
}: MenuHomeAccentProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  const handleClick = () => {
    const target = document.getElementById(targetId);
    if (!target) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div className={`flex justify-center ${className}`.trim()}>
      <button
        type="button"
        aria-label="Scroll to Menu"
        data-visible={visible ? 'true' : 'false'}
        onClick={handleClick}
        className="menu-scroll-cue"
      >
        <svg
          width="10"
          height="12"
          viewBox="0 0 10 12"
          fill="currentColor"
          aria-hidden="true"
          className="menu-scroll-arrow"
        >
          <rect x="4" y="0" width="2" height="2" />
          <rect x="4" y="2" width="2" height="2" />
          <rect x="4" y="4" width="2" height="2" />
          <rect x="4" y="6" width="2" height="2" />
          <rect x="4" y="8" width="2" height="2" />
          <rect x="0" y="6" width="2" height="2" />
          <rect x="8" y="6" width="2" height="2" />
          <rect x="2" y="8" width="2" height="2" />
          <rect x="6" y="8" width="2" height="2" />
          <rect x="4" y="10" width="2" height="2" />
        </svg>
      </button>
    </div>
  );
}
