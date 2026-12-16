
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export function LenisGsapSync() {
  const pathname = useLocation().pathname;
  const lenisRef = useRef<import("lenis").default | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let rafCallback: ((time: number) => void) | null = null;

    const cleanup = () => {
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
        rafCallback = null;
      }
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    const start = async () => {
      if (media.matches || disposed) return;
      const { default: Lenis } = await import("lenis");
      if (disposed || media.matches || lenisRef.current) return;

      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
        anchors: true,
        stopInertiaOnNavigate: true,
      });

      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    };

    const onChange = () => {
      if (media.matches) {
        cleanup();
      } else {
        void start();
      }
    };

    onChange();
    media.addEventListener("change", onChange);

    return () => {
      disposed = true;
      media.removeEventListener("change", onChange);
      cleanup();
    };
  }, []);

  useEffect(() => {
    // Scroll to top cleanly on route change unless hash anchor is targeted
    if (!window.location.hash) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    }
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
