
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { profile } from "../data/portfolio";

export function QuietFooter() {
  const pathname = useLocation().pathname || "/";

  if (
    pathname === "/" ||
    pathname.startsWith("/projects/")
  ) {
    return null;
  }

  return (
    <footer className="relative z-10 helin-home-container pt-10 pb-12">
      <div className="flex flex-col items-center justify-between gap-4 py-1.5 sm:flex-row">
        {profile.footerLinks.length > 0 && (
          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center justify-center gap-8 text-[11px] leading-[13.2px] tracking-[-0.5px] text-[var(--ink-footer)]"
          >
            {profile.footerLinks.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors duration-200 hover:text-[var(--ink-primary)]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className="transition-colors duration-200 hover:text-[var(--ink-primary)]"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
        )}

        <p className="text-[12px] leading-[18px] text-[var(--ink-role)]">
          {profile.copyright}
        </p>
      </div>
    </footer>
  );
}
