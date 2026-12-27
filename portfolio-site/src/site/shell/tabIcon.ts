/** The little Om in the browser tab sleeps while you are on another tab, and winks when you come back. */
const WINK_MS = 900;

export function liveTabIcon() {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!link || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let timer = 0;
  const show = (name: string) => { link.href = `/${name}.svg`; };
  const onChange = () => {
    window.clearTimeout(timer);
    if (document.hidden) return show("icon-sleep");
    show("icon-wink");
    timer = window.setTimeout(() => show("icon"), WINK_MS);
  };
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onChange);
    show("icon");
  };
}
