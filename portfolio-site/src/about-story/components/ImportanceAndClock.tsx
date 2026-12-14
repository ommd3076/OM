import React from 'react';
import { PORTFOLIO_DATA } from '../../data/portfolio';
import { createPixelTextureUrl } from '../utils/pixelTexture';

const ONCLOCK_CENTER_TEX = createPixelTextureUrl(201);

const LEFT_PARAG = PORTFOLIO_DATA.identity.readmeSections[2].body[1];
const RIGHT_PARAG = PORTFOLIO_DATA.about.sections[0].paragraphs[2];
const PORTRAIT_INSIGHT = `${PORTFOLIO_DATA.about.sections[0].paragraphs[0].split('.')[0]}.`;
const OVAL_WORDS: readonly string[] = [
  ...PORTFOLIO_DATA.showcaseProjects.map((p) => p.title.replace(/\s*\([^)]*\)/, '')),
  ...PORTFOLIO_DATA.benefits.items.map((b) => b.title),
  'VVCE',
  'MYSURU',
  'IST',
];

export const ImportanceAndClock: React.FC = () => {
  return (
    <>
      <section className="importance section-blue"><div className="importance__hold"><div className="importance__top"><div className="importance__index"><div className="section-index"><div className="section-index__svg w-embed"><svg width="100%" viewBox="0 0 117 117" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle className="index_path__opacity" opacity="0.1" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>

<circle className="index_path__solid" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>
</svg></div><div className="section-index__index">02</div></div></div><div data-anima="texts" className="importance__title"><div className="importance__title__serif"><div className="title_serif">Honest cycles</div></div><div className="importance__title__sans"><div className="title_sans">of building.</div></div></div></div><div className="importance__beats"><div className="importance__beats__svg importance__beats__svg__solid w-embed"><svg width="100%" viewBox="0 0 1920 507" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clipPath="url(#clip0_1_10)">
<path d="M1920 250.4H1274.6L1274.2 251.3C1271.8 256.4 1265.9 256.2 1263.8 250.9L1263.4 250C1257.9 238.4 1254.8 239.3 1251.8 250C1248.8 260 1245.7 279.9 1239.2 291.3C1232.6 302.7 1229.1 281.2 1225.6 250.1C1222.1 219.6 1218.5 179.5 1211.1 168.5C1203.6 157.5 1199.7 199.2 1195.8 250C1191.9 300.2 1187.9 359.6 1179.8 370C1171.6 380.3 1167.4 319.4 1163.1 250.1C1158.8 181.3 1154.6 104.1 1145.9 94.6001C1137.1 85.2001 1132.6 163.8 1128.2 250C1123.7 335.6 1119.2 428.8 1110.1 437.1C1100.9 445.2 1096.3 350.9 1091.6 250.1C1086.9 149.8 1082.3 43.0001 1072.9 36.2001C1063.5 29.6001 1058.8 137.3 1054 250C1049.3 362.4 1044.5 479.8 1035 484.8C1025.5 489.7 1020.8 371.6 1016 250C1011.3 128.7 1006.5 4.00007 997.1 1.00007C978.4 -5.29993 978.3 503.3 959.9 505.4C941.5 503.3 941.5 -5.39993 922.7 1.00007C913.3 4.00007 908.6 128.7 903.8 250C899.1 371.5 894.3 489.6 884.8 484.8C875.3 479.8 870.6 362.4 865.8 250C861.1 137.3 856.3 29.6001 846.9 36.2001C837.5 43.0001 832.8 149.7 828.2 250.1C823.6 350.9 818.9 445.2 809.7 437.1C800.5 428.9 796.1 335.7 791.6 250C787.1 163.9 782.6 85.2001 773.9 94.6001C765.2 104 760.9 181.3 756.7 250.1C752.5 319.4 748.2 380.3 740 370C731.8 359.6 727.9 300.2 724 250C720.1 199.2 716.2 157.5 708.7 168.5C701.3 179.5 697.7 219.7 694.2 250.1C690.7 281.2 687.2 302.7 680.6 291.3C674.1 279.9 671 260 668 250C665 239.3 662 238.5 656.4 250L656 250.9C653.8 256.2 648 256.4 645.6 251.3L645.2 250.4H0" stroke="var(--color)" strokeWidth="2" strokeMiterlimit="10"/>
</g>
<defs>
<clipPath id="clip0_1_10">
<rect width="1920" height="506.5" fill="white"/>
</clipPath>
</defs>
</svg></div><div data-audio="wont_rest" role="button" tabIndex={0} aria-label="Play Build Cycle Insight" data-insight="Build, test assumptions, and ship." data-iscursor="" className="importance__beats__svg importance__beats__svg__opac w-embed"><svg width="100%" viewBox="0 0 1920 507" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clipPath="url(#clip0_1_10)">
<path d="M1920 250.4H1274.6L1274.2 251.3C1271.8 256.4 1265.9 256.2 1263.8 250.9L1263.4 250C1257.9 238.4 1254.8 239.3 1251.8 250C1248.8 260 1245.7 279.9 1239.2 291.3C1232.6 302.7 1229.1 281.2 1225.6 250.1C1222.1 219.6 1218.5 179.5 1211.1 168.5C1203.6 157.5 1199.7 199.2 1195.8 250C1191.9 300.2 1187.9 359.6 1179.8 370C1171.6 380.3 1167.4 319.4 1163.1 250.1C1158.8 181.3 1154.6 104.1 1145.9 94.6001C1137.1 85.2001 1132.6 163.8 1128.2 250C1123.7 335.6 1119.2 428.8 1110.1 437.1C1100.9 445.2 1096.3 350.9 1091.6 250.1C1086.9 149.8 1082.3 43.0001 1072.9 36.2001C1063.5 29.6001 1058.8 137.3 1054 250C1049.3 362.4 1044.5 479.8 1035 484.8C1025.5 489.7 1020.8 371.6 1016 250C1011.3 128.7 1006.5 4.00007 997.1 1.00007C978.4 -5.29993 978.3 503.3 959.9 505.4C941.5 503.3 941.5 -5.39993 922.7 1.00007C913.3 4.00007 908.6 128.7 903.8 250C899.1 371.5 894.3 489.6 884.8 484.8C875.3 479.8 870.6 362.4 865.8 250C861.1 137.3 856.3 29.6001 846.9 36.2001C837.5 43.0001 832.8 149.7 828.2 250.1C823.6 350.9 818.9 445.2 809.7 437.1C800.5 428.9 796.1 335.7 791.6 250C787.1 163.9 782.6 85.2001 773.9 94.6001C765.2 104 760.9 181.3 756.7 250.1C752.5 319.4 748.2 380.3 740 370C731.8 359.6 727.9 300.2 724 250C720.1 199.2 716.2 157.5 708.7 168.5C701.3 179.5 697.7 219.7 694.2 250.1C690.7 281.2 687.2 302.7 680.6 291.3C674.1 279.9 671 260 668 250C665 239.3 662 238.5 656.4 250L656 250.9C653.8 256.2 648 256.4 645.6 251.3L645.2 250.4H0" stroke="var(--color-soft)" strokeOpacity="0.5" strokeWidth="2" strokeMiterlimit="10"/>
</g>
<defs>
<clipPath id="clip0_1_10">
<rect width="1920" height="506.5" fill="white"/>
</clipPath>
</defs>
</svg></div></div><div className="importance__bottom"><div data-anima="parag" className="importance__bottom__left"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text importance__text">BUILD · TEST · SHIP</div></div><p className="parag importance__text">{LEFT_PARAG}</p></div><div data-anima="parag" className="importance__bottom__right"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">LEARNING THROUGH HONEST CYCLES</div></div><p className="parag">{RIGHT_PARAG}</p></div></div></div></section><div data-audio="cant_dream" data-iscursor="" role="button" tabIndex={0} aria-label="Play Profile Insight" data-insight={PORTRAIT_INSIGHT} className="spacer-fs scene-woman"></div><section className="onclock section-blue"><div className="onclock__hold"><div className="onclock__top"><div className="onclock__index"><div className="section-index"><div className="section-index__svg w-embed"><svg width="100%" viewBox="0 0 117 117" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle className="index_path__opacity" opacity="0.1" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>

<circle className="index_path__solid" cx="58.5" cy="58.5" r="58" stroke="var(--color-soft)"/>
</svg></div><div className="section-index__index">03</div></div></div><div className="onclock__title"><div data-anima="texts" className="onclock__title__serif"><div className="title_serif">Mysuru,</div><div className="title_sans">on the clock.</div></div></div></div><div className="onclock__spiral__wrapper"><div className="onclock__spiral onclock__spiral__original"><div className="onclock__pendulum__svg onclock__lines__solid w-embed"><svg width="100%" viewBox="0 0 1324 1787" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0.320557 0C881.654 677.095 881.654 1073.18 0.320557 1809" stroke="var(--white)" strokeOpacity="1"/>
<path d="M280.321 4C788.821 681.358 788.821 1073.5 280.321 1795" stroke="var(--white)" opacity="1"/>
<path d="M479.321 0C722.321 662 722.321 1058.08 479.321 1809" stroke="var(--white)" strokeOpacity="1"/>
<path d="M661.321 3.5V1788.5" stroke="var(--white)" strokeOpacity="1"/>
<path d="M843.696 0C600.696 662 600.696 1058.08 843.696 1809" stroke="var(--white)" strokeOpacity="1"/>
<path d="M1042.7 4C534.196 681.358 534.196 1073.5 1042.7 1795" stroke="var(--white)" strokeOpacity="1"/>
<path d="M1322.7 0C441.362 677.095 441.362 1073.18 1322.7 1809" stroke="var(--white)" strokeOpacity="1"/>
</svg></div><div className="onclock__pendulum__svg onclock__lines__opac w-embed"><svg width="100%" viewBox="0 0 1324 1787" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M0.320557 0C881.654 677.095 881.654 1073.18 0.320557 1809" stroke="var(--color-soft)" strokeOpacity="0.35"/>
<path d="M280.321 4C788.821 681.358 788.821 1073.5 280.321 1795" stroke="var(--color-soft)" opacity="0.35"/>
<path d="M479.321 0C722.321 662 722.321 1058.08 479.321 1809" stroke="var(--color-soft)" strokeOpacity="0.35"/>
<path d="M661.321 3.5V1788.5" stroke="var(--color-soft)" strokeOpacity="0.35"/>
<path d="M843.696 0C600.696 662 600.696 1058.08 843.696 1809" stroke="var(--color-soft)" strokeOpacity="0.35"/>
<path d="M1042.7 4C534.196 681.358 534.196 1073.5 1042.7 1795" stroke="var(--color-soft)" strokeOpacity="0.35"/>
<path d="M1322.7 0C441.362 677.095 441.362 1073.18 1322.7 1809" stroke="var(--color-soft)" strokeOpacity="0.35"/>
</svg></div><div className="onclock__spiral__center"><img src={ONCLOCK_CENTER_TEX} loading="lazy" alt="" /></div><ul role="list" className="onclock__words w-list-unstyled">{OVAL_WORDS.map((word, idx) => (<li key={`${word}-${idx}`} className="onclock__word"><div className="onclock__word__text">{word}</div></li>))}</ul><div data-audio="overheat" data-iscursor="" role="button" tabIndex={0} aria-label="Play Location Insight" data-insight="Mysuru, India · India Standard Time" className="onclock__spiral__boder"></div></div></div><div className="onclock__bottom"><div data-anima="parag" className="onclock__bottom__left"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">BUILT IN MYSURU</div></div><p className="parag">{PORTFOLIO_DATA.about.deck}</p></div><div data-anima="parag" className="encounter__bottom__right"><div className="subtitle"><div className="subtitle__dot"></div><div className="subtitle__text">INDIA STANDARD TIME</div></div><p className="parag">{PORTFOLIO_DATA.about.sections[1].paragraphs[1]}</p></div></div></div></section>
    </>
  );
};
