import { Link, useLocation } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import GlowButton from '../ui/GlowButton';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/#work' },
  { label: 'About', to: '/about' },
] as const;

export default function SiteHeader() {
  const { pathname } = useLocation();
  const { identity } = PORTFOLIO_DATA;

  return (
    <header className="amogha-header">
      <div className="amogha-header-inner">
        <Link to="/" className="amogha-header-brand">
          {identity.fullName}
        </Link>

        <nav className="amogha-header-nav" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const isCurrent =
              item.to === '/'
                ? pathname === '/'
                : item.to === '/about'
                  ? pathname === '/about'
                  : false;

            return (
              <Link
                key={item.to}
                to={item.to}
                className="amogha-header-link"
                aria-current={isCurrent ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="amogha-header-cta">
          <GlowButton size="sm" href={`mailto:${identity.email}`}>
            Contact me
          </GlowButton>
        </div>
      </div>
    </header>
  );
}
