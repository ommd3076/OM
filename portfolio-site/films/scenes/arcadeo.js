import { makeShots, marks } from '../shots.js';

const film = await makeShots({
  accent: '#b8ff00', mark: marks.dice, markColor: '#0b0b0b',
  shots: [
    { src: './shots/arcadeo-1.webp', from: [0, 0.15, 1], to: [0.08, 0.24, 0.84], text: ['Ludo', 'for two.'] },
    { src: './shots/arcadeo-2.webp', from: [0, 0.12, 1], to: [0.08, 0.16, 0.84], text: ['Snakes', 'and ladders.'] },
    { src: './shots/arcadeo-3.webp', from: [0, 0.08, 1], to: [0.15, 0.17, 0.7], text: ['Paper', 'beats rock.'] },
  ],
});
export const { duration, poster, draw } = film;
