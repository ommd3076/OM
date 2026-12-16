// The hero window: a dark index of the five projects (number, drawing, title, line).
// Strings come from landingContent.ts; the drawings from plateArt.tsx.
import { LANDING } from './landingContent';
import { MARQUEE_ART } from './plateArt';

export function HeroIndex() {
  return (
    <div className="hindex" aria-label="Project index">
      <div className="hindex-bar" aria-hidden="true">
        <span className="pplate-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="hindex-path">om-m-doddamani / work</span>
        <span className="hindex-count">{String(LANDING.plates.length).padStart(2, '0')}</span>
      </div>
      <ol className="hindex-list">
        {LANDING.plates.map((plate, i) => {
          const Art = MARQUEE_ART[plate.slug];
          return (
            <li key={plate.slug} className="hindex-row">
              <span className="hindex-num">{String(i + 1).padStart(3, '0')}</span>
              <span className="hindex-art" aria-hidden="true">
                {Art ? <Art /> : null}
              </span>
              <span className="hindex-title">{plate.title}</span>
              <span className="hindex-line">{plate.line}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
