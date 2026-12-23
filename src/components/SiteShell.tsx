import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { CookieBanner } from '@/components/CookieBanner';
import type { Locale } from '@/content/types';

interface SiteShellProps {
  locale: Locale;
  children: React.ReactNode;
}

export function SiteShell({ locale, children }: SiteShellProps) {
  return (
    <div className="flex min-h-screen min-h-[100dvh] flex-col">
      <SiteHeader locale={locale} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter locale={locale} />
      <CookieBanner locale={locale} />
    </div>
  );
}
