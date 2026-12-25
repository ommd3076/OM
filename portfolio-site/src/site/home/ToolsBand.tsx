import { useEffect, useRef } from "react";
import { TOOLS, type Tool } from "../data/tools";

const ROWS = 3;
// Step through the list so neighbours differ in kind and colour (37 and 105 share no factor).
const mixed = TOOLS.map((_, i) => TOOLS[(i * 37) % TOOLS.length]);
const rows = Array.from({ length: ROWS }, (_, r) => mixed.filter((_, i) => i % ROWS === r));

function Tile({ tool }: { tool: Tool }) {
  return (
    <li className="tile" title={tool.name} style={{ backgroundColor: tool.bg, color: tool.ink }}>
      {tool.d ? (
        <>
          <svg viewBox={tool.vb} aria-hidden="true">
            {tool.d.map((d, i) => (
              <path key={i} d={d} fill="currentColor" fillRule="evenodd" />
            ))}
          </svg>
          <span className="sr-only">{tool.name}</span>
        </>
      ) : (
        <span className={`tile-word ${tool.name.length > 10 ? "is-long" : ""}`}>{tool.name}</span>
      )}
    </li>
  );
}

export default function ToolsBand() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-live", Boolean(e?.isIntersecting)), { rootMargin: "100px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className="band">
      {rows.map((row, r) => (
        <div className="band-row" key={r}>
          <div className="band-track" style={{ animationDuration: `${row.length * 1.7}s`, animationDirection: r % 2 ? "reverse" : "normal" }}>
            <ul>{row.map((t) => <Tile key={t.name} tool={t} />)}</ul>
            <ul aria-hidden="true">{row.map((t) => <Tile key={t.name} tool={t} />)}</ul>
          </div>
        </div>
      ))}
    </div>
  );
}
