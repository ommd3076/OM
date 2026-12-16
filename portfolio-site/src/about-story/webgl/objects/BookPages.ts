import * as THREE from 'three';

const LAYER_TITLES: readonly string[] = [
  '01 Problem and constraints',
  '02 Formal model',
  '03 The instrument',
  '04 Verifier and security',
];

const PAPERS_LINE =
  'A few papers are under review. One is accepted at Elsevier and not yet published.';

export function samplePaperColor(map: THREE.Texture | null | undefined): string {
  const img = map?.image as HTMLImageElement | HTMLCanvasElement | undefined;
  if (!img || typeof document === 'undefined') return '#f4efe4';
  try {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext('2d');
    if (!ctx) return '#f4efe4';
    ctx.drawImage(img as CanvasImageSource, 0, 0, 16, 16);
    const data = ctx.getImageData(4, 4, 8, 8).data;
    let r = 0;
    let g = 0;
    let b = 0;
    const count = data.length / 4;
    for (let i = 0; i < data.length; i += 4) {
      r += data[i];
      g += data[i + 1];
      b += data[i + 2];
    }
    const avg = (v: number) => Math.round(v / count).toString(16).padStart(2, '0');
    return `#${avg(r)}${avg(g)}${avg(b)}`;
  } catch {
    return '#f4efe4';
  }
}

export function buildPageTexture(
  side: 'left' | 'right',
  paperColor = '#f4efe4',
  flipY = true,
  rotate180 = false,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 1400;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = flipY;

  const draw = () => {
    if (!ctx) return;
    ctx.save();
    ctx.fillStyle = paperColor;
    ctx.fillRect(0, 0, w, h);

    if (rotate180) {
      ctx.translate(w / 2, h / 2);
      ctx.rotate(Math.PI);
      ctx.translate(-w / 2, -h / 2);
    }

    const marginX = 96;
    const maxW = w - marginX * 2;
    ctx.fillStyle = '#010d6e';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    if (side === 'left') {
      ctx.font = '400 110px "Instrument Serif", Editorial, Georgia, serif';
      ctx.fillText('Field notes', marginX, 160);

      // Thin rule below title
      ctx.strokeStyle = '#fef1d0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(marginX, 300);
      ctx.lineTo(w - marginX, 300);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(1, 13, 110, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(marginX, 304);
      ctx.lineTo(w - marginX, 304);
      ctx.stroke();

      ctx.font = '400 44px "Instrument Serif", Editorial, Georgia, serif';
      LAYER_TITLES.forEach((line, idx) => {
        ctx.fillText(line, marginX, 390 + idx * 84);
      });
    } else {
      ctx.font = '400 44px "Instrument Serif", Editorial, Georgia, serif';
      const words = PAPERS_LINE.split(' ');
      const lines: string[] = [];
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (ctx.measureText(candidate).width > maxW && current) {
          lines.push(current);
          current = word;
        } else {
          current = candidate;
        }
      }
      if (current) lines.push(current);

      lines.forEach((line, idx) => {
        ctx.fillText(line, marginX, 220 + idx * 68);
      });
    }

    ctx.restore();
    tex.needsUpdate = true;
  };

  draw();
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(draw);
  }

  return tex;
}
