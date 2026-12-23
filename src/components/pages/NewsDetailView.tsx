import Link from 'next/link';
import { ArrowLeft, Calendar, ExternalLink } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { formatEventDate } from '@/lib/format';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { Locale, NewsItem } from '@/content/types';

interface NewsDetailViewProps {
  post: NewsItem;
  locale: Locale;
}

export function NewsDetailView({ post, locale }: NewsDetailViewProps) {
  const copy = UI_COPY[locale];

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'Aktuality' : 'News', path: ROUTES.news[locale] },
          { name: post.title[locale], path: `${ROUTES.news[locale]}${post.slug}/` },
        ]}
      />

      <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
        <div className="aspect-[16/9] max-h-[420px] w-full overflow-hidden bg-stone-100">
          <img
            src={post.coverImageUrl}
            alt={post.title[locale]}
            width={1200}
            height={675}
            fetchPriority="high"
            loading="eager"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="p-6 sm:p-8 lg:p-10">
          <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-medium text-muted-600">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-olive-800" aria-hidden="true" />
              <time dateTime={post.publishedAt}>{formatEventDate(post.publishedAt, locale)}</time>
            </span>
            <span aria-hidden="true">·</span>
            <span rel="author">{locale === 'sk' ? 'Autor: Redakcia Mýto žije' : 'By Mýto Lives Editorial Team'}</span>
          </div>
          <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
            {post.title[locale]}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink-900 sm:text-lg">
            {post.body[locale]}
          </p>

          {post.attachmentUrl && (
            <div className="mt-8">
              <a
                href={post.attachmentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lime-cta inline-flex min-h-11 items-center gap-2 rounded-full bg-lime-brand px-5 py-2.5 text-sm font-bold text-pine-950 hover:bg-lime-hover"
              >
                <span>{post.attachmentLabel?.[locale] || (locale === 'sk' ? 'Otvoriť zdrojový dokument' : 'Open source document')}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10">
        <Link
          href={ROUTES.news[locale]}
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-pine-950 hover:bg-stone-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{copy.backToList}</span>
        </Link>
      </div>
    </article>
  );
}
