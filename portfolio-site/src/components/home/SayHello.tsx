import { PORTFOLIO_DATA } from '../../data/portfolio';
import GlowButton from '../ui/GlowButton';

export default function SayHello() {
  const { identity } = PORTFOLIO_DATA;

  return (
    <section
      id="say-hello"
      aria-labelledby="heading-say-hello"
      className="amogha-dark-band"
    >
      <div className="amogha-frame-dark">
        <div className="cta-band">
          <h2 id="heading-say-hello" className="cta-heading">
            Say hello
          </h2>
          <p className="cta-line">{identity.toastTitle}</p>
          <div className="cta-btn-wrap">
            <GlowButton size="md" href={`mailto:${identity.email}`}>
              Contact me
            </GlowButton>
          </div>
        </div>
      </div>
    </section>
  );
}
