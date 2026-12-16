// Hero (DIRECTION 5 item 1, R13): name, one sentence, one smoked-glass action. Centred in
// the first screen at 1536 x 864, 1536 x 690, 1280 x 800 and 390 x 844.
import { HERO, NAME_FULL } from './content';
import { ScrollCue } from '../Shell';

export function Hero() {
  return (
    <section className="hero" aria-label="Introduction">
      <div className="hero-backdrop" aria-hidden="true" />
      <div className="hero-body">
        <h1 className="hero-name">{NAME_FULL}</h1>
        <p className="hero-sentence">{HERO.sentence}</p>
        <a className="hero-pill" href={HERO.href}>
          <span className="hero-pill-label">{HERO.label}</span>
        </a>
      </div>
      <ScrollCue />
    </section>
  );
}
