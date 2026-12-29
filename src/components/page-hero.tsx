/** The dark band with a page's name. */
export const PageHero = ({ title, image }: { title: string; image: string }) => (
  <div className="relative isolate flex h-40 items-center overflow-hidden bg-[#2f3b59] md:h-50">
    <picture>
      <source media="(width < 48rem)" srcSet={`/images/${image}-mobile.webp`} />
      <source media="(width < 64rem)" srcSet={`/images/${image}-tablet.webp`} />
      {/* oxlint-disable-next-line nextjs/no-img-element -- three crops of one photo */}
      <img src={`/images/${image}-desktop.webp`} alt="" className="absolute inset-0 -z-10 size-full object-cover" />
    </picture>
    <h1 className="frame font-display text-[40px] leading-10 font-bold tracking-[-1.8px] text-white max-md:text-center md:text-[56px] md:leading-14 md:tracking-[-2.5px]">
      {title}
    </h1>
    {/* oxlint-disable-next-line nextjs/no-img-element -- a drawing has nothing to optimise */}
    <img src="/shapes/white-circles.svg" alt="" className="absolute -end-7.5 max-md:hidden rtl:-scale-x-100" />
  </div>
);
