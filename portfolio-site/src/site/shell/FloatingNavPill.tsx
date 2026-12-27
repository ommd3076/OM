import { Link, useLocation } from "react-router-dom";
import { profile } from "../data/portfolio";
import Mark from "./Mark";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
] as const;

export function FloatingNavPill() {
  const { pathname } = useLocation();
  if (pathname.startsWith("/projects/")) return null;

  return (
    <header className="sticky top-0 z-40 h-[var(--nav-height)] w-full bg-[var(--bg-canvas)]">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-[var(--nav-height)] w-full max-w-[1320px] items-center justify-between px-[16px] min-[700px]:px-[32px]"
      >
        <Link
          to="/"
          className="font-helin-ui inline-flex shrink-0 items-center gap-[10px] text-[15px] min-[700px]:text-[16px] font-normal leading-[24px] text-[var(--ink-primary)] no-underline whitespace-nowrap"
        >
          <span className="hidden min-[700px]:block"><Mark /></span>
          {profile.name}
        </Link>

        <div className="flex items-center gap-[14px] min-[700px]:gap-[32px]">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? "page" : undefined}
                className={`font-helin-ui ${item.href === "/" ? "hidden min-[700px]:inline-flex" : "inline-flex"} h-[44px] items-center text-[15px] font-normal leading-[1.4] no-underline whitespace-nowrap transition-[color] duration-200 ${
                  active
                    ? "text-[var(--ink-primary)]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] focus-visible:text-[var(--ink-primary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <Link
          to="/about#contact"
          className="font-helin-ui inline-flex h-[40px] shrink-0 items-center justify-center rounded-[999px] bg-[var(--blue)] px-[14px] min-[700px]:px-[22px] text-center text-[15px] font-normal leading-none text-[var(--bg-canvas)] no-underline whitespace-nowrap transition-[background-color] duration-200 hover:bg-[var(--blue-hover)]"
        >
          Contact<span className="hidden min-[700px]:inline">&nbsp;me</span>
        </Link>
      </nav>
    </header>
  );
}
