import { makeShots, marks } from '../shots.js';

const film = await makeShots({
  accent: '#0062ff', mark: marks.stars, markColor: '#ffffff',
  shots: [
    { src: './shots/costellar-1.webp', from: [0.15, 0.02, 0.85], to: [0.2, 0.1, 0.7], text: ['Explore', 'the sky.'] },
    { src: './shots/costellar-2.webp', from: [0.05, 0.08, 0.9], to: [0.08, 0.1, 0.8], text: ['Trace', 'a constellation.'] },
    { src: './shots/costellar-3.webp', from: [0.15, 0.05, 0.85], to: [0.16, 0.13, 0.55], text: ['See', 'how it matched.'] },
  ],
});
export const { duration, poster, draw } = film;
