import type { FaqItem, Locale, SiteSettings } from './types';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://mytozije.sk';

export const LOCATION_COORDS = {
  lat: 48.8536,
  lng: 19.6331,
  elevationM: 626,
  village: 'Mýto pod Ďumbierom',
  district: 'Brezno',
  region: 'Horehronie / Banskobystrický kraj',
  country: 'SK',
} as const;

export const DEFAULT_SETTINGS: SiteSettings = {
  email: 'info@mytozije.sk',
  phones: ['+421 903 035 795', '+421 917 554 499'],
  instagramUrl: 'https://www.instagram.com/mytozije/',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61583698633043',
  legalName: '',
  legalAddress: '',
  legalIco: '',
  legalRegNo: '',
};

export type RouteKey =
  | 'home'
  | 'events'
  | 'accommodation'
  | 'gastro'
  | 'services'
  | 'webcams'
  | 'news'
  | 'gallery'
  | 'about'
  | 'contact'
  | 'privacy';

export const ROUTES: Record<RouteKey, { sk: string; en: string }> = {
  home: { sk: '/', en: '/en/' },
  events: { sk: '/podujatia/', en: '/en/events/' },
  accommodation: { sk: '/ubytovanie/', en: '/en/accommodation/' },
  gastro: { sk: '/gastro/', en: '/en/gastronomy/' },
  services: { sk: '/sluzby/', en: '/en/services/' },
  webcams: { sk: '/webkamery/', en: '/en/webcams/' },
  news: { sk: '/aktuality/', en: '/en/news/' },
  gallery: { sk: '/galeria/', en: '/en/gallery/' },
  about: { sk: '/o-nas/', en: '/en/about/' },
  contact: { sk: '/kontakt/', en: '/en/contact/' },
  privacy: { sk: '/ochrana-osobnych-udajov/', en: '/en/privacy-policy/' },
};

export function getEquivalentPath(pathname: string, targetLocale: Locale): string {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const sourceLocale: Locale = normalized.startsWith('/en/') || normalized === '/en/' ? 'en' : 'sk';
  if (sourceLocale === targetLocale) return normalized;

  for (const key of Object.keys(ROUTES) as RouteKey[]) {
    const pair = ROUTES[key];
    if (normalized === pair[sourceLocale]) {
      return pair[targetLocale];
    }
    if (key !== 'home' && normalized.startsWith(pair[sourceLocale])) {
      const rest = normalized.slice(pair[sourceLocale].length);
      return `${pair[targetLocale]}${rest}`;
    }
  }
  return ROUTES.home[targetLocale];
}

export const NAV_ITEMS: Array<{ key: RouteKey; label: { sk: string; en: string } }> = [
  { key: 'events', label: { sk: 'Podujatia', en: 'Events' } },
  { key: 'accommodation', label: { sk: 'Ubytovanie', en: 'Stay' } },
  { key: 'gastro', label: { sk: 'Gastro', en: 'Eat & Drink' } },
  { key: 'services', label: { sk: 'Služby', en: 'Services' } },
  { key: 'webcams', label: { sk: 'Webkamery', en: 'Webcams' } },
  { key: 'news', label: { sk: 'Aktuality', en: 'News' } },
  { key: 'gallery', label: { sk: 'Galéria', en: 'Gallery' } },
  { key: 'contact', label: { sk: 'Kontakt', en: 'Contact' } },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: {
      sk: 'Kde sa nachádza Mýto pod Ďumbierom?',
      en: 'Where is Mýto pod Ďumbierom located?',
    },
    answer: {
      sk: 'Mýto pod Ďumbierom je horská obec v okrese Brezno (región Horehronie, Banskobystrický kraj) na južnej strane Nízkych Tatier pod najvyšším vrchom Ďumbier (2 043 m n. m.). Leží v nadmorskej výške 626 m n. m. pri ceste I/72 smerom na horský priechod Čertovica.',
      en: 'Mýto pod Ďumbierom is a mountain village in the Brezno district (Horehronie region, Slovakia) on the sunny southern side of the Low Tatras beneath Mount Ďumbier (2,043 m). It sits at 626 m elevation along road I/72 leading toward the Čertovica pass.',
    },
  },
  {
    question: {
      sk: 'Aké podujatia sa pravidelne organizujú cez Mýto žije?',
      en: 'Which community events are regularly hosted by Mýto Lives?',
    },
    answer: {
      sk: 'Medzi hlavné tradície patria Mýtňanský Oktoberfest pod Ďumbierom (jeseň), Halloweensky pochod s párty na Obecnom úrade (október) a Mýtňanská Punčová míľa (zima a advent), doplnené o obecné koncerty, divadelné predstavenia a sezónne pozvánky.',
      en: 'Key annual traditions include Mýto Oktoberfest beneath Ďumbier (autumn), the Halloween Lantern Walk & village hall party (October) and Mýto Punch Mile (winter/Advent), alongside municipal concerts, theatre shows and seasonal gatherings.',
    },
  },
  {
    question: {
      sk: 'Ktoré webkamery sú najbližšie k Mýtu pod Ďumbierom?',
      en: 'Which live webcams are closest to Mýto pod Ďumbierom?',
    },
    answer: {
      sk: 'Najbližšie sú kamery na južnej strane Chopku: Krupová (1 084 m n. m.), Srdiečko (1 210 m n. m.) a Kosodrevina (1 488 m n. m.). Všetkých 17 streamov Jasná a Chopok nájdete v sekcii Webkamery s úsporným spúšťaním na klik.',
      en: 'The closest cameras sit on the southern side of Mount Chopok: Krupová (1,084 m), Srdiečko (1,210 m) and Kosodrevina (1,488 m). All 17 Jasná & Chopok streams are available on our Webcams page in click-to-load mode.',
    },
  },
  {
    question: {
      sk: 'Ako môžem nahlásiť podujatie alebo pridať svoju prevádzku?',
      en: 'How can I submit an event or feature my local business?',
    },
    answer: {
      sk: 'Stačí odoslať krátku správu cez formulár na stránke Kontakt s výberom témy „Tip na akciu“ alebo „Pridanie prevádzky“, prípadne napísať priamo na info@mytozije.sk.',
      en: 'Use the form on our Contact page and select “Event tip” or “Add a listing”, or email us directly at info@mytozije.sk.',
    },
  },
  {
    question: {
      sk: 'Je možné registrovať sa na podujatia priamo online?',
      en: 'Can visitors register for events online?',
    },
    answer: {
      sk: 'Áno. Pri podujatiach so zapnutou registráciou (napríklad Mýtňanská Punčová míľa) nájdete jednoduchý registračný formulár priamo na detaile akcie.',
      en: 'Yes. For events with open registration (such as Mýto Punch Mile), a fast registration form is available directly on the event detail page.',
    },
  },
  {
    question: {
      sk: 'Používa portál Mýto žije sledovacie cookies tretích strán?',
      en: 'Does Mýto Lives use third-party tracking cookies?',
    },
    answer: {
      sk: 'Nie. Portál nepoužíva Google Analytics, Meta Pixel ani reklamné cookies tretích strán. Písma sú uložené lokálne a externé mapy či videokamery sa načítajú až po vašom kliknutí.',
      en: 'No. We run zero Google Analytics, Meta Pixel or advertising cookies. Web fonts are bundled locally, and external maps or live webcams only load after you click.',
    },
  },
];

export const UI_COPY = {
  sk: {
    siteName: 'Mýto žije',
    tagline: 'Mýto pod Ďumbierom · Nízke Tatry',
    skipToContent: 'Preskočiť na hlavný obsah',
    openMenu: 'Otvoriť menu',
    closeMenu: 'Zavrieť menu',
    menuLabel: 'Menu',
    primaryNav: 'Hlavná navigácia',
    footerNav: 'Navigácia v pätičke',
    switchLangLabel: 'Prepnúť jazyk na angličtinu',
    homeLabel: 'Úvod',
    heroEyebrow: 'Mýto pod Ďumbierom · Horehronie · 626 m n. m.',
    heroTitle: 'Mýto žije.',
    heroTitleAccent: 'Podujatia, zážitky a tipy pod Ďumbierom.',
    heroLead:
      'Objav najbližšie akcie v obci, poctivé miesta na ubytovanie a výberovú kávu, 17 živých webkamier z Chopku a aktuálne dianie z nášho údolia na jednom prehľadnom mieste.',
    heroCtaPrimary: 'Najbližšie podujatia',
    heroCtaSecondary: 'Webkamery & počasie',
    weatherToday: 'Dnes',
    weatherTomorrow: 'Zajtra',
    weatherAfter: 'Pozajtra',
    weatherUnavailable: 'Predpoveď sa načítava',
    nameDayPrefix: 'Meniny má',
    liveCamsBadge: '17 živých kamier',
    eventsHeading: 'Čo sa deje v Mýte',
    eventsSub: 'Najbližšie komunitné podujatia a interaktívny kalendár akcií. Na vybrané podujatia sa môžete zapísať priamo online.',
    viewAllEvents: 'Všetky podujatia',
    upcomingTab: 'Aktuálne a nadchádzajúce',
    archiveTab: 'Archív',
    experienceHeading: 'Zaži Mýto pod Ďumbierom',
    experienceSub: 'Štyri piliere, pre ktoré sa na južnú stranu Nízkych Tatier oplatí prísť v každom ročnom období.',
    newsHeading: 'Aktuality z obce a okolia',
    newsSub: 'Prehľad najnovších oznamov, cestovného poriadku skibusu a kultúrnych pozvánok.',
    viewAllNews: 'Všetky aktuality',
    mediaHeading: 'Atmosféra z našich akcií',
    mediaSub: 'Zostrihy z Mýtňanského Oktoberfestu, Punčovej míle a života pod Ďumbierom. Sledujte nás aj na sociálnych sieťach.',
    viewGallery: 'Otvoriť galériu a videá',
    partnerHeading: 'Organizujete akciu alebo máte prevádzku v Mýte?',
    partnerText: 'Pošlite nám tip na podujatie, nový penzión, kaviareň alebo službu. Spolu tvoríme aktuálny sprievodca naším regiónom.',
    partnerCta: 'Napísať nám',
    faqHeading: 'Časté otázky o Mýte pod Ďumbierom',
    faqSub: 'Stručné a overené odpovede pre návštevníkov aj miestnych obyvateľov.',
    readMore: 'Zistiť viac',
    backToList: 'Späť na prehľad',
    registrationOpen: 'Registrácia otvorená',
    registrationBadge: 'Online registrácia',
    archivedBadge: 'Archív',
    footerDesc: 'Komunitný, kultúrny a turistický portál obce Mýto pod Ďumbierom na južnej strane Nízkych Tatier.',
    footerLinksTitle: 'Objavte Mýto',
    footerCommunityTitle: 'Komunita',
    footerContactTitle: 'Kontakt',
    footerPrivacy: 'Ochrana osobných údajov',
    footerCookies: 'Nastavenia cookies',
    footerAbout: 'O projekte',
    footerAiIndex: 'llms.txt (AI)',
    footerAdmin: 'Admin',
    copyright: '© 2026 Mýto žije. Všetky práva vyhradené.',
  },
  en: {
    siteName: 'Mýto Lives',
    tagline: 'Mýto pod Ďumbierom · Low Tatras',
    skipToContent: 'Skip to main content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    menuLabel: 'Menu',
    primaryNav: 'Primary navigation',
    footerNav: 'Footer navigation',
    switchLangLabel: 'Switch language to Slovak',
    homeLabel: 'Home',
    heroEyebrow: 'Mýto pod Ďumbierom · Low Tatras · 626 m',
    heroTitle: 'Mýto Lives.',
    heroTitleAccent: 'Events, stays & local tips beneath Ďumbier.',
    heroLead:
      'Discover upcoming village events, handpicked guesthouses and specialty cafés, 17 live webcams across Chopok & Jasná, and local mountain updates in one fast guide.',
    heroCtaPrimary: 'Upcoming events',
    heroCtaSecondary: 'Live webcams & weather',
    weatherToday: 'Today',
    weatherTomorrow: 'Tomorrow',
    weatherAfter: 'Day after',
    weatherUnavailable: 'Loading forecast',
    nameDayPrefix: 'Slovak name day:',
    liveCamsBadge: '17 live cameras',
    eventsHeading: 'What’s on in Mýto',
    eventsSub: 'Community festivals, lantern walks and an interactive calendar. Sign up online for selected events.',
    viewAllEvents: 'All events',
    upcomingTab: 'Upcoming',
    archiveTab: 'Archive',
    experienceHeading: 'Experience Mýto pod Ďumbierom',
    experienceSub: 'Four reasons to visit the sunny southern side of the Low Tatras in every season.',
    newsHeading: 'Local news & updates',
    newsSub: 'Latest announcements, ski bus schedules and village event invitations.',
    viewAllNews: 'All news',
    mediaHeading: 'Moments from our valley',
    mediaSub: 'Highlights from Mýto Oktoberfest, Punch Mile and daily life beneath Ďumbier. Follow us on social media.',
    viewGallery: 'Open gallery & videos',
    partnerHeading: 'Hosting an event or running a local business?',
    partnerText: 'Send us your event, guesthouse, café or mountain service. Together we keep this guide fresh for locals and travellers.',
    partnerCta: 'Get in touch',
    faqHeading: 'Frequently asked questions',
    faqSub: 'Quick, verified facts about visiting and living in Mýto pod Ďumbierom.',
    readMore: 'Learn more',
    backToList: 'Back to overview',
    registrationOpen: 'Registration open',
    registrationBadge: 'Online sign-up',
    archivedBadge: 'Archive',
    footerDesc: 'Community, culture and travel portal for Mýto pod Ďumbierom on the southern side of the Low Tatras, Slovakia.',
    footerLinksTitle: 'Explore Mýto',
    footerCommunityTitle: 'Community',
    footerContactTitle: 'Contact',
    footerPrivacy: 'Privacy Policy',
    footerCookies: 'Cookie settings',
    footerAbout: 'About',
    footerAiIndex: 'llms.txt (AI)',
    footerAdmin: 'Admin',
    copyright: '© 2026 Mýto Lives (Mýto žije). All rights reserved.',
  },
} as const;
