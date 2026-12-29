'use client';

import type { ReactNode } from 'react';

import { planOf, STREETS_ACROSS, STREETS_UP } from '@/lib/city-plan';
import { COLUMNS, type Corner, ROWS } from '@/lib/streets';

const STEP = 100;
const WIDTH = COLUMNS * STEP;
const HEIGHT = ROWS * STEP;
/** A corner, in the drawing's own units. */
export const onMap = ({ x, y }: Corner) => ({ x: x * STEP + STEP / 2, y: y * STEP + STEP / 2 });

type Props = {
  city: string;
  label: string;
  onCorner?: (corner: Corner) => void;
  cornerLabel?: (corner: Corner) => string;
  children: ReactNode;
};

/** The city from above: water, parks, streets, and whatever is put on top. A map reads the same way in every language. */
export function CityMap({ city, label, onCorner, cornerLabel, children }: Props) {
  const { parks, water } = planOf(city);
  return (
    <section aria-label={label}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="block w-full touch-manipulation select-none">
        <rect width={WIDTH} height={HEIGHT} className="fill-block" />
        {STREETS_ACROSS.map((row) => (
          <path
            key={`a${row}`}
            d={`M0 ${row * STEP + STEP / 2}H${WIDTH}`}
            className="stroke-street"
            strokeWidth={row % 3 === 1 ? 26 : 16}
          />
        ))}
        {STREETS_UP.map((column) => (
          <path
            key={`u${column}`}
            d={`M${column * STEP + STEP / 2} 0V${HEIGHT}`}
            className="stroke-street"
            strokeWidth={column % 4 === 1 ? 26 : 16}
          />
        ))}
        {parks.map(({ x, y }) => (
          <rect
            key={`${x}-${y}`}
            x={x * STEP + STEP / 2 + 13}
            y={y * STEP + STEP / 2 + 13}
            width={74}
            height={74}
            rx={6}
            className="fill-park"
          />
        ))}
        <path d={water} fill="none" className="stroke-water" strokeWidth={64} strokeLinecap="round" />
        {/* The bridges go over it. */}
        {STREETS_ACROSS.map((row) => (
          <path
            key={`b${row}`}
            d={`M0 ${row * STEP + STEP / 2}H${WIDTH}`}
            className="stroke-street"
            strokeWidth={6}
            strokeOpacity={0.75}
          />
        ))}
        {STREETS_UP.map((column) => (
          <path
            key={`v${column}`}
            d={`M${column * STEP + STEP / 2} 0V${HEIGHT}`}
            className="stroke-street"
            strokeWidth={6}
            strokeOpacity={0.75}
          />
        ))}
        {onCorner &&
          STREETS_ACROSS.flatMap((y) =>
            STREETS_UP.map((x) => {
              const at = onMap({ x, y });
              const handlePick = () => onCorner({ x, y });
              return (
                <circle
                  key={`${x}-${y}`}
                  cx={at.x}
                  cy={at.y}
                  r={44}
                  // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a drawing has no buttons
                  role="button"
                  tabIndex={0}
                  aria-label={cornerLabel?.({ x, y })}
                  onClick={handlePick}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' && event.key !== ' ') return;
                    event.preventDefault();
                    handlePick();
                  }}
                  className="cursor-pointer fill-transparent outline-none hover:fill-sun/40 focus-visible:fill-sun/60"
                />
              );
            }),
          )}
        {children}
      </svg>
    </section>
  );
}
