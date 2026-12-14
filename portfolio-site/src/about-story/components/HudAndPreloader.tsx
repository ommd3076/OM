import React from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';

const NOTE_PARAGRAPHS: readonly string[] = [
  ...PORTFOLIO_DATA.identity.readmeSections[2].body,
  ...PORTFOLIO_DATA.about.sections[0].paragraphs,
];

export const HudAndPreloader: React.FC = () => {
  return (
    <>
      <div className="preloader" role="button" tabIndex={0} aria-label="Enter About — Om M Doddamani"><div className="preloader__hold"><div className="preloader__content"><div className="preloader__svg w-embed"><svg width="100%" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="30" r="24" strokeWidth="2" opacity="0.35" stroke="var(--color)"/>
    <circle className="rect-solid" cx="30" cy="30" r="24" strokeWidth="2" stroke="var(--color)"/>
    <polyline points="17,41 17,20 30,33 43,20 43,41" stroke="var(--color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35"/>
    <polyline className="rect-solid" points="17,41 17,20 30,33 43,20 43,41" stroke="var(--color)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
</svg></div><div className="preloader__loading"><div className="preloader__span">Calibrating</div><div className="preloader__dots"></div><div className="preloader__dots"></div><div className="preloader__dots"></div><div className="preloader__dots"></div><div className="preloader__enter">Enter</div></div></div></div></div><a href="/" aria-label="Om M Doddamani Home" className="main-logo w-inline-block"><svg width="40" height="40" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="main-logo__svg"><circle cx="30" cy="30" r="24" stroke="var(--color)" strokeWidth="2.5"/><polyline points="17,41 17,20 30,33 43,20 43,41" stroke="var(--color)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></a><div className="cursor-insight"><div className="cursor-insight__hold"><div className="cursor-insight__follow"></div><div className="cursor-insight__bg"></div><div className="cursor-insight__text">Play insight</div></div></div><div className="trg-note" role="button" tabIndex={0} aria-label="Open A Note"><div className="trg-note__hold"><div className="subtitle__text lined trg-note__text">A NOTE</div><div className="trg-note__svg w-embed"><svg width="100%" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="52" height="52" rx="26" fill="#FEF1D0"/>
<rect className="trg-note__border" x="2.5" y="2.5" width="47" height="47" rx="23.5" stroke="#002E77"/>
<rect className="trg-note__dot" x="20" y="20" width="3.5" height="3.5" rx="1.75" fill="#002E77"/>
<rect className="trg-note__dot" x="20" y="28.5" width="3.5" height="3.5" rx="1.75" fill="#002E77"/>
<rect className="trg-note__dot" x="28.5" y="20" width="3.5" height="3.5" rx="1.75" fill="#002E77"/>
<rect className="trg-note__dot" x="28.5" y="28.5" width="3.5" height="3.5" rx="1.75" fill="#002E77"/>
</svg></div></div></div><div className="trg-sound" role="button" tabIndex={0} aria-label="Toggle Sound" aria-pressed="false"><div className="trg-sound__hold"><div className="trg-sound__svg w-embed"><svg className="sound-svg" viewBox="0 0 10 5" width="100%">
  <polyline
    className="wave"
    vectorEffect="non-scaling-stroke"
    fill="none"
    stroke="#2451b5"
    strokeWidth="2"
    points="0,2.5 1,2.5 2,2.5 3,2.5 4,2.5 5,2.5 6,2.5 7,2.5 8,2.5 9,2.5 10,2.5"
  ></polyline>
</svg></div></div></div><section className="note"><div className="note__hold"><div className="note__fader"><div className="note__fader__layer note__fader__soft"></div></div><div className="note__content"><div className="note__video__wrap"><img src="/om-portrait.png" alt="Om M Doddamani" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '15% 15%', display: 'block' }} /></div><div className="note__texts"><div className="note__title"><div className="description note__descr">A note from Om</div></div><div className="note__descr note__descr__parags"><div className="parag note__parag">{NOTE_PARAGRAPHS.map((p, idx) => (<React.Fragment key={idx}>{idx > 0 && (<><br /><br /></>)}{p}</React.Fragment>))}</div></div><ul role="list" className="note__list w-list-unstyled"><li className="note__list__each"><a href="/" className="note__list__a lined w-inline-block"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text note__credit">Om M Doddamani · Mysuru</div></div></a></li></ul><a href="#" className="note__texts__cta w-inline-block"></a></div><div className="note__close" role="button" tabIndex={0} aria-label="Close A Note"><div className="note__close__text">Close</div></div></div></div></section><div className="pattern"></div><div className="insights"><div className="insights__hold"><div className="insights__fader"></div><div className="insights__-content"><div className="insights__counter"><div className="insights__counter__svg w-embed"><svg width="100%" viewBox="0 0 117 117" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle className="index_path__opacity" opacity="0.1" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>

<circle className="index_path__solid" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>
</svg></div><div className="insights__counter__numbers"><div className="insights__counter__dyna">00</div><div className="insights__counter__static">/ 06</div></div></div><div className="insights__insight"><div className="insights__insight__text">{PORTFOLIO_DATA.identity.footerResurfaceHeading}</div></div></div></div></div><div className="insigh-pannel"><div className="insigh-pannel__hold"><div className="insights__text">Find the engineering Insights</div><ul role="list" className="insights__indic-lis w-list-unstyled"><li data-insi-indic="its_preparation" className="insigh-pannel__each"><div className="insights__active-bg"></div><div className="insigh-pannel__each__index">1<br/></div><div className="insights__dot"></div></li><li data-insi-indic="wont_rest" className="insigh-pannel__each"><div className="insights__active-bg"></div><div className="insigh-pannel__each__index">2</div><div className="insights__dot"></div></li><li data-insi-indic="cant_dream" className="insigh-pannel__each"><div className="insights__active-bg"></div><div className="insigh-pannel__each__index">3<br/></div><div className="insights__dot"></div></li><li data-insi-indic="overheat" className="insigh-pannel__each"><div className="insights__active-bg"></div><div className="insigh-pannel__each__index">4</div><div className="insights__dot"></div></li><li data-insi-indic="mind_logoff" className="insigh-pannel__each"><div className="insights__active-bg"></div><div className="insigh-pannel__each__index">5</div><div className="insights__dot"></div></li><li data-insi-indic="sleep_maint" className="insigh-pannel__each"><div className="insights__active-bg"></div><div className="insigh-pannel__each__index">6</div><div className="insights__dot"></div></li></ul></div></div>
    </>
  );
};
