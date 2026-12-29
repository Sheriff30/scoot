import Link from 'next/link';

import { cn } from '@/lib/cn';
import { type Lang, to } from '@/lib/lang';

import { Mark } from './mark';

export const Logo = ({ lang, name, className }: { lang: Lang; name: string; className?: string }) => (
  <Link href={to(lang, '/')} aria-label={name} className={cn('shrink-0 text-fg focus-ring', className)}>
    <Mark name="logo" className="h-5 w-19 md:h-7 md:w-27" />
  </Link>
);
