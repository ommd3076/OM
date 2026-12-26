import { useEffect, useRef, type RefObject } from "react";
import { scroll } from "../shell/scroll";

const MOVE_S = 0.95;
const HOLD_MS = 1150;

/**
 * A tall section with a sticky child, split into n steps. A flick of the wheel moves one step, however fast
 * the mouse is set, and arriving at speed always stops at the first step instead of flying past it.
 * Touch, keyboard and reduced motion keep ordinary scrolling.
 */
export function useSteps(ref: RefObject<HTMLElement | null>, n: number, onStep: (i: number) => void) {
  const cb = useRef(onStep);
  cb.current = onStep;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let [until, wheelAt, wheelAbs, prev] = [0, -1e9, 0, window.scrollY];
    const box = () => {
      const pin = el.firstElementChild as HTMLElement;
      const start = window.scrollY + el.getBoundingClientRect().top - (parseFloat(getComputedStyle(pin).top) || 0);
      return { start, room: Math.max(1, el.offsetHeight - pin.offsetHeight) };
    };
    const index = (y: number, b: { start: number; room: number }) => Math.min(n - 1, Math.max(0, Math.floor(((y - b.start) / b.room) * n)));
    const go = (i: number, b: { start: number; room: number }) => {
      until = performance.now() + HOLD_MS;
      cb.current(i);
      scroll.lenis?.scrollTo(b.start + (b.room * (i + 0.5)) / n, { duration: MOVE_S, easing: (t) => 1 - (1 - t) ** 3, lock: true, force: true });
    };

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const b = box();
      const end = b.start + b.room;
      if (now >= until) {
        const wheeled = scroll.lenis && now - wheelAt < 1500 && now - scroll.jumped > 1500;
        if (wheeled && prev < b.start && y >= b.start) go(0, b);
        else if (wheeled && prev > end && y <= end) go(n - 1, b);
        else cb.current(index(y, b));
      }
      prev = y;
    };
    const onWheel = (e: WheelEvent) => {
      if (!scroll.lenis || e.ctrlKey || !e.deltaY) return;
      const now = performance.now();
      const [gap, abs, before] = [now - wheelAt, Math.abs(e.deltaY), wheelAbs];
      wheelAt = now;
      wheelAbs = abs;
      const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
      if (now < until) return stop();
      const b = box();
      const y = window.scrollY;
      if (y < b.start - 1 || y > b.start + b.room + 1) return;
      const next = index(y, b) + Math.sign(e.deltaY);
      if (next < 0 || next >= n) return; // leave the section with ordinary scrolling
      stop();
      // The tail of a trackpad swipe keeps sending smaller and smaller events; those are not a new flick.
      if (gap < 140 && abs <= before && now - until < 250) return;
      go(next, b);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel, { capture: true });
    };
  }, [ref, n]);
}
