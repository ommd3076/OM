import { makeShots, marks } from '../shots.js';

const film = await makeShots({
  accent: '#00d084', mark: marks.wave, markColor: '#0b0b0b',
  shots: [
    { src: './shots/seasify-1.webp', from: [0.2, 0.05, 0.8], to: [0.205, 0.06, 0.76], text: ['Tides,', 'measured.'] },
    { src: './shots/seasify-2.webp', from: [0.2, 0.24, 0.8], to: [0.215, 0.335, 0.56], text: ['Patterns,', 'spelled out.'] },
    { src: './shots/seasify-3.webp', from: [0.2, 0.11, 0.8], to: [0.21, 0.22, 0.6], text: ['Run it', 'step by step.'] },
  ],
});
export const { duration, poster, draw } = film;
