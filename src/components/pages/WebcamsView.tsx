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

      <header className="mb-10 max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
          {locale === 'sk' ? 'Živé webkamery — Jasná a Chopok' : 'Live webcams — Jasná & Chopok'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-600 sm:text-lg">
          {locale === 'sk'
            ? 'Sledujte aktuálne počasie, sneh a viditeľnosť na 17 kamerách v Nízkych Tatrách. Najbližšie k Mýtu pod Ďumbierom sú kamery na južnej strane Chopku: Krupová, Srdiečko a Kosodrevina.'
            : 'Check current snow, weather and visibility across 17 Low Tatras cameras. Closest to Mýto pod Ďumbierom are Krupová, Srdiečko and Kosodrevina on the south side of Chopok.'}
        </p>
      </header>

      <WebcamGrid locale={locale} />
    </div>
  );
}
