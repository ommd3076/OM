import { PORTFOLIO_DATA } from '../../data/portfolio';

export default function CollegeBento() {
  const { identity } = PORTFOLIO_DATA;

  return (
    <section
      id="college"
      aria-labelledby="heading-college"
      className="amogha-section"
    >
      <div className="amogha-frame-light">
        <div className="intro-block">
          <div className="intro-copy">
            <span className="intro-tag" aria-hidden="true">
              [05]
            </span>
            <h2 id="heading-college" className="intro-heading">
              College &amp; papers
            </h2>
          </div>
        </div>

        <div className="amogha-college-body">
          <div className="bento-grid amogha-bento-grid">
            <div className="bento-card bento-card--cream bento-card--education">
              <h3 className="bento-heading">Education</h3>
              <p className="body-copy" style={{ marginBottom: 0 }}>
                {identity.education}
              </p>
            </div>

            <div className="bento-card bento-card--ultramarine bento-card--papers">
              <h3 className="bento-heading">Papers</h3>
              <p className="body-copy" style={{ marginBottom: 0 }}>
                A few papers are under review. One is accepted at Elsevier and not yet published.
              </p>
            </div>

            <div className="bento-card bento-card--cream bento-card--contact">
              <h3 className="bento-heading">Contact</h3>
              <ul className="link-row" style={{ margin: 0 }}>
                <li>
                  <a className="inline-link label-caps" href={`mailto:${identity.email}`}>
                    {identity.email}
                  </a>
                </li>
                <li>
                  <a
                    className="inline-link label-caps"
                    href={identity.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {identity.githubUrl}
                  </a>
                </li>
                <li>
                  <a
                    className="inline-link label-caps"
                    href={identity.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {identity.linkedinUrl}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
