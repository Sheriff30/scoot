import Link from 'next/link';

import { blockButton } from '@/components/block-button';
import { Story } from '@/components/story';
import { to } from '@/lib/lang';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return {
    ...metadataOf({ lang, path: '/', title: t('site.name'), description: t('site.description') }),
    title: { absolute: `${t('site.name')} · ${t('home.title')}` },
  };
};

const STEPS = ['locate', 'scooter', 'ride'];

export default async function HomePage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  return (
    <>
      <section className="relative isolate flex h-162.5 overflow-hidden bg-[#5a6480]">
        <picture>
          <source media="(width < 48rem)" srcSet="/images/home-hero-mobile.webp" />
          <source media="(width < 64rem)" srcSet="/images/home-hero-tablet.webp" />
          {/* oxlint-disable-next-line nextjs/no-img-element -- three crops of one photo */}
          <img
            src="/images/home-hero-desktop.webp"
            alt=""
            className="absolute inset-0 -z-10 size-full object-cover object-right rtl:-scale-x-100"
          />
        </picture>
        <div className="frame flex flex-col items-center pt-28.75 text-center text-white md:pt-34 lg:items-start lg:pt-37.5 lg:text-start">
          <h1 className="font-display text-[40px] leading-10 font-bold tracking-[-1.8px] md:max-w-143.25 md:text-[56px] md:leading-14 md:tracking-[-2.5px] lg:max-w-125">
            {t('home.title')}
          </h1>
          <p className="mt-6 max-w-143.25 text-[15px] leading-6.25 text-pretty lg:ms-24 lg:mt-10 lg:max-w-101.25">
            {t('home.text')}
          </p>
          <Link href={to(lang, '/ride')} className={blockButton('mt-8 lg:ms-24 lg:mt-10')}>
            {t('nav.ride')}
          </Link>
        </div>
        {/* oxlint-disable-next-line nextjs/no-img-element -- a drawing has nothing to optimise */}
        <img src="/shapes/line.svg" alt="" className="absolute start-0 top-88.5 max-lg:hidden" />
        {/* oxlint-disable-next-line nextjs/no-img-element -- a drawing has nothing to optimise */}
        <img
          src="/shapes/right-arrow.svg"
          alt=""
          className="hero-arrow absolute start-1/2 top-120 -ms-125 max-w-none md:-ms-128 lg:top-88.5 lg:-ms-3.75 rtl:-scale-x-100"
        />
        {/* oxlint-disable-next-line nextjs/no-img-element -- a drawing has nothing to optimise */}
        <img
          src="/shapes/white-circles.svg"
          alt=""
          className="absolute -end-7.5 top-135 max-md:hidden lg:-end-12 lg:top-105.75 rtl:-scale-x-100"
        />
      </section>

      <ol className="steps frame grid gap-12 py-29 md:max-w-143.25 md:gap-10 md:pt-30.5 md:pb-32 lg:max-w-none lg:grid-cols-3 lg:gap-7.5 lg:pt-40 lg:pb-50">
        {STEPS.map((step) => (
          <li
            key={step}
            className="flex flex-col items-center text-center md:flex-row md:items-start md:gap-19.5 md:text-start lg:flex-col lg:gap-14"
          >
            <span className="relative flex size-14 shrink-0 items-center justify-center rounded-full bg-sun md:size-24">
              {/* oxlint-disable-next-line nextjs/no-img-element -- a drawing has nothing to optimise */}
              <img src={`/shapes/${step}.svg`} alt="" className="h-6 md:h-auto" />
            </span>
            <div className="max-md:mt-6">
              <h2 className="title-item max-md:text-[18px]">{t(`steps.${step}.title`)}</h2>
              <p className="mt-6 text-[15px] leading-6.25 text-pretty text-fg-muted max-md:mt-4">
                {t(`steps.${step}.text`)}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-29 pb-29 md:gap-30 md:pb-23 lg:gap-40 lg:pb-50">
        <Story
          hasCircle
          title={t('home.telemetry')}
          text={t('home.telemetryText')}
          image="telemetry"
          arrow={{ shape: 'left-downward-arrow', x: [-156, -350, -21], y: [173, 300, 303] }}
        >
          <Link
            href={to(lang, '/ride')}
            aria-label={`${t('home.more')}: ${t('home.telemetry')}`}
            className={blockButton()}
          >
            {t('home.more')}
          </Link>
        </Story>
        <Story
          isReversed
          title={t('home.city')}
          text={t('home.cityText')}
          image="near-you"
          arrow={{ shape: 'right-arrow', x: [-373, -482, -820], y: [0, 0, 0] }}
        >
          <Link
            href={to(lang, '/locations')}
            aria-label={`${t('home.more')}: ${t('home.city')}`}
            className={blockButton()}
          >
            {t('home.more')}
          </Link>
        </Story>
        <Story
          hasCircle
          title={t('home.payments')}
          text={t('home.paymentsText')}
          image="payments"
          arrow={{ shape: 'left-downward-arrow', x: [-28, 30, 359], y: [7, 76, 80] }}
        >
          <Link
            href={to(lang, '/about')}
            aria-label={`${t('home.more')}: ${t('home.payments')}`}
            className={blockButton()}
          >
            {t('home.more')}
          </Link>
        </Story>
      </div>
    </>
  );
}
