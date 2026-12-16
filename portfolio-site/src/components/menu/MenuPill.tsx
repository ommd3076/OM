import { Link, useLocation } from 'react-router-dom';
import '../../styles/menu.css';

export interface MenuPillProps {
  id?: string;
  className?: string;
  withBackdrop?: boolean;
}

export function MenuPillBackdrop() {
  return <div className="menu-pill-backdrop" aria-hidden="true" />;
}

export function MenuPill({
  id,
  className = '',
  withBackdrop = true,
}: MenuPillProps) {
  const location = useLocation();

  return (
    <div className={`menu-pill-stage ${className}`.trim()}>
      {withBackdrop && <MenuPillBackdrop />}
      <Link
        id={id}
        to="/menu"
        state={{ from: location.pathname }}
        className="menu-pill"
      >
        <span className="menu-pill-label">Menu</span>
      </Link>
    </div>
  );
}
