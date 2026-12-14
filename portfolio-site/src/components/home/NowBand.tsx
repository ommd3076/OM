import { PORTFOLIO_DATA } from '../../data/portfolio';
import SpiralClock from '../about/SpiralClock';

export default function NowBand() {
  const { identity } = PORTFOLIO_DATA;

  return (
    <section
      id="now"
      aria-labelledby="heading-now"
      className="amogha-dark-band"
    >
      <div className="amogha-frame-dark">
        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              [02]
            </span>
            <h2 id="heading-now" className="intro-heading">
              Where I am now
            </h2>
          </div>
        </div>

        <div className="now-grid">
          <div className="now-card">
            <p className="now-card-line">{identity.education}</p>
            <p className="now-card-line">{identity.company}</p>
            <p className="now-card-line">{identity.roleHeadline}</p>
          </div>

          <div className="now-clock">
            <SpiralClock />
          </div>
        </div>
      </div>
    </section>
  );
}
