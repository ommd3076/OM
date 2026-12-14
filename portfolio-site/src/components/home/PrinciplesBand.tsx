import { PORTFOLIO_DATA } from '../../data/portfolio';
import CapsuleStack from '../principles/CapsuleStack';

export default function PrinciplesBand() {
  const { benefits } = PORTFOLIO_DATA;

  return (
    <section
      id="principles"
      aria-labelledby="heading-principles"
      className="amogha-section"
    >
      <div className="amogha-frame-light">
        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              [06]
            </span>
            <h2 id="heading-principles" className="intro-heading">
              Principles
            </h2>
            <p className="intro-caption">{benefits.heading}</p>
          </div>
        </div>

        <div className="amogha-principles-body">
          <CapsuleStack items={benefits.items} palette="amogha" />
        </div>
      </div>
    </section>
  );
}
