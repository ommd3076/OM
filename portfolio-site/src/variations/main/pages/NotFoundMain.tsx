import '../home/landing.css';
import './pages.css';
import { Link } from 'react-router-dom';
import { HomeFooter } from '../home/HomeFooter';
import { HomeHeader } from '../home/HomeHeader';
import { useFontsReady } from './useFontsReady';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/work', label: 'Work' },
  { to: '/about', label: 'About' },
] as const;

export function NotFoundMain() {
  const fontsReady = useFontsReady();

  return (
    <div className="home-landing">
      <HomeHeader />
      <main id="main" tabIndex={-1}>
        <section className="light-band">
          <div className="frame">
            <span className="frame-marker frame-marker-left" aria-hidden="true" />
            <span className="frame-marker frame-marker-right" aria-hidden="true" />
            <div className="pages-head">
              <span className="pages-eyebrow">404</span>
              <h1 className="pages-h1">This page does not exist.</h1>
              <p className="pages-lead">The link may be old. Try one of these:</p>
              <nav aria-label="Pages" className="nf-links">
                {LINKS.map((l) => (
                  <Link key={l.to} to={l.to} className="hero-btn nf-link">
                    {l.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </section>
      </main>
      <HomeFooter ready={fontsReady} />
    </div>
  );
}
