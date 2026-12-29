/** A city is a grid of streets, a hundred metres apart. */
export const COLUMNS = 12;
export const ROWS = 8;
export const BLOCK_METRES = 100;
/** Where the visitor stands, in every city: outside the station. */
export const YOU: Corner = { x: 5, y: 4 };
const METRES_A_MINUTE = 300;

export type Corner = { x: number; y: number };

export const metresBetween = (from: Corner, to: Corner) =>
  (Math.abs(from.x - to.x) + Math.abs(from.y - to.y)) * BLOCK_METRES;
export const minutesFor = (metres: number) => Math.ceil(metres / METRES_A_MINUTE);
/** In cents: one dollar to unlock, and a quarter for each minute. The database works it out the same way. */
export const priceOf = (metres: number) => (metres === 0 ? 0 : 100 + minutesFor(metres) * 25);
/** How far a battery takes you: two percent goes on each block. */
export const rangeOf = (battery: number) => (battery / 2) * BLOCK_METRES;

/** Where somebody is after some metres: along the street first, then up or down it. */
export const placeAfter = (from: Corner, to: Corner, metres: number): Corner => {
  const blocks = metres / BLOCK_METRES;
  const across = Math.abs(to.x - from.x);
  if (blocks <= across) return { x: from.x + Math.sign(to.x - from.x) * blocks, y: from.y };
  const up = Math.min(blocks - across, Math.abs(to.y - from.y));
  return { x: to.x, y: from.y + Math.sign(to.y - from.y) * up };
};

/** The nearest first; of two as near, the fuller. */
export const nearest = <T extends Corner & { battery: number }>(scooters: T[], from: Corner = YOU) =>
  scooters.toSorted((a, b) => metresBetween(a, from) - metresBetween(b, from) || b.battery - a.battery);
