import type { Translate } from '@/lib/words';

import { Mark } from './mark';

const GROUPS = [
  { key: 'how', questions: ['app', 'nearby', 'license'] },
  { key: 'safe', questions: ['helmet', 'rules', 'damage'] },
];

/** Questions that open and close; one at a time in each group. */
export const Faqs = ({ t }: { t: Translate }) => (
  <section className="frame">
    <h2 className="text-center title-section">{t('faqs.title')}</h2>
    <div className="mt-12 flex flex-col gap-12 md:gap-16">
      {GROUPS.map(({ key, questions }) => (
        <div key={key} className="grid gap-8 lg:grid-cols-[1fr_730px] lg:gap-7.5">
          <h3 className="font-display text-[24px] leading-7 font-bold tracking-[-1px] text-fg max-lg:text-center md:text-[40px] md:leading-12 md:tracking-[-1.8px]">
            {t(`faqs.${key}`)}
          </h3>
          <div className="flex flex-col gap-4">
            {questions.map((question, index) => (
              <details
                key={question}
                name={key}
                open={index === 0}
                className="faq bg-surface-sunken transition-colors hover:bg-border"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-6 focus-ring md:px-10 md:py-8">
                  <span className="title-item max-md:text-[18px] max-md:leading-6">{t(`faqs.${question}.ask`)}</span>
                  <Mark name="chevron" className="h-2.5 w-4 text-sun transition-transform" />
                </summary>
                <p className="px-6 pb-8 text-[15px] leading-6.25 text-fg md:px-10">{t(`faqs.${question}.answer`)}</p>
              </details>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
);
