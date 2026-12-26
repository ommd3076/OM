import { useEffect, useRef } from "react";
import { prefersReduced } from "../home/gl";

export const PORTRAIT = "/om-m-doddamani.webp";
const STEPS = [6, 10, 16, 26, 44, 78];

/** Om's portrait. It arrives as six big blocks and sharpens in steps. */
export default function Portrait() {
  const ref = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const [cv, im] = [ref.current!, img.current!];
    if (prefersReduced()) return;
    let id = 0;
    let dead = false;
    cv.hidden = false;
    im.decode().then(() => {
      if (dead) return;
      const g = cv.getContext("2d")!;
      const small = document.createElement("canvas");
      let i = 0;
      const next = () => {
        if (i >= STEPS.length) { cv.hidden = true; return; }
        small.width = STEPS[i];
        small.height = Math.round(STEPS[i] * 1.25);
        small.getContext("2d")!.drawImage(im, 0, 0, small.width, small.height);
        g.imageSmoothingEnabled = false;
        g.drawImage(small, 0, 0, cv.width, cv.height);
        id = window.setTimeout(next, 130 + i++ * 12);
      };
      next();
    }).catch(() => { cv.hidden = true; });
    return () => { dead = true; window.clearTimeout(id); };
  }, []);
  return (
    <span className="ab-face">
      <img ref={img} src={PORTRAIT} alt="Om M Doddamani, AI product engineer: a pixel-art portrait in glasses and a black turtleneck" width={800} height={1000} />
      <canvas ref={ref} width={800} height={1000} hidden aria-hidden="true" />
    </span>
  );
}
