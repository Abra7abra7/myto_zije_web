'use client';

import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { useLiveCmsSnapshot } from '@/lib/cms-client';
import type { Locale } from '@/content/types';

interface SiteFooterProps {
  locale: Locale;
}

export function SiteFooter({ locale }: SiteFooterProps) {
  const copy = UI_COPY[locale];
  const { snapshot } = useLiveCmsSnapshot();
  const { settings } = snapshot;

  const openCookieSettings = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('myto-open-cookie-banner'));
    }
  };

  return (
    <footer className="dark-surface mt-auto border-t border-olive-800 bg-pine-950 text-snow-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href={ROUTES.home[locale]} className="inline-flex items-center gap-3 rounded-lg">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-snow-50 p-1.5">
                <img
                  src="/images/logo-nav.png"
                  alt=""
                  width={36}
                  height={31}
                  loading="lazy"
                  className="h-auto w-8"
                />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-snow-50">
                {copy.siteName.toUpperCase()}
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-stone-200">{copy.footerDesc}</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @mytozije"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200/25 text-snow-50 transition-colors hover:border-lime-brand hover:bg-lime-brand hover:text-pine-950"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook Mýto žije"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-stone-200/25 text-snow-50 transition-colors hover:border-lime-brand hover:bg-lime-brand hover:text-pine-950"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                  <path d="M13.5 21v-7.8h2.6l.4-3h-3V8.3c0-.9.3-1.5 1.5-1.5h1.6V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.1H7.6v3h2.6V21h3.3z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Explore */}
          <nav aria-label={copy.footerLinksTitle}>
            <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-lime-brand">
              {copy.footerLinksTitle}
            </h2>
            <ul className="space-y-2.5 text-sm text-stone-200">
              <li><Link href={ROUTES.events[locale]} className="hover:text-lime-brand transition-colors">{locale === 'sk' ? 'Podujatia & kalendár' : 'Events & calendar'}</Link></li>
              <li><Link href={ROUTES.accommodation[locale]} className="hover:text-lime-brand transition-colors">{locale === 'sk' ? 'Ubytovanie' : 'Accommodation'}</Link></li>
              <li><Link href={ROUTES.gastro[locale]} className="hover:text-lime-brand transition-colors">{locale === 'sk' ? 'Gastro & kaviarne' : 'Eat & Drink'}</Link></li>
              <li><Link href={ROUTES.services[locale]} className="hover:text-lime-brand transition-colors">{locale === 'sk' ? 'Služby & Ski/Bike' : 'Services & Ski/Bike'}</Link></li>
              <li><Link href={ROUTES.webcams[locale]} className="hover:text-lime-brand transition-colors">{locale === 'sk' ? 'Webkamery Mýto & Jasná' : 'Mýto & Jasná webcams'}</Link></li>
            </ul>
          </nav>

          {/* Community */}
          <nav aria-label={copy.footerCommunityTitle}>
            <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-lime-brand">
              {copy.footerCommunityTitle}
            </h2>
            <ul className="space-y-2.5 text-sm text-stone-200">
              <li><Link href={ROUTES.news[locale]} className="hover:text-lime-brand transition-colors">{locale === 'sk' ? 'Aktuality z obce' : 'Local news'}</Link></li>
              <li><Link href={ROUTES.gallery[locale]} className="hover:text-lime-brand transition-colors">{locale === 'sk' ? 'Galéria a videá' : 'Gallery & videos'}</Link></li>
              <li><Link href={ROUTES.about[locale]} className="hover:text-lime-brand transition-colors">{copy.footerAbout}</Link></li>
              <li><Link href={ROUTES.contact[locale]} className="hover:text-lime-brand transition-colors">{copy.footerContactTitle}</Link></li>
              <li><Link href={ROUTES.privacy[locale]} className="hover:text-lime-brand transition-colors">{copy.footerPrivacy}</Link></li>
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h2 className="mb-4 font-display text-sm font-bold uppercase tracking-wider text-lime-brand">
              {copy.footerContactTitle}
            </h2>
            <ul className="space-y-3 text-sm text-stone-200">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lime-brand" strokeWidth={1.8} aria-hidden="true" />
                <span>Mýto pod Ďumbierom, 976 44<br />Horehronie · Nízke Tatry</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-lime-brand" strokeWidth={1.8} aria-hidden="true" />
                <div className="flex flex-col gap-0.5">
                  {settings.phones.map((tel) => (
                    <a key={tel} href={`tel:${tel.replace(/\s+/g, '')}`} className="hover:text-lime-brand transition-colors">
                      {tel}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-lime-brand" strokeWidth={1.8} aria-hidden="true" />
                <a href={`mailto:${settings.email}`} className="hover:text-lime-brand transition-colors">
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-stone-200/15 pt-6 text-xs text-stone-300 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>{copy.copyright}</p>
            {settings.legalName && (
              <p className="text-stone-300/90">
                {settings.legalName}
                {settings.legalAddress ? ` · ${settings.legalAddress}` : ''}
                {settings.legalIco ? ` · IČO: ${settings.legalIco}` : ''}
                {settings.legalRegNo ? ` · ${settings.legalRegNo}` : ''}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href={ROUTES.privacy[locale]} className="hover:text-lime-brand transition-colors">
              {copy.footerPrivacy}
            </Link>
            <button
              type="button"
              onClick={openCookieSettings}
              className="hover:text-lime-brand transition-colors cursor-pointer"
            >
              {copy.footerCookies}
            </button>
            <a href="/llms.txt" className="hover:text-lime-brand transition-colors">
              {copy.footerAiIndex}
            </a>
            <Link href="/admin/" className="hover:text-lime-brand transition-colors">
              {copy.footerAdmin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
