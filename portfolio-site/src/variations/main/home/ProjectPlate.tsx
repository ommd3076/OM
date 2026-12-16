// A project "screen": dark plate with the project's own line drawing (plateArt.tsx),
// its index and title. Used for the hero cards, the work marquee and the featured monitor.
// Every string comes from landingContent.ts (which quotes portfolio.ts); nothing is invented.
import { LANDING } from './landingContent';
import { MARQUEE_ART } from './plateArt';

type Plate = (typeof LANDING.plates)[number];

const INDEX: Record<string, string> = Object.fromEntries(
  LANDING.plates.map((p, i) => [p.slug, String(i + 1).padStart(3, '0')]),
);

export function ProjectPlate({
  plate,
  size = 'card',
}: {
  readonly plate: Plate;
  readonly size?: 'card' | 'mini' | 'bare';
}) {
  const Art = MARQUEE_ART[plate.slug];
  return (
    <div className={`pplate pplate-${size}`}>
      <div className="pplate-bar" aria-hidden="true">
        <span className="pplate-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="pplate-index">{INDEX[plate.slug]}</span>
      </div>
      <div className="pplate-art">{Art ? <Art /> : null}</div>
      {size === 'bare' ? null : (
        <div className="pplate-foot">
          <span className="pplate-title">{plate.title}</span>
          {size === 'card' ? <span className="pplate-line">{plate.line}</span> : null}
        </div>
      )}
    </div>
  );
}
