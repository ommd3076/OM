import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface GlowButtonProps {
  to?: string;
  href?: string;
  size?: 'sm' | 'md';
  children: ReactNode;
  className?: string;
}

export default function GlowButton({
  to,
  href,
  size = 'md',
  children,
  className = '',
}: GlowButtonProps) {
  const classes = `glow-btn glow-btn--${size} ${className}`.trim();

  if (to) {
    return (
      <Link className={classes} to={to}>
        <span className="glow-btn__fill">{children}</span>
      </Link>
    );
  }

  return (
    <a className={classes} href={href ?? '#'}>
      <span className="glow-btn__fill">{children}</span>
    </a>
  );
}
