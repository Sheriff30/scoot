import { cn } from '@/lib/cn';

/** The site's yellow button, for a button or a link. Under a pointer only its frame stays. */
export const blockButton = (className?: string) =>
  cn(
    'inline-flex h-14.25 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none border-5 border-sun bg-sun px-8.75 font-display text-[15px] font-bold whitespace-nowrap text-white focus-ring transition-colors hover:bg-transparent hover:text-sun disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none',
    className,
  );
