'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, X } from 'lucide-react';
import { ROUTES } from '@/content/site';
import type { Locale } from '@/content/types';

const STORAGE_KEY = 'myto_zije_cookie_notice_v1';

interface CookieBannerProps {
  locale: Locale;
}

export function CookieBanner({ locale }: CookieBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const check = () => {
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (!stored) setVisible(true);
      } catch {
        // ignore storage restrictions
      }
    };
    const openManually = () => setVisible(true);

    // Defer slightly so first paint & LCP stay completely unblocked
    const timer = window.setTimeout(check, 600);
    window.addEventListener('myto-open-cookie-banner', openManually);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('myto-open-cookie-banner', openManually);
    };
  }, []);

  const acknowledge = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ acknowledged: true, date: new Date().toISOString() }));
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label={locale === 'sk' ? 'Informácia o súkromí a cookies' : 'Privacy and cookies notice'}
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white p-4 shadow-2xl sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 text-olive-800">
          <ShieldCheck className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 space-y-2.5 text-sm leading-relaxed text-ink-900">
          <p className="font-display font-bold text-pine-950">
            {locale === 'sk' ? 'Rešpektujeme vaše súkromie (0 trackerov)' : 'We respect your privacy (zero trackers)'}
          </p>
          <p className="text-muted-600">
            {locale === 'sk'
              ? 'Tento portál nepoužíva reklamné ani analytické cookies tretích strán. Písma sú uložené lokálne a mapy či webkamery sa spúšťajú až po vašom kliknutí.'
              : 'This portal runs zero advertising or third-party analytics cookies. Fonts are bundled locally, and external maps or webcams only load when you click.'}{' '}
            <Link
              href={ROUTES.privacy[locale]}
              className="font-semibold text-olive-800 underline underline-offset-4 hover:text-pine-950"
            >
              {locale === 'sk' ? 'Viac o ochrane súkromia' : 'Privacy policy'}
            </Link>
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={acknowledge}
              className="lime-cta inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-lime-brand px-5 py-2 text-sm font-bold text-pine-950 transition-colors hover:bg-lime-hover"
            >
              {locale === 'sk' ? 'Rozumiem' : 'Got it'}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={acknowledge}
          aria-label={locale === 'sk' ? 'Zavrieť upozornenie' : 'Close notice'}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-600 transition-colors hover:bg-stone-100 hover:text-pine-950"
        >
          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
