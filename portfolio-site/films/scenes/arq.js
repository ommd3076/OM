import { makeShots, marks } from '../shots.js';

const film = await makeShots({
  accent: '#00a05a', mark: marks.route, markColor: '#ffffff',
  shots: [
    { src: './shots/arq-1.webp', from: [0.12, 0.03, 0.5], to: [0.12, 0.03, 0.44], text: ['Pick', 'a solver.'] },
    { src: './shots/arq-1.webp', from: [0.34, 0.04, 0.66], to: [0.34, 0.09, 0.56], text: ['Compare', 'the routes.'] },
    { src: './shots/arq-2.webp', from: [0.13, 0.03, 0.62], to: [0.13, 0.04, 0.52], text: ['Watch', 'the fleet.'] },
  ],
});
export const { duration, poster, draw } = film;
