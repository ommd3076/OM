// Marquee of project plates (main Home, section 2). Transform only; the loop
// length is W / 28 px per second, W measured from the rendered track (MN-04).
import { useEffect, useRef, useState } from 'react';
import { HOME_LABELS, PLATES } from './content';
import { MARQUEE_ART } from './plateArt';
import { marqueeStopped } from '../../../motion/pause';

// A plate shows its drawing (plateArt.tsx). A real capture at public/shots/<slug>.webp,
// when the file exists, is laid over the drawing; if it is missing, the image is removed
// and the drawing stays (04 section 4.2.4).
const hideMissing = (e: { currentTarget: HTMLImageElement }) => { e.currentTarget.style.display = 'none'; };

export function Marquee() {
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const half = el.scrollWidth / 2;
      el.style.setProperty('--loop', `${(half / 28).toFixed(2)}s`);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const stopped = marqueeStopped({ paused, hovered, focused, offscreen });

  return (
    <section
      ref={root}
      className="plates"
      aria-label="Projects"
      data-paused={stopped ? 'true' : 'false'}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <div className="plates-head">
        <button type="button" className="plates-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? HOME_LABELS.play : HOME_LABELS.pause}
        </button>
      </div>
      <div className="marquee">
        <ul ref={track} className="marquee-track">
          {PLATES.map((p) => (
            <li key={p.slug} className="plate">
              <a className="plate-face" href={p.href}>
                <span className="plate-media">
                  {MARQUEE_ART[p.slug]?.()}
                  <img className="plate-shot" src={`/shots/${p.slug}.webp`} alt="" onError={hideMissing} />
                </span>
                <span className="plate-title">{p.title}</span>
              </a>
              <span className="plate-caption">{p.line}</span>
            </li>
          ))}
          {PLATES.map((p) => (
            <li key={`${p.slug}-dup`} className="plate" aria-hidden="true">
              <a className="plate-face" href={p.href} tabIndex={-1}>
                <span className="plate-media">
                  {MARQUEE_ART[p.slug]?.()}
                  <img className="plate-shot" src={`/shots/${p.slug}.webp`} alt="" onError={hideMissing} />
                </span>
                <span className="plate-title">{p.title}</span>
              </a>
              <span className="plate-caption">{p.line}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
