import Link from 'next/link';
import { ArrowLeft, Clock, ExternalLink, Mail, Phone } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ClickToLoadMap } from '@/components/ClickToLoadMap';
import type { ListingItem, Locale } from '@/content/types';

interface ListingDetailViewProps {
  item: ListingItem;
  locale: Locale;
}

export function ListingDetailView({ item, locale }: ListingDetailViewProps) {
  const copy = UI_COPY[locale];
  const parentRoute =
    item.type === 'accommodation'
      ? ROUTES.accommodation[locale]
      : item.type === 'gastro'
        ? ROUTES.gastro[locale]
        : ROUTES.services[locale];
  const parentLabel =
    item.type === 'accommodation'
      ? locale === 'sk' ? 'Ubytovanie' : 'Accommodation'
      : item.type === 'gastro'
        ? locale === 'sk' ? 'Gastro' : 'Eat & Drink'
        : locale === 'sk' ? 'Služby' : 'Services';

  return (
    <article className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: parentLabel, path: parentRoute },
          { name: item.name, path: `${parentRoute}${item.slug}/` },
        ]}
      />

      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="relative aspect-[16/9] max-h-[440px] overflow-hidden bg-stone-100">
          <img
            src={item.coverImageUrl}
            alt={item.name}
            width={1200}
            height={675}
            fetchPriority="high"
            loading="eager"
            className="h-full w-full object-cover"
          />
          <span className="absolute left-4 top-4 rounded-full bg-pine-950/90 px-4 py-1.5 text-xs font-semibold text-lime-brand">
            {item.categoryTag[locale]}
          </span>
        </div>

        <div className="p-6 sm:p-8 lg:p-10">
          <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">{item.name}</h1>
          <p className="mt-4 text-base leading-relaxed text-ink-900 sm:text-lg">
            {item.description[locale]}
          </p>

          <dl className="mt-8 grid grid-cols-1 gap-4 rounded-2xl bg-stone-100 p-5 text-sm sm:grid-cols-2">
            {item.phone && (
              <div>
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-600">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'sk' ? 'Telefón' : 'Phone'}</span>
                </dt>
                <dd className="font-semibold text-pine-950">{item.phone}</dd>
              </div>
            )}
            {item.email && (
              <div>
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-600">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>E-mail</span>
                </dt>
                <dd>
                  <a href={`mailto:${item.email}`} className="font-semibold text-pine-950 underline underline-offset-4 hover:text-olive-800">
                    {item.email}
                  </a>
                </dd>
              </div>
            )}
            {item.openingHours && (
              <div>
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-600">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{locale === 'sk' ? 'Otváracie hodiny' : 'Opening hours'}</span>
                </dt>
                <dd className="font-semibold text-pine-950">{item.openingHours[locale]}</dd>
              </div>
            )}
            {item.website && (
              <div>
                <dt className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-600">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Web</span>
                </dt>
                <dd>
                  <a
                    href={item.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-pine-950 underline underline-offset-4 hover:text-olive-800"
                  >
                    <span>{item.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 font-display text-2xl font-bold text-pine-950">
          {locale === 'sk' ? 'Poloha na mape' : 'Location map'}
        </h2>
        <ClickToLoadMap lat={item.lat} lng={item.lng} title={item.name} locale={locale} zoom={15} />
      </div>

      <div className="mt-10">
        <Link
          href={parentRoute}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-pine-950 hover:bg-stone-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backToList}</span>
        </Link>
      </div>
    </article>
  );
}
