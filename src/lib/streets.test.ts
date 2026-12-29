import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { metresBetween, minutesFor, nearest, placeAfter, priceOf, rangeOf } from './streets';

const at = (x: number, y: number) => ({ x, y });

describe('the streets', () => {
  it('measures around the corner, not through the houses', () => expect(metresBetween(at(1, 1), at(4, 3))).toBe(500));

  it('goes along the street, turns, and stops', () => {
    expect(placeAfter(at(1, 1), at(4, 3), 150)).toEqual(at(2.5, 1));
    expect(placeAfter(at(1, 1), at(4, 3), 400)).toEqual(at(4, 2));
    expect(placeAfter(at(4, 3), at(1, 1), 9999)).toEqual(at(1, 1));
  });

  it('finds the nearest, and the fuller of two', () => {
    const scooters = [
      { ...at(9, 9), battery: 100 },
      { ...at(5, 5), battery: 30 },
      { ...at(4, 4), battery: 80 },
    ];
    expect(nearest(scooters, at(5, 4)).map(({ battery }) => battery)).toEqual([80, 30, 100]);
  });
});

describe('the price', () => {
  it.each([
    [0, 0, 0],
    [100, 1, 125],
    [300, 1, 125],
    [301, 2, 150],
  ])('of %d metres is %d minutes and %d cents', (metres, minutes, cents) => {
    expect(minutesFor(metres)).toBe(minutes);
    expect(priceOf(metres)).toBe(cents);
  });

  it('is what the database charges', () => {
    const sql = readFileSync('supabase/migrations/20270101005200_scoot.sql', 'utf8');
    expect(sql).toContain('ceil(v_metres / 300.0)');
    expect(sql).toContain('100 + v_minutes * 25');
    expect(sql).toContain('v_metres / 50');
    expect(rangeOf(100)).toBe(5000);
  });
});
