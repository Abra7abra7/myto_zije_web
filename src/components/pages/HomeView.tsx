import Link from 'next/link';
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Coffee,
  MapPin,
  Mountain,
  Newspaper,
  Play,
  Video,
} from 'lucide-react';
import { FAQ_ITEMS, ROUTES, UI_COPY } from '@/content/site';
import { SEED_EVENTS, SEED_LISTINGS, SEED_MEDIA, SEED_NEWS } from '@/content/seed';
import { formatEventDate, formatShortDate } from '@/lib/format';
import { InfoStrip } from '@/components/InfoStrip';
import { EventsCalendar } from '@/components/EventsCalendar';
import { FaqSection } from '@/components/FaqSection';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import type { Locale } from '@/content/types';

interface HomeViewProps {
  locale: Locale;
}

export function HomeView({ locale }: HomeViewProps) {
  const copy = UI_COPY[locale];
  const featuredEvents = SEED_EVENTS.slice(0, 4);
  const latestNews = SEED_NEWS.slice(0, 3);
  const videos = SEED_MEDIA.filter((m) => m.type === 'video');

  const pillars = [
    {
      href: ROUTES.accommodation[locale],
      icon: BedDouble,
      image: '/images/accommodation-tatras.webp',
      title: locale === 'sk' ? 'Ubytovanie' : 'Accommodation',
      desc:
        locale === 'sk'
          ? 'Boutique vily, rodinné penzióny a horské zázemie pod Ďumbierom.'
          : 'Boutique villas, family guesthouses and cosy Alpine stays beneath Ďumbier.',
      count: `${SEED_LISTINGS.filter((l) => l.type === 'accommodation').length} ${locale === 'sk' ? 'tipy' : 'stays'}`,
    },
    {
      href: ROUTES.gastro[locale],
      icon: Coffee,
      image: '/images/gastro-coffee.webp',
      title: locale === 'sk' ? 'Gastro & kaviarne' : 'Eat & Drink',
      desc:
        locale === 'sk'
          ? 'Výberová káva, domáci koláč, remeselné pivo a poctivá domáca kuchyňa.'
          : 'Specialty coffee, homemade cakes, craft beer and hearty Slovak cuisine.',
      count: `${SEED_LISTINGS.filter((l) => l.type === 'gastro').length} ${locale === 'sk' ? 'miesta' : 'spots'}`,
    },
    {
      href: ROUTES.services[locale],
      icon: Mountain,
      image: '/images/services-ski-bike.webp',
      title: locale === 'sk' ? 'Služby & Ski/Bike' : 'Services & Ski/Bike',
      desc:
        locale === 'sk'
          ? 'MÝTO SKI & BIKE, športová požičovňa, pivné kúpele a lokálne služby.'
          : 'MÝTO SKI & BIKE park, gear rentals, cedar-tub beer spa and village care.',
      count: `${SEED_LISTINGS.filter((l) => l.type === 'service').length} ${locale === 'sk' ? 'služby' : 'services'}`,
    },
    {
      href: ROUTES.webcams[locale],
      icon: Video,
      image: '/images/hero-myto.webp',
      title: locale === 'sk' ? 'Webkamery Mýto & Jasná' : 'Mýto & Jasná Webcams',
      desc:
        locale === 'sk'
          ? 'Pohľad zo svahu MÝTO SKI & BIKE, Krupová, Srdiečko, Kosodrevina a Chopok.'
          : 'MÝTO SKI & BIKE slopes plus Krupová, Srdiečko, Kosodrevina and Chopok.',
      count: locale === 'sk' ? '19 kamier' : '19 cameras',
    },
  ];

  return (
    <>
      {/* Hero section */}
      <section className="dark-surface hero-min-h relative flex items-end overflow-hidden bg-pine-950 pb-16 pt-20 sm:items-center sm:pb-24 sm:pt-24">
        <img
          src="/images/hero-myto.webp"
          alt={
            locale === 'sk'
              ? 'Panoramatický pohľad na obec Mýto pod Ďumbierom pod hrebeňom Nízkych Tatier'
              : 'Panoramic golden-hour view of Mýto pod Ďumbierom beneath the Low Tatras ridge'
          }
          width={1600}
          height={900}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-pine-950/92 via-pine-950/60 to-pine-950/35 sm:bg-gradient-to-r sm:from-pine-950/90 sm:via-pine-950/55 sm:to-pine-950/20"
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-5">
            <p className="inline-flex items-center gap-2 rounded-full border border-lime-brand/40 bg-pine-950/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-lime-brand backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>{copy.heroEyebrow}</span>
            </p>
            <h1 className="text-hero-fluid font-display font-extrabold text-snow-50">
              <span className="text-lime-brand">{copy.heroTitle}</span>{' '}
              <span>{copy.heroTitleAccent}</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-stone-100 sm:text-lg">
              {copy.heroLead}
            </p>
            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href={ROUTES.events[locale]}
                className="lime-cta inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-lime-brand px-7 py-3 text-sm font-bold text-pine-950 transition-colors hover:bg-lime-hover"
              >
                <Calendar className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{copy.heroCtaPrimary}</span>
              </Link>
              <Link
                href={ROUTES.webcams[locale]}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-snow-50/40 bg-pine-950/55 px-6 py-3 text-sm font-semibold text-snow-50 backdrop-blur-sm transition-colors hover:border-lime-brand hover:bg-pine-950/80"
              >
                <Video className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{copy.heroCtaSecondary}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Weather + Name Day + Webcams bar */}
      <InfoStrip locale={locale} />

      {/* Events + Interactive Calendar */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="events-heading">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 id="events-heading" className="text-h2-fluid font-display font-bold text-pine-950">
              {copy.eventsHeading}
            </h2>
            <p className="mt-2.5 text-base text-muted-600">{copy.eventsSub}</p>
          </div>
          <Link
            href={ROUTES.events[locale]}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-pine-950 transition-colors hover:border-pine-950 hover:bg-stone-100 sm:self-auto"
          >
            <span>{copy.viewAllEvents}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Event cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-8">
            {featuredEvents.map((ev) => {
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
                      width={600}
                      height={338}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3 rounded-xl bg-pine-950/90 px-3 py-1.5 text-center leading-tight text-snow-50 backdrop-blur-sm">
                      <span className="block font-display text-lg font-extrabold text-lime-brand">{short.day}</span>
                      <span className="block text-[10px] font-semibold uppercase tracking-wider">{short.month}</span>
                    </div>
                    {ev.registrationEnabled && ev.status === 'published' && (
                      <span className="absolute right-3 top-3 rounded-full bg-lime-brand px-3 py-1 text-[11px] font-bold text-pine-950">
                        {copy.registrationBadge}
                      </span>
                    )}
                    {ev.status === 'archived' && (
                      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-muted-600">
                        {copy.archivedBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-bold text-pine-950">
                      <Link href={`${ROUTES.events[locale]}${ev.slug}/`} className="hover:text-olive-800 hover:underline underline-offset-4">
                        {ev.title[locale]}
                      </Link>
                    </h3>
                    <p className="mt-1 text-xs font-medium text-muted-600">
                      {formatEventDate(ev.startAt, locale)} · {ev.location[locale]}
                    </p>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-900">
                      {ev.summary[locale]}
                    </p>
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

          {/* Interactive Calendar */}
          <div className="lg:col-span-4">
            <EventsCalendar events={SEED_EVENTS} locale={locale} />
          </div>
        </div>
      </section>

      {/* Experience Mýto (4 pillars) */}
      <section className="border-y border-stone-200 bg-stone-100 py-16 lg:py-20" aria-labelledby="experience-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl">
            <h2 id="experience-heading" className="text-h2-fluid font-display font-bold text-pine-950">
              {copy.experienceHeading}
            </h2>
            <p className="mt-2.5 text-base text-muted-600">{copy.experienceSub}</p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.href}
                  href={pillar.href}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-stone-200">
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      width={600}
                      height={450}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute right-3 top-3 rounded-full bg-pine-950/90 px-3 py-1 font-mono text-[11px] font-semibold text-lime-brand">
                      {pillar.count}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-olive-800 transition-colors group-hover:bg-lime-brand group-hover:text-pine-950">
                      <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-pine-950">{pillar.title}</h3>
                    <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-600">{pillar.desc}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-pine-950">
                      <span>{copy.readMore}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2} aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest news */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="news-heading">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 id="news-heading" className="text-h2-fluid font-display font-bold text-pine-950">
              {copy.newsHeading}
            </h2>
            <p className="mt-2.5 text-base text-muted-600">{copy.newsSub}</p>
          </div>
          <Link
            href={ROUTES.news[locale]}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-pine-950 transition-colors hover:border-pine-950 hover:bg-stone-100 sm:self-auto"
          >
            <span>{copy.viewAllNews}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {latestNews.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-muted-600">
                <Newspaper className="h-4 w-4 shrink-0 text-olive-800" strokeWidth={1.8} aria-hidden="true" />
                <time dateTime={post.publishedAt}>{formatEventDate(post.publishedAt, locale)}</time>
              </div>
              <h3 className="font-display text-lg font-bold leading-snug text-pine-950">
                <Link href={`${ROUTES.news[locale]}${post.slug}/`} className="hover:underline underline-offset-4">
                  {post.title[locale]}
                </Link>
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-900">{post.excerpt[locale]}</p>
              <Link
                href={`${ROUTES.news[locale]}${post.slug}/`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-olive-800 hover:text-pine-950"
              >
                <span>{locale === 'sk' ? `Otvoriť: ${post.title.sk}` : `Open: ${post.title.en}`}</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Videos & Gallery Highlight */}
      <section className="dark-surface bg-pine-950 py-16 text-snow-50 lg:py-20" aria-labelledby="media-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h2 id="media-heading" className="text-h2-fluid font-display font-bold text-snow-50">
                {copy.mediaHeading}
              </h2>
              <p className="mt-2.5 text-base text-stone-200">{copy.mediaSub}</p>
            </div>
            <Link
              href={ROUTES.gallery[locale]}
              className="lime-cta inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full bg-lime-brand px-5 py-2 text-sm font-bold text-pine-950 transition-colors hover:bg-lime-hover sm:self-auto"
            >
              <span>{copy.viewGallery}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {videos.map((vid) => (
              <Link
                key={vid.id}
                href={`${ROUTES.gallery[locale]}#${locale === 'sk' ? 'videa' : 'videos'}`}
                className="group relative overflow-hidden rounded-2xl border border-stone-200/15 bg-pine-900"
              >
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={vid.posterUrl || '/images/events-community.webp'}
                    alt={vid.alt[locale]}
                    width={800}
                    height={450}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-pine-950/35 transition-colors group-hover:bg-pine-950/20" />
                  <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-lime-brand text-pine-950 shadow-xl transition-transform group-hover:scale-110">
                    <Play className="ml-0.5 h-7 w-7 fill-current" aria-hidden="true" />
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-snow-50">{vid.title[locale]}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <NewsletterSignup locale={locale} />

      {/* GEO FAQ Section */}
      <FaqSection
        items={FAQ_ITEMS}
        locale={locale}
        heading={copy.faqHeading}
        subheading={copy.faqSub}
      />

      {/* Community / Partner CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-olive-700/20 bg-lime-brand p-8 text-pine-950 sm:p-10 lg:flex-row lg:items-center lg:p-12">
          <div className="max-w-2xl">
            <h2 className="text-h2-fluid font-display font-extrabold text-pine-950">
              {copy.partnerHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-pine-900">
              {copy.partnerText}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href={ROUTES.contact[locale]}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-pine-950 px-7 py-3 text-sm font-bold text-snow-50 transition-colors hover:bg-olive-800"
            >
              <span>{copy.partnerCta}</span>
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
            <Link
              href={ROUTES.about[locale]}
              className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full border-2 border-pine-950/30 px-6 py-3 text-sm font-bold text-pine-950 transition-colors hover:border-pine-950 hover:bg-pine-950/5"
            >
              {locale === 'sk' ? 'Viac o projekte Mýto žije' : 'About Mýto Lives'}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
