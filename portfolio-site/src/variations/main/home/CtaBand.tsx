import { LANDING } from './landingContent';

export function CtaBand() {
  return (
    <section
      data-section="cta"
      aria-labelledby="heading-cta"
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

        <div className="cta-band">
          <h2 id="heading-cta" className="cta-heading">
            {LANDING.cta.heading}
          </h2>
          <p className="cta-line">{LANDING.cta.line}</p>
          <a className="cta-btn" href={LANDING.cta.href}>
            {LANDING.cta.button}
          </a>
        </div>
      </div>
    </section>
  );
}
