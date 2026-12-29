import { COLUMNS, type Corner, ROWS } from './streets';

/** Blocks of each city that are not buildings, and the line of its water. */
type Plan = { parks: Corner[]; water: string };

const PLANS: Record<string, Plan> = {
  'new-york': {
    parks: [
      { x: 6, y: 1 },
      { x: 6, y: 2 },
      { x: 7, y: 1 },
      { x: 7, y: 2 },
      { x: 2, y: 6 },
    ],
    water: 'M-60 -60 C 40 180 -30 420 30 800',
  },
  london: {
    parks: [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 9, y: 1 },
    ],
    water: 'M-60 560 C 200 440 330 690 560 560 S 860 470 1220 640',
  },
  jakarta: {
    parks: [
      { x: 4, y: 2 },
      { x: 8, y: 5 },
      { x: 9, y: 5 },
    ],
    water: 'M330 -60 C 260 160 420 260 340 420 S 260 660 330 800',
  },
  yokohama: {
    parks: [
      { x: 3, y: 5 },
      { x: 4, y: 5 },
      { x: 1, y: 1 },
    ],
    water: 'M700 -60 C 820 60 1000 70 1080 200 S 1200 420 1220 470',
  },
};
export const planOf = (city: string): Plan => PLANS[city] ?? { parks: [], water: '' };

export const STREETS_ACROSS = Array.from({ length: ROWS }, (_, row) => row);
export const STREETS_UP = Array.from({ length: COLUMNS }, (_, column) => column);
