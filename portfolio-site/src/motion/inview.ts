export function onceInView(
  el: Element,
  cb: () => void,
  threshold = 0.25,
): () => void {
  if (typeof IntersectionObserver === 'undefined') {
    cb();
    return () => {};
  }

  let fired = false;
  const observer = new IntersectionObserver(
    (entries) => {
      if (fired) return;
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
          fired = true;
          observer.disconnect();
          cb();
          break;
        }
      }
    },
    { threshold },
  );

  observer.observe(el);
  return () => {
    observer.disconnect();
  };
}
