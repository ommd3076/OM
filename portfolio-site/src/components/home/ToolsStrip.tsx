const TOOLS = [
  'TypeScript',
  'React',
  'Three.js',
  'Express',
  'Vite',
  'Tailwind CSS v4',
] as const;

export default function ToolsStrip() {
  return (
    <section aria-label="Languages and tools" className="amogha-section">
      <div className="amogha-frame-light">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />

        <div className="strip-wrap">
          <div className="strip-grid">
            {TOOLS.map((tool) => (
              <div key={tool} className="strip-cell">
                {tool}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
