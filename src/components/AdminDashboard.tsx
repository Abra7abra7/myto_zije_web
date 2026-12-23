'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Newspaper,
  Plus,
  RefreshCw,
  Settings,
  Store,
  Trash2,
  Users,
  Video,
} from 'lucide-react';
import { INITIAL_CMS_SNAPSHOT } from '@/content/seed';
import { LOCAL_REG_KEY, readLocalCmsSnapshot, writeLocalCmsSnapshot } from '@/lib/cms-client';
import { csvEscape } from '@/lib/format';
import type { CmsSnapshot, EventItem, EventRegistrationRecord, ListingItem, NewsItem } from '@/content/types';

type Tab = 'events' | 'registrations' | 'listings' | 'news' | 'webcams' | 'settings';

export function AdminDashboard() {
  const [tab, setTab] = useState<Tab>('events');
  const [snapshot, setSnapshot] = useState<CmsSnapshot>(INITIAL_CMS_SNAPSHOT);
  const [registrations, setRegistrations] = useState<EventRegistrationRecord[]>([]);
  const [mode, setMode] = useState<'local-demo' | 'cloudflare-d1'>('local-demo');
  const [notice, setNotice] = useState<string>('');
  const [syncing, setSyncing] = useState(false);

  // Quick add event state
  const [newEventTitleSk, setNewEventTitleSk] = useState('');
  const [newEventTitleEn, setNewEventTitleEn] = useState('');
  const [newEventDate, setNewEventDate] = useState('2027-01-23T15:00');
  const [newEventLocation, setNewEventLocation] = useState('Mýto pod Ďumbierom');

  // Quick add news state
  const [newNewsTitleSk, setNewNewsTitleSk] = useState('');
  const [newNewsBodySk, setNewNewsBodySk] = useState('');

  // Quick add listing state
  const [newListingType, setNewListingType] = useState<ListingItem['type']>('accommodation');
  const [newListingName, setNewListingName] = useState('');
  const [newListingDesc, setNewListingDesc] = useState('');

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
        // ignore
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

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const persistSnapshot = async (next: CmsSnapshot) => {
    setSnapshot(next);
    writeLocalCmsSnapshot(next);
    if (mode === 'cloudflare-d1') {
      try {
        await fetch('/api/admin/content', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(next),
        });
      } catch {
        flash('Nepodarilo sa uložiť do Cloudflare D1 — zmeny sú dočasne uložené lokálne.');
        return;
      }
    }
    flash('Zmeny boli uložené.');
  };

  const addEvent = async () => {
    if (!newEventTitleSk.trim()) return;
    const slug = newEventTitleSk
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const ev: EventItem = {
      slug: `${slug || 'podujatie'}-${Date.now().toString().slice(-4)}`,
      title: { sk: newEventTitleSk.trim(), en: newEventTitleEn.trim() || newEventTitleSk.trim() },
      summary: { sk: newEventLocation, en: newEventLocation },
      description: { sk: newEventTitleSk.trim(), en: newEventTitleEn.trim() || newEventTitleSk.trim() },
      startAt: new Date(newEventDate).toISOString(),
      location: { sk: newEventLocation, en: newEventLocation },
      lat: 48.8536,
      lng: 19.6331,
      posterUrl: '/images/events-community.webp',
      registrationEnabled: true,
      status: 'published',
    };
    await persistSnapshot({ ...snapshot, events: [ev, ...snapshot.events] });
    setNewEventTitleSk('');
    setNewEventTitleEn('');
  };

  const addNews = async () => {
    if (!newNewsTitleSk.trim()) return;
    const slug = newNewsTitleSk
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const post: NewsItem = {
      slug: `${slug || 'aktualita'}-${Date.now().toString().slice(-4)}`,
      source: 'manual',
      title: { sk: newNewsTitleSk.trim(), en: newNewsTitleSk.trim() },
      excerpt: { sk: newNewsBodySk.slice(0, 140), en: newNewsBodySk.slice(0, 140) },
      body: { sk: newNewsBodySk.trim() || newNewsTitleSk.trim(), en: newNewsBodySk.trim() || newNewsTitleSk.trim() },
      coverImageUrl: '/images/hero-myto.webp',
      publishedAt: new Date().toISOString().slice(0, 10),
      status: 'published',
    };
    await persistSnapshot({ ...snapshot, news: [post, ...snapshot.news] });
    setNewNewsTitleSk('');
    setNewNewsBodySk('');
  };

  const addListing = async () => {
    if (!newListingName.trim()) return;
    const slug = newListingName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const item: ListingItem = {
      type: newListingType,
      slug: slug || `listing-${Date.now()}`,
      name: newListingName.trim(),
      categoryTag: {
        sk: newListingType === 'accommodation' ? 'Ubytovanie' : newListingType === 'gastro' ? 'Gastro' : 'Služby',
        en: newListingType === 'accommodation' ? 'Stay' : newListingType === 'gastro' ? 'Dining' : 'Service',
      },
      shortDesc: { sk: newListingDesc.trim(), en: newListingDesc.trim() },
      description: { sk: newListingDesc.trim(), en: newListingDesc.trim() },
      coverImageUrl:
        newListingType === 'accommodation'
          ? '/images/accommodation-tatras.webp'
          : newListingType === 'gastro'
            ? '/images/gastro-coffee.webp'
            : '/images/services-ski-bike.webp',
      lat: 48.8536,
      lng: 19.6331,
      featured: false,
      status: 'published',
      sortOrder: 90,
    };
    await persistSnapshot({ ...snapshot, listings: [...snapshot.listings, item] });
    setNewListingName('');
    setNewListingDesc('');
  };

  const triggerNewsSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/news-sync', { method: 'POST' });
      if (res.ok) {
        flash('Synchronizácia aktualít z mytopoddumbierom.sk prebehla úspešne.');
      } else {
        flash('Endpoint /api/news-sync je aktívny po nasadení na Cloudflare Pages (v lokálnom náhľade nie je spustený backend).');
      }
    } catch {
      flash('Endpoint /api/news-sync je aktívny po nasadení na Cloudflare Pages.');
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

  const navTabs: Array<{ id: Tab; label: string; icon: React.ReactNode }> = [
    { id: 'events', label: 'Podujatia', icon: <CalendarDays className="h-4 w-4" aria-hidden="true" /> },
    { id: 'registrations', label: `Registrácie (${registrations.length})`, icon: <Users className="h-4 w-4" aria-hidden="true" /> },
    { id: 'listings', label: 'Prevádzky', icon: <Store className="h-4 w-4" aria-hidden="true" /> },
    { id: 'news', label: 'Aktuality', icon: <Newspaper className="h-4 w-4" aria-hidden="true" /> },
    { id: 'webcams', label: 'Webkamery', icon: <Video className="h-4 w-4" aria-hidden="true" /> },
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
              {mode === 'cloudflare-d1' ? 'Cloudflare D1 + R2 (produkcia)' : 'Lokálny demo náhľad (localStorage)'}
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
        <div role="status" className="mb-6 rounded-xl border border-success-700/30 bg-success-50 px-4 py-3 text-sm font-medium text-success-700">
          {notice}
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
                  <div className="flex items-center gap-2">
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
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-danger-600 hover:bg-danger-50"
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
                    <p className="text-xs text-muted-600">{item.type} · {item.categoryTag.sk}</p>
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
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-danger-600 hover:bg-danger-50"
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
              <input
                type="text"
                aria-label="Nadpis aktuality"
                value={newNewsTitleSk}
                onChange={(e) => setNewNewsTitleSk(e.target.value)}
                placeholder="Nadpis aktuality (SK)"
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                aria-label="Text aktuality"
                value={newNewsBodySk}
                onChange={(e) => setNewNewsBodySk(e.target.value)}
                placeholder="Text aktuality"
                className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3 py-2 text-sm"
              />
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
                    className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-danger-600 hover:bg-danger-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* WEBCAMS */}
      {tab === 'webcams' && (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <ul className="divide-y divide-stone-200">
            {snapshot.webcams.map((cam) => (
              <li key={cam.slug} className="flex items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-display font-bold text-pine-950">{cam.name.sk}</p>
                  <p className="text-xs font-mono text-muted-600">{cam.elevationM} m · {cam.side}</p>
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
      )}

      {/* SETTINGS & LEGAL OZ */}
      {tab === 'settings' && (
        <section className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6">
          <div>
            <h2 className="font-display text-xl font-bold text-pine-950">Nastavenia webu a právne údaje OZ</h2>
            <p className="mt-1 text-sm text-muted-600">
              Po registrácii občianskeho združenia na MV SR doplňte tieto údaje — automaticky sa zobrazia v pätičke a na stránke Ochrana osobných údajov.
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
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            <span>Uložiť nastavenia</span>
          </button>
        </section>
      )}
    </div>
  );
}
