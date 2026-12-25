import { makeShots, marks } from '../shots.js';

const film = await makeShots({
  accent: '#ffb300', mark: marks.chart, markColor: '#0b0b0b',
  shots: [
    { src: './shots/meridian-1.webp', from: [0, 0, 1], to: [0.02, 0.11, 0.9], text: ['A report', 'you can question.'] },
    { src: './shots/meridian-2.webp', from: [0.03, 0.17, 0.94], to: [0.04, 0.2, 0.75], text: ['Charts', 'drawn from scratch.'] },
    { src: './shots/meridian-3.webp', from: [0.02, 0.05, 0.96], to: [0.04, 0.27, 0.72], text: ['Locked', 'in the browser.'] },
  ],
});
export const { duration, poster, draw } = film;
