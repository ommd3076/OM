import React from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import { createPixelTextureUrl } from '../utils/pixelTexture';

const PENDULUM_TEX_LEFT = createPixelTextureUrl(301);
const PENDULUM_TEX_RIGHT = createPixelTextureUrl(302);
const TRACK_HEADING_PARTS = PORTFOLIO_DATA.pricingSection.heading.split(', ');
const SHOWCASE_HEADING = PORTFOLIO_DATA.showcaseIntro.heading;
const SHOWCASE_SPLIT_AT = SHOWCASE_HEADING.indexOf('systems');
const SHOWCASE_LINE_1 = SHOWCASE_SPLIT_AT > 0 ? SHOWCASE_HEADING.slice(0, SHOWCASE_SPLIT_AT).trim() : 'Verified public';
const SHOWCASE_LINE_2 = SHOWCASE_SPLIT_AT > 0 ? SHOWCASE_HEADING.slice(SHOWCASE_SPLIT_AT).trim() : 'systems & research.';

export const EncounterAndCans: React.FC = () => {
  return (
    <>
      <section className="encouter"><div className="encouter__hold"><div className="encouter__top"><div className="encouter__index"><div className="section-index"><div className="section-index__svg w-embed"><svg width="100%" viewBox="0 0 117 117" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle className="index_path__opacity" opacity="0.1" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>

<circle className="index_path__solid" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>
</svg></div><div className="section-index__index">04</div></div></div><div data-anima="texts" className="encouter__title"><div className="encounter__title__serif"><div className="title_serif">{`${TRACK_HEADING_PARTS[0]},`}</div></div><div className="encounter__title__sans"><div className="title_sans encounter__title__sans__title">{TRACK_HEADING_PARTS[1] ?? 'one engineering discipline.'}</div></div></div></div><div className="encounter__pendulum__wrapper"><div className="encounter__pendulum"><ul role="list" className="encounter__pendulum__list w-list-unstyled"><li className="encounter__pendulum__each"><div className="pendulum__string"></div><div className="pendulum__ball"><div className="pendulum__ball__border"><div className="pendulum__ball__img"><img src={PENDULUM_TEX_LEFT} loading="lazy" alt="" /></div></div></div></li><li className="encounter__pendulum__each"><div className="pendulum__string"></div><div className="pendulum__ball"><div className="pendulum__ball__border"><div className="pendulum__ball__img pendulum__ball__img__middle"></div></div></div></li><li className="encounter__pendulum__each"><div className="pendulum__string"></div><div className="pendulum__ball"><div className="pendulum__ball__border"><div className="pendulum__ball__img"><img src={PENDULUM_TEX_RIGHT} loading="lazy" alt="" /></div></div></div></li></ul></div></div><div className="encounter__bottom"><div data-anima="parag" className="encounter__bottom__left"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">ENGINEERING</div></div><p className="parag">{PORTFOLIO_DATA.about.sections[0].paragraphs[1]}</p></div><div data-anima="parag" className="encounter__bottom__right"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">RESEARCH</div></div><p className="parag">{PORTFOLIO_DATA.about.sections[2].paragraphs[0]}</p></div></div></div></section><section className="drop-cans scene-cans section-blue"><div className="drop-cans__hold"><div className="drop-cans__top"><div className="drop-cans__subt"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">SELECTED SYSTEMS</div></div></div><div data-anima="texts" className="drop-cans__title"><div className="drop-cans__title__serif"><div className="title_serif">{SHOWCASE_LINE_1}</div></div><div className="drop-cans__title__sans"><div className="title_sans">{SHOWCASE_LINE_2}</div></div></div></div><div className="drop-cans__svg"><div className="cycle__cycle"><div className="cycle__circle cycle__circle3 w-embed"><svg width="100%" viewBox="0 0 1031 1030" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M515.5 0.413086C799.975 0.413086 1030.59 230.802 1030.59 515C1030.59 799.198 799.975 1029.59 515.5 1029.59C231.025 1029.59 0.413086 799.198 0.413086 515C0.413086 230.802 231.025 0.413086 515.5 0.413086Z" stroke="var(--color-soft)" strokeWidth="1"/>
</svg></div><div className="cycle__circle cycle__circle2 w-embed"><svg width="100%" viewBox="0 0 1031 1030" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M515.5 0.413086C799.975 0.413086 1030.59 230.802 1030.59 515C1030.59 799.198 799.975 1029.59 515.5 1029.59C231.025 1029.59 0.413086 799.198 0.413086 515C0.413086 230.802 231.025 0.413086 515.5 0.413086Z" stroke="var(--color-soft)" strokeWidth="1"/>
</svg></div><div className="cycle__circle w-embed"><svg width="100%" viewBox="0 0 1031 1030" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M515.5 0.413086C799.975 0.413086 1030.59 230.802 1030.59 515C1030.59 799.198 799.975 1029.59 515.5 1029.59C231.025 1029.59 0.413086 799.198 0.413086 515C0.413086 230.802 231.025 0.413086 515.5 0.413086Z" stroke="var(--color-soft)" strokeWidth="1"/>
</svg></div><div className="cycle__directions__svg w-embed"><svg width="100%" viewBox="0 0 779 766" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="389.54" cy="389.304" r="341.834" stroke="var(--color)" strokeWidth="0.826685"/>
<path d="M342.057 93.821L388.821 47.0566L342.057 0.292272" stroke="var(--color)" strokeWidth="0.826685"/>
<path d="M684.292 342.539L731.057 389.304L777.821 342.539" stroke="var(--color)" strokeWidth="0.826685"/>
<path d="M422.36 674.521L389.292 731.795L446.567 764.862" stroke="var(--color)" strokeWidth="0.826685"/>
<path d="M93.821 436.069L47.0566 389.305L0.292272 436.069" stroke="var(--color)" strokeWidth="0.826685"/>
</svg></div></div></div><div className="drop-cans__bottom"><div data-anima="parag" className="drop-cans__bottom__left"><div className="description">{PORTFOLIO_DATA.showcaseIntro.summary}</div></div></div></div></section><div className="spacer-fs section-blue scene-phone-before typog"><div className="typog__hold"><div className="typog__travel"><ul role="list" className="typog__words w-list-unstyled"><li className="typog__word"><div className="typog__word__text">Instruments</div></li><li className="typog__word"><div className="typog__word__text">Expand</div></li><li className="typog__word"><div className="typog__word__text">Capability</div></li><li className="typog__word typog__word-sun"><div className="typog__word__text"><div className="typog__word__sun w-embed"><svg width="100%" viewBox="0 0 146 146" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect x="1.5" y="1.5" width="143" height="143" stroke="var(--soft)" strokeWidth="2"/>
<circle cx="73" cy="73" r="71.5" stroke="var(--soft)" strokeWidth="2"/>
</svg></div></div></li></ul></div></div></div><div className="spacer-fs scene-phone"><div data-anima="parag" className="scene-phone__description"><div className="description descr-phone">Founder at Cerenetics.</div></div><div data-anima="parag" className="scene-phone__description scene-phone__description__left"><div className="description descr-phone">A startup focused on intelligent, practical software solutions for real-world problems.</div></div><div data-anima="parag" className="scene-phone__description"><div className="description descr-phone">Third-year ISE student at VVCE, Mysuru.</div></div></div>
    </>
  );
};
