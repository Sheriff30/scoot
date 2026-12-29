import { cn } from '@/lib/cn';
import type { Corner } from '@/lib/streets';

import { onMap } from './city-map';

/** A scooter on the map, with how full it is as a ring around it. */
export const ScooterPin = ({
  at,
  battery,
  isPicked,
  className,
}: {
  at: Corner;
  battery: number;
  isPicked?: boolean;
  className?: string;
}) => {
  const { x, y } = onMap(at);
  const round = 2 * Math.PI * 27;
  return (
    <g transform={`translate(${x} ${y})`} className={className}>
      <g className={cn('pin', isPicked && 'is-picked')}>
        <circle r={31} className="fill-surface" />
        <circle r={27} fill="none" className="stroke-border" strokeWidth={6} />
        <circle
          r={27}
          fill="none"
          className={battery < 25 ? 'stroke-danger' : 'stroke-sun'}
          strokeWidth={6}
          strokeDasharray={`${(battery / 100) * round} ${round}`}
          transform="rotate(-90)"
        />
        <g className="stroke-fg" fill="none" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 -13h5l4 16M13 3H-3" />
          <circle cx={-8} cy={7} r={4.5} />
          <circle cx={13} cy={7} r={4.5} />
        </g>
      </g>
    </g>
  );
};
