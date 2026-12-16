
import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { profile } from "../data/portfolio";
import { DarkMenu } from "./DarkMenu";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
] as const;

export function FloatingNavPill() {
  const pathname = useLocation().pathname || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  if (pathname.startsWith("/projects/")) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-[var(--nav-height)] w-full bg-[var(--bg-canvas)]">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex h-[var(--nav-height)] w-full max-w-[1320px] items-center justify-between px-[20px] min-[700px]:px-[32px]"
        >
          <Link
            to="/"
            className="font-helin-ui shrink-0 text-[16px] font-normal leading-[24px] text-[var(--ink-primary)] no-underline whitespace-nowrap"
          >
            {profile.name}
          </Link>

          <div className="ml-auto mr-[16px] flex items-center gap-[32px] min-[700px]:mx-0">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`font-helin-ui hidden min-[700px]:inline-flex items-center text-[15px] font-normal leading-[1.4] no-underline whitespace-nowrap transition-[color] duration-200 ${
                    active
                      ? "text-[var(--ink-primary)]"
                      : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] focus-visible:text-[var(--ink-primary)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <button
              ref={menuTriggerRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="dark-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="font-helin-ui inline-flex cursor-pointer items-center border-0 bg-transparent p-0 text-[15px] font-normal leading-[1.4] text-[var(--ink-secondary)] whitespace-nowrap transition-[color] duration-200 hover:text-[var(--ink-primary)] focus-visible:text-[var(--ink-primary)]"
            >
              Menu
            </button>
          </div>

          <Link
            to="/contact"
            className="font-helin-ui inline-flex h-[40px] min-w-[105px] shrink-0 items-center justify-center rounded-[999px] bg-[var(--blue)] px-[22px] text-center text-[15px] font-normal leading-none text-[var(--bg-canvas)] no-underline shadow-none whitespace-nowrap transition-[background-color] duration-200 hover:bg-[var(--blue-hover)]"
          >
            Contact me
          </Link>
        </nav>
      </header>

      <DarkMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        triggerRef={menuTriggerRef}
      />
    </>
  );
}
