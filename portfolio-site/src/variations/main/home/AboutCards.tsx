import { Link } from 'react-router-dom';
import { LANDING } from './landingContent';

export function AboutCards() {
  return (
    <section
      data-section="about"
      aria-label={LANDING.about.ariaLabel}
      className="light-band"
    >
      <div className="frame">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />

        <div className="about-grid">
          {LANDING.about.cards.map((card) => (
            <Link
              key={card.title}
              to={LANDING.about.linkHref}
              className="about-card"
            >
              <h2 className="about-card-title">{card.title}</h2>
              <p className="about-card-body">{card.body}</p>
              <span className="about-card-link">
                {LANDING.about.link}
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path
                    d="M0 5h9M5.5 1.5 9 5l-3.5 3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                </svg>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
