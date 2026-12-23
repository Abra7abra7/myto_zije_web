import type { MetadataRoute } from 'next';
import { ROUTES, SITE_URL } from '@/content/site';
import { SEED_EVENTS, SEED_LISTINGS, SEED_NEWS } from '@/content/seed';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL.replace(/\/$/, '');
  const now = new Date('2026-12-23T12:00:00Z');
  const entries: MetadataRoute.Sitemap = [];

  const routeKeys = Object.keys(ROUTES) as Array<keyof typeof ROUTES>;
  for (const key of routeKeys) {
    const pair = ROUTES[key];
    entries.push({
      url: `${base}${pair.sk}`,
      lastModified: now,
      changeFrequency: key === 'home' || key === 'events' || key === 'news' ? 'daily' : 'weekly',
      priority: key === 'home' ? 1.0 : key === 'events' || key === 'webcams' ? 0.9 : 0.8,
      alternates: {
        languages: {
          sk: `${base}${pair.sk}`,
          en: `${base}${pair.en}`,
        },
      },
    });
    entries.push({
      url: `${base}${pair.en}`,
      lastModified: now,
      changeFrequency: key === 'home' || key === 'events' || key === 'news' ? 'daily' : 'weekly',
      priority: key === 'home' ? 0.95 : 0.75,
      alternates: {
        languages: {
          sk: `${base}${pair.sk}`,
          en: `${base}${pair.en}`,
        },
      },
    });
  }

  for (const ev of SEED_EVENTS) {
    const skUrl = `${base}/podujatia/${ev.slug}/`;
    const enUrl = `${base}/en/events/${ev.slug}/`;
    entries.push({
      url: skUrl,
      lastModified: new Date(ev.startAt),
      changeFrequency: 'weekly',
      priority: ev.status === 'published' ? 0.9 : 0.6,
      alternates: { languages: { sk: skUrl, en: enUrl } },
    });
    entries.push({
      url: enUrl,
      lastModified: new Date(ev.startAt),
      changeFrequency: 'weekly',
      priority: ev.status === 'published' ? 0.85 : 0.55,
      alternates: { languages: { sk: skUrl, en: enUrl } },
    });
  }

  for (const item of SEED_LISTINGS) {
    const skPrefix =
      item.type === 'accommodation' ? '/ubytovanie/' : item.type === 'gastro' ? '/gastro/' : '/sluzby/';
    const enPrefix =
      item.type === 'accommodation' ? '/en/accommodation/' : item.type === 'gastro' ? '/en/gastronomy/' : '/en/services/';
    const skUrl = `${base}${skPrefix}${item.slug}/`;
    const enUrl = `${base}${enPrefix}${item.slug}/`;
    entries.push({
      url: skUrl,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.75,
      alternates: { languages: { sk: skUrl, en: enUrl } },
    });
    entries.push({
      url: enUrl,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
      alternates: { languages: { sk: skUrl, en: enUrl } },
    });
  }

  for (const post of SEED_NEWS) {
    const skUrl = `${base}/aktuality/${post.slug}/`;
    const enUrl = `${base}/en/news/${post.slug}/`;
    entries.push({
      url: skUrl,
      lastModified: new Date(post.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.65,
      alternates: { languages: { sk: skUrl, en: enUrl } },
    });
    entries.push({
      url: enUrl,
      lastModified: new Date(post.publishedAt),
      changeFrequency: 'monthly',
      priority: 0.6,
      alternates: { languages: { sk: skUrl, en: enUrl } },
    });
  }

  return entries;
}
