'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, Menu, X } from 'lucide-react';
import { NAV_ITEMS, ROUTES, UI_COPY, getEquivalentPath } from '@/content/site';
import type { Locale } from '@/content/types';

interface SiteHeaderProps {
  locale: Locale;
}

export function SiteHeader({ locale }: SiteHeaderProps) {
  const pathname = usePathname() || (locale === 'sk' ? '/' : '/en/');
  const [mobileOpen, setMobileOpen] = useState(false);
  const copy = UI_COPY[locale];
  const otherLocale: Locale = locale === 'sk' ? 'en' : 'sk';
  const switchHref = getEquivalentPath(pathname, otherLocale);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (targetPath: string) => {
    const normCurrent = pathname.endsWith('/') ? pathname : `${pathname}/`;
    if (targetPath === '/' || targetPath === '/en/') {
      return normCurrent === targetPath;
    }
    return normCurrent.startsWith(targetPath);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-snow-50/95 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only-focusable fixed top-3 left-3 z-50 rounded-full bg-pine-950 px-5 py-3 text-sm font-semibold text-snow-50 shadow-lg"
      >
        {copy.skipToContent}
      </a>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Link
          href={ROUTES.home[locale]}
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-1"
        >
          <img
            src="/images/logo-nav.png"
            alt=""
            width={44}
            height={37}
            className="h-9 w-auto shrink-0"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-extrabold tracking-tight text-pine-950 sm:text-xl">
              {copy.siteName.toUpperCase()}
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-600 sm:block">
              Mýto pod Ďumbierom
            </span>
          </span>
        </Link>

        {/* Desktop inline navigation */}
        <nav aria-label={copy.primaryNav} className="hidden lg:flex lg:items-center lg:gap-1">
          {NAV_ITEMS.map((item) => {
            const href = ROUTES[item.key][locale];
            const active = isActive(href);
            return (
              <Link
                key={item.key}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-pine-950 text-lime-brand underline decoration-lime-brand decoration-2 underline-offset-4'
                    : 'text-ink-900 hover:bg-stone-100 hover:text-pine-950'
                }`}
              >
                {item.label[locale]}
              </Link>
            );
          })}
          <Link
            href={switchHref}
            aria-label={locale === 'sk' ? 'EN — Prepnúť na angličtinu' : 'SK — Switch to Slovak'}
            className="ml-2 inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-pine-950 transition-colors hover:border-pine-950 hover:bg-stone-100"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{otherLocale.toUpperCase()}</span>
          </Link>
        </nav>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href={switchHref}
            aria-label={locale === 'sk' ? 'EN — Prepnúť na angličtinu' : 'SK — Switch to Slovak'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full border border-stone-300 bg-white px-3 text-xs font-semibold uppercase text-pine-950 transition-colors hover:bg-stone-100"
          >
            <Globe className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{otherLocale.toUpperCase()}</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-menu"
            aria-label={mobileOpen ? copy.closeMenu : copy.openMenu}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full bg-pine-950 px-3.5 text-sm font-semibold text-snow-50 transition-colors hover:bg-olive-800"
          >
            {mobileOpen ? (
              <X className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{copy.menuLabel}</span>
          </button>
        </div>
      </div>

      {/* Mobile drawer (backdrop + accessible panel, safe on all browsers) */}
      {mobileOpen && (
        <div className="fixed inset-0 top-16 z-50 sm:top-[72px] lg:hidden">
          <button
            type="button"
            aria-label={copy.closeMenu}
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-pine-950/50 backdrop-blur-[2px]"
          />
          <nav
            id="mobile-site-menu"
            aria-label={copy.primaryNav}
            className="relative max-h-[calc(100vh-4rem)] max-h-[calc(100dvh-4.5rem)] w-full overflow-y-auto border-b border-stone-200 bg-snow-50 px-4 pb-6 pt-3 shadow-2xl"
          >
            <ul className="mx-auto flex max-w-lg flex-col gap-1">
              <li>
                <Link
                  href={ROUTES.home[locale]}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive(ROUTES.home[locale]) ? 'page' : undefined}
                  className={`flex min-h-12 items-center rounded-xl px-4 text-base font-semibold transition-colors ${
                    isActive(ROUTES.home[locale])
                      ? 'bg-pine-950 text-lime-brand'
                      : 'text-ink-900 hover:bg-stone-100'
                  }`}
                >
                  {copy.homeLabel}
                </Link>
              </li>
              {NAV_ITEMS.map((item) => {
                const href = ROUTES[item.key][locale];
                const active = isActive(href);
                return (
                  <li key={item.key}>
                    <Link
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-12 items-center rounded-xl px-4 text-base font-semibold transition-colors ${
                        active
                          ? 'bg-pine-950 text-lime-brand'
                          : 'text-ink-900 hover:bg-stone-100'
                      }`}
                    >
                      {item.label[locale]}
                    </Link>
                  </li>
                );
              })}
              <li className="mt-2 border-t border-stone-200 pt-2">
                <Link
                  href={ROUTES.about[locale]}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-12 items-center rounded-xl px-4 text-sm font-medium text-muted-600 hover:bg-stone-100 hover:text-pine-950"
                >
                  {copy.footerAbout}
                </Link>
              </li>
              <li>
                <Link
                  href={ROUTES.privacy[locale]}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-12 items-center rounded-xl px-4 text-sm font-medium text-muted-600 hover:bg-stone-100 hover:text-pine-950"
                >
                  {copy.footerPrivacy}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </header>
  );
}
