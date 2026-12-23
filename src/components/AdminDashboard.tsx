'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Check,
  Copy,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Mail,
  Newspaper,
  Plus,
  RefreshCw,
  Settings,
  Store,
  Trash2,
  Upload,
  Users,
  Video,
} from 'lucide-react';
import { INITIAL_CMS_SNAPSHOT } from '@/content/seed';
import { LOCAL_REG_KEY, readLocalCmsSnapshot, writeLocalCmsSnapshot } from '@/lib/cms-client';
import { LOCAL_NEWSLETTER_KEY } from '@/components/NewsletterSignup';
import { csvEscape } from '@/lib/format';
import type {
  CmsSnapshot,
  EventItem,
  EventRegistrationRecord,
  ListingItem,
  MediaItem,
  NewsItem,
  WebcamItem,
  WebcamSide,
} from '@/content/types';

type Tab = 'events' | 'registrations' | 'newsletter' | 'listings' | 'news' | 'media' | 'webcams' | 'settings';

interface NewsletterRecord {
  id: string | number;
  email: string;
  locale: string;
  topics: string;
  consentAt: string;
  status: string;
  createdAt: string;
}

const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;

function slugify(input: string, fallbackPrefix: string): string {
  const base = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || fallbackPrefix}-${Date.now().toString().slice(-4)}`;
}

export function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('events');
  const [snapshot, setSnapshot] = useState<CmsSnapshot>(INITIAL_CMS_SNAPSHOT);
  const [registrations, setRegistrations] = useState<EventRegistrationRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterRecord[]>([]);
  const [mode, setMode] = useState<'local-demo' | 'cloudflare-d1'>('local-demo');
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [lastUploadedUrl, setLastUploadedUrl] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Quick add event state
  const [newEventTitleSk, setNewEventTitleSk] = useState('');
  const [newEventTitleEn, setNewEventTitleEn] = useState('');
  const [newEventDate, setNewEventDate] = useState('2027-01-23T15:00');
  const [newEventLocation, setNewEventLocation] = useState('Mýto pod Ďumbierom');
  const [newEventPosterUrl, setNewEventPosterUrl] = useState('/images/events-community.webp');

  // Quick add news state
  const [newNewsTitleSk, setNewNewsTitleSk] = useState('');
  const [newNewsTitleEn, setNewNewsTitleEn] = useState('');
  const [newNewsBodySk, setNewNewsBodySk] = useState('');
  const [newNewsCoverUrl, setNewNewsCoverUrl] = useState('/images/hero-myto.webp');

  // Quick add listing state
  const [newListingType, setNewListingType] = useState<ListingItem['type']>('accommodation');
  const [newListingName, setNewListingName] = useState('');
  const [newListingDesc, setNewListingDesc] = useState('');
  const [newListingPhone, setNewListingPhone] = useState('');
  const [newListingWebsite, setNewListingWebsite] = useState('');
  const [newListingCoverUrl, setNewListingCoverUrl] = useState('');

  // Quick add media state
  const [newMediaType, setNewMediaType] = useState<MediaItem['type']>('photo');
  const [newMediaTitleSk, setNewMediaTitleSk] = useState('');
  const [newMediaTitleEn, setNewMediaTitleEn] = useState('');
  const [newMediaAltSk, setNewMediaAltSk] = useState('');
  const [newMediaAltEn, setNewMediaAltEn] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaPosterUrl, setNewMediaPosterUrl] = useState('');

  // Quick add webcam state
  const [newCamNameSk, setNewCamNameSk] = useState('');
  const [newCamNameEn, setNewCamNameEn] = useState('');
  const [newCamElevation, setNewCamElevation] = useState('626');
  const [newCamSide, setNewCamSide] = useState<WebcamSide>('myto');
  const [newCamUrl, setNewCamUrl] = useState('');

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      const local = readLocalCmsSnapshot();
      if (local && active) {
        setSnapshot(local);
      }
      try {
        const localRegs = JSON.parse(window.localStorage.getItem(LOCAL_REG_KEY) || '[]') as EventRegistrationRecord[];
        if (active) setRegistrations(localRegs);
      } catch {
        // ignore storage restrictions
      }
      try {
        const localNl = JSON.parse(window.localStorage.getItem(LOCAL_NEWSLETTER_KEY) || '[]') as NewsletterRecord[];
        if (active) setSubscribers(localNl);
      } catch {
        // ignore storage restrictions
      }

      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      if (!isLocal) {
        try {
          const res = await fetch('/api/admin/content', { headers: { Accept: 'application/json' } });
          if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
            const remote = (await res.json()) as CmsSnapshot;
            if (active && Array.isArray(remote.events)) {
              setSnapshot(remote);
              setMode('cloudflare-d1');
            }
          }
          const regRes = await fetch('/api/admin/registrations');
          if (regRes.ok && regRes.headers.get('content-type')?.includes('application/json')) {
            const remoteRegs = (await regRes.json()) as { items?: EventRegistrationRecord[] };
            if (active && Array.isArray(remoteRegs.items)) setRegistrations(remoteRegs.items);
          }
          const nlRes = await fetch('/api/admin/newsletter');
          if (nlRes.ok && nlRes.headers.get('content-type')?.includes('application/json')) {
            const remoteNl = (await nlRes.json()) as { items?: NewsletterRecord[] };
            if (active && Array.isArray(remoteNl.items)) setSubscribers(remoteNl.items);
          }
        } catch {
          // stay in local-demo fallback
        }
      }
    };
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const flash = (text: string, kind: 'ok' | 'error' = 'ok') => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 5000);
  };

  const refreshFromD1 = async () => {
    try {
      const res = await fetch('/api/admin/content', { headers: { Accept: 'application/json' } });
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const remote = (await res.json()) as CmsSnapshot;
        if (Array.isArray(remote.events)) {
          setSnapshot(remote);
          setMode('cloudflare-d1');
        }
      }
    } catch {
      // ignore
    }
  };

  const persistSnapshot = async (next: CmsSnapshot) => {
    if (mode === 'cloudflare-d1') {
      try {
        const res = await fetch('/api/admin/content', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(next),
        });
        if (!res.ok) {
          let errMsg = `HTTP ${res.status}`;
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) errMsg = errJson.error;
          } catch {
            // keep HTTP code
          }
          flash(`Nepodarilo sa uložiť do Cloudflare D1: ${errMsg}`, 'error');
          return;
        }
        const saved = (await res.json()) as { ok?: boolean; snapshot?: CmsSnapshot };
        const finalSnap = saved.snapshot ?? next;
        setSnapshot(finalSnap);
        writeLocalCmsSnapshot(finalSnap);
        flash('Zmeny boli uložené do Cloudflare D1.');
        return;
      } catch {
        flash('Sieťová chyba pri ukladaní do Cloudflare D1.', 'error');
        return;
      }
    }

    setSnapshot(next);
    writeLocalCmsSnapshot(next);
    flash('Zmeny boli uložené lokálne (demo režim).');
  };

  const uploadMediaFile = async (file: File): Promise<string | null> => {
    const isVideo = file.type === 'video/mp4';
    const isImage = ['image/webp', 'image/jpeg', 'image/png'].includes(file.type);
    if (!isVideo && !isImage) {
      flash('Podporované sú len súbory WebP, JPG, PNG alebo MP4.', 'error');
      return null;
    }
    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      flash(`Súbor je príliš veľký (max. ${isVideo ? '80 MB' : '15 MB'}).`, 'error');
      return null;
    }

    if (mode !== 'cloudflare-d1') {
      flash('Nahrávanie do Cloudflare R2 je aktívne po prihlásení cez Cloudflare Access na produkcii.', 'error');
      return null;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        let errMsg = `HTTP ${res.status}`;
        try {
          const errJson = (await res.json()) as { error?: string };
          if (errJson.error) errMsg = errJson.error;
        } catch {
          // ignore
        }
        flash(`Nahrávanie do R2 zlyhalo: ${errMsg}`, 'error');
        return null;
      }
      const data = (await res.json()) as { ok?: boolean; url?: string };
      if (!data.url) {
        flash('Server nevrátil URL nahraného súboru.', 'error');
        return null;
      }
      setLastUploadedUrl(data.url);
      flash('Súbor bol úspešne nahraný do Cloudflare R2 (EU).');
      return data.url;
    } catch {
      flash('Chyba siete pri nahrávaní súboru do R2.', 'error');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const copyUploadedUrl = async () => {
    if (!lastUploadedUrl) return;
    try {
      await navigator.clipboard.writeText(lastUploadedUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      flash('Nepodarilo sa skopírovať URL.', 'error');
    }
  };

  const addEvent = async () => {
    if (!newEventTitleSk.trim()) return;
    const ev: EventItem = {
      slug: slugify(newEventTitleSk, 'podujatie'),
      title: { sk: newEventTitleSk.trim(), en: newEventTitleEn.trim() || newEventTitleSk.trim() },
      summary: { sk: newEventLocation, en: newEventLocation },
      description: { sk: newEventTitleSk.trim(), en: newEventTitleEn.trim() || newEventTitleSk.trim() },
      startAt: new Date(newEventDate).toISOString(),
      location: { sk: newEventLocation, en: newEventLocation },
      lat: 48.8536,
      lng: 19.6331,
      posterUrl: newEventPosterUrl.trim() || '/images/events-community.webp',
      registrationEnabled: true,
      status: 'published',
    };
    await persistSnapshot({ ...snapshot, events: [ev, ...snapshot.events] });
    setNewEventTitleSk('');
    setNewEventTitleEn('');
    setNewEventPosterUrl('/images/events-community.webp');
  };

  const addNews = async () => {
    if (!newNewsTitleSk.trim()) return;
    const post: NewsItem = {
      slug: slugify(newNewsTitleSk, 'aktualita'),
      source: 'manual',
      title: { sk: newNewsTitleSk.trim(), en: newNewsTitleEn.trim() || newNewsTitleSk.trim() },
      excerpt: { sk: newNewsBodySk.slice(0, 140), en: newNewsBodySk.slice(0, 140) },
      body: { sk: newNewsBodySk.trim() || newNewsTitleSk.trim(), en: newNewsBodySk.trim() || newNewsTitleSk.trim() },
      coverImageUrl: newNewsCoverUrl.trim() || '/images/hero-myto.webp',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
    };
    await persistSnapshot({ ...snapshot, news: [post, ...snapshot.news] });
    setNewNewsTitleSk('');
    setNewNewsTitleEn('');
    setNewNewsBodySk('');
    setNewNewsCoverUrl('/images/hero-myto.webp');
  };

  const addListing = async () => {
    if (!newListingName.trim()) return;
    const defaultImg =
      newListingType === 'accommodation'
        ? '/images/accommodation-tatras.webp'
        : newListingType === 'gastro'
          ? '/images/gastro-coffee.webp'
          : '/images/services-ski-bike.webp';
    const item: ListingItem = {
      type: newListingType,
      slug: slugify(newListingName, 'prevadzka'),
      name: newListingName.trim(),
      categoryTag: {
        sk: newListingType === 'accommodation' ? 'Ubytovanie' : newListingType === 'gastro' ? 'Gastro' : 'Služby',
        en: newListingType === 'accommodation' ? 'Stay' : newListingType === 'gastro' ? 'Dining' : 'Service',
      },
      shortDesc: { sk: newListingDesc.trim(), en: newListingDesc.trim() },
      description: { sk: newListingDesc.trim(), en: newListingDesc.trim() },
      phone: newListingPhone.trim() || undefined,
      website: newListingWebsite.trim() || undefined,
      coverImageUrl: newListingCoverUrl.trim() || defaultImg,
      lat: 48.8536,
      lng: 19.6331,
      featured: false,
      status: 'published',
      sortOrder: 90,
    };
    await persistSnapshot({ ...snapshot, listings: [...snapshot.listings, item] });
    setNewListingName('');
    setNewListingDesc('');
    setNewListingPhone('');
    setNewListingWebsite('');
    setNewListingCoverUrl('');
  };

  const addMediaItem = async () => {
    if (!newMediaTitleSk.trim() || !newMediaUrl.trim()) {
      flash('Vyplňte názov a URL súboru (alebo nahrajte súbor do R2).', 'error');
      return;
    }
    const item: MediaItem = {
      id: `media-${slugify(newMediaTitleSk, newMediaType)}`,
      type: newMediaType,
      title: { sk: newMediaTitleSk.trim(), en: newMediaTitleEn.trim() || newMediaTitleSk.trim() },
      url: newMediaUrl.trim(),
      posterUrl: newMediaType === 'video' ? newMediaPosterUrl.trim() || '/images/events-community.webp' : undefined,
      alt: {
        sk: newMediaAltSk.trim() || newMediaTitleSk.trim(),
        en: newMediaAltEn.trim() || newMediaAltSk.trim() || newMediaTitleEn.trim() || newMediaTitleSk.trim(),
      },
      sortOrder: (snapshot.media.length + 1) * 10,
    };
    await persistSnapshot({ ...snapshot, media: [...snapshot.media, item] });
    setNewMediaTitleSk('');
    setNewMediaTitleEn('');
    setNewMediaAltSk('');
    setNewMediaAltEn('');
    setNewMediaUrl('');
    setNewMediaPosterUrl('');
  };

  const triggerNewsSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/news-sync', { method: 'POST' });
      if (res.ok) {
        await refreshFromD1();
        flash('Synchronizácia aktualít z mytopoddumbierom.sk prebehla úspešne a zoznam bol obnovený.');
      } else {
        flash('Endpoint /api/news-sync je aktívny po nasadení na Cloudflare Pages s Cloudflare Access.', 'error');
      }
    } catch {
      flash('Endpoint /api/news-sync je aktívny po nasadení na Cloudflare Pages.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const exportRegistrationsCsv = () => {
    const header = ['Podujatie', 'Meno', 'Priezvisko', 'E-mail', 'Poznámka', 'Dátum registrácie'];
    const rows = registrations.map((r) => [
      csvEscape(r.eventTitle),
      csvEscape(r.firstName),
      csvEscape(r.lastName),
      csvEscape(r.email),
      csvEscape(r.note),
      csvEscape(r.createdAt),
    ]);
    const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myto-zije-registracie-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addWebcam = async () => {
    if (!newCamNameSk.trim() || !newCamUrl.trim()) {
      flash('Vyplňte názov a URL streamu/embedu kamery.', 'error');
      return;
    }
    const cam: WebcamItem = {
      slug: slugify(newCamNameSk, 'kamera'),
      name: { sk: newCamNameSk.trim(), en: newCamNameEn.trim() || newCamNameSk.trim() },
      elevationM: Math.max(0, Number.parseInt(newCamElevation, 10) || 626),
      side: newCamSide,
      streamUrl: newCamUrl.trim(),
      featured: newCamSide === 'myto',
      enabled: true,
      sortOrder: newCamSide === 'myto' ? 5 : (snapshot.webcams.length + 1) * 10,
    };
    await persistSnapshot({ ...snapshot, webcams: [...snapshot.webcams, cam] });
    setNewCamNameSk('');
    setNewCamNameEn('');
    setNewCamUrl('');
  };

  const exportNewsletterCsv = () => {
    const header = ['EMAIL', 'LOCALE', 'TOPICS', 'CONSENT_AT', 'STATUS', 'CREATED_AT'];
    const rows = subscribers.map((s) => [
      csvEscape(s.email),
      csvEscape(s.locale),
      csvEscape(s.topics),
      csvEscape(s.consentAt),
      csvEscape(s.status),
      csvEscape(s.createdAt),
    ]);
    const csv = '\uFEFF' + [header.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myto-zije-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navTabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'events', label: `Podujatia (${snapshot.events.length})`, icon: <CalendarDays className="h-4 w-4" aria-hidden="true" /> },
    { id: 'registrations', label: `Registrácie (${registrations.length})`, icon: <Users className="h-4 w-4" aria-hidden="true" /> },
    { id: 'newsletter', label: `Newsletter (${subscribers.length})`, icon: <Mail className="h-4 w-4" aria-hidden="true" /> },
    { id: 'listings', label: `Prevádzky (${snapshot.listings.length})`, icon: <Store className="h-4 w-4" aria-hidden="true" /> },
    { id: 'news', label: `Aktuality (${snapshot.news.length})`, icon: <Newspaper className="h-4 w-4" aria-hidden="true" /> },
    { id: 'media', label: `Galéria & R2 (${snapshot.media.length})`, icon: <ImageIcon className="h-4 w-4" aria-hidden="true" /> },
    { id: 'webcams', label: `Webkamery (${snapshot.webcams.length})`, icon: <Video className="h-4 w-4" aria-hidden="true" /> },
    { id: 'settings', label: 'Nastavenia & OZ', icon: <Settings className="h-4 w-4" aria-hidden="true" /> },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-pine-950">Administrácia Mýto žije</h1>
          <p className="mt-1 text-sm text-muted-600">
            Režim úložiska:{' '}
            <strong className="text-pine-950">
              {mode === 'cloudflare-d1' ? 'Cloudflare D1 + R2 EU (produkcia)' : 'Lokálny demo náhľad (localStorage)'}
            </strong>
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2 text-sm font-semibold text-pine-950 hover:bg-stone-100"
        >
          <span>Späť na web</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {notice && (
        <div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
            notice.kind === 'error'
              ? 'border-danger-600/30 bg-red-50 text-danger-600'
              : 'border-olive-800/30 bg-stone-100 text-pine-950'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {navTabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.id
                ? 'bg-pine-950 text-lime-brand'
                : 'border border-stone-300 bg-white text-ink-900 hover:bg-stone-100'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* EVENTS */}
      {tab === 'events' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-display text-lg font-bold text-pine-950">Pridať nové podujatie</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                aria-label="Názov podujatia v slovenčine"
                value={newEventTitleSk}
                onChange={(e) => setNewEventTitleSk(e.target.value)}
                placeholder="Názov (SK)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Event title in English"
                value={newEventTitleEn}
                onChange={(e) => setNewEventTitleEn(e.target.value)}
                placeholder="Title (EN)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="datetime-local"
                aria-label="Dátum a čas podujatia"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Miesto konania"
                value={newEventLocation}
                onChange={(e) => setNewEventLocation(e.target.value)}
                placeholder="Miesto"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                aria-label="URL plagátu podujatia"
                value={newEventPosterUrl}
                onChange={(e) => setNewEventPosterUrl(e.target.value)}
                placeholder="/images/events-community.webp alebo URL z R2"
                className="flex-1 rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-pine-950 hover:bg-stone-100">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? 'Nahrávam…' : 'Nahrať plagát (R2)'}</span>
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      void uploadMediaFile(f).then((url) => {
                        if (url) setNewEventPosterUrl(url);
                      });
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => void addEvent()}
              className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-lime-brand px-5 py-2 text-sm font-bold text-pine-950 hover:bg-lime-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Uložiť podujatie</span>
            </button>
          </section>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <ul className="divide-y divide-stone-200">
              {snapshot.events.map((ev) => (
                <li key={ev.slug} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display font-bold text-pine-950">{ev.title.sk}</p>
                    <p className="text-xs text-muted-600">
                      {ev.startAt.slice(0, 10)} · {ev.status} · {ev.registrationEnabled ? 'Registrácia ZAP' : 'Bez registrácie'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void persistSnapshot({
                          ...snapshot,
                          events: snapshot.events.map((e) =>
                            e.slug === ev.slug
                              ? { ...e, status: e.status === 'archived' ? 'published' : 'archived' }
                              : e,
                          ),
                        })
                      }
                      className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-stone-300 px-3 text-xs font-semibold hover:bg-stone-100"
                    >
                      {ev.status === 'archived' ? 'Obnoviť' : 'Archivovať'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void persistSnapshot({
                          ...snapshot,
                          events: snapshot.events.map((e) =>
                            e.slug === ev.slug
                              ? { ...e, registrationEnabled: !e.registrationEnabled }
                              : e,
                          ),
                        })
                      }
                      className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-stone-300 px-3 text-xs font-semibold hover:bg-stone-100"
                    >
                      {ev.registrationEnabled ? 'Vypnúť reg.' : 'Zapnúť reg.'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void persistSnapshot({
                          ...snapshot,
                          events: snapshot.events.filter((e) => e.slug !== ev.slug),
                        })
                      }
                      aria-label={`Odstrániť ${ev.title.sk}`}
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-danger-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* REGISTRATIONS */}
      {tab === 'registrations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-pine-950">Zoznam prihlásených účastníkov</h2>
            <button
              type="button"
              onClick={exportRegistrationsCsv}
              disabled={registrations.length === 0}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-pine-950 px-5 py-2 text-sm font-semibold text-lime-brand hover:bg-olive-800 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV (Excel)</span>
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
            {registrations.length === 0 ? (
              <p className="p-6 text-sm text-muted-600">Zatiaľ neboli evidované žiadne online registrácie.</p>
            ) : (
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-100 text-xs uppercase tracking-wide text-muted-600">
                  <tr>
                    <th className="px-4 py-3">Podujatie</th>
                    <th className="px-4 py-3">Meno</th>
                    <th className="px-4 py-3">E-mail</th>
                    <th className="px-4 py-3">Poznámka</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {registrations.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-3 font-medium text-pine-950">{r.eventTitle}</td>
                      <td className="px-4 py-3">{r.firstName} {r.lastName}</td>
                      <td className="px-4 py-3">{r.email}</td>
                      <td className="px-4 py-3 text-muted-600">{r.note || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* LISTINGS */}
      {tab === 'listings' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-display text-lg font-bold text-pine-950">Pridať prevádzku</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                aria-label="Typ prevádzky"
                value={newListingType}
                onChange={(e) => setNewListingType(e.target.value as ListingItem['type'])}
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              >
                <option value="accommodation">Ubytovanie</option>
                <option value="gastro">Gastro</option>
                <option value="service">Služby</option>
              </select>
              <input
                type="text"
                aria-label="Názov prevádzky"
                value={newListingName}
                onChange={(e) => setNewListingName(e.target.value)}
                placeholder="Názov prevádzky"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Krátky popis prevádzky"
                value={newListingDesc}
                onChange={(e) => setNewListingDesc(e.target.value)}
                placeholder="Krátky popis"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Telefón prevádzky"
                value={newListingPhone}
                onChange={(e) => setNewListingPhone(e.target.value)}
                placeholder="Telefón (voliteľné)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="url"
                aria-label="Web prevádzky"
                value={newListingWebsite}
                onChange={(e) => setNewListingWebsite(e.target.value)}
                placeholder="https://... (voliteľné)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-pine-950 hover:bg-stone-100">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? 'Nahrávam…' : newListingCoverUrl ? 'Foto pripravené' : 'Nahrať foto (R2)'}</span>
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      void uploadMediaFile(f).then((url) => {
                        if (url) setNewListingCoverUrl(url);
                      });
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            <button
              type="button"
              onClick={() => void addListing()}
              className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-lime-brand px-5 py-2 text-sm font-bold text-pine-950 hover:bg-lime-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Pridať záznam</span>
            </button>
          </section>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <ul className="divide-y divide-stone-200">
              {snapshot.listings.map((item) => (
                <li key={`${item.type}-${item.slug}`} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-display font-bold text-pine-950">{item.name}</p>
                    <p className="text-xs text-muted-600">{item.type} · {item.slug} · {item.categoryTag.sk}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void persistSnapshot({
                        ...snapshot,
                        listings: snapshot.listings.filter((l) => !(l.type === item.type && l.slug === item.slug)),
                      })
                    }
                    aria-label={`Odstrániť ${item.name}`}
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-danger-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* NEWS */}
      {tab === 'news' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-pine-950">Správa aktualít</h2>
            <button
              type="button"
              onClick={() => void triggerNewsSync()}
              disabled={syncing}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-pine-950 px-5 py-2 text-sm font-semibold text-lime-brand hover:bg-olive-800 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Synchronizovať z mytopoddumbierom.sk</span>
            </button>
          </div>

          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  aria-label="Nadpis aktuality v slovenčine"
                  value={newNewsTitleSk}
                  onChange={(e) => setNewNewsTitleSk(e.target.value)}
                  placeholder="Nadpis aktuality (SK)"
                  className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  aria-label="News headline in English"
                  value={newNewsTitleEn}
                  onChange={(e) => setNewNewsTitleEn(e.target.value)}
                  placeholder="Headline (EN, voliteľné)"
                  className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
                />
              </div>
              <textarea
                rows={3}
                aria-label="Text aktuality"
                value={newNewsBodySk}
                onChange={(e) => setNewNewsBodySk(e.target.value)}
                placeholder="Text aktuality"
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  aria-label="URL titulného obrázka aktuality"
                  value={newNewsCoverUrl}
                  onChange={(e) => setNewNewsCoverUrl(e.target.value)}
                  placeholder="/images/hero-myto.webp alebo URL z R2"
                  className="flex-1 rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
                />
                <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-pine-950 hover:bg-stone-100">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{uploading ? 'Nahrávam…' : 'Nahrať foto (R2)'}</span>
                  <input
                    type="file"
                    accept="image/webp,image/jpeg,image/png"
                    className="sr-only"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void uploadMediaFile(f).then((url) => {
                          if (url) setNewNewsCoverUrl(url);
                        });
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => void addNews()}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-lime-brand px-5 py-2 text-sm font-bold text-pine-950 hover:bg-lime-hover"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Publikovať aktualitu</span>
              </button>
            </div>
          </section>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <ul className="divide-y divide-stone-200">
              {snapshot.news.map((post) => (
                <li key={post.slug} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-display font-bold text-pine-950">{post.title.sk}</p>
                    <p className="text-xs text-muted-600">{post.publishedAt} · {post.source}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void persistSnapshot({
                        ...snapshot,
                        news: snapshot.news.filter((n) => n.slug !== post.slug),
                      })
                    }
                    aria-label={`Odstrániť ${post.title.sk}`}
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-danger-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* MEDIA & R2 */}
      {tab === 'media' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="font-display text-lg font-bold text-pine-950">Nahrať súbor do Cloudflare R2 (EU)</h2>
            <p className="mt-1 text-sm text-muted-600">
              Podporované formáty: WebP, JPG, PNG (do 15 MB) a MP4 video (do 80 MB). Po nahraní sa URL automaticky predvyplní nižšie.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-pine-950 px-6 py-2.5 text-sm font-semibold text-lime-brand hover:bg-olive-800">
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{uploading ? 'Nahrávam do R2…' : 'Vybrať súbor pre R2'}</span>
                <input
                  type="file"
                  accept="image/webp,image/jpeg,image/png,video/mp4"
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const isVid = f.type === 'video/mp4';
                      void uploadMediaFile(f).then((url) => {
                        if (url) {
                          setNewMediaType(isVid ? 'video' : 'photo');
                          setNewMediaUrl(url);
                        }
                      });
                    }
                    e.target.value = '';
                  }}
                />
              </label>

              {lastUploadedUrl && (
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-stone-200 bg-stone-100 px-3 py-2 text-xs font-mono text-pine-950">
                  <span className="truncate">{lastUploadedUrl}</span>
                  <button
                    type="button"
                    onClick={() => void copyUploadedUrl()}
                    aria-label="Skopírovať nahranú URL"
                    className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg hover:bg-white"
                  >
                    {copiedUrl ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-4 font-display text-lg font-bold text-pine-950">Pridať položku do Galérie</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <select
                aria-label="Typ média"
                value={newMediaType}
                onChange={(e) => setNewMediaType(e.target.value as MediaItem['type'])}
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              >
                <option value="photo">Fotografia</option>
                <option value="video">Video (MP4)</option>
              </select>
              <input
                type="text"
                aria-label="Názov média v slovenčine"
                value={newMediaTitleSk}
                onChange={(e) => setNewMediaTitleSk(e.target.value)}
                placeholder="Názov (SK)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Media title in English"
                value={newMediaTitleEn}
                onChange={(e) => setNewMediaTitleEn(e.target.value)}
                placeholder="Title (EN)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="URL súboru"
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                placeholder="/api/media/uploads/..."
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm sm:col-span-2"
              />
              {newMediaType === 'video' && (
                <input
                  type="text"
                  aria-label="Poster URL pre video"
                  value={newMediaPosterUrl}
                  onChange={(e) => setNewMediaPosterUrl(e.target.value)}
                  placeholder="Poster URL (/images/events-community.webp)"
                  className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
                />
              )}
              <input
                type="text"
                aria-label="Alt popis v slovenčine"
                value={newMediaAltSk}
                onChange={(e) => setNewMediaAltSk(e.target.value)}
                placeholder="Alt popis (SK)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Alt description in English"
                value={newMediaAltEn}
                onChange={(e) => setNewMediaAltEn(e.target.value)}
                placeholder="Alt description (EN)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => void addMediaItem()}
              className="mt-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-lime-brand px-5 py-2 text-sm font-bold text-pine-950 hover:bg-lime-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Pridať do galérie</span>
            </button>
          </section>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {snapshot.media.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <div className="aspect-[16/9] overflow-hidden bg-stone-100">
                  {item.type === 'photo' ? (
                    <img
                      src={item.url}
                      alt={item.alt.sk}
                      width={480}
                      height={270}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={item.posterUrl || '/images/events-community.webp'}
                      alt={item.alt.sk}
                      width={480}
                      height={270}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex items-start justify-between gap-2 p-4">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-pine-950">{item.title.sk}</p>
                    <p className="mt-0.5 truncate font-mono text-xs text-muted-600">{item.type} · {item.url}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void persistSnapshot({
                        ...snapshot,
                        media: snapshot.media.filter((m) => m.id !== item.id),
                      })
                    }
                    aria-label={`Odstrániť ${item.title.sk}`}
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-danger-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEWSLETTER */}
      {tab === 'newsletter' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-pine-950">Odberatelia newslettera</h2>
              <p className="text-xs text-muted-600">CSV export je priamo kompatibilný s importom do Brevo (EU) a Excelu.</p>
            </div>
            <button
              type="button"
              onClick={exportNewsletterCsv}
              disabled={subscribers.length === 0}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-pine-950 px-5 py-2 text-sm font-semibold text-lime-brand hover:bg-olive-800 disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV (Brevo / Excel)</span>
            </button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
            {subscribers.length === 0 ? (
              <p className="p-6 text-sm text-muted-600">Zatiaľ neboli evidovaní žiadni odberatelia newslettera.</p>
            ) : (
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-100 text-xs uppercase tracking-wide text-muted-600">
                  <tr>
                    <th className="px-4 py-3">E-mail</th>
                    <th className="px-4 py-3">Jazyk</th>
                    <th className="px-4 py-3">Témy</th>
                    <th className="px-4 py-3">Súhlas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {subscribers.map((s) => (
                    <tr key={String(s.id)}>
                      <td className="px-4 py-3 font-medium text-pine-950">{s.email}</td>
                      <td className="px-4 py-3 uppercase">{s.locale}</td>
                      <td className="px-4 py-3 text-muted-600">{s.topics || '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-600">{(s.consentAt || s.createdAt).slice(0, 10)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* WEBCAMS */}
      {tab === 'webcams' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="mb-1 font-display text-lg font-bold text-pine-950">Pridať webkameru</h2>
            <p className="mb-4 text-xs text-muted-600">
              Vhodné na doplnenie obecnej kamery z Mýta pod Ďumbierom alebo ďalšej kamery zo svahu (.m3u8 HLS, tsslive.eu embed alebo externý odkaz).
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                aria-label="Názov kamery v slovenčine"
                value={newCamNameSk}
                onChange={(e) => setNewCamNameSk(e.target.value)}
                placeholder="Názov (SK), napr. Obec Mýto"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="text"
                aria-label="Camera name in English"
                value={newCamNameEn}
                onChange={(e) => setNewCamNameEn(e.target.value)}
                placeholder="Name (EN)"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <input
                type="number"
                aria-label="Nadmorská výška v metroch"
                value={newCamElevation}
                onChange={(e) => setNewCamElevation(e.target.value)}
                placeholder="626"
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <select
                aria-label="Skupina / lokalita kamery"
                value={newCamSide}
                onChange={(e) => setNewCamSide(e.target.value as WebcamSide)}
                className="rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              >
                <option value="myto">Mýto pod Ďumbierom (hlavná)</option>
                <option value="south">Južná strana Chopku</option>
                <option value="summit">Chopok & hrebeň</option>
                <option value="north">Sever Jasná</option>
              </select>
            </div>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                type="url"
                aria-label="URL streamu alebo embedu kamery"
                value={newCamUrl}
                onChange={(e) => setNewCamUrl(e.target.value)}
                placeholder="https://... (.m3u8, embed alebo stránka kamery)"
                className="flex-1 rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => void addWebcam()}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-lime-brand px-5 py-2 text-sm font-bold text-pine-950 hover:bg-lime-hover"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Pridať kameru</span>
              </button>
            </div>
          </section>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <ul className="divide-y divide-stone-200">
              {snapshot.webcams.map((cam) => (
                <li key={cam.slug} className="flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-display font-bold text-pine-950">{cam.name.sk}</p>
                    <p className="font-mono text-xs text-muted-600">{cam.elevationM} m · {cam.side}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      void persistSnapshot({
                        ...snapshot,
                        webcams: snapshot.webcams.map((c) =>
                          c.slug === cam.slug ? { ...c, enabled: !c.enabled } : c,
                        ),
                      })
                    }
                    className={`inline-flex min-h-10 cursor-pointer items-center rounded-full px-4 text-xs font-bold ${
                      cam.enabled ? 'bg-lime-brand text-pine-950' : 'border border-stone-300 text-muted-600'
                    }`}
                  >
                    {cam.enabled ? 'Aktívna' : 'Skrytá'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* SETTINGS & LEGAL OZ */}
      {tab === 'settings' && (
        <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-pine-950">Nastavenia webu a právne údaje OZ</h2>
            <p className="mt-1 text-sm text-muted-600">
              Po registrácii občianskeho združenia na MV SR doplňte tieto údaje — automaticky sa zobrazia v pätičke, v súbore llms-full.txt aj na stránke Ochrana osobných údajov.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-email" className="mb-1 block text-xs font-semibold uppercase text-muted-600">E-mail</label>
              <input
                id="set-email"
                type="email"
                value={snapshot.settings.email}
                onChange={(e) => setSnapshot({ ...snapshot, settings: { ...snapshot.settings, email: e.target.value } })}
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-legal-name" className="mb-1 block text-xs font-semibold uppercase text-muted-600">Názov OZ</label>
              <input
                id="set-legal-name"
                type="text"
                value={snapshot.settings.legalName}
                placeholder="Doplniť po zápise na MV SR"
                onChange={(e) => setSnapshot({ ...snapshot, settings: { ...snapshot.settings, legalName: e.target.value } })}
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-ico" className="mb-1 block text-xs font-semibold uppercase text-muted-600">IČO</label>
              <input
                id="set-ico"
                type="text"
                value={snapshot.settings.legalIco}
                placeholder="Doplniť po pridelení"
                onChange={(e) => setSnapshot({ ...snapshot, settings: { ...snapshot.settings, legalIco: e.target.value } })}
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-reg-no" className="mb-1 block text-xs font-semibold uppercase text-muted-600">Registračné číslo (MV SR)</label>
              <input
                id="set-reg-no"
                type="text"
                value={snapshot.settings.legalRegNo}
                placeholder="Doplniť po zápise do MNO"
                onChange={(e) => setSnapshot({ ...snapshot, settings: { ...snapshot.settings, legalRegNo: e.target.value } })}
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="set-address" className="mb-1 block text-xs font-semibold uppercase text-muted-600">Sídlo OZ</label>
              <input
                id="set-address"
                type="text"
                value={snapshot.settings.legalAddress}
                placeholder="Ulica, PSČ, Mýto pod Ďumbierom"
                onChange={(e) => setSnapshot({ ...snapshot, settings: { ...snapshot.settings, legalAddress: e.target.value } })}
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => void persistSnapshot(snapshot)}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-lime-brand px-6 py-2.5 text-sm font-bold text-pine-950 hover:bg-lime-hover"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
            <span>Uložiť nastavenia</span>
          </button>
        </section>
      )}
    </div>
  );
}
