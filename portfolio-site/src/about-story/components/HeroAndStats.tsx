import React from 'react';
import { getSquarePixelPatternUrl } from '../utils/pixelPattern';

const STATS_CENTER_TEX = getSquarePixelPatternUrl(11);
const STATS_RING_TEX = getSquarePixelPatternUrl(12);

export const HeroAndStats: React.FC = () => {
  return (
    <>
      <div className="hero"><div className="hero__hold"><div className="hero__content"><div className="hero__subt"><div className="hero__subt__wrap"><div className="hero__subt__dot"></div><div className="hero__subt__text">FOUNDER AT CERENETICS, ISE AT VVCE MYSURU</div><div className="hero__subt__dot"></div></div></div><div className="hero__title"><h1 className="hero__title__h1">OM</h1><h1 className="hero__title__h1">M</h1><h1 className="hero__title__h1">DODDAMANI</h1></div><div className="hero__scroll"><div className="hero__scroll__wrap"><div className="hero__scroll__dot"><div className="hero__scroll__svg w-embed"><svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 24 24" className="icon glyph"><path d="M12,2A10,10,0,1,0,22,12,10,10,0,0,0,12,2Zm3.71,9.71-3,3a1,1,0,0,1-1.42,0l-3-3a1,1,0,0,1,1.42-1.42L12,12.59l2.29-2.3a1,1,0,0,1,1.42,1.42Z" style={{ fill: "var(--color-medium)" }}/></svg></div></div><div className="hero__scroll__text">Scroll to Explore</div></div></div></div></div></div><section className="introduction"><div className="introduction__hold"><div className="introduction__index"><div className="section-index"><div className="section-index__svg w-embed"><svg width="100%" viewBox="0 0 117 117" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle className="index_path__opacity" opacity="0.1" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>

<circle className="index_path__solid" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>
</svg></div><div className="section-index__index">01</div></div></div><div className="introduction__subt"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">INSTRUMENTS EXPAND CAPABILITY</div></div></div><div className="introduction__descr"><div className="description intro-descr">Without a check that stands apart from the solver, small errors compound: wrong orbits, silent drift, results nobody can trust. <br/>“Look up first. Then build the instrument.”</div></div></div></section><section className="stats section-reboot section-blue"><div className="stats__top-decor w-embed"><svg width="100%" viewBox="0 0 1920 586" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M960.25 40C390.5 40 0 286 0 286V585.5H1920.5V286C1920.5 286 1530 40 960.25 40Z" fill="var(--dark-blue)"/>
    <path className="path-stats-opac" d="M0 247C0 247 390.5 1 960.25 1C1530 1 1920.5 247 1920.5 247" stroke="var(--color-soft)" strokeWidth="2"/>
    <path className="path-stats-solid" d="M0 247C0 247 390.5 1 960.25 1C1530 1 1920.5 247 1920.5 247" stroke="#0042af" strokeWidth="2"/>
</svg></div><div className="stats__hold"><div className="onclock__spiral stats__spiral"><div className="onclock__pendulum__svg onclock__lines__solid status__pendulum__svg w-embed"><svg width="100%" viewBox="0 0 2065 1439" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path className="stats__solid" d="M1032.29 0.0045166C1028.38 427.821 684.394 867.645 0.320312 1438.5" stroke="var(--soft)"/>
    <path className="stats__solid" d="M1032.3 0.0045166C1030.19 423.694 813.679 877.535 419.133 1437.5" stroke="var(--soft)"/>
    <path className="stats__solid" d="M1032.21 0.504517C1028.54 422.856 933.91 864.174 748.32 1438.5" stroke="var(--soft)"/>
    <path className="stats__solid" d="M1032.43 0.504517C1036.1 422.856 1130.73 864.174 1316.32 1438.5" stroke="var(--soft)"/>
    <path className="stats__solid" d="M1032.32 0.0045166V1436.5" stroke="var(--soft)"/>
    <path className="stats__solid" d="M1032.34 0.0045166C1034.45 423.694 1246.09 878.535 1640.63 1438.5" stroke="var(--soft)"/>
    <path className="stats__solid" d="M1032.35 0.0045166C1036.26 427.821 1380.25 867.645 2064.32 1438.5" stroke="var(--soft)"/>

    <path className="stats__opac__line" d="M1032.29 0.0045166C1028.38 427.821 684.394 867.645 0.320312 1438.5" stroke="var(--color-soft)" strokeOpacity="0.5"/>
    <path className="stats__opac__line" d="M1032.3 0.0045166C1030.19 423.694 813.679 877.535 419.133 1437.5" stroke="var(--color-soft)" strokeOpacity="0.5"/>
    <path className="stats__opac__line" d="M1032.21 0.504517C1028.54 422.856 933.91 864.174 748.32 1438.5" stroke="var(--color-soft)" strokeOpacity="0.5"/>
    <path className="stats__opac__line" d="M1032.43 0.504517C1036.1 422.856 1130.73 864.174 1316.32 1438.5" stroke="var(--color-soft)" strokeOpacity="0.5"/>
    <path className="stats__opac__line" d="M1032.32 0.0045166V1436.5" stroke="var(--color-soft)" strokeOpacity="0.5"/>
    <path className="stats__opac__line" d="M1032.34 0.0045166C1034.45 423.694 1246.09 878.535 1640.63 1438.5" stroke="var(--color-soft)" strokeOpacity="0.5"/>
    <path className="stats__opac__line" d="M1032.35 0.0045166C1036.26 427.821 1380.25 867.645 2064.32 1438.5" stroke="var(--color-soft)" strokeOpacity="0.5"/>
</svg></div><div className="onclock__spiral__center stats__spiral__center__pattern"><img src={STATS_CENTER_TEX} loading="lazy" alt="" /></div></div><div className="stats__lines-decor"></div><div data-anima="texts" className="stats__text"><div className="stats__text__serif"><div className="title_serif">Verifying</div></div><div className="stats__text__sans"><div className="title_sans">the system.</div></div><div data-anima="parag" className="stats__text__parag"><p className="small-parag">Every system I build ships with its own verifier, run apart from the code that produced the answer.</p></div></div><div className="stats__stats"><div className="stats_stats__pattern"><img src={STATS_RING_TEX} loading="lazy" alt="" /></div><div className="stats_stats__solid"></div><div className="stats_stats__border"></div><ul role="list" className="stats__stats__ul w-list-unstyled"><li className="stats__stats__li"><div className="stats__stats__number">00/00</div></li><li className="stats__stats__li"><div className="stats__stats__number">37/74</div></li><li className="stats__stats__li"><div className="stats__stats__number">74/74</div></li></ul><div className="stats__stats__minimum"><p className="small-parag minimum">Tests passing:</p></div></div><div data-anima="parag" className="stats__subt"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text importance__text">HYPE - THE SHORTCUT TRAP</div></div><p className="parag importance__text">Optimizers can subtly exploit model shortcuts if they grade themselves. So every result is checked apart from the code that produced it.</p></div></div></section><div className="spacer-fs scene-tunnel"><div className="scene-tunnel__hold"><div role="button" tabIndex={0} aria-label="Play insight" data-insight="“Skip the hype. Check the work.”" data-iscursor="" data-audio="its_preparation" className="title_serif title_serif__tunnel">Skip the hype</div></div></div>
    </>
  );
};
