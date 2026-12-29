import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { languageOf } from '@/server/words';

export default async function SiteLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await languageOf(params);
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader lang={lang} />
      <main id="main" className="grow">
        {children}
      </main>
      <SiteFooter lang={lang} />
    </div>
  );
}
