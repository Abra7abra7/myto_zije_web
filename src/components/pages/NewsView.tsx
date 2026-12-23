'use client';

import Link from 'next/link';
import { ArrowRight, Newspaper } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { useLiveCmsSnapshot } from '@/lib/cms-client';
import { formatEventDate } from '@/lib/format';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { Locale } from '@/content/types';

interface NewsViewProps {
  locale: Locale;
}

export function NewsView({ locale }: NewsViewProps) {
  const copy = UI_COPY[locale];
  const { snapshot } = useLiveCmsSnapshot();
  const posts = snapshot.news.filter((p) => p.status === 'published');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'Aktuality' : 'News', path: ROUTES.news[locale] },
        ]}
      />

      <header className="mb-10 max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
          {locale === 'sk' ? 'Aktuality z Mýta pod Ďumbierom' : 'Local news from Mýto pod Ďumbierom'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-600 sm:text-lg">
          {locale === 'sk'
            ? 'Čistý prehľad obecných oznamov, pozvánok na kultúrne podujatia, sezónneho skibusu a komunitných správ.'
            : 'Clean overview of municipal announcements, cultural invitations, ski bus timetables and community updates.'}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, idx) => {
          const href = `${ROUTES.news[locale]}${post.slug}/`;
          return (
            <article
              key={post.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="aspect-[16/9] overflow-hidden bg-stone-100">
                <img
                  src={post.coverImageUrl}
                  alt={post.title[locale]}
                  width={640}
                  height={360}
                  loading={idx < 2 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-muted-600">
                  <Newspaper className="h-4 w-4 text-olive-800" aria-hidden="true" />
                  <time dateTime={post.publishedAt}>{formatEventDate(post.publishedAt, locale)}</time>
                </div>
                <h2 className="font-display text-lg font-bold leading-snug text-pine-950">
                  <Link href={href} className="hover:underline underline-offset-4">
                    {post.title[locale]}
                  </Link>
                </h2>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-900">{post.excerpt[locale]}</p>
                <Link
                  href={href}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-olive-800 hover:text-pine-950"
                >
                  <span>{locale === 'sk' ? `Zobraziť: ${post.title.sk}` : `View: ${post.title.en}`}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
