import { Faqs } from '@/components/faqs';
import { PageHero } from '@/components/page-hero';
import { Story } from '@/components/story';
import { Values } from '@/components/values';
import { metadataOf } from '@/server/metadata';
import { languageOf } from '@/server/words';

type Props = { params: Promise<{ lang: string }> };

export const generateMetadata = async ({ params }: Props) => {
  const { lang, t } = await languageOf(params);
  return metadataOf({ lang, path: '/about', title: t('nav.about'), description: t('about.digitalText') });
};

export default async function AboutPage({ params }: Props) {
  const { lang, t } = await languageOf(params);
  return (
    <>
      <PageHero title={t('nav.about')} image="about-hero" />
      <div className="flex flex-col gap-30 py-17 md:py-30 lg:gap-40">
        <div className="flex flex-col gap-30 md:gap-25 lg:gap-30">
          <Story
            hasCircle
            title={t('about.digital')}
            text={t('about.digitalText')}
            image="digital-era"
            arrow={{ shape: 'left-upward-arrow', x: [-156, -350, -22], y: [180, 262, 262] }}
          />
          <Story
            isReversed
            title={t('about.living')}
            text={t('about.livingText')}
            image="better-living"
            arrow={{ shape: 'right-arrow', x: [-373, -482, -820], y: [0, 0, 0] }}
          />
        </div>
        <Values lang={lang} title={t('values.title')} />
        <Faqs t={t} />
      </div>
    </>
  );
}
