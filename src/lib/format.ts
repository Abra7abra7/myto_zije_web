import type { Locale } from '@/content/types';

export function formatEventDate(iso: string, locale: Locale): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'sk' ? 'sk-SK' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Bratislava',
  }).format(d);
}

export function formatShortDate(iso: string, locale: Locale): { day: string; month: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { day: '—', month: '' };
  const day = new Intl.DateTimeFormat(locale === 'sk' ? 'sk-SK' : 'en-GB', {
    day: '2-digit',
    timeZone: 'Europe/Bratislava',
  }).format(d);
  const month = new Intl.DateTimeFormat(locale === 'sk' ? 'sk-SK' : 'en-GB', {
    month: 'short',
    timeZone: 'Europe/Bratislava',
  })
    .format(d)
    .replace('.', '')
    .toUpperCase();
  return { day, month };
}

export function formatEventTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('sk-SK', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Bratislava',
  }).format(d);
}

export function formatFullToday(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'sk' ? 'sk-SK' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Bratislava',
  }).format(date);
}

export function normalizeUrl(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
    return url;
  }
  return `https://${url}`;
}

export function weatherLabelFromCode(code: number, locale: Locale): string {
  if (code === 0) return locale === 'sk' ? 'Jasno' : 'Clear';
  if (code <= 3) return locale === 'sk' ? 'Polojasno' : 'Partly cloudy';
  if (code <= 48) return locale === 'sk' ? 'Hmla' : 'Fog';
  if (code <= 57) return locale === 'sk' ? 'Mrholenie' : 'Drizzle';
  if (code <= 67) return locale === 'sk' ? 'Dážď' : 'Rain';
  if (code <= 77) return locale === 'sk' ? 'Sneženie' : 'Snow';
  if (code <= 82) return locale === 'sk' ? 'Prehánky' : 'Showers';
  if (code <= 86) return locale === 'sk' ? 'Snehové prehánky' : 'Snow showers';
  return locale === 'sk' ? 'Búrka' : 'Storm';
}

export function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? '');
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
