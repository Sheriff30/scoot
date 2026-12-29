import { type Lang } from '@/lib/lang';
import { languageOf } from '@/server/words';

const VALUES = ['tech', 'integrity', 'community'];

export async function Values({ lang, title }: { lang: Lang; title: string }) {
  const { t } = await languageOf(Promise.resolve({ lang }));
  return (
    <section className="frame">
      <h2 className="text-center title-section">{title}</h2>
      <ol className="mt-16 grid gap-14 md:gap-18 lg:mt-19 lg:grid-cols-3 lg:gap-7.5">
        {VALUES.map((value, index) => (
          <li key={value} className="flex flex-col items-center text-center">
            {/* oxlint-disable-next-line nextjs/no-img-element -- already the size it is shown at */}
            <img src={`/images/our-${value}.webp`} alt="" width={240} height={240} loading="lazy" className="size-60" />
            <span
              aria-hidden="true"
              className="-mt-10.5 flex size-24 items-center justify-center rounded-full bg-sun font-display text-[24px] font-bold tracking-tight text-[#495567]"
            >
              0{index + 1}
            </span>
            <h3 className="mt-8 title-item">{t(`values.${value}.title`)}</h3>
            <p className="mt-6 max-w-87.5 text-[15px] leading-6.25 text-fg-muted">{t(`values.${value}.text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
