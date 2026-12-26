import { useEffect, useRef } from "react";
import type { PortfolioProject } from "../data/portfolio";

// Films: /films. A screen recording saved as assets/films/<slug>.mp4 replaces one.
const FILMS = import.meta.glob<string>("../assets/films/*.mp4", { eager: true, query: "?url", import: "default" });
const STILLS = import.meta.glob<string>("../assets/films/*.webp", { eager: true, query: "?url", import: "default" });
const SHOTS = import.meta.glob<string>("../assets/shots/*.webp", { eager: true, query: "?url", import: "default" });

export const filmOf = (slug: string) => FILMS[`../assets/films/${slug}.mp4`];
/** A real screenshot, or the film's still frame. */
export const stillOf = (slug: string) => SHOTS[`../assets/shots/${slug}.webp`] ?? STILLS[`../assets/films/${slug}.webp`];

export default function Film({ project, on, eager }: { project: Pick<PortfolioProject, "slug" | "title">; on: boolean; eager?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    v.currentTime = 0;
    void v.play().catch(() => {});
  }, [on]);
  return <video ref={ref} src={filmOf(project.slug)} poster={stillOf(project.slug)} muted loop playsInline preload={eager ? "auto" : "none"} aria-label={`Animated explainer for ${project.title}`} />;
}
