'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { useLiveCmsSnapshot } from '@/lib/cms-client';
import { formatEventDate, formatShortDate } from '@/lib/format';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { EventsCalendar } from '@/components/EventsCalendar';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import type { Locale } from '@/content/types';

interface EventsViewProps {
  locale: Locale;
}

export function EventsView({ locale }: EventsViewProps) {
  const copy = UI_COPY[locale];
  const { snapshot } = useLiveCmsSnapshot();
  const [filter, setFilter] = useState<'all' | 'published' | 'archived'>('all');

  const events = snapshot.events.filter((ev) => {
    if (filter === 'all') return true;
    return ev.status === filter;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'Podujatia' : 'Events', path: ROUTES.events[locale] },
        ]}
      />

      <header className="mb-10 max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
          {locale === 'sk' ? 'Podujatia v Mýte pod Ďumbierom' : 'Events in Mýto pod Ďumbierom'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-600 sm:text-lg">
          {locale === 'sk'
            ? 'Kalendár komunitných akcií, sezónnych festivalov, lampiónových pochodov a obecných stretnutí pod Nízkymi Tatrami.'
            : 'Our calendar of village festivals, lantern walks, seasonal traditions and community gatherings beneath the Low Tatras.'}
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={locale === 'sk' ? 'Filter podujatí' : 'Event filter'}>
          {[
            { id: 'all' as const, label: locale === 'sk' ? 'Všetky' : 'All' },
            { id: 'published' as const, label: copy.upcomingTab },
            { id: 'archived' as const, label: copy.archiveTab },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                filter === tab.id
                  ? 'bg-pine-950 text-lime-brand'
                  : 'border border-stone-300 bg-white text-ink-900 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
          {events.map((ev) => {
            const short = formatShortDate(ev.startAt, locale);
            return (
              <article
                key={ev.slug}
                className="card-container group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-stone-100">
                  <img
                    src={ev.posterUrl}
                    alt={ev.title[locale]}
                    width={640}
                    height={360}
                    loading={events.indexOf(ev) < 2 ? 'eager' : 'lazy'}
                    fetchPriority={events.indexOf(ev) === 0 ? 'high' : undefined}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 rounded-xl bg-pine-950/90 px-3 py-1.5 text-center leading-tight text-snow-50">
                    <span className="block font-display text-lg font-extrabold text-lime-brand">{short.day}</span>
                    <span className="block text-[10px] font-semibold uppercase">{short.month}</span>
                  </div>
                  {ev.registrationEnabled && ev.status === 'published' && (
                    <span className="absolute right-3 top-3 rounded-full bg-lime-brand px-3 py-1 text-[11px] font-bold text-pine-950">
                      {copy.registrationBadge}
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-xl font-bold text-pine-950">
                    <Link href={`${ROUTES.events[locale]}${ev.slug}/`} className="hover:underline underline-offset-4">
                      {ev.title[locale]}
                    </Link>
                  </h2>
                  <div className="mt-2 space-y-1 text-xs text-muted-600">
                    <p className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-olive-800" aria-hidden="true" />
                      <span>{formatEventDate(ev.startAt, locale)}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-olive-800" aria-hidden="true" />
                      <span>{ev.location[locale]}</span>
                    </p>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-900">{ev.summary[locale]}</p>
                  <Link
                    href={`${ROUTES.events[locale]}${ev.slug}/`}
                    className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-olive-800 hover:text-pine-950"
                  >
                    <span>{ev.title[locale]}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <EventsCalendar events={snapshot.events} locale={locale} />
          </div>
        </aside>
      </div>

      <div className="mt-8">
        <NewsletterSignup locale={locale} />
      </div>
    </div>
  );
}
