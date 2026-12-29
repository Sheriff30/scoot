import Link from 'next/link';

import { RideDesk } from '@/components/ride-desk';
import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getCities, getOpenRide } from '@/server/scoot';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ city?: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/ride', title: t('ride.title'), description: t('ride.text') });
};

export default async function RidePage({ params, searchParams }: Props) {
  const { lang, t } = await languageOf(params);
  const [cities, ride, { city: asked }] = await Promise.all([getCities(lang), getOpenRide(), searchParams]);
  const city = cities.find(({ slug }) => slug === (ride?.city ?? asked)) ?? cities[0];
  if (!city) return null;
  return (
    <div className="frame py-12 md:py-18">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 className="title-section">{t(ride ? 'ride.riding' : 'ride.title')}</h1>
          <p className="mt-3 max-w-xl text-[15px] leading-6.25 text-fg-muted">
            {t(ride ? 'ride.ridingText' : 'ride.text')}
          </p>
        </div>
        {!ride && (
          <nav aria-label={t('locations.title')} className="flex flex-wrap gap-2">
            {cities.map(({ slug, name }) => (
              <Link
                key={slug}
                href={`${to(lang, '/ride')}?city=${slug}`}
                scroll={false}
                aria-current={slug === city.slug ? 'page' : undefined}
                className={cn(
                  'px-4 py-2 font-display text-[15px] font-bold text-fg focus-ring transition-colors',
                  slug === city.slug ? 'bg-fg text-fg-inverse' : 'bg-surface-sunken hover:bg-border',
                )}
              >
                {name}
              </Link>
            ))}
          </nav>
        )}
      </div>
      <div className="mt-8">
        <RideDesk city={city} ride={ride} />
      </div>
    </div>
  );
}
