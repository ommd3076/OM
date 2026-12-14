import React from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import { HabitCanvas } from './HabitCanvas';

const BENEFITS_HEADING = PORTFOLIO_DATA.benefits.heading;
const SPLIT_AT = BENEFITS_HEADING.indexOf('every');
const HEADING_LINE_1 = SPLIT_AT > 0 ? BENEFITS_HEADING.slice(0, SPLIT_AT).trim() : 'Ten habits behind';
const HEADING_LINE_2 = SPLIT_AT > 0 ? BENEFITS_HEADING.slice(SPLIT_AT).trim() : 'every system I ship.';

const HABIT_ITEMS = PORTFOLIO_DATA.benefits.items.map((item, idx) => ({
  num: String(idx + 1).padStart(2, '0'),
  title: item.title,
  firstSentence: `${item.description.split('.')[0]}.`,
}));

const ENDER_P1 = `${PORTFOLIO_DATA.about.sections[0].paragraphs[0].split('.')[0]}.`;
const ENDER_CANVAS_INDICES = [
  { idx: 0, z: '1' },
  { idx: 2, z: '0' },
  { idx: 4, z: '1' },
  { idx: 5, z: '2' },
  { idx: 7, z: '0' },
  { idx: 9, z: '1' },
];

export const SolutionAndFooter: React.FC = () => {
  return (
    <>
      <div className="solution spacer-fs scene-follow section-blue"><div className="scene-path-follow__hold solution__hold"><div className="solution__travel"><div className="solution__hero"><div className="solution__hero__index"><div className="section-index"><div className="section-index__svg w-embed"><svg width="100%" viewBox="0 0 117 117" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle className="index_path__opacity" opacity="0.1" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>

<circle className="index_path__solid" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>
</svg></div><div className="section-index__index">07</div></div></div><div className="solution__decor w-embed"><svg width="100%" viewBox="0 0 727 727" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="363.25" cy="363.25" r="362" stroke="var(--color-soft)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.91 29.25"/>
    <circle cx="363.009" cy="363.448" r="340.061" transform="rotate(3.04188 363.009 363.448)" stroke="var(--color-soft)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.91 29.25"/>
    <circle cx="363.009" cy="363.448" r="318.667" transform="rotate(3.04188 363.009 363.448)" stroke="var(--color-soft)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.91 29.25"/>
    <circle cx="362.892" cy="362.888" r="292.495" transform="rotate(3.04188 362.892 362.888)" stroke="var(--color-soft)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="0.91 29.25"/>
</svg></div><div className="solution__hero__title"><div className="solution__hero__subt"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">TEN HABITS :</div></div></div><div className="solution__hero__title__serif"><div className="title_serif">{HEADING_LINE_1}</div></div><div className="solution__hero__title__sans"><div className="title_sans">{HEADING_LINE_2}</div></div></div><div className="solution__hero__parag"><p className="parag">{PORTFOLIO_DATA.benefits.summary}</p></div><div className="solution__hero__dot"></div></div><ul role="list" className="solutions__list w-list-unstyled"><li className="solutions__each solutions__each__empty"></li>{HABIT_ITEMS.map((item, i) => (<li key={item.num} className="solutions__each"><div className="solutions__each__media"><HabitCanvas index={i} className="solutions__each__video" /></div><div className="solutions__each__texts"><div className="solutions__each__subt"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">{item.num}</div></div></div><div className="solutions__each__title"><div className="description">{item.title}</div></div><div className="solutions__each__parag"><p className="parag">{item.firstSentence}</p></div></div></li>))}</ul></div></div></div><div className="ender"><div className="ender__holder"><div className="ender__content"><div className="ender__media-layer">{ENDER_CANVAS_INDICES.map(({ idx, z }) => (<div key={idx} data-zindex={z} className="ender__media"><HabitCanvas index={idx} className="solutions__each__video" /></div>))}</div><div className="ender__text-layer"><div className="ender__content__subt"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">NOW, LET&#x27;S BUILD.</div></div></div><div className="ender__content__descr"><div className="description intro-descr ender__descr">{ENDER_P1}</div></div><div className="ender__content__descr2"><div className="description intro-descr ender__descr">Email, GitHub and LinkedIn are just below.</div></div></div></div></div></div><footer className="footer"><div className="footer__hold"><div className="footer__title"><div className="footer__title__hold"><div className="footer__logo"><svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="footer__logo__img"><circle cx="30" cy="30" r="24" stroke="var(--color)" strokeWidth="2.5"/><polyline points="17,41 17,20 30,33 43,20 43,41" stroke="var(--color)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></div><div className="footer__descr"><p className="parag parag__footer">{PORTFOLIO_DATA.identity.footerBio}</p></div></div></div><div className="footer__link"><div className="footer__link__hold"><div className="footer__cta"><a href={`mailto:${PORTFOLIO_DATA.identity.email}`} className="footer__cta__link w-inline-block"><div className="hover-btn w-embed"><svg width="100%" viewBox="0 0 273 42" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="272" height="41" rx="20.5" fill="var(--white)"/>
    <path className="cta-button" d="M136.5 0.5H21C9.67816 0.5 0.5 9.67816 0.5 21C0.5 32.3218 9.67817 41.5 21 41.5H136.5" stroke="var(--color)" strokeWidth="2" />
    <path className="cta-button" d="M136.5 41.5L252 41.5C263.322 41.5 272.5 32.3218 272.5 21C272.5 9.67816 263.322 0.499999 252 0.499998L136.5 0.499988" stroke="var(--color)" strokeWidth="2" />
    <path d="M136.5 0.5H21C9.67816 0.5 0.5 9.67816 0.5 21C0.5 32.3218 9.67817 41.5 21 41.5H136.5" stroke="var(--color-soft)" opacity="0.7" strokeWidth="2" />
    <path d="M136.5 41.5L252 41.5C263.322 41.5 272.5 32.3218 272.5 21C272.5 9.67816 263.322 0.499999 252 0.499998L136.5 0.499988" stroke="var(--color-soft)" opacity="0.7" strokeWidth="2" />
</svg></div><div className="footer__cta__link__span">WRITE DIRECTLY</div></a></div><ul role="list" className="footer__socials w-list-unstyled"><li className="footer__socials__link"><a href={PORTFOLIO_DATA.identity.linkedinUrl} target="_blank" rel="noreferrer" className="footer__socials__a w-inline-block"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text lined">LINKEDIN</div></div></a></li><li className="footer__socials__link"><a href={PORTFOLIO_DATA.identity.githubUrl} target="_blank" rel="noreferrer" className="footer__socials__a w-inline-block"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text lined">GITHUB</div></div></a></li><li className="footer__socials__link"><div className="footer__socials__a"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">CERENETICS</div></div></div></li></ul></div></div><div className="footer__decor"><div className="footer__decor__svg w-embed"><svg width="100%" viewBox="0 0 1850 340" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path className="footer-decor-solid" d="M35.2686 338.908C187.14 177.372 461.874 15.9925 955.769 1.4209C1421.69 -12.3255 1692.58 129.876 1849.27 287.447" stroke="var(--color)"/>
    <path className="footer-decor-solid" d="M0.268638 199.088C164.321 94.5817 403.312 11.6727 750.769 1.42154C1267.16 -13.8139 1543.97 162.512 1691.27 339.014" stroke="var(--color)"/>
    <path opacity="0.5" d="M35.2686 338.908C187.14 177.372 461.874 15.9925 955.769 1.4209C1421.69 -12.3255 1692.58 129.876 1849.27 287.447" stroke="var(--color-soft)"/>
    <path opacity="0.5" d="M0.268638 199.088C164.321 94.5817 403.312 11.6727 750.769 1.42154C1267.16 -13.8139 1543.97 162.512 1691.27 339.014" stroke="var(--color-soft)"/>
</svg></div></div><div className="footer__bottom"><div className="footer__bottom__hold"><div className="footer__copyrights"><div className="subtitle__text">{PORTFOLIO_DATA.identity.copyrightLine}</div></div><a href="/" className="footer__credits__link w-inline-block"><div className="footer__credits lined"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">BUILT BY:</div></div><div className="subtitle__text">{PORTFOLIO_DATA.identity.fullName.toUpperCase()}</div></div></a></div></div></div></footer>
    </>
  );
};
