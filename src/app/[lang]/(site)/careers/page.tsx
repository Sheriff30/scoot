import { ApplyButton } from '@/components/form-dialog';
import { PageHero } from '@/components/page-hero';
import { Story } from '@/components/story';
import { Values } from '@/components/values';
import { blockButton } from '@/components/block-button';
import { JOBS } from '@/lib/jobs';
import { metadataOf } from '@/server/metadata';
import { getCities } from '@/server/scoot';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/careers', title: t('nav.careers'), description: t('careers.joinText') });
};

export default async function CareersPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  const cities = await getCities(lang);
  return (
    <>
      <PageHero title={t('nav.careers')} image="careers-locations-hero" />
      <div className="flex flex-col gap-30 py-17 md:py-30 lg:gap-32">
        <Story
          hasCircle
          title={t('careers.join')}
          text={t('careers.joinText')}
          image="join-us"
          arrow={{ shape: 'left-downward-arrow', x: [-156, -350, -23], y: [173, 298, 298] }}
        >
          <a href="#jobs" className={blockButton()}>
            {t('careers.hello')}
          </a>
        </Story>
        <Values lang={lang} title={t('careers.why')} />
        <ul id="jobs" className="frame flex scroll-mt-8 flex-col gap-4 md:gap-8">
          {JOBS.map(({ slug, city }) => {
            const place = cities.find((each) => each.slug === city);
            return (
              <li
                key={slug}
                className="flex flex-col items-center justify-between gap-5 bg-surface-sunken p-8 text-center transition-colors hover:bg-border md:flex-row md:px-10 md:text-start lg:pe-16"
              >
                <div>
                  <h3 className="title-item max-md:text-[18px]">{t(`jobs.${slug}`)}</h3>
                  <p className="mt-2 text-[15px] leading-6.25 text-fg">
                    {place && t('careers.place', { city: place.name, country: place.country })}
                  </p>
                </div>
                <ApplyButton job={slug} name={t(`jobs.${slug}`)} className="max-md:w-full" />
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
