import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PortraitShimmer } from './PortraitShimmer';

export interface AboutPortraitProps {
  readonly reducedMotion: boolean;
  readonly className?: string;
  readonly style?: CSSProperties;
}

export function AboutPortrait({
  reducedMotion,
  className = '',
  style,
}: AboutPortraitProps) {
  const figureRef = useRef<HTMLElement | null>(null);
  const [imgElement, setImgElement] = useState<HTMLImageElement | null>(null);
  const [shimmerRun, setShimmerRun] = useState<number>(0);
  const hasPlayedInitialRef = useRef<boolean>(false);

  useEffect(() => {
    const figure = figureRef.current;
    if (!figure || reducedMotion || hasPlayedInitialRef.current) return;

    if (typeof IntersectionObserver === 'undefined') {
      hasPlayedInitialRef.current = true;
      setShimmerRun((c) => c + 1);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasPlayedInitialRef.current) {
            hasPlayedInitialRef.current = true;
            setShimmerRun((c) => c + 1);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(figure);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const replayShimmer = () => {
    if (reducedMotion) return;
    setShimmerRun((c) => c + 1);
  };

  return (
    <figure
      ref={figureRef}
      tabIndex={0}
      aria-label="Pixel portrait of Om M Doddamani"
      className={`quiet-portrait-box ${className}`.trim()}
      style={style}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') {
          replayShimmer();
        }
      }}
      onFocus={() => {
        replayShimmer();
      }}
    >
      <img
        ref={setImgElement}
        src="/om-portrait.png"
        alt="Pixel portrait of Om M Doddamani"
        width={1304}
        height={1630}
        decoding="async"
        className="block h-full w-full select-none"
        style={{ imageRendering: 'pixelated' }}
      />
      <PortraitShimmer
        imgElement={imgElement}
        reducedMotion={reducedMotion}
        triggerCount={shimmerRun}
      />
    </figure>
  );
}
