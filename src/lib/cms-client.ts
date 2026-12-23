'use client';

import { useEffect, useState } from 'react';
import { INITIAL_CMS_SNAPSHOT } from '@/content/seed';
import type { CmsSnapshot, EventRegistrationRecord } from '@/content/types';

export const LOCAL_CMS_KEY = 'myto_zije_local_cms_v1';
export const LOCAL_REG_KEY = 'myto_zije_local_regs_v1';

export function appendLocalRegistration(entry: Omit<EventRegistrationRecord, 'id' | 'createdAt'>): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = JSON.parse(window.localStorage.getItem(LOCAL_REG_KEY) || '[]') as EventRegistrationRecord[];
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `local-${crypto.randomUUID()}`
        : `local-${existing.length + 1}`;
    existing.unshift({
      ...entry,
      id,
      createdAt: new Date().toISOString(),
    });
    window.localStorage.setItem(LOCAL_REG_KEY, JSON.stringify(existing));
  } catch {
    // ignore storage restrictions
  }
}

export function readLocalCmsSnapshot(): CmsSnapshot | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_CMS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CmsSnapshot>;
    return {
      events: Array.isArray(parsed.events) ? parsed.events : INITIAL_CMS_SNAPSHOT.events,
      listings: Array.isArray(parsed.listings) ? parsed.listings : INITIAL_CMS_SNAPSHOT.listings,
      news: Array.isArray(parsed.news) ? parsed.news : INITIAL_CMS_SNAPSHOT.news,
      media: Array.isArray(parsed.media) ? parsed.media : INITIAL_CMS_SNAPSHOT.media,
      webcams: Array.isArray(parsed.webcams) ? parsed.webcams : INITIAL_CMS_SNAPSHOT.webcams,
      settings: parsed.settings ?? INITIAL_CMS_SNAPSHOT.settings,
    };
  } catch {
    return null;
  }
}

export function writeLocalCmsSnapshot(snapshot: CmsSnapshot): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_CMS_KEY, JSON.stringify(snapshot));
  } catch {
    // ignore quota issues
  }
}

export function useLiveCmsSnapshot(): { snapshot: CmsSnapshot; source: 'seed' | 'local' | 'api' } {
  const [state, setState] = useState<{ snapshot: CmsSnapshot; source: 'seed' | 'local' | 'api' }>({
    snapshot: INITIAL_CMS_SNAPSHOT,
    source: 'seed',
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      const endpoint = process.env.NEXT_PUBLIC_CMS_ENDPOINT || '/api/cms/public';
      const isLocal =
        window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

      if (!isLocal) {
        try {
          const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
          if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
            const remote = (await res.json()) as Partial<CmsSnapshot>;
            if (active && Array.isArray(remote.events)) {
              setState({
                snapshot: {
                  events: remote.events,
                  listings: Array.isArray(remote.listings) ? remote.listings : INITIAL_CMS_SNAPSHOT.listings,
                  news: Array.isArray(remote.news) ? remote.news : INITIAL_CMS_SNAPSHOT.news,
                  media: Array.isArray(remote.media) ? remote.media : INITIAL_CMS_SNAPSHOT.media,
                  webcams: Array.isArray(remote.webcams) ? remote.webcams : INITIAL_CMS_SNAPSHOT.webcams,
                  settings: remote.settings ?? INITIAL_CMS_SNAPSHOT.settings,
                },
                source: 'api',
              });
              return;
            }
          }
        } catch {
          // fallback below
        }
      }

      const local = readLocalCmsSnapshot();
      if (active && local) {
        setState({ snapshot: local, source: 'local' });
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
