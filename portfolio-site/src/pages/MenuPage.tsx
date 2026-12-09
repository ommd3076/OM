import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../data/portfolio';
import {
  MenuPixelEngine,
  type KolamRowMetrics,
  type RowGlyphPaintInfo,
} from '../components/menu/menuPixels';
import {
  getPixelsPref,
  getSoundPref,
  setPixelsPref,
  setSoundPref,
} from '../components/menu/menuPrefs';
import { MenuRows } from '../components/menu/MenuRows';
import { playMenuRowTone, unlockMenuAudio } from '../components/menu/menuSound';
import '../styles/menu.css';

function PixelCircleRing() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const draw = () => {
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w <= 0 || h <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#F0EDE8';

      const cx = w * 0.5;
      const cy = h * 0.5;
      const rx = Math.max(4, w * 0.5 - 1);
      const ry = Math.max(4, h * 0.5 - 1);
      const approxPerim = Math.PI * (rx + ry);
      const dots = Math.max(18, Math.round(approxPerim / 3.2));
      for (let i = 0; i < dots; i++) {
        const a = (i * Math.PI * 2) / dots;
        const px = Math.max(0, Math.min(w - 1, Math.round(cx + Math.cos(a) * rx)));
        const py = Math.max(0, Math.min(h - 1, Math.round(cy + Math.sin(a) * ry)));
        ctx.fillRect(px, py, 1, 1);
      }
    };

    draw();
    let active = true;
    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        if (active) draw();
      });
    }

    const ro = new ResizeObserver(() => {
      if (active) draw();
    });
    ro.observe(parent);

    return () => {
      active = false;
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="menu-pixel-ring"
    />
  );
}

interface PrefToggleProps {
  label: string;
  active: boolean;
  onToggle: () => void;
  className?: string;
}

function PrefToggle({ label, active, onToggle, className = '' }: PrefToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onToggle}
      className={`menu-mono-text menu-rail-item menu-toggle-btn ${className}`.trim()}
    >
      <span>{label}:</span>
      <span className="menu-toggle-opt">
        {active && <PixelCircleRing />}
        <span>ON</span>
      </span>
      <span className="menu-toggle-opt">
        {!active && <PixelCircleRing />}
        <span>OFF</span>
      </span>
    </button>
  );
}

export function MenuPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { identity } = PORTFOLIO_DATA;

  const fromPath = useMemo(() => {
    const state = location.state as { from?: unknown } | null;
    if (state && typeof state.from === 'string' && state.from.startsWith('/')) {
      return state.from;
    }
    return '/';
  }, [location.state]);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.getAttribute('data-motion') === 'reduce'
      : false,
  );
  const [soundOn, setSoundOn] = useState<boolean>(() => getSoundPref());
  const [pixelsOn, setPixelsOn] = useState<boolean>(() => getPixelsPref());
  const [entering, setEntering] = useState<boolean>(() => !reducedMotion);
  const [activeRow, setActiveRow] = useState<number | null>(null);
  const [exitingRow, setExitingRow] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<MenuPixelEngine | null>(null);
  const navTimerRef = useRef<number | null>(null);

  // Listen to OS reduced motion preference and html[data-motion="reduce"]
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      const next =
        media.matches ||
        document.documentElement.getAttribute('data-motion') === 'reduce';
      setReducedMotion(next);
      if (next) setEntering(false);
      engineRef.current?.setReducedMotion(next);
    };
    sync();
    media.addEventListener('change', sync);
    const attrObserver = new MutationObserver(sync);
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });
    return () => {
      media.removeEventListener('change', sync);
      attrObserver.disconnect();
    };
  }, []);

  // End entrance flag cleanly after 1150 ms
  useEffect(() => {
    if (!entering) return;
    const timer = window.setTimeout(() => {
      setEntering(false);
    }, 1150);
    return () => window.clearTimeout(timer);
  }, [entering]);

  // Mount pixel canvas engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new MenuPixelEngine(canvas, {
      enabled: pixelsOn,
      reducedMotion,
      playEntrance: !reducedMotion,
    });
    engineRef.current = engine;

    // Expose read-only frame telemetry for automated perf verification
    (
      window as unknown as { __menuPixelEngine?: MenuPixelEngine }
    ).__menuPixelEngine = engine;

    return () => {
      delete (window as unknown as { __menuPixelEngine?: MenuPixelEngine })
        .__menuPixelEngine;
      engine.destroy();
      engineRef.current = null;
    };
    // Run once on mount; toggles sync via dedicated setters below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setEnabled(pixelsOn);
  }, [pixelsOn]);

  const handleClose = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    navigate(fromPath);
  }, [fromPath, navigate]);

  // Escape key returns immediately
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClose]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      setSoundPref(next);
      if (next) {
        unlockMenuAudio();
      }
      return next;
    });
  }, []);

  const handleTogglePixels = useCallback(() => {
    setPixelsOn((prev) => {
      const next = !prev;
      setPixelsPref(next);
      return next;
    });
  }, []);

  const handleRowEnter = useCallback(
    (rowIndex: number) => {
      if (exitingRow !== null) return;
      setActiveRow(rowIndex);
      engineRef.current?.setRowHover(rowIndex, true);
      if (soundOn) {
        playMenuRowTone(rowIndex, true);
      }
    },
    [exitingRow, soundOn],
  );

  const handleRowLeave = useCallback((rowIndex: number) => {
    setActiveRow((prev) => (prev === rowIndex ? null : prev));
    engineRef.current?.setRowHover(rowIndex, false);
  }, []);

  const handleRowSelect = useCallback(
    (rowIndex: number, href: string, e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }

      if (reducedMotion) {
        navigate(href);
        return;
      }

      const isMobileTap =
        window.innerWidth < 768 ||
        window.matchMedia('(pointer: coarse)').matches;

      if (isMobileTap) {
        // Mobile tap: spread and burst row squares, then navigate after ~450 ms
        setActiveRow(rowIndex);
        engineRef.current?.setRowHover(rowIndex, true);
        engineRef.current?.burst(rowIndex);
        if (soundOn) {
          playMenuRowTone(rowIndex, true);
        }
        navTimerRef.current = window.setTimeout(() => {
          navigate(href);
        }, 450);
      } else {
        // Desktop exit: outward burst (<= 350ms), reverse spread, fade words out, then navigate
        setExitingRow(rowIndex);
        setActiveRow(null);
        for (let r = 0; r < 3; r++) {
          engineRef.current?.setRowHover(r, false);
        }
        engineRef.current?.burst(rowIndex);
        navTimerRef.current = window.setTimeout(() => {
          navigate(href);
        }, 360);
      }
    },
    [navigate, reducedMotion, soundOn],
  );

  const handleMetricsChange = useCallback(
    (
      metrics: readonly KolamRowMetrics[],
      glyphs: readonly RowGlyphPaintInfo[],
    ) => {
      engineRef.current?.updateMetrics(metrics, glyphs);
    },
    [],
  );

  const footerLinks = useMemo(() => {
    const byId = new Map(identity.footerProfileLinks.map((l) => [l.id, l]));
    return [
      byId.get('p-linkedin') ?? {
        id: 'p-linkedin',
        label: 'LinkedIn',
        href: identity.linkedinUrl,
      },
      byId.get('p-github') ?? {
        id: 'p-github',
        label: 'GitHub',
        href: identity.githubUrl,
      },
      byId.get('p-email') ?? {
        id: 'p-email',
        label: 'Email',
        href: `mailto:${identity.email}`,
      },
    ];
  }, [identity]);

  return (
    <div
      className="menu-root"
      data-entering={entering ? 'true' : 'false'}
      data-exiting={exitingRow !== null ? 'true' : 'false'}
    >
      <h1 className="sr-only">Menu</h1>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-pixels-off={pixelsOn ? 'false' : 'true'}
        className="menu-canvas"
      />

      <MenuRows
        activeRow={activeRow}
        exitingRow={exitingRow}
        reducedMotion={reducedMotion}
        onRowEnter={handleRowEnter}
        onRowLeave={handleRowLeave}
        onRowSelect={handleRowSelect}
        onMetricsChange={handleMetricsChange}
      />

      <div className="menu-chrome">
        {/* Desktop rotated rails */}
        <div className="menu-rails-desktop">
          <Link to="/" className="menu-mono-text menu-rail-item menu-rail-left-top">
            ▸ OM M DODDAMANI
          </Link>

          <span className="menu-mono-text menu-rail-left-bottom">
            CSE STUDENT · VVCE · MYSURU
          </span>

          <button
            type="button"
            onClick={handleClose}
            className="menu-mono-text menu-rail-item menu-rail-right-top"
          >
            CLOSE
          </button>

          <PrefToggle
            label="SOUND"
            active={soundOn}
            onToggle={handleToggleSound}
            className="menu-rail-right-mid"
          />

          <PrefToggle
            label="PIXELS"
            active={pixelsOn}
            onToggle={handleTogglePixels}
            className="menu-rail-right-bottom"
          />
        </div>

        {/* Mobile top and bottom bars */}
        <div className="menu-rails-mobile-top">
          <Link to="/" className="menu-mono-text menu-rail-item">
            ▸ OM M DODDAMANI
          </Link>
          <button
            type="button"
            onClick={handleClose}
            className="menu-mono-text menu-rail-item"
          >
            CLOSE
          </button>
        </div>

        <div className="menu-rails-mobile-bottom">
          <span className="menu-mono-text menu-mobile-edu">
            CSE STUDENT · VVCE · MYSURU
          </span>
          <div className="menu-mobile-toggles">
            <PrefToggle
              label="SOUND"
              active={soundOn}
              onToggle={handleToggleSound}
            />
            <PrefToggle
              label="PIXELS"
              active={pixelsOn}
              onToggle={handleTogglePixels}
            />
          </div>
        </div>

        {/* Single-line footer links at 10%, 50%, 89% */}
        <footer className="menu-footer">
          {footerLinks.map((link, idx) => {
            const isMailto = link.href.startsWith('mailto:');
            const posClass =
              idx === 0
                ? 'menu-footer-link-1'
                : idx === 1
                  ? 'menu-footer-link-2'
                  : 'menu-footer-link-3';

            return (
              <a
                key={link.id}
                href={link.href}
                target={isMailto ? undefined : '_blank'}
                rel={isMailto ? undefined : 'noreferrer'}
                className={`menu-mono-text menu-rail-item menu-footer-link ${posClass}`}
              >
                {link.label}
              </a>
            );
          })}
        </footer>
      </div>
    </div>
  );
}
