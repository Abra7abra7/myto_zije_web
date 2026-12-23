'use client';

import { useState } from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import type { Locale } from '@/content/types';

interface ClickToLoadMapProps {
  lat: number;
  lng: number;
  title: string;
  locale: Locale;
  zoom?: number;
}

export function ClickToLoadMap({ lat, lng, title, locale, zoom = 14 }: ClickToLoadMapProps) {
  const [loaded, setLoaded] = useState(false);
  const delta = zoom >= 15 ? 0.008 : 0.018;
  const bbox = `${(lng - delta).toFixed(5)},${(lat - delta * 0.65).toFixed(5)},${(lng + delta).toFixed(5)},${(lat + delta * 0.65).toFixed(5)}`;
  const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat},${lng}`;
  const externalUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`;

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
      {loaded ? (
        <div className="relative aspect-[16/9] w-full bg-stone-100">
          <iframe
            title={title}
            src={embedUrl}
            className="h-full w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/9] flex-col items-center justify-center gap-4 bg-gradient-to-br from-stone-100 to-stone-200/70 p-6 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-pine-950 text-lime-brand">
            <MapPin className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="max-w-md space-y-1">
            <p className="font-display text-lg font-bold text-pine-950">{title}</p>
            <p className="text-sm text-muted-600">
              {locale === 'sk'
                ? 'Kvôli ochrane súkromia sa interaktívna mapa OpenStreetMap načíta až po kliknutí.'
                : 'For your privacy, the interactive OpenStreetMap loads only after you click.'}
            </p>
            <p className="font-mono text-xs text-muted-600">
              {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="lime-cta inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-lime-brand px-5 py-2.5 text-sm font-bold text-pine-950 transition-colors hover:bg-lime-hover"
            >
              {locale === 'sk' ? 'Načítať mapu' : 'Load interactive map'}
            </button>
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-pine-950 transition-colors hover:bg-stone-100"
            >
              <span>{locale === 'sk' ? 'Otvoriť v OSM' : 'Open in OSM'}</span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
