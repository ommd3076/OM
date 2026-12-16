import { LANDING } from './landingContent';

export function ToolsStrip() {
  return (
    <section
      data-section="tools"
      aria-label={LANDING.tools.ariaLabel}
      className="light-band"
    >
      <div className="frame">
        <span className="frame-marker frame-marker-left" aria-hidden="true" />
        <span className="frame-marker frame-marker-right" aria-hidden="true" />
        <div className="strip-wrap">
          <div className="strip-grid">
            {LANDING.tools.cells.map((value) => (
              <div key={value} className="strip-cell">
                <span>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
