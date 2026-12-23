import Link from 'next/link';
import { ArrowRight, HeartHandshake, Mountain, Users } from 'lucide-react';
import { ROUTES, UI_COPY } from '@/content/site';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import type { Locale } from '@/content/types';

interface AboutViewProps {
  locale: Locale;
}

export function AboutView({ locale }: AboutViewProps) {
  const copy = UI_COPY[locale];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Breadcrumbs
        items={[
          { name: copy.homeLabel, path: ROUTES.home[locale] },
          { name: locale === 'sk' ? 'O projekte' : 'About', path: ROUTES.about[locale] },
        ]}
      />

      <header className="max-w-3xl">
        <h1 className="text-h1-fluid font-display font-extrabold text-pine-950">
          {locale === 'sk' ? 'O komunite Mýto žije' : 'About Mýto Lives'}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-900 sm:text-lg">
          {locale === 'sk'
            ? 'Mýto žije vzniklo z jednoduchého presvedčenia: Mýto pod Ďumbierom má obrovský potenciál — nádhernú prírodu Nízkych Tatier, poctivé rodinné prevádzky a ľudí, ktorí sa radi stretávajú. Naším cieľom je spájať obyvateľov, návštevníkov aj miestnych podnikateľov na jednom modernom a spoľahlivom mieste.'
            : 'Mýto Lives started from a simple idea: Mýto pod Ďumbierom has extraordinary mountains, welcoming family businesses and a community that loves coming together. Our goal is to connect residents, travellers and local partners in one modern, trustworthy guide.'}
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {[
          {
            icon: Users,
            title: locale === 'sk' ? 'Komunita a tradície' : 'Community & traditions',
            text:
              locale === 'sk'
                ? 'Organizujeme a propagujeme podujatia ako Oktoberfest pod Ďumbierom, Halloweensky pochod či Punčová míľa.'
                : 'We co-create and spotlight gatherings like Oktoberfest beneath Ďumbier, the Halloween Walk and Punch Mile.',
          },
          {
            icon: Mountain,
            title: locale === 'sk' ? 'Celoročný región' : 'Four-season guide',
            text:
              locale === 'sk'
                ? 'Aktuálne počasie, 17 webkamier Jasná/Chopok, tipy na lyžovanie, bike, wellness aj výberovú kávu.'
                : 'Live weather, 17 Jasná/Chopok webcams, ski and bike tips, beer spa wellness and specialty coffee stops.',
          },
          {
            icon: HeartHandshake,
            title: locale === 'sk' ? 'Podpora lokálnych partnerov' : 'Supporting local partners',
            text:
              locale === 'sk'
                ? 'Dávame priestor rodinným penziónom, kaviarňam a službám, ktoré tvoria charakter našej obce.'
                : 'We shine a light on the family guesthouses, cafés and service providers that give our village its soul.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-stone-100 text-olive-800">
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h2 className="font-display text-xl font-bold text-pine-950">{card.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-900">{card.text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 overflow-hidden rounded-3xl border border-stone-200 bg-white">
        <img
          src="/images/hero-myto.webp"
          alt={locale === 'sk' ? 'Mýto pod Ďumbierom a Nízke Tatry' : 'Mýto pod Ďumbierom and the Low Tatras'}
          width={1200}
          height={675}
          loading="lazy"
          className="aspect-[16/9] max-h-[380px] w-full object-cover"
        />
        <div className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-pine-950">
              {locale === 'sk' ? 'Chcete sa pridať?' : 'Want to get involved?'}
            </h2>
            <p className="mt-1 text-sm text-muted-600">
              {locale === 'sk'
                ? 'Ozvite sa nám s tipom na akciu, fotkami alebo návrhom na spoluprácu.'
                : 'Reach out with an event tip, photos or a partnership idea.'}
            </p>
          </div>
          <Link
            href={ROUTES.contact[locale]}
            className="lime-cta inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-lime-brand px-6 py-2.5 text-sm font-bold text-pine-950 hover:bg-lime-hover"
          >
            <span>{locale === 'sk' ? 'Kontaktovať nás' : 'Contact us'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
