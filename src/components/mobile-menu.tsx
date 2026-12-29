'use client';

import { useState } from 'react';
import Link from 'next/link';
import * as Radix from '@radix-ui/react-dialog';

import { to } from '@/lib/lang';
import { useLanguage } from '@/lib/words-context';

import { blockButton } from './block-button';
import { Mark } from './mark';
import { NAV } from './nav';

type Props = { user: { isGuest: boolean } | null };

/** On a phone: the pages, on a dark sheet under the header, which stays where it is. */
export function MobileMenu({ user }: Props) {
  const { t, lang } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const handleLeave = () => setIsOpen(false);
  const link = 'focus-ring hover:text-sun font-display text-[18px] font-bold text-[#e5ecf4]';
  return (
    <Radix.Root open={isOpen} onOpenChange={setIsOpen}>
      <Radix.Trigger
        aria-label={t('site.menu')}
        className="absolute -m-3 cursor-pointer p-3 text-sun focus-ring md:hidden"
      >
        <Mark name={isOpen ? 'close' : 'hamburger'} className="h-4 w-5" />
      </Radix.Trigger>
      <Radix.Portal>
        <Radix.Overlay className="fixed inset-0 z-20 bg-black/70 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Radix.Content
          aria-describedby={undefined}
          className="fixed start-0 top-17 bottom-0 z-40 flex w-64 flex-col justify-between overflow-y-auto bg-ink-900 px-8 pt-16 pb-6 outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-left rtl:data-[state=open]:slide-in-from-right"
        >
          <Radix.Title className="sr-only">{t('site.menu')}</Radix.Title>
          <nav aria-label={t('site.main')} className="flex flex-col items-start gap-6">
            {NAV.map(({ path, label }) => (
              <Link key={path} href={to(lang, path)} className={link} onClick={handleLeave}>
                {t(label)}
              </Link>
            ))}
            {user && (
              <Link href={to(lang, '/rides')} className={link} onClick={handleLeave}>
                {t('account.rides')}
              </Link>
            )}
            {(!user || user.isGuest) && (
              <>
                <Link href={to(lang, '/login')} className={link} onClick={handleLeave}>
                  {t('auth.login.title')}
                </Link>
                <Link href={to(lang, '/sign-up')} className={link} onClick={handleLeave}>
                  {t('auth.signUp.title')}
                </Link>
              </>
            )}
          </nav>
          <Link href={to(lang, '/ride')} className={blockButton('mt-10 w-full')} onClick={handleLeave}>
            {t('nav.ride')}
          </Link>
        </Radix.Content>
      </Radix.Portal>
    </Radix.Root>
  );
}
