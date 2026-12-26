import type Lenis from "lenis";

/** The page's one smooth scroller, and when something last jumped the page on purpose. */
export const scroll: { lenis: Lenis | null; jumped: number } = { lenis: null, jumped: 0 };
