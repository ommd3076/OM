
import { Link } from "react-router-dom";
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";

const MENU_LINKS = [
  { index: "(01)", label: "Home", href: "/" },
  { index: "(02)", label: "Projects", href: "/projects" },
  { index: "(03)", label: "About", href: "/about" },
  { index: "(04)", label: "Contact", href: "/contact" },
] as const;

interface DarkMenuProps {
  open: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export function DarkMenu({ open, onClose, triggerRef }: DarkMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const mainEl = document.querySelector("main");
    if (mainEl) {
      if (open) {
        mainEl.setAttribute("inert", "");
      } else {
        mainEl.removeAttribute("inert");
      }
    }

    return () => {
      document.querySelector("main")?.removeAttribute("inert");
    };
  }, [open]);

  useEffect(() => {
    const overlay = menuRef.current;
    if (!overlay) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: number | undefined;

    if (!reduced) {
      overlay.style.willChange = "clip-path";
      timer = window.setTimeout(() => {
        overlay.style.willChange = "auto";
      }, open ? 850 : 550);
    }

    if (open) {
      wasOpenRef.current = true;
      const frame = requestAnimationFrame(() => {
        closeBtnRef.current?.focus({ preventScroll: true });
      });

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
          return;
        }

        if (e.key !== "Tab") return;

        const focusables = overlay.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === first || !overlay.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last || !overlay.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      };

      document.addEventListener("keydown", onKeyDown);

      return () => {
        cancelAnimationFrame(frame);
        if (timer !== undefined) window.clearTimeout(timer);
        document.removeEventListener("keydown", onKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      requestAnimationFrame(() => {
        triggerRef.current?.focus({ preventScroll: true });
      });
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [open, onClose, triggerRef]);

  const handleLinkClick = (_href: string) => {
    document.querySelector("main")?.removeAttribute("inert");
    onClose();
  };

  return (
    <div
      ref={menuRef}
      id="dark-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      aria-hidden={!open}
      data-open={open ? "true" : "false"}
      inert={!open}
      className="amogha-dark-menu flex flex-col overflow-y-auto py-6"
    >
      <div className="helin-home-container flex items-center justify-between">
        <span className="text-[14px] leading-[18.48px] tracking-normal text-[var(--menu-ink-muted)]">
          Menu
        </span>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          className="amogha-menu-focus inline-flex h-[40px] items-center rounded-[6px] bg-[var(--menu-control-bg)] px-4 text-[14px] font-medium leading-[16.8px] tracking-normal text-[var(--menu-ink)] transition-colors duration-200 hover:bg-[var(--menu-control-hover)]"
        >
          Close
        </button>
      </div>

      <nav
        aria-label="Full screen navigation"
        className="helin-home-container my-auto py-8"
      >
        <ul className="flex flex-col gap-3 pl-[56px] sm:gap-4 sm:pl-[88px]">
          {MENU_LINKS.map((item, idx) => (
            <li key={item.href}>
              <Link
                to={item.href}
                onClick={() => handleLinkClick(item.href)}
                className="amogha-menu-link amogha-menu-focus relative block w-fit"
              >
                <span className="amogha-menu-index" aria-hidden="true">
                  {item.index}
                </span>
                <span className="amogha-menu-clip">
                  <span
                    className="amogha-menu-rise"
                    style={{ "--menu-i": idx } as CSSProperties}
                  >
                    <span className="amogha-menu-shift">{item.label}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
