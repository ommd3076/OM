import { LANDING } from './landingContent';

export function NowBand() {
  return (
    <section
      data-section="now"
      aria-labelledby="heading-now"
      className="dark-band"
    >
      <div className="frame">
        <span
          className="frame-marker frame-marker-left frame-marker-seam-l2d"
          aria-hidden="true"
        />
        <span
          className="frame-marker frame-marker-right frame-marker-seam-l2d"
          aria-hidden="true"
        />

        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              {LANDING.now.tag}
            </span>
            <h2 id="heading-now" className="intro-heading">
              {LANDING.now.heading}
            </h2>
          </div>
        </div>

        <div className="now-grid">
          {LANDING.now.cards.map((card) => (
            <div key={card.title} className="now-card">
              <h3 className="now-card-title">{card.title}</h3>
              <p className="now-card-body">{card.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
