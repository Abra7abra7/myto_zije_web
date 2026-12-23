'use client';

import { ROUTES, UI_COPY } from '@/content/site';
import { useLiveCmsSnapshot } from '@/lib/cms-client';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { Locale } from '@/content/types';

interface PrivacyViewProps {
  locale: Locale;
}

export function PrivacyView({ locale }: PrivacyViewProps) {
  const copy = UI_COPY[locale];
  const { snapshot } = useLiveCmsSnapshot();
  const { settings } = snapshot;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: copy.footerPrivacy, path: ROUTES.privacy[locale] },
        ]}
      />

      <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
        {locale === 'sk' ? 'Ochrana osobných údajov (GDPR)' : 'Privacy Policy (GDPR)'}
      </h1>
      <p className="mt-3 text-sm text-muted-600">
        {locale === 'sk' ? 'Posledná aktualizácia: 23. 12. 2026' : 'Last updated: 23 December 2026'}
      </p>

      <div className="mt-8 space-y-8 rounded-3xl border border-stone-200 bg-white p-6 leading-relaxed text-ink-900 shadow-sm sm:p-10">
        <section>
          <h2 className="font-display text-2xl font-bold text-pine-950">
            {locale === 'sk' ? '1. Prevádzkovateľ a kontakt' : '1. Data controller & contact'}
          </h2>
          <p className="mt-2">
            {locale === 'sk'
              ? `Komunitný portál Mýto žije (${settings.email}) spracúva osobné údaje výhradne v súlade s nariadením GDPR (EÚ) 2016/679 a zákonom č. 18/2018 Z. z. o ochrane osobných údajov.`
              : `The Mýto Lives community portal (${settings.email}) processes personal data strictly in compliance with EU GDPR (2016/679) and the Slovak Data Protection Act No. 18/2018 Coll.`}
          </p>
          {settings.legalName && (
            <dl className="mt-4 rounded-2xl bg-stone-100 p-4 text-sm text-pine-950">
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold">{locale === 'sk' ? 'Prevádzkovateľ:' : 'Operator:'}</dt>
                <dd>{settings.legalName}</dd>
              </div>
              {settings.legalAddress && (
                <div className="mt-1 flex flex-wrap gap-x-2">
                  <dt className="font-semibold">{locale === 'sk' ? 'Sídlo:' : 'Registered address:'}</dt>
                  <dd>{settings.legalAddress}</dd>
                </div>
              )}
              {settings.legalIco && (
                <div className="mt-1 flex flex-wrap gap-x-2">
                  <dt className="font-semibold">{locale === 'sk' ? 'IČO:' : 'Company ID (IČO):'}</dt>
                  <dd className="font-mono">{settings.legalIco}</dd>
                </div>
              )}
              {settings.legalRegNo && (
                <div className="mt-1 flex flex-wrap gap-x-2">
                  <dt className="font-semibold">{locale === 'sk' ? 'Registrácia:' : 'Registration No.:'}</dt>
                  <dd className="font-mono">{settings.legalRegNo}</dd>
                </div>
              )}
            </dl>
          )}
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-pine-950">
            {locale === 'sk' ? '2. Aké údaje spracúvame a prečo' : '2. Data we collect and purposes'}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <strong>{locale === 'sk' ? 'Kontaktný formulár:' : 'Contact form:'}</strong>{' '}
              {locale === 'sk'
                ? 'meno, e-mail, voliteľný telefón, téma a text správy — výhradne za účelom vybavenia vášho dopytu (max. 12 mesiacov).'
                : 'name, email, optional phone, topic and message — solely to respond to your inquiry (retained up to 12 months).'}
            </li>
            <li>
              <strong>{locale === 'sk' ? 'Registrácia na podujatia:' : 'Event registration:'}</strong>{' '}
              {locale === 'sk'
                ? 'meno, priezvisko, e-mail a prípadná poznámka — výhradne na organizáciu konkrétneho podujatia a informovanie účastníkov (max. 6 mesiacov po skončení podujatia).'
                : 'first name, last name, email and optional note — solely to organise the event and notify attendees (deleted within 6 months after the event).'}
            </li>
            <li>
              <strong>{locale === 'sk' ? 'Newsletter (dobrovoľný odber):' : 'Newsletter (optional):'}</strong>{' '}
              {locale === 'sk'
                ? 'e-mailová adresa, jazyk, zvolené témy a čas udelenia súhlasu — na zasielanie noviniek z Mýta cez Brevo (EÚ). Odhlásiť sa môžete kedykoľvek jedným kliknutím v pätičke každého e-mailu.'
                : 'email address, preferred language, selected topics and consent timestamp — used to send Mýto Lives updates via Brevo (EU). Unsubscribe anytime with one click in every email.'}
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-pine-950">
            {locale === 'sk' ? '3. Cookies a služby tretích strán' : '3. Cookies & third-party services'}
          </h2>
          <p className="mt-2">
            {locale === 'sk'
              ? 'Tento web nepoužíva Google Analytics, Meta Pixel, reCAPTCHA ani žiadne reklamné cookies tretích strán. Písma sa načítavajú lokálne priamo z našej domény. Interaktívne mapy OpenStreetMap a živé HLS webkamery sa načítavajú až po vašom výslovnom kliknutí (click-to-load). Voľba zatvorenia informačnej lišty sa ukladá iba vo vašom prehliadači (localStorage).'
              : 'This website uses zero Google Analytics, Meta Pixel, reCAPTCHA or advertising cookies. Web fonts are served locally. Interactive OpenStreetMap embeds and live HLS webcams load only after your explicit click. Dismissing the privacy banner stores only a local browser flag (localStorage).'}
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-pine-950">
            {locale === 'sk' ? '4. Príjemcovia údajov v EÚ' : '4. EU service providers'}
          </h2>
          <p className="mt-2">
            {locale === 'sk'
              ? 'Na technickú prevádzku portálu využívame infraštruktúru Cloudflare (hosting, databáza D1 a úložisko médií R2) a transakčný EÚ e-mailový relay na doručovanie formulárov.'
              : 'Technical hosting, D1 database and R2 media storage are provided by Cloudflare, alongside an EU transactional email relay for delivering form submissions.'}
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold text-pine-950">
            {locale === 'sk' ? '5. Vaše práva' : '5. Your GDPR rights'}
          </h2>
          <p className="mt-2">
            {locale === 'sk'
              ? `Máte právo požadovať prístup k svojim údajom, ich opravu, vymazanie, obmedzenie spracúvania, prenosnosť a namietať proti spracúvaniu e-mailom na ${settings.email}. Dozorným orgánom je Úrad na ochranu osobných údajov SR (dataprotection.gov.sk).`
              : `You have the right to request access, rectification, erasure, restriction, portability or object to processing by emailing ${settings.email}. The supervisory authority in Slovakia is the Office for Personal Data Protection (dataprotection.gov.sk).`}
          </p>
        </section>
      </div>
    </article>
  );
}
