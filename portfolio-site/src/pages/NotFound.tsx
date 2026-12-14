import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../data/portfolio';

export default function NotFound() {
  const { identity, notFound } = PORTFOLIO_DATA;

  useEffect(() => {
    document.title = identity.fullName;
  }, [identity.fullName]);

  return (
    <main className="page-container section-block">
      <p className="label-caps">{notFound.code}</p>
      <h1 className="section-heading">{notFound.heading}</h1>
      <p className="body-copy">{notFound.summary}</p>
      <ul className="link-row">
        {notFound.recoveryLinks.map((link) => (
          <li key={link.id}>
            {link.isRoute ? (
              <Link className="inline-link label-caps" to={link.href}>
                {link.label}
              </Link>
            ) : (
              <a className="inline-link label-caps" href={link.href}>
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
