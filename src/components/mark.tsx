import { cn } from '@/lib/cn';

/** One of the design's drawings, in the colour of the text around it. */
export const Mark = ({ name, className }: { name: string; className?: string }) => (
  <span
    aria-hidden="true"
    className={cn('block shrink-0 bg-current', className)}
    style={{ mask: `url(/shapes/${name}.svg) center / contain no-repeat` }}
  />
);
