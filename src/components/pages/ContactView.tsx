import { Mail, MapPin, Phone } from 'lucide-react';
import { DEFAULT_SETTINGS, LOCATION_COORDS, ROUTES, UI_COPY } from '@/content/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ContactForm } from '@/components/ContactForm';
import { ClickToLoadMap } from '@/components/ClickToLoadMap';
import type { Locale } from '@/content/types';

interface ContactViewProps {
  locale: Locale;
}

export function ContactView({ locale }: ContactViewProps) {
  const copy = UI_COPY[locale];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'Kontakt' : 'Contact', path: ROUTES.contact[locale] },
        ]}
      />

      <header className="mb-10 max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
          {locale === 'sk' ? 'Ozvite sa nám' : 'Get in touch'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-600 sm:text-lg">
          {locale === 'sk'
            ? 'Ak máte tip na akciu, zaujímavé miesto, chcete s nami spolupracovať alebo sa len niečo opýtať, budeme radi, keď nám napíšete.'
            : 'Have an event tip, a local business to share, a partnership idea or a simple question? We would love to hear from you.'}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm locale={locale} />
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-pine-950">
              {locale === 'sk' ? 'Priame kontakty' : 'Direct contacts'}
            </h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-olive-800">
                  <Mail className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-600">E-mail</p>
                  <a href={`mailto:${DEFAULT_SETTINGS.email}`} className="font-semibold text-pine-950 hover:underline">
                    {DEFAULT_SETTINGS.email}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-olive-800">
                  <Phone className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-600">
                    {locale === 'sk' ? 'Telefón' : 'Phone'}
                  </p>
                  {DEFAULT_SETTINGS.phones.map((tel) => (
                    <a
                      key={tel}
                      href={`tel:${tel.replace(/\s+/g, '')}`}
                      className="block font-semibold text-pine-950 hover:underline"
                    >
                      {tel}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-olive-800">
                  <MapPin className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-600">
                    {locale === 'sk' ? 'Lokalita' : 'Location'}
                  </p>
                  <p className="font-semibold text-pine-950">Mýto pod Ďumbierom, 976 44</p>
                  <p className="text-xs text-muted-600">Horehronie · Nízke Tatry · Slovensko</p>
                </div>
              </li>
            </ul>
          </div>

          <ClickToLoadMap
            lat={LOCATION_COORDS.lat}
            lng={LOCATION_COORDS.lng}
            title="Mýto pod Ďumbierom"
            locale={locale}
            zoom={13}
          />
        </aside>
      </div>
    </div>
  );
}
