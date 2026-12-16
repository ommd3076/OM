// Footer band (main Home, section 4). Links, copyright, and the name set to the
// container width and cropped at its baseline (MN-07, MN-08).
import { LINKS, NAME_FULL } from './content';

const FOOTER_BIO =
  'Third-year ISE student at VVCE Mysuru and Founder at Cerenetics. Building verifiable AI systems, optimization tools, and deterministic software.';
const COPYRIGHT_LINE = '© 2026 Om M Doddamani · Mysuru, India';

const CONTACT_LINKS = [
  { label: 'Email', href: LINKS.email },
  { label: 'GitHub', href: LINKS.github },
  { label: 'LinkedIn', href: LINKS.linkedin },
] as const;

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-inner">
        <nav className="foot-links" aria-label="Contact">
          {CONTACT_LINKS.map((l) => (
            <a key={l.label} href={l.href} className="foot-link">
              {l.label}
            </a>
          ))}
        </nav>
        <p className="foot-copy">
          <span className="foot-copy-line">{FOOTER_BIO}</span>
          <span className="foot-copy-line">{COPYRIGHT_LINE}</span>
        </p>
        <div className="foot-name-wrap">
          <p className="foot-name">{NAME_FULL}</p>
        </div>
      </div>
    </footer>
  );
}
