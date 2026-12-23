import Link from 'next/link';
import { ArrowRight, Video } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { WebcamGrid } from '@/components/WebcamGrid';
import type { Locale } from '@/content/types';

interface WebcamsViewProps {
  locale: Locale;
}

export function WebcamsView({ locale }: WebcamsViewProps) {
  const copy = UI_COPY[locale];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'Webkamery' : 'Webcams', path: ROUTES.webcams[locale] },
        ]}
      />

      <header className="mb-8 max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
          {locale === 'sk'
            ? 'Živé webkamery — Mýto pod Ďumbierom & Jasná'
            : 'Live webcams — Mýto pod Ďumbierom & Jasná'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-600 sm:text-lg">
          {locale === 'sk'
            ? 'Na prvom mieste nájdete priamy pohľad zo svahu strediska MÝTO SKI & BIKE priamo v Mýte pod Ďumbierom. Nižšie sledujte 17 živých HLS kamier z Jasnej a Chopku (najbližšie sú Krupová, Srdiečko a Kosodrevina).'
            : 'Leading our grid are the slope cameras at MÝTO SKI & BIKE right in Mýto pod Ďumbierom, followed by 17 live HLS streams across Jasná and Chopok (closest are Krupová, Srdiečko and Kosodrevina).'}
        </p>
      </header>

      {/* Village camera callout */}
      <aside className="mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-stone-100 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pine-950 text-lime-brand">
            <Video className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-base font-bold text-pine-950">
              {locale === 'sk'
                ? 'Pripravujeme: Webkamera Obec Mýto pod Ďumbierom (626 m n. m.)'
                : 'Coming soon: Mýto pod Ďumbierom Village Webcam (626 m)'}
            </p>
            <p className="mt-1 text-sm text-muted-600">
              {locale === 'sk'
                ? 'Priamy pohľad na centrum obce sa pripravuje v spolupráci s obcou a lokálnymi partnermi. Máte vlastnú kameru s výhľadom na Mýto alebo zjazdovku? Ozvite sa nám a radi ju doplníme.'
                : 'A live village-centre view is being planned with local partners. If you operate a public webcam overlooking Mýto or the slopes, reach out to feature it here.'}
            </p>
          </div>
        </div>
        <Link
          href={ROUTES.contact[locale]}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-pine-950/20 bg-white px-4 py-2 text-sm font-semibold text-pine-950 hover:bg-pine-950 hover:text-lime-brand transition-colors"
        >
          <span>{locale === 'sk' ? 'Ponúknuť kameru' : 'Share a camera'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </aside>

      <WebcamGrid locale={locale} />
    </div>
  );
}
