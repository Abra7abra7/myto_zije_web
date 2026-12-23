import type { Metadata } from 'next';
import { DEFAULT_SETTINGS, LOCATION_COORDS, SITE_URL } from '@/content/site';
import type { EventItem, FaqItem, ListingItem, Locale, MediaItem, NewsItem } from '@/content/types';

export interface SeoInput {
  title: string;
  description: string;
  locale: Locale;
  skPath: string;
  enPath: string;
  type?: 'website' | 'article';
  image?: string;
  noindex?: boolean;
}

export function absoluteUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${SITE_URL.replace(/\/$/, '')}${clean}`;
}

export function buildMetadata(input: SeoInput): Metadata {
  const currentPath = input.locale === 'sk' ? input.skPath : input.enPath;
  const canonical = absoluteUrl(currentPath);
  const ogImage = absoluteUrl(input.image || '/images/og-preview.jpg');
  const suffixes =
    input.locale === 'sk'
      ? [
          ' Podujatia, tipy, ubytovanie a informácie pre návštevníkov Mýta pod Ďumbierom v Nízkych Tatrách.',
          ' Aktuálne informácie, podujatia a tipy pre návštevníkov Mýta pod Ďumbierom.',
          ' Mýto pod Ďumbierom, Horehronie a Nízke Tatry.',
          ' Mýto pod Ďumbierom, Nízke Tatry.',
        ]
      : [
          ' Events, local tips, stays and live mountain updates for Mýto pod Ďumbierom in the Low Tatras.',
          ' Events, local tips and visitor info for Mýto pod Ďumbierom, Slovakia.',
          ' Mýto pod Ďumbierom, Low Tatras.',
        ];
  const base = input.description.trim();
  const baseNormalized = /[.!?]$/.test(base) ? base : `${base}.`;
  let withSuffix = base;
  if (base.length < 120) {
    const fitting = suffixes.find(
      (s) => baseNormalized.length + s.length >= 120 && baseNormalized.length + s.length <= 158,
    );
    const fallback = suffixes.find((s) => baseNormalized.length + s.length <= 158);
    if (fitting) withSuffix = `${baseNormalized}${fitting}`;
    else if (fallback) withSuffix = `${baseNormalized}${fallback}`;
  }
  const description =
    withSuffix.length <= 158
      ? withSuffix
      : `${withSuffix.slice(0, 157).replace(/\s+\S*$/, '').replace(/[.,;:\-–]+$/, '')}.`;

  return {
    title: input.title,
    description,
    alternates: {
      canonical,
      languages: {
        sk: absoluteUrl(input.skPath),
        en: absoluteUrl(input.enPath),
        'x-default': absoluteUrl(input.skPath),
      },
      types: {
        'text/markdown': absoluteUrl(input.locale === 'sk' ? '/sk.md' : '/en.md'),
      },
    },
    robots: input.noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type: input.type ?? 'website',
      locale: input.locale === 'sk' ? 'sk_SK' : 'en_GB',
      alternateLocale: input.locale === 'sk' ? ['en_GB'] : ['sk_SK'],
      url: canonical,
      siteName: input.locale === 'sk' ? 'Mýto žije' : 'Mýto Lives',
      title: input.title,
      description: input.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: input.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [ogImage],
    },
  };
}

export interface BreadcrumbEntry {
  name: string;
  path: string;
}

export function buildBaseGraph(locale: Locale, currentPath: string, title: string, description: string, breadcrumbs?: BreadcrumbEntry[]) {
  const orgId = `${SITE_URL}/#organization`;
  const siteId = `${SITE_URL}/#website`;
  const placeId = `${SITE_URL}/#place`;
  const pageUrl = absoluteUrl(currentPath);

  const nodes: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: 'Mýto žije',
      alternateName: 'Mýto Lives',
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        '@id': `${SITE_URL}/#logo`,
        url: absoluteUrl('/images/logo-original.png'),
        width: 520,
        height: 442,
      },
      email: DEFAULT_SETTINGS.email,
      telephone: DEFAULT_SETTINGS.phones[0],
      sameAs: [DEFAULT_SETTINGS.instagramUrl, DEFAULT_SETTINGS.facebookUrl],
      areaServed: { '@id': placeId },
      contactPoint: DEFAULT_SETTINGS.phones.map((tel) => ({
        '@type': 'ContactPoint',
        contactType: 'community information',
        telephone: tel,
        email: DEFAULT_SETTINGS.email,
        availableLanguage: ['Slovak', 'English'],
      })),
    },
    {
      '@type': 'TouristDestination',
      '@id': placeId,
      name: 'Mýto pod Ďumbierom',
      description:
        locale === 'sk'
          ? 'Horská obec v Nízkych Tatrách (Horehronie) pod vrchom Ďumbier.'
          : 'Mountain village on the southern side of the Low Tatras in Slovakia beneath Mount Ďumbier.',
      geo: {
        '@type': 'GeoCoordinates',
        latitude: LOCATION_COORDS.lat,
        longitude: LOCATION_COORDS.lng,
        elevation: `${LOCATION_COORDS.elevationM} m`,
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mýto pod Ďumbierom',
        addressRegion: 'Banskobystrický kraj',
        postalCode: '976 44',
        addressCountry: 'SK',
      },
    },
    {
      '@type': 'WebSite',
      '@id': siteId,
      url: `${SITE_URL}/`,
      name: locale === 'sk' ? 'Mýto žije' : 'Mýto Lives',
      inLanguage: ['sk', 'en'],
      publisher: { '@id': orgId },
    },
    {
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      inLanguage: locale === 'sk' ? 'sk-SK' : 'en-GB',
      isPartOf: { '@id': siteId },
      about: { '@id': placeId },
      publisher: { '@id': orgId },
    },
  ];

  if (breadcrumbs && breadcrumbs.length > 0) {
    nodes.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      })),
    });
  }

  return nodes;
}

export function faqNodes(items: FaqItem[], locale: Locale) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question[locale],
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer[locale],
      },
    })),
  };
}

export function eventNode(ev: EventItem, locale: Locale, path: string) {
  return {
    '@type': 'Event',
    '@id': `${SITE_URL}/#event-${ev.slug}`,
    name: ev.title[locale],
    description: ev.summary[locale],
    startDate: ev.startAt,
    endDate: ev.endAt ?? ev.startAt,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    url: absoluteUrl(path),
    image: [absoluteUrl(ev.posterUrl)],
    location: {
      '@type': 'Place',
      name: ev.location[locale],
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mýto pod Ďumbierom',
        postalCode: '976 44',
        addressCountry: 'SK',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: ev.lat,
        longitude: ev.lng,
      },
    },
    organizer: {
      '@id': `${SITE_URL}/#organization`,
    },
  };
}

export function listingNode(item: ListingItem, locale: Locale, path: string) {
  const schemaType =
    item.type === 'accommodation'
      ? 'LodgingBusiness'
      : item.type === 'gastro'
        ? 'FoodEstablishment'
        : 'LocalBusiness';

  return {
    '@type': schemaType,
    '@id': `${SITE_URL}/#${item.type}-${item.slug}`,
    name: item.name,
    description: item.shortDesc[locale],
    url: absoluteUrl(path),
    image: absoluteUrl(item.coverImageUrl),
    telephone: item.phone,
    email: item.email,
    sameAs: [item.website, item.instagram, item.facebook].filter(Boolean),
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Mýto pod Ďumbierom',
      addressLocality: 'Mýto pod Ďumbierom',
      addressRegion: 'Banskobystrický kraj',
      postalCode: '976 44',
      addressCountry: 'SK',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: item.lat,
      longitude: item.lng,
    },
  };
}

export function newsArticleNode(post: NewsItem, locale: Locale, path: string) {
  return {
    '@type': 'NewsArticle',
    '@id': `${absoluteUrl(path)}#article`,
    headline: post.title[locale],
    description: post.excerpt[locale],
    datePublished: `${post.publishedAt}T09:00:00+01:00`,
    dateModified: `${post.publishedAt}T09:00:00+01:00`,
    inLanguage: locale === 'sk' ? 'sk-SK' : 'en-GB',
    image: [absoluteUrl(post.coverImageUrl)],
    mainEntityOfPage: { '@id': `${absoluteUrl(path)}#webpage` },
    author: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Mýto žije',
    },
    publisher: { '@id': `${SITE_URL}/#organization` },
  };
}

export function videoNode(media: MediaItem, locale: Locale) {
  return {
    '@type': 'VideoObject',
    '@id': `${SITE_URL}/#video-${media.id}`,
    name: media.title[locale],
    description: media.alt[locale],
    thumbnailUrl: [absoluteUrl(media.posterUrl || '/images/events-community.webp')],
    contentUrl: media.url.startsWith('http') ? media.url : absoluteUrl(media.url),
    uploadDate: '2026-10-21T12:00:00+02:00',
  };
}
