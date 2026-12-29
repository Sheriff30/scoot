import type { CSSProperties } from 'react';
import Link from 'next/link';

import { VoteButton } from '@/components/form-dialog';
import { PageHero } from '@/components/page-hero';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getCities } from '@/server/scoot';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/locations', title: t('nav.locations'), description: t('locations.text') });
};

export default async function LocationsPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  const cities = await getCities(lang);
  return (
    <>
      <PageHero title={t('locations.title')} image="careers-locations-hero" />
      <div className="frame py-17 md:py-30">
        <div dir="ltr" className="relative mx-auto aspect-1110/543 text-border">
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-current"
            style={{ mask: 'url(/images/world-map-desktop.webp) center / 100% 100% no-repeat' }}
          />
          {cities.map(({ slug, name, at, scooters }) => (
            <Link
              key={slug}
              href={`${to(lang, '/ride')}?city=${slug}`}
              className="pin-city focus-ring"
              style={{ '--x': `${at.x}%`, '--y': `${at.y}%` } as CSSProperties}
            >
              <span className="max-md:sr-only">{name}</span>
              <span className="sr-only">{t('locations.free', { count: scooters.length })}</span>
            </Link>
          ))}
        </div>
        <ul className="mt-10 flex flex-col gap-4 md:hidden">
          {cities.map(({ slug, name }) => (
            <li key={slug}>
              <Link
                href={`${to(lang, '/ride')}?city=${slug}`}
                className="flex h-18 items-center justify-center bg-sun/15 title-item focus-ring"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-18 flex flex-col items-center gap-8 text-center md:mt-30 lg:flex-row lg:justify-between lg:text-start">
          <h2 className="title-section lg:max-w-88">{t('locations.missing')}</h2>
          <p className="max-w-143.25 text-[15px] leading-6.25 text-fg-muted lg:max-w-111.25">{t('locations.text')}</p>
          <VoteButton />
        </div>
      </div>
    </>
  );
}
