import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** Where an arrow starts from the middle of the page, and from the top of its picture: on a phone, a tablet, a desk. */
type Arrow = {
  shape: 'left-downward-arrow' | 'left-upward-arrow' | 'right-arrow';
  x: [number, number, number];
  y: [number, number, number];
};

type Props = {
  title: string;
  text: string;
  image: string;
  arrow: Arrow;
  isReversed?: boolean;
  hasCircle?: boolean;
  children?: ReactNode;
};

/** Words beside a picture that a yellow arrow runs through. */
export const Story = ({ title, text, image, arrow, isReversed, hasCircle, children }: Props) => (
  <section className="relative">
    {hasCircle && (
      <span
        aria-hidden="true"
        className="absolute start-1/2 top-0 -z-10 ms-72.5 size-111.25 rounded-full bg-border max-md:hidden lg:ms-154.5"
      />
    )}
    <div
      className={cn(
        'frame flex flex-col items-center gap-14 md:gap-16 lg:flex-row lg:justify-between',
        isReversed ? '' : 'lg:flex-row-reverse',
      )}
    >
      {/* oxlint-disable-next-line nextjs/no-img-element -- already the size it is shown at */}
      <img
        src={`/images/${image}.webp`}
        alt=""
        width={445}
        height={445}
        loading="lazy"
        className="size-77.75 object-cover md:size-111.25"
      />
      <div className="flex max-w-143.25 flex-col items-center text-center lg:w-111.25 lg:items-start lg:text-start">
        <h2 className="title-section">{title}</h2>
        <p className="mt-8 text-[15px] leading-6.25 text-pretty text-fg-muted md:mt-6">{text}</p>
        {children && <div className="mt-8 md:mt-10">{children}</div>}
      </div>
    </div>
    <span
      aria-hidden="true"
      className="arrow"
      style={
        {
          '--xm': `${arrow.x[0]}px`,
          '--xt': `${arrow.x[1]}px`,
          '--xd': `${arrow.x[2]}px`,
          '--ym': `${arrow.y[0]}px`,
          '--yt': `${arrow.y[1]}px`,
          '--yd': `${arrow.y[2]}px`,
        } as CSSProperties
      }
    >
      {/* oxlint-disable-next-line nextjs/no-img-element -- a drawing has nothing to optimise */}
      <img src={`/shapes/${arrow.shape}.svg`} alt="" className="max-w-none rtl:-scale-x-100" />
    </span>
  </section>
);
