import { useCallback, useEffect, useRef, useState } from 'react';
import { MenuHomeAccent } from '../components/menu/MenuHomeAccent';
import { MenuPill } from '../components/menu/MenuPill';
import {
  HomeOpening,
  isReducedMotion,
  markOpeningSeen,
  shouldRunOpening,
} from '../components/opening/HomeOpening';

export function HomePage() {
  const [openingActive, setOpeningActive] = useState<boolean>(() =>
    shouldRunOpening(),
  );
  const h1Ref = useRef<HTMLHeadingElement | null>(null);
  const p1Ref = useRef<HTMLParagraphElement | null>(null);
  const p2Ref = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    if (isReducedMotion()) {
      markOpeningSeen();
      setOpeningActive(false);
    }
  }, []);

  const handleOpeningDone = useCallback(() => {
    setOpeningActive(false);
  }, []);

  return (
    <div className="home-root min-h-svh bg-[#000000] pt-[max(42vh,96px)] pb-128 text-[#F0EDE8]">
      {openingActive && (
        <HomeOpening
          h1Ref={h1Ref}
          p1Ref={p1Ref}
          p2Ref={p2Ref}
          onDone={handleOpeningDone}
        />
      )}

      <main className="mx-auto w-[480px] max-w-[calc(100%-48px)] text-left">
        <h1
          ref={h1Ref}
          className="m-0 font-normal italic text-[#F0EDE8]"
          style={{
            fontFamily: "'Instrument Serif', Georgia, serif",
            fontSize: '24px',
            lineHeight: '29px',
            ...(openingActive ? { opacity: 0 } : {}),
          }}
        >
          Om M Doddamani
        </h1>
        <p
          ref={p1Ref}
          className="mt-32 mb-0 font-normal text-[#F0EDE8]"
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '18px',
            lineHeight: '29px',
            ...(openingActive
              ? { opacity: 0, transform: 'translateY(8px)' }
              : {}),
          }}
        >
          I like beginning with the friction people have learned to work around. Often, the useful question is what keeps producing it and what a better system could make possible. I care about the moment a rough idea becomes something people can try, question, and improve. That shift asks for technical choices and product choices to stay close to each other.
        </p>
        <p
          ref={p2Ref}
          className="mt-32 mb-0 font-normal text-[#F0EDE8]"
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '18px',
            lineHeight: '29px',
            ...(openingActive
              ? { opacity: 0, transform: 'translateY(8px)' }
              : {}),
          }}
        >
          Making rarely follows a clean line, so I try to treat wrong turns as information. Experiments help me see where an assumption breaks and what deserves another pass. I learn by building, noticing what fails, and adjusting the shape of the solution. I want my work to show that judgment in the systems I make and the details I choose.
        </p>
      </main>

      <MenuHomeAccent targetId="menu-pill" className="mt-32" />
      <MenuPill id="menu-pill" withBackdrop className="mt-160" />
    </div>
  );
}
