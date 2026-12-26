import { useEffect, useRef, useState, type RefObject } from "react";

/** True from the first time the element is well inside the window. It never turns back. */
export function useSeen<T extends HTMLElement>(margin = "0px 0px -22% 0px"): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting || e.boundingClientRect.top < 0) setSeen(true); }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [margin, seen]);
  return [ref, seen];
}

/** How far a tall section with a sticky child has scrolled, 0 to 1. */
export function useProgress(ref: RefObject<HTMLElement | null>, onChange: (v: number) => void) {
  const cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const pin = el.firstElementChild as HTMLElement;
      const top = parseFloat(getComputedStyle(pin).top) || 0;
      const room = el.offsetHeight - pin.offsetHeight;
      cb.current(room > 0 ? Math.min(1, Math.max(0, (top - el.getBoundingClientRect().top) / room)) : 1);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [ref]);
}
