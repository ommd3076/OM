import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import type { KolamRowMetrics, SpreadLetterBox } from './menuKolam';
import type { RowGlyphPaintInfo } from './menuPixels';

export interface MenuRowItem {
  readonly id: string;
  readonly word: string;
  readonly ariaLabel: string;
  readonly href: string;
  readonly number: string;
}

export const MENU_ROWS: readonly MenuRowItem[] = [
  { id: 'home', word: 'HOME', ariaLabel: 'Home', href: '/', number: '(01)' },
  { id: 'work', word: 'WORK', ariaLabel: 'Work', href: '/work', number: '(02)' },
  { id: 'about', word: 'ABOUT', ariaLabel: 'About', href: '/about', number: '(03)' },
  { id: 'notes', word: 'NOTES', ariaLabel: 'Notes', href: '/notes', number: '(04)' },
];

const GHOST_OPACITIES = [0.32, 0.25, 0.18, 0.12, 0.06] as const;
const GHOST_INDICES = [1, 2, 3, 4, 5] as const;
const ALL_MENU_CAPS = 'HOMEWORKABUTNS';

export interface MenuRowsProps {
  activeRow: number | null;
  exitingRow: number | null;
  reducedMotion: boolean;
  onRowEnter: (rowIndex: number) => void;
  onRowLeave: (rowIndex: number) => void;
  onRowSelect: (rowIndex: number, href: string, e: MouseEvent<HTMLAnchorElement>) => void;
  onMetricsChange: (
    metrics: readonly KolamRowMetrics[],
    glyphs: readonly RowGlyphPaintInfo[],
  ) => void;
}

interface CapMeasureResult {
  readonly bandHeight: number;
  readonly opticalShiftY: number;
  readonly baselineOffsetFromCenter: number;
  readonly ctx: CanvasRenderingContext2D | null;
}

function measureUppercaseMetrics(
  canvas: HTMLCanvasElement,
  fontSizePx: number,
): CapMeasureResult {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const capHeight = Math.round(fontSizePx * 0.74);
    return {
      bandHeight: capHeight + 4,
      opticalShiftY: 0,
      baselineOffsetFromCenter: capHeight * 0.5,
      ctx: null,
    };
  }

  const cw = Math.ceil(fontSizePx * 12);
  const ch = Math.ceil(fontSizePx * 2);
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;

  ctx.clearRect(0, 0, cw, ch);
  ctx.font = `400 ${fontSizePx}px "Instrument Serif", Georgia, serif`;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';

  const baselineY = Math.round(fontSizePx * 1.3);
  const tm = ctx.measureText(ALL_MENU_CAPS);
  ctx.fillText(ALL_MENU_CAPS, 16, baselineY);

  let capAscent = tm.actualBoundingBoxAscent || fontSizePx * 0.73;
  let capDescent = tm.actualBoundingBoxDescent || 0;
  let capHeight = capAscent + capDescent;

  const img = ctx.getImageData(0, 0, cw, ch).data;
  let minY = ch;
  let maxY = -1;
  for (let y = 0; y < ch; y++) {
    const rowOff = y * cw;
    for (let x = 0; x < cw; x++) {
      if (img[(rowOff + x) * 4 + 3] > 16) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxY >= minY) {
    capAscent = baselineY - minY;
    capDescent = maxY - baselineY;
    capHeight = maxY - minY + 1;
  }

  const bandHeight = Math.ceil(capHeight) + 4;
  const fAsc = tm.fontBoundingBoxAscent || fontSizePx * 0.98;
  const fDesc = tm.fontBoundingBoxDescent || fontSizePx * 0.3;
  // Center ink inside the clear interior [1px top rule .. bandHeight]
  const opticalShiftY = 0.5 - (fAsc - fDesc - capAscent + capDescent) * 0.5;
  const baselineOffsetFromCenter = (capAscent - capDescent) * 0.5;

  return { bandHeight, opticalShiftY, baselineOffsetFromCenter, ctx };
}

export function MenuRows({
  activeRow,
  exitingRow,
  reducedMotion,
  onRowEnter,
  onRowLeave,
  onRowSelect,
  onMetricsChange,
}: MenuRowsProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const measureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);
  const slotRefs = useRef<Array<Array<HTMLSpanElement | null>>>([
    [],
    [],
    [],
    [],
  ]);

  const [spreadSteps, setSpreadSteps] = useState<number[]>([0, 0, 0, 0]);
  const [movingRows, setMovingRows] = useState<boolean[]>([
    false,
    false,
    false,
    false,
  ]);
  const movingTimersRef = useRef<Array<number | null>>([null, null, null, null]);

  const measureAll = useCallback(() => {
    const vw = window.innerWidth;
    const navEl = navRef.current;
    const firstLink = rowRefs.current[0]?.querySelector('a');
    const firstStyle = firstLink ? window.getComputedStyle(firstLink) : null;
    const sharedFontSize = firstStyle
      ? Number.parseFloat(firstStyle.fontSize) || 72
      : 72;

    if (!measureCanvasRef.current) {
      measureCanvasRef.current = document.createElement('canvas');
    }
    const capMetrics = measureUppercaseMetrics(
      measureCanvasRef.current,
      sharedFontSize,
    );

    if (navEl) {
      navEl.style.setProperty('--menu-band-h', `${capMetrics.bandHeight}px`);
      navEl.style.setProperty(
        '--menu-word-shift',
        `${capMetrics.opticalShiftY.toFixed(2)}px`,
      );
    }

    const nextSteps: number[] = [];
    const nextMetrics: KolamRowMetrics[] = [];
    const nextGlyphs: RowGlyphPaintInfo[] = [];

    for (let r = 0; r < MENU_ROWS.length; r++) {
      const rowEl = rowRefs.current[r];
      const rowData = MENU_ROWS[r];
      const n = rowData.word.length;
      const slots = slotRefs.current[r].slice(0, n);

      if (!rowEl || slots.some((s) => !s)) {
        nextSteps.push(0);
        continue;
      }

      const rowRect = rowEl.getBoundingClientRect();
      // Optical center of the band interior (1px top rule to bottom rule at bottom: -1px)
      const rowCenterY = rowRect.top + 1 + (rowRect.height - 1) * 0.5;
      const linkEl = rowEl.querySelector('a');
      const linkStyle = linkEl ? window.getComputedStyle(linkEl) : null;
      const fontSizePx = linkStyle
        ? Number.parseFloat(linkStyle.fontSize) || sharedFontSize
        : sharedFontSize;

      const slotRects = slots.map((s) => s!.getBoundingClientRect());
      const restLeft = slotRects[0].left;
      const restRight = slotRects[n - 1].right;
      const restWidth = Math.max(1, restRight - restLeft);
      const wordCenterX = (restLeft + restRight) * 0.5;
      const avgAdvance = restWidth / n;

      // Cap the spread so the widest word + (0n) prefix never exceeds 100vw - 2 * 16px
      const numberAllowance = 36;
      const maxStep = Math.max(
        0,
        (vw - 32 - numberAllowance - restWidth) / Math.max(1, n - 1),
      );
      const step = Math.min(0.6 * avgAdvance, maxStep);
      nextSteps.push(step);

      const spreadDx: number[] = [];
      const letterLefts: number[] = [];
      const letterBoxes: SpreadLetterBox[] = [];

      for (let i = 0; i < n; i++) {
        const dx = (i - (n - 1) / 2) * step;
        const sr = slotRects[i];
        const ch = rowData.word[i];
        let restInkLeft = sr.left;
        let restInkRight = sr.right;
        if (capMetrics.ctx) {
          const tmCh = capMetrics.ctx.measureText(ch);
          const inkW = tmCh.actualBoundingBoxLeft + tmCh.actualBoundingBoxRight;
          if (inkW > 0) {
            const adjust = (sr.width - tmCh.width) * 0.5;
            restInkLeft = sr.left + adjust - tmCh.actualBoundingBoxLeft;
            restInkRight = sr.left + adjust + tmCh.actualBoundingBoxRight;
          }
        }
        spreadDx.push(dx);
        letterLefts.push(sr.left);
        letterBoxes.push({
          left: sr.left + dx,
          right: sr.right + dx,
          inkLeft: restInkLeft + dx,
          inkRight: restInkRight + dx,
          top: sr.top,
          bottom: sr.bottom,
          centerX: (restInkLeft + restInkRight) * 0.5 + dx,
        });
      }

      const spreadWidth =
        (letterBoxes[n - 1]?.right ?? restRight) -
        (letterBoxes[0]?.left ?? restLeft);

      nextMetrics.push({
        rowIndex: r as 0 | 1 | 2 | 3,
        rowCenterY,
        bandHeight: rowRect.height,
        wordCenterX,
        restWidth,
        spreadWidth,
        letterBoxes,
      });

      nextGlyphs.push({
        word: rowData.word,
        fontSizePx,
        baselineOffsetFromCenter: capMetrics.baselineOffsetFromCenter,
        spreadDx,
        letterLefts,
        rowCenterY,
        bandHeight: rowRect.height,
        wordCenterX,
        spreadWidth,
      });
    }

    setSpreadSteps(nextSteps);
    if (nextMetrics.length === MENU_ROWS.length) {
      onMetricsChange(nextMetrics, nextGlyphs);
    }
  }, [onMetricsChange]);

  useLayoutEffect(() => {
    measureAll();
    let active = true;
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (active) measureAll();
      });
    }

    let timer: number | null = null;
    const handleResize = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        if (active) measureAll();
      }, 150);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      active = false;
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [measureAll]);

  // Set will-change: transform only while moving
  useEffect(() => {
    const activeTarget = exitingRow !== null ? null : activeRow;
    setMovingRows((prev) =>
      prev.map((_, idx) => idx === activeTarget || idx === exitingRow),
    );
    for (let r = 0; r < MENU_ROWS.length; r++) {
      if (movingTimersRef.current[r] !== null) {
        window.clearTimeout(movingTimersRef.current[r]!);
      }
      movingTimersRef.current[r] = window.setTimeout(() => {
        setMovingRows((prev) => {
          const copy = [...prev];
          copy[r] = false;
          return copy;
        });
      }, 1150);
    }
  }, [activeRow, exitingRow]);

  useEffect(() => {
    return () => {
      for (const id of movingTimersRef.current) {
        if (id !== null) window.clearTimeout(id);
      }
    };
  }, []);

  return (
    <nav ref={navRef} aria-label="Main menu" className="menu-nav">
      {MENU_ROWS.map((row, rowIdx) => {
        const isSpread = exitingRow === null && activeRow === rowIdx;
        const step = spreadSteps[rowIdx] ?? 0;
        const n = row.word.length;
        const isMoving = movingRows[rowIdx];

        return (
          <div
            key={row.id}
            ref={(el) => {
              rowRefs.current[rowIdx] = el;
            }}
            className="menu-row"
            data-menu-row={row.id}
            data-spread={isSpread ? 'true' : 'false'}
          >
            <div className="menu-rule menu-rule-top" aria-hidden="true" />
            <a
              href={row.href}
              aria-label={row.ariaLabel}
              className="menu-row-link"
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') {
                  onRowEnter(rowIdx);
                }
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'touch') {
                  onRowLeave(rowIdx);
                }
              }}
              onFocus={() => onRowEnter(rowIdx)}
              onBlur={() => onRowLeave(rowIdx)}
              onClick={(e) => onRowSelect(rowIdx, row.href, e)}
            >
              <span
                className="menu-word-clip"
                style={{
                  ['--row-enter-delay' as string]: `${380 + rowIdx * 70}ms`,
                }}
              >
                <span className="menu-word">
                  {Array.from(row.word).map((ch, i) => {
                    const dx = (i - (n - 1) / 2) * step;
                    const translate = isSpread ? dx : 0;

                    return (
                      <span
                        key={`${row.id}-${i}`}
                        ref={(el) => {
                          slotRefs.current[rowIdx][i] = el;
                        }}
                        className="menu-letter-slot"
                      >
                        {!reducedMotion &&
                          GHOST_INDICES.map((k) => (
                            <span
                              key={k}
                              aria-hidden="true"
                              className="menu-ghost"
                              style={{
                                transform: `translateX(${translate}px)`,
                                opacity: isSpread ? GHOST_OPACITIES[k - 1] : 0,
                                transitionDelay: `${k * 40}ms, ${
                                  isSpread ? k * 20 : 180 + k * 40
                                }ms`,
                              }}
                            >
                              {ch}
                            </span>
                          ))}

                        <span
                          aria-hidden="true"
                          className="menu-letter"
                          data-moving={isMoving ? 'true' : 'false'}
                          style={{
                            transform: `translateX(${translate}px)`,
                          }}
                        >
                          {i === 0 && (
                            <span className="menu-num">{row.number}</span>
                          )}
                          {ch}
                        </span>
                      </span>
                    );
                  })}
                </span>
              </span>
            </a>
            <div className="menu-rule menu-rule-bottom" aria-hidden="true" />
          </div>
        );
      })}
    </nav>
  );
}
