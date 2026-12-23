'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Mountain, Play, Radio, Square } from 'lucide-react';
import { useLiveCmsSnapshot } from '@/lib/cms-client';
import type { Locale, WebcamItem, WebcamSide } from '@/content/types';

function getStreamMode(url: string): 'hls' | 'iframe' | 'external' {
  const lower = url.toLowerCase();
  if (lower.includes('.m3u8')) return 'hls';
  if (
    lower.startsWith('https://app.tsslive.eu/embed/') ||
    lower.includes('youtube.com/embed/') ||
    lower.includes('ipcamlive.com/player')
  ) {
    return 'iframe';
  }
  return 'external';
}

function HlsPlayer({ streamUrl, title }: { streamUrl: string; title: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let hlsInstance: { destroy: () => void } | null = null;
    let cancelled = false;

    const init = async () => {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
        video.play().catch(() => {
          // user can press native play
        });
        return;
      }

      try {
        const HlsModule = await import('hls.js');
        const Hls = HlsModule.default;
        if (cancelled) return;
        if (Hls.isSupported()) {
          const hls = new Hls({ enableWorker: true });
          hlsInstance = hls;
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            video.play().catch(() => {});
          });
          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (data.fatal) setError(true);
          });
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      }
    };

    void init();
    return () => {
      cancelled = true;
      hlsInstance?.destroy();
    };
  }, [streamUrl]);

  if (error) {
    return (
      <div className="flex aspect-video items-center justify-center bg-pine-950 p-4 text-center text-sm text-stone-200">
        Stream momentálne nie je dostupný. Skúste neskôr.
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      controls
      muted
      playsInline
      aria-label={title}
      className="aspect-video w-full bg-pine-950 object-cover"
    />
  );
}

interface WebcamGridProps {
  locale: Locale;
}

export function WebcamGrid({ locale }: WebcamGridProps) {
  const { snapshot } = useLiveCmsSnapshot();
  const [filter, setFilter] = useState<'all' | WebcamSide>('all');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const enabledCameras: WebcamItem[] = snapshot.webcams
    .filter((cam) => cam.enabled)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const cameras: WebcamItem[] = enabledCameras.filter((cam) =>
    filter === 'all' ? true : cam.side === filter,
  );

  const mytoCount = enabledCameras.filter((c) => c.side === 'myto').length;

  const tabs: Array<{ id: 'all' | WebcamSide; label: string }> =
    locale === 'sk'
      ? [
          { id: 'all', label: `Všetky (${enabledCameras.length})` },
          ...(mytoCount > 0 ? [{ id: 'myto' as const, label: `Mýto pod Ďumbierom (${mytoCount})` }] : []),
          { id: 'south', label: 'Juh — najbližšie k Mýtu' },
          { id: 'summit', label: 'Chopok & hrebeň' },
          { id: 'north', label: 'Sever Jasná' },
        ]
      : [
          { id: 'all', label: `All (${enabledCameras.length})` },
          ...(mytoCount > 0 ? [{ id: 'myto' as const, label: `Mýto pod Ďumbierom (${mytoCount})` }] : []),
          { id: 'south', label: 'South — closest to Mýto' },
          { id: 'summit', label: 'Chopok & ridge' },
          { id: 'north', label: 'Jasná North' },
        ];

  const sideLabel = (side: WebcamSide) => {
    if (side === 'myto') return locale === 'sk' ? 'Mýto pod Ďumbierom (hlavná)' : 'Mýto pod Ďumbierom (primary)';
    if (side === 'south') return locale === 'sk' ? 'Južná strana Chopku' : 'South side of Chopok';
    if (side === 'summit') return locale === 'sk' ? 'Hrebeň / vrchol' : 'Summit / ridge';
    return locale === 'sk' ? 'Severná strana Jasnej' : 'North side of Jasná';
  };

  return (
    <div>
      {/* Filter tabs */}
      <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={locale === 'sk' ? 'Filter webkamier' : 'Webcam filter'}>
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(tab.id)}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                active
                  ? 'bg-pine-950 text-lime-brand'
                  : 'border border-stone-300 bg-white text-ink-900 hover:bg-stone-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cameras.map((cam) => {
          const streamMode = getStreamMode(cam.streamUrl);
          const isPlaying = activeSlug === cam.slug;
          const isPrimary = cam.side === 'myto';

          return (
            <article
              key={cam.slug}
              className={`card-container overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow hover:shadow-md ${
                isPrimary ? 'border-olive-800/40 ring-1 ring-lime-brand/40' : 'border-stone-200'
              }`}
            >
              <div className="relative bg-pine-950">
                {isPrimary && (
                  <span className="pointer-events-none absolute left-3 top-3 z-10 rounded-full bg-lime-brand px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-pine-950">
                    {locale === 'sk' ? 'Hlavná · Mýto' : 'Primary · Mýto'}
                  </span>
                )}

                {streamMode === 'external' ? (
                  <a
                    href={cam.streamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex aspect-video w-full flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-pine-950 via-olive-800/90 to-pine-950 p-4 text-snow-50"
                  >
                    <Mountain className="h-10 w-10 text-lime-brand/85 transition-transform duration-200 group-hover:scale-110" strokeWidth={1.5} aria-hidden="true" />
                    <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-lime-brand px-4 py-1.5 text-sm font-bold text-pine-950 transition-colors group-hover:bg-lime-hover">
                      <span>{locale === 'sk' ? 'Otvoriť živú kameru' : 'Open live camera'}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-xs text-stone-200">
                      {locale === 'sk' ? 'Oficiálny zdroj kopeczabavy.sk' : 'Official feed on kopeczabavy.sk'}
                    </span>
                  </a>
                ) : isPlaying ? (
                  streamMode === 'iframe' ? (
                    <iframe
                      src={cam.streamUrl}
                      title={`${cam.name[locale]} — ${cam.elevationM} m n. m.`}
                      allow="autoplay; fullscreen"
                      allowFullScreen
                      loading="lazy"
                      className="aspect-video w-full border-0 bg-pine-950"
                    />
                  ) : (
                    <HlsPlayer streamUrl={cam.streamUrl} title={`${cam.name[locale]} — ${cam.elevationM} m n. m.`} />
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveSlug(cam.slug)}
                    className="group relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden bg-gradient-to-br from-pine-950 via-olive-800/90 to-pine-950 p-4 text-snow-50"
                  >
                    <Mountain className="h-10 w-10 text-lime-brand/80 transition-transform duration-200 group-hover:scale-110" strokeWidth={1.5} aria-hidden="true" />
                    <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-lime-brand px-4 py-1.5 text-sm font-bold text-pine-950 transition-colors group-hover:bg-lime-hover">
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>{locale === 'sk' ? 'Spustiť naživo' : 'Watch live'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-stone-200">
                      <Radio className="h-3 w-3 text-lime-brand" aria-hidden="true" />
                      <span>
                        {streamMode === 'iframe'
                          ? locale === 'sk' ? 'Živý prenos MÝTO SKI & BIKE' : 'Live MÝTO SKI & BIKE feed'
                          : locale === 'sk' ? 'Živý HLS prenos' : 'Live HLS stream'}
                      </span>
                    </span>
                  </button>
                )}
              </div>

              <div className="flex items-start justify-between gap-3 p-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-pine-950">{cam.name[locale]}</h2>
                  <p className="mt-0.5 text-xs font-medium text-muted-600">{sideLabel(cam.side)}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 font-mono text-xs font-semibold text-olive-800">
                    {cam.elevationM} m
                  </span>
                  {isPlaying && (
                    <button
                      type="button"
                      onClick={() => setActiveSlug(null)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-danger-600 hover:underline"
                    >
                      <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>{locale === 'sk' ? 'Zastaviť' : 'Stop'}</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-6 text-xs leading-relaxed text-muted-600">
        {locale === 'sk'
          ? 'Video streamy sa spúšťajú až po kliknutí používateľa (šetria dáta aj rýchlosť načítania). Zdroje: MÝTO SKI & BIKE (kopeczabavy.sk / tsslive.eu) a profi-net.sk / Jasná.'
          : 'Live streams load only after you click to protect bandwidth and page speed. Sources: MÝTO SKI & BIKE (kopeczabavy.sk / tsslive.eu) and profi-net.sk / Jasná.'}
      </p>
    </div>
  );
}
