import Link from 'next/link';

import { blockButton } from '@/components/block-button';
import { cn } from '@/lib/cn';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { getCities, getRides } from '@/server/scoot';
import { languageOf } from '@/server/words';
import { Alert } from '@/ui';

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ new?: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/rides', title: t('account.rides'), isPrivate: true });
};

export default async function RidesPage({ params, searchParams }: Props) {
  const { lang, t, formats } = await languageOf(params);
  const [rides, cities, { new: latest }] = await Promise.all([getRides(), getCities(lang), searchParams]);
  const sum = (of: 'metres' | 'cents') => rides.reduce((all, ride) => all + (ride[of] ?? 0), 0);
  // What a small petrol car would have given off instead.
  const saved = Math.round((sum('metres') / 1000) * 120);
  const isNew = rides.some(({ id }) => id === latest);
  return (
    <div className="frame py-12 md:py-18">
      <h1 className="title-section">{t('account.rides')}</h1>
      {isNew && (
        <div className="mt-6">
          <Alert tone="success">{t('rides.parked')}</Alert>
        </div>
      )}
      {rides.length === 0 ? (
        <div className="mt-6 flex flex-col items-start gap-6">
          <p className="max-w-lg text-[15px] leading-6.25 text-fg-muted">{t('rides.none')}</p>
          <Link href={to(lang, '/ride')} className={blockButton()}>
            {t('nav.ride')}
          </Link>
        </div>
      ) : (
        <>
          <dl className="mt-8 grid gap-px bg-border sm:grid-cols-4">
            {[
              [t('rides.count'), formats.number(rides.length)],
              [t('ride.distance'), t('rides.km', { km: formats.number(sum('metres') / 1000) })],
              [t('rides.spent'), formats.money(sum('cents'))],
              [t('rides.saved'), t('rides.grams', { grams: formats.number(saved) })],
            ].map(([label, value]) => (
              <div key={label} className="bg-surface-sunken p-5">
                <dt className="text-[15px] text-fg-muted">{label}</dt>
                <dd className="mt-1 font-display text-[24px] leading-8 font-bold text-fg">{value}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-8 flex flex-col gap-3">
            {rides.map(({ id, scooter, city, metres, minutes, cents, ended_at }) => (
              <li
                key={id}
                className={cn(
                  'flex flex-wrap items-center gap-x-6 gap-y-1 border-s-5 bg-surface-sunken px-5 py-4 text-[15px] text-fg-muted',
                  id === latest ? 'border-sun' : 'border-transparent',
                )}
              >
                <span className="min-w-40 grow font-display font-bold text-fg">
                  {cities.find(({ slug }) => slug === city)?.name}
                </span>
                <bdi>{scooter}</bdi>
                <span>{t('ride.metres', { metres: formats.number(metres ?? 0) })}</span>
                <span>{t('ride.minutes', { count: minutes ?? 0 })}</span>
                <time dateTime={ended_at ?? undefined}>{ended_at && formats.date(ended_at, 'moment')}</time>
                <span className="font-display font-bold text-fg">{formats.money(cents ?? 0)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
