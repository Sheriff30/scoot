import Link from 'next/link';

import { type Lang, to } from '@/lib/lang';
import { languageOf } from '@/server/words';

import { LanguageLink } from './language-link';
import { Logo } from './logo';
import { Mark } from './mark';
import { NAV } from './nav';
import { ThemeToggle } from './theme-toggle';

const SOCIAL = [
  { name: 'Facebook', href: 'https://www.facebook.com', icon: 'facebook' },
  { name: 'Twitter', href: 'https://twitter.com', icon: 'twitter' },
  { name: 'Instagram', href: 'https://www.instagram.com', icon: 'instagram' },
];
const STORES = [
  {
    above: 'stores.apple',
    name: 'AppStore',
    href: 'https://www.apple.com/app-store/',
    icon: 'app-store',
    size: 'h-6 w-5',
  },
  {
    above: 'stores.google',
    name: 'GooglePlay',
    href: 'https://play.google.com/store',
    icon: 'google-play',
    size: 'h-6 w-5.5',
  },
];

export async function SiteFooter({ lang }: { lang: Lang }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  return (
    <footer>
      <section className="relative isolate overflow-hidden bg-[#495567]">
        {/* oxlint-disable-next-line nextjs/no-img-element -- a drawing has nothing to optimise */}
        <img
          src="/shapes/semi-circles.svg"
          alt=""
          className="absolute start-1/2 bottom-0 -z-10 max-w-none -translate-x-1/2 lg:-ms-[270px] lg:translate-x-0 rtl:translate-x-1/2 rtl:-scale-x-100 rtl:lg:translate-x-0"
        />
        <div className="frame flex min-h-80 flex-col items-center justify-center gap-10 text-center md:min-h-75 lg:flex-row lg:justify-between lg:text-start">
          <h2 className="font-display text-[32px] leading-8 font-bold tracking-[-1.4px] text-white md:max-w-104 md:text-[48px] md:leading-12 md:tracking-[-2px]">
            {t('stores.title')}
          </h2>
          <ul className="flex gap-3 md:gap-4">
            {STORES.map(({ above, name, href, icon, size }) => (
              <li key={name}>
                <a
                  href={href}
                  dir="ltr"
                  className="flex h-10 items-center gap-2.5 rounded-xs bg-[#e5ecf4] px-2.5 text-[#495567] focus-ring transition-colors hover:bg-sun md:h-14 md:gap-3 md:px-4"
                >
                  <Mark name={icon} className={size} />
                  <span className="flex flex-col text-start font-display font-bold tracking-tight">
                    <span className="text-[8px] leading-2.5 md:text-[10px] md:leading-3.75">{t(above)}</span>
                    <span className="text-[15px] leading-4 md:text-[20px] md:leading-6">{name}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div className="bg-ink-900">
        <div className="frame flex flex-col items-center gap-10 py-18 md:h-24 md:flex-row md:gap-14 md:py-0 lg:gap-14">
          <Logo lang={lang} name={t('site.name')} className="text-white" />
          <nav aria-label={t('site.footer')} className="flex items-center gap-4 max-md:flex-col md:gap-8">
            {NAV.map(({ path, label }) => (
              <Link
                key={path}
                href={to(lang, path)}
                className="font-display text-[15px] leading-6 font-bold text-[#a3acb9] focus-ring transition-colors hover:text-sun"
              >
                {t(label)}
              </Link>
            ))}
          </nav>
          <ul className="flex items-center gap-6 text-sun md:ms-auto">
            {SOCIAL.map(({ name, href, icon }) => (
              <li key={name}>
                <a href={href} aria-label={name} className="block focus-ring transition-colors hover:text-white">
                  <Mark name={icon} className="size-6" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="on-ink frame flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/15 py-4 text-sm text-[#a3acb9] max-md:justify-center max-md:text-center">
          <p>{t('footer.sample')}</p>
          <p lang="en" dir="ltr">
            Made with love by Sherif Fouad
          </p>
          <div className="flex items-center">
            <LanguageLink />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </footer>
  );
}
