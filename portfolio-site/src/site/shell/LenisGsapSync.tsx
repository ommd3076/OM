
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLocation } from "react-router-dom";
import { useEffect, useRef } from "react";
import { scroll } from "./scroll";

gsap.registerPlugin(ScrollTrigger);

export function LenisGsapSync() {
  const { pathname, hash, key } = useLocation();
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
      scroll.lenis = null;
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
        // The Projects page is a sequence, so a very fast wheel is slowed down there.
        virtualScroll: (d) => {
          if (window.location.pathname === "/projects") d.deltaY = Math.max(-110, Math.min(110, d.deltaY * 0.75));
          return true;
        },
      });

      lenisRef.current = lenis;
      scroll.lenis = lenis;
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
    // A new page starts at the top, unless the link points at a section of it.
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      const smooth = Boolean(lenisRef.current) && window.scrollY > 0;
      if (smooth) lenisRef.current?.scrollTo(target, { offset: -52 });
      else window.scrollTo(0, window.scrollY + target.getBoundingClientRect().top - 52);
    } else if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, hash, key]);

  return null;
}
