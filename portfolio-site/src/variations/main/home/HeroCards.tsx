import type { CSSProperties } from 'react';
import { LANDING } from './landingContent';

const TRACKS = [
  { k: -2, plate: LANDING.plates[3] },
  { k: -1, plate: LANDING.plates[1] },
  { k: 0, plate: LANDING.plates[0] },
  { k: 1, plate: LANDING.plates[2] },
  { k: 2, plate: LANDING.plates[4] },
] as const;

export function HeroCards() {
  return (
    <>
      {TRACKS.map(({ k, plate }) => {
        const dist = Math.abs(k);
        const topDesktop = dist === 0 ? '418px' : dist === 1 ? '478px' : '538px';
        const topMobile = dist === 0 ? '388px' : dist === 1 ? '448px' : '508px';
        const delay = dist === 0 ? '300ms' : dist === 1 ? '390ms' : '480ms';
        const zIndex = dist === 0 ? 3 : dist === 1 ? 2 : 1;

        return (
          <div
            key={plate.slug}
            data-hero-card-track={k}
            className="hero-card-track"
            style={
              {
                '--k': k,
                '--card-top-desktop': topDesktop,
                '--card-top-mobile': topMobile,
                '--card-z': zIndex,
              } as CSSProperties
            }
          >
            <div
              data-hero-card={k}
              className="hero-card"
              style={{ '--card-delay': delay } as CSSProperties}
            >
              <p className="hero-card-caption">
                <span className="ph">{plate.title}</span>
              </p>
            </div>
          </div>
        );
      })}
    </>
  );
}
