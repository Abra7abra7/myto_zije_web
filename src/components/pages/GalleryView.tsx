'use client';

import { useLiveCmsSnapshot } from '@/lib/cms-client';
import { ROUTES, UI_COPY } from '@/content/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { Locale } from '@/content/types';

interface GalleryViewProps {
  locale: Locale;
}

export function GalleryView({ locale }: GalleryViewProps) {
  const copy = UI_COPY[locale];
  const { snapshot } = useLiveCmsSnapshot();
  const photos = snapshot.media.filter((m) => m.type === 'photo');
  const videos = snapshot.media.filter((m) => m.type === 'video');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'Galéria a videá' : 'Gallery & videos', path: ROUTES.gallery[locale] },
        ]}
      />

      <header className="mb-10 max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
          {locale === 'sk' ? 'Galéria a videá z Mýta' : 'Gallery & videos from Mýto'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-600 sm:text-lg">
          {locale === 'sk'
            ? 'Atmosféra z komunitných podujatí a krásy Nízkych Tatier. Ďalšie reálne fotografie a videá z akcií sa dopĺňajú priebežne cez administráciu.'
            : 'Moments from our village events and the Low Tatras mountains. New real event photos and videos are added regularly through our admin panel.'}
        </p>
      </header>

      {/* Photos */}
      <section aria-labelledby="photos-heading" className="mb-16">
        <h2 id="photos-heading" className="mb-6 font-display text-2xl font-bold text-pine-950 sm:text-3xl">
          {locale === 'sk' ? 'Fotogaléria' : 'Photo gallery'}
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, idx) => (
            <figure
              key={photo.id}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              <div className="aspect-[16/9] overflow-hidden bg-stone-100">
                <img
                  src={photo.url}
                  alt={photo.alt[locale]}
                  width={800}
                  height={450}
                  loading={idx < 3 ? 'eager' : 'lazy'}
                  fetchPriority={idx === 0 ? 'high' : undefined}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="p-4 text-sm font-semibold text-pine-950">
                {photo.title[locale]}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Videos */}
      <section id={locale === 'sk' ? 'videa' : 'videos'} aria-labelledby="videos-heading">
        <h2 id="videos-heading" className="mb-6 font-display text-2xl font-bold text-pine-950 sm:text-3xl">
          {locale === 'sk' ? 'Videá z podujatí' : 'Event videos'}
        </h2>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {videos.map((vid) => (
            <article key={vid.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <div className="bg-pine-950">
                <video
                  controls
                  preload="none"
                  playsInline
                  poster={vid.posterUrl || '/images/events-community.webp'}
                  aria-label={vid.title[locale]}
                  className="aspect-video w-full object-cover"
                >
                  <source src={vid.url} type="video/mp4" />
                  {locale === 'sk'
                    ? 'Váš prehliadač nepodporuje prehrávanie videa.'
                    : 'Your browser does not support video playback.'}
                </video>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-bold text-pine-950">{vid.title[locale]}</h3>
                <p className="mt-1 text-sm text-muted-600">{vid.alt[locale]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
