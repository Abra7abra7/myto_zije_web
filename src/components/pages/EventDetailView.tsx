import Link from 'next/link';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { formatEventDate, formatEventTime } from '@/lib/format';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ClickToLoadMap } from '@/components/ClickToLoadMap';
import { EventRegistrationForm } from '@/components/EventRegistrationForm';
import type { EventItem, Locale } from '@/content/types';

interface EventDetailViewProps {
  event: EventItem;
  locale: Locale;
}

export function EventDetailView({ event, locale }: EventDetailViewProps) {
  const copy = UI_COPY[locale];

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'Podujatia' : 'Events', path: ROUTES.events[locale] },
          { name: event.title[locale], path: `${ROUTES.events[locale]}${event.slug}/` },
        ]}
      />

      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="relative aspect-[16/9] max-h-[460px] w-full overflow-hidden bg-pine-950">
          <img
            src={event.posterUrl}
            alt={event.title[locale]}
            width={1200}
            height={675}
            fetchPriority="high"
            loading="eager"
            className="h-full w-full object-cover"
          />
          {event.registrationEnabled && event.status === 'published' && (
            <span className="absolute left-4 top-4 rounded-full bg-lime-brand px-4 py-1.5 text-xs font-bold text-pine-950">
              {copy.registrationOpen}
            </span>
          )}
          {event.status === 'archived' && (
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-1.5 text-xs font-semibold text-muted-600">
              {copy.archivedBadge}
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8 lg:p-10">
          <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
            {event.title[locale]}
          </h1>

          <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-stone-100 p-4 text-sm sm:grid-cols-3">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 shrink-0 text-olive-800" aria-hidden="true" />
              <span className="font-semibold text-pine-950">{formatEventDate(event.startAt, locale)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 shrink-0 text-olive-800" aria-hidden="true" />
              <span className="font-mono font-semibold text-pine-950">{formatEventTime(event.startAt)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-5 w-5 shrink-0 text-olive-800" aria-hidden="true" />
              <span className="font-semibold text-pine-950">{event.location[locale]}</span>
            </div>
          </div>

          <p className="mt-6 text-base leading-relaxed text-ink-900 sm:text-lg">
            {event.description[locale]}
          </p>

          {event.highlights && event.highlights[locale].length > 0 && (
            <section className="mt-8">
              <h2 className="font-display text-2xl font-bold text-pine-950">
                {locale === 'sk' ? 'Čo vás čaká' : 'Event highlights'}
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {event.highlights[locale].map((line) => (
                  <li key={line} className="flex items-start gap-2.5 rounded-xl bg-stone-100 p-3.5 text-sm font-medium text-ink-900">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive-800" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      {event.registrationEnabled && event.status === 'published' && (
        <div className="mt-8">
          <EventRegistrationForm
            eventSlug={event.slug}
            eventTitle={event.title[locale]}
            locale={locale}
          />
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-3 font-display text-2xl font-bold text-pine-950">
          {locale === 'sk' ? 'Miesto konania' : 'Venue map'}
        </h2>
        <ClickToLoadMap lat={event.lat} lng={event.lng} title={event.location[locale]} locale={locale} zoom={15} />
      </div>

      <div className="mt-10">
        <Link
          href={ROUTES.events[locale]}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-pine-950 hover:bg-stone-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backToList}</span>
        </Link>
      </div>
    </article>
  );
}
