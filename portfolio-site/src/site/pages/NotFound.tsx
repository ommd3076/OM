import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Px } from "../home/Heading";
import "./notfound.css";

// Four shapes in a row; the first keeps leaping over the rest to the back. Point at them and they lock into one tile.
// Point at the button and they build a house. Reference: taqib's 404 page on Collect UI.
type Mode = "run" | "tile" | "house";
const SHAPES = ["dome", "square", "diamond", "cup"] as const;
const HOP = 620;
const WAIT = 420;

export default function NotFound() {
  const row = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("run");

  useEffect(() => {
    const el = row.current!;
    const els = [...el.children] as HTMLElement[];
    const step = () => parseFloat(getComputedStyle(el).getPropertyValue("--step"));
    const x = (slot: number) => (slot - 1.5) * step();
    const seat = (order: HTMLElement[]) => order.forEach((s, i) => { s.style.transform = `translate(${x(i)}px, 0px)`; });
    if (mode !== "run") {
      for (const s of els) s.style.transform = "";
      return;
    }
    let order = els;
    seat(order);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hop: Animation[] = [];
    const leap = () => {
      const [first, ...rest] = order;
      order = [...rest, first];
      seat(order);
      const [a, b, up] = [x(0), x(3), -step() * 1.25];
      hop = [
        first.animate(
          Array.from({ length: 13 }, (_, i) => { const k = i / 12; return { transform: `translate(${a + (b - a) * k}px, ${up * 4 * k * (1 - k)}px)` }; }),
          { duration: HOP, easing: "cubic-bezier(0.45, 0.05, 0.4, 1)" },
        ),
        // It crouches, stretches through the air and lands with a little give.
        (first.firstElementChild as HTMLElement).animate(
          [
            { transform: "rotate(0deg) scale(1.12, 0.86)" },
            { transform: "rotate(90deg) scale(0.92, 1.1)", offset: 0.3 },
            { transform: "rotate(270deg) scale(1, 1)", offset: 0.75 },
            { transform: "rotate(360deg) scale(1.14, 0.84)", offset: 0.92 },
            { transform: "rotate(360deg) scale(1, 1)" },
          ],
          { duration: HOP + 180, easing: "linear" },
        ),
      ];
    };
    const wait = window.setTimeout(leap, 700);
    const id = window.setInterval(() => { if (!document.hidden) leap(); }, HOP + WAIT);
    return () => {
      window.clearTimeout(wait);
      window.clearInterval(id);
      // Hold each shape where it is, so the next formation starts from there.
      hop.forEach((h) => { if (h.playState === "running") { h.commitStyles(); h.cancel(); } });
      for (const s of els) (s.firstElementChild as HTMLElement).style.transform = "";
      void el.offsetWidth;
    };
  }, [mode]);

  const home = { onPointerEnter: () => setMode("house"), onPointerLeave: () => setMode("run"), onFocus: () => setMode("house"), onBlur: () => setMode("run") };
  return (
    <section className="nf" aria-labelledby="heading-nf">
      <div
        className="nf-touch"
        aria-hidden="true"
        onPointerEnter={(e) => { if (e.pointerType === "mouse") setMode("tile"); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setMode("run"); }}
        onClick={() => { if (window.matchMedia("(hover: none)").matches) setMode((m) => (m === "run" ? "tile" : "run")); }}
      >
        <div ref={row} className={`nf-row is-${mode}`}>
          {SHAPES.map((s) => <span key={s} className={`nf-${s}`}><i /></span>)}
        </div>
      </div>
      <h1 id="heading-nf">This place <Px>doesn’t exist.</Px></h1>
      <p>The link is old, or there’s a typo in it. There is still a way back.</p>
      <Link to="/" className="nf-home" {...home}>Go home</Link>
    </section>
  );
}
