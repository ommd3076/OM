import { PORTFOLIO_DATA } from '../../data/portfolio';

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
            <a className="cta-btn" href={`mailto:${identity.email}`}>
              Contact me
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
