'use client';

import Link from 'next/link';
import { ArrowRight, ExternalLink, Mail, Phone } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { useLiveCmsSnapshot } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { ListingType, Locale } from '@/content/types';

interface ListingsViewProps {
  type: ListingType;
  locale: Locale;
}

export function ListingsView({ type, locale }: ListingsViewProps) {
  const copy = UI_COPY[locale];
  const { snapshot } = useLiveCmsSnapshot();
  const items = snapshot.listings
    .filter((item) => item.type === type && item.status === 'published')
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const meta = {
    accommodation: {
      route: ROUTES.accommodation[locale],
      label: locale === 'sk' ? 'Ubytovanie' : 'Accommodation',
      h1: locale === 'sk' ? 'Ubytovanie v Mýte pod Ďumbierom' : 'Where to stay in Mýto pod Ďumbierom',
      lead:
        locale === 'sk'
          ? 'Overené penzióny a boutique vily na južnej strane Nízkych Tatier — ideálne pre rodiny, lyžiarov aj turistov.'
          : 'Trusted family guesthouses and boutique villas on the sunny southern side of the Low Tatras.',
    },
    gastro: {
      route: ROUTES.gastro[locale],
      label: locale === 'sk' ? 'Gastro' : 'Eat & Drink',
      h1: locale === 'sk' ? 'Kaviarne a reštaurácie v Mýte' : 'Cafés & restaurants in Mýto',
      lead:
        locale === 'sk'
          ? 'Výberová káva, domáce koláče, remeselné pivo a poctivá kuchyňa po túre či lyžovačke.'
          : 'Specialty coffee, homemade cakes, local craft beer and hearty dishes after hiking or skiing.',
    },
    service: {
      route: ROUTES.services[locale],
      label: locale === 'sk' ? 'Služby' : 'Services',
      h1: locale === 'sk' ? 'Služby, šport a wellness pod Ďumbierom' : 'Services, ski & wellness beneath Ďumbier',
      lead:
        locale === 'sk'
          ? 'Lyžiarske a bikeparkové stredisko, požičovne výstroja, pivné kúpele aj starostlivosť priamo v obci.'
          : 'Ski & bike resort, gear rentals, authentic beer spa wellness and local services in the village.',
    },
  }[type];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: meta.label, path: meta.route },
        ]}
      />

      <header className="mb-10 max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">{meta.h1}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted-600 sm:text-lg">{meta.lead}</p>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {items.map((item, idx) => {
          const href = `${meta.route}${item.slug}/`;
          return (
            <article
              key={`${item.type}-${item.slug}`}
              className="card-container group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-stone-100">
                <img
                  src={item.coverImageUrl}
                  alt={item.name}
                  width={800}
                  height={450}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-pine-950/90 px-3 py-1 text-xs font-semibold text-lime-brand">
                  {item.categoryTag[locale]}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-display text-2xl font-bold text-pine-950">
                  <Link href={href} className="hover:underline underline-offset-4">
                    {item.name}
                  </Link>
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-900">
                  {item.shortDesc[locale]}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-200 pt-4 text-xs font-medium text-muted-600">
                  {item.phone && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-olive-800" aria-hidden="true" />
                      <span>{item.phone.split(',')[0]}</span>
                    </span>
                  )}
                  {item.email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-olive-800" aria-hidden="true" />
                      <span>{item.email}</span>
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={href}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-olive-800 hover:text-pine-950"
                  >
                    <span>{item.name}</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  </Link>
                  {item.website && (
                    <a
                      href={item.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-muted-600 hover:text-pine-950"
                    >
                      <span>{locale === 'sk' ? `${item.name} — web` : `${item.name} site`}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add your business CTA */}
      <div className="mt-12 rounded-2xl border border-stone-200 bg-stone-100 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <h2 className="font-display text-xl font-bold text-pine-950">
            {locale === 'sk' ? 'Prevádzkujete v Mýte podobné miesto?' : 'Do you run a local place in Mýto?'}
          </h2>
          <p className="mt-1 text-sm text-muted-600">
            {locale === 'sk'
              ? 'Pošlite nám fotky a kontakt — radi vašu prevádzku doplníme do katalógu.'
              : 'Send us photos and contact details to get listed in our local guide.'}
          </p>
        </div>
        <Link
          href={ROUTES.contact[locale]}
          className="lime-cta mt-4 inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-lime-brand px-6 py-2.5 text-sm font-bold text-pine-950 hover:bg-lime-hover sm:mt-0"
        >
          {locale === 'sk' ? 'Pridať prevádzku' : 'Submit listing'}
        </Link>
      </div>
    </div>
  );
}
