import { Link, useLocation } from 'react-router-dom';
import { LANDING } from './landingContent';

const NAV_ITEMS = [
  { label: LANDING.header.home, to: '/' },
  { label: LANDING.header.work, to: '/work' },
  { label: LANDING.header.about, to: '/about' },
] as const;

export function HomeHeader() {
  const location = useLocation();
  const pathname = location.pathname || '/';

  return (
    <header className="home-header">
      <nav aria-label={LANDING.header.navLabel} className="home-header-nav">
        <Link to="/" className="home-wordmark">
          {LANDING.header.wordmark}
        </Link>

        <div className="home-links">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className="home-link"
              >
                {item.label}
              </Link>
            );
          })}

          <Link to="/menu" className="home-menu-link">
            {LANDING.header.menu}
          </Link>
        </div>

        <a href={LANDING.footer.links[2].href} className="home-email">
          {LANDING.header.email}
        </a>
      </nav>
    </header>
  );
}
