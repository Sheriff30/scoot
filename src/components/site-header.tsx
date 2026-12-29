import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';
import { getUser } from '@/server/user';
import { languageOf } from '@/server/words';

import { AccountMenu } from './account-menu';
import { blockButton } from './block-button';
import { Logo } from './logo';
import { MobileMenu } from './mobile-menu';
import { NAV } from './nav';

export async function SiteHeader({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  const user = await getUser();
  return (
    <header className="relative z-30 bg-surface">
      <a href="#main" className="sr-only z-50 bg-surface p-3 focus-ring focus:not-sr-only focus:absolute">
        {t('site.skip')}
      </a>
      <div className="frame flex h-17 items-center md:h-24">
        <MobileMenu user={user} />
        <Logo lang={lang} name={t('site.name')} className="max-md:mx-auto" />
        <nav aria-label={t('site.main')} className="ms-14 flex gap-8 max-lg:ms-8 max-lg:gap-5 max-md:hidden">
          {NAV.map(({ path, label }) => (
            <Link
              key={path}
              href={to(lang, path)}
              className="font-display text-[15px] font-bold text-fg-muted focus-ring transition-colors hover:text-sun"
            >
              {t(label)}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-3 max-md:hidden">
          <AccountMenu user={user} />
          <Link href={to(lang, '/ride')} className={blockButton()}>
            {t('nav.ride')}
          </Link>
        </div>
      </div>
    </header>
  );
}
