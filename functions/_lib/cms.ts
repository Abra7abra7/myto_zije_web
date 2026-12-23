export interface CmsEnv {
  DB?: D1Database;
  MEDIA?: R2Bucket;
  ASSETS?: Fetcher;
  ADMIN_TOKEN?: string;
  R2_PUBLIC_BASE_URL?: string;
}

export interface LocalizedText {
  sk: string;
  en: string;
}

export type EventStatus = 'published' | 'archived' | 'draft';

export interface EventItem {
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  startAt: string;
  endAt?: string;
  location: LocalizedText;
  lat: number;
  lng: number;
  posterUrl: string;
  registrationEnabled: boolean;
  capacity?: number;
  status: EventStatus;
}

export type ListingType = 'accommodation' | 'gastro' | 'service';

export interface ListingItem {
  type: ListingType;
  slug: string;
  name: string;
  categoryTag: LocalizedText;
  shortDesc: LocalizedText;
  description: LocalizedText;
  phone?: string;
  email?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  openingHours?: LocalizedText;
  coverImageUrl: string;
  lat: number;
  lng: number;
  featured: boolean;
  status: 'published' | 'draft';
  sortOrder: number;
}

export interface NewsItem {
  slug: string;
  source: 'manual' | 'obec_sync';
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  coverImageUrl: string;
  attachmentUrl?: string;
  publishedAt: string;
  status: 'published' | 'draft';
}

export interface MediaItem {
  id: string;
  type: 'photo' | 'video';
  title: LocalizedText;
  eventSlug?: string;
  url: string;
  posterUrl?: string;
  alt: LocalizedText;
  sortOrder: number;
}

export type WebcamSide = 'myto' | 'south' | 'summit' | 'north';

export interface WebcamItem {
  slug: string;
  name: LocalizedText;
  elevationM: number;
  side: WebcamSide;
  streamUrl: string;
  featured: boolean;
  enabled: boolean;
  sortOrder: number;
}

export interface SiteSettings {
  email: string;
  phones: string[];
  instagramUrl: string;
  facebookUrl: string;
  legalName: string;
  legalAddress: string;
  legalIco: string;
  legalRegNo: string;
}

export interface CmsSnapshot {
  events: EventItem[];
  listings: ListingItem[];
  news: NewsItem[];
  media: MediaItem[];
  webcams: WebcamItem[];
  settings: SiteSettings;
}

export const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=UTF-8',
  'Cache-Control': 'no-store',
};

export const DEFAULT_PUBLIC_SETTINGS: SiteSettings = {
  email: 'info@mytozije.sk',
  phones: ['+421 903 035 795', '+421 917 554 499'],
  instagramUrl: 'https://www.instagram.com/mytozije/',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61583698633043',
  legalName: '',
  legalAddress: '',
  legalIco: '',
  legalRegNo: '',
};

export function isAdminAuthorized(request: Request, env: CmsEnv): boolean {
  const accessEmail = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (accessEmail && accessEmail.includes('@')) return true;
  const auth = request.headers.get('Authorization') || '';
  if (env.ADMIN_TOKEN && env.ADMIN_TOKEN.length > 0 && auth === `Bearer ${env.ADMIN_TOKEN}`) {
    return true;
  }
  return false;
}

function asStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen);
}

function asOptionalStr(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim().slice(0, maxLen);
  return trimmed.length > 0 ? trimmed : null;
}

function asNum(val: unknown, fallback: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(n) ? n : fallback;
}

function asSlug(val: unknown): string {
  return asStr(val, 140)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseSettings(rawJson: string | undefined): SiteSettings {
  if (!rawJson) return { ...DEFAULT_PUBLIC_SETTINGS };
  try {
    const parsed = JSON.parse(rawJson) as Partial<SiteSettings>;
    const phones = Array.isArray(parsed.phones)
      ? parsed.phones.filter((p): p is string => typeof p === 'string' && p.trim().length > 0).map((p) => p.trim().slice(0, 40))
      : DEFAULT_PUBLIC_SETTINGS.phones;
    return {
      email: asStr(parsed.email, 160, DEFAULT_PUBLIC_SETTINGS.email) || DEFAULT_PUBLIC_SETTINGS.email,
      phones: phones.length > 0 ? phones : DEFAULT_PUBLIC_SETTINGS.phones,
      instagramUrl: asStr(parsed.instagramUrl, 300, DEFAULT_PUBLIC_SETTINGS.instagramUrl),
      facebookUrl: asStr(parsed.facebookUrl, 300, DEFAULT_PUBLIC_SETTINGS.facebookUrl),
      legalName: asStr(parsed.legalName, 200, ''),
      legalAddress: asStr(parsed.legalAddress, 300, ''),
      legalIco: asStr(parsed.legalIco, 40, ''),
      legalRegNo: asStr(parsed.legalRegNo, 80, ''),
    };
  } catch {
    return { ...DEFAULT_PUBLIC_SETTINGS };
  }
}

export async function fetchCmsFromD1(
  db: D1Database,
  opts: { includeDrafts: boolean },
): Promise<CmsSnapshot> {
  const eventsSql = opts.includeDrafts
    ? 'SELECT * FROM events ORDER BY start_at DESC'
    : "SELECT * FROM events WHERE status != 'draft' ORDER BY start_at DESC";
  const listingsSql = opts.includeDrafts
    ? 'SELECT * FROM listings ORDER BY type, sort_order ASC'
    : "SELECT * FROM listings WHERE status = 'published' ORDER BY sort_order ASC";
  const newsSql = opts.includeDrafts
    ? 'SELECT * FROM news_items ORDER BY published_at DESC LIMIT 60'
    : "SELECT * FROM news_items WHERE status = 'published' ORDER BY published_at DESC LIMIT 30";

  const [eventsRes, listingsRes, newsRes, mediaRes, webcamsRes, settingsRow] = await Promise.all([
    db.prepare(eventsSql).all<Record<string, unknown>>(),
    db.prepare(listingsSql).all<Record<string, unknown>>(),
    db.prepare(newsSql).all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM media_items ORDER BY sort_order ASC, id ASC').all<Record<string, unknown>>(),
    db.prepare('SELECT * FROM webcams ORDER BY sort_order ASC').all<Record<string, unknown>>(),
    db
      .prepare('SELECT value_json FROM site_settings WHERE key = ? LIMIT 1')
      .bind('public_settings')
      .first<{ value_json: string }>(),
  ]);

  const events: EventItem[] = (eventsRes.results ?? []).map((r) => {
    const statusRaw = String(r.status ?? 'published');
    const status: EventStatus =
      statusRaw === 'archived' || statusRaw === 'draft' ? statusRaw : 'published';
    return {
      slug: String(r.slug ?? ''),
      title: { sk: String(r.title_sk ?? ''), en: String(r.title_en ?? r.title_sk ?? '') },
      summary: { sk: String(r.summary_sk ?? ''), en: String(r.summary_en ?? r.summary_sk ?? '') },
      description: { sk: String(r.description_sk ?? ''), en: String(r.description_en ?? r.description_sk ?? '') },
      startAt: String(r.start_at ?? ''),
      endAt: r.end_at ? String(r.end_at) : undefined,
      location: { sk: String(r.location_sk ?? ''), en: String(r.location_en ?? r.location_sk ?? '') },
      lat: asNum(r.lat, 48.8536),
      lng: asNum(r.lng, 19.6331),
      posterUrl: String(r.poster_url || '/images/events-community.webp'),
      registrationEnabled: Number(r.registration_enabled) === 1,
      capacity: r.capacity !== null && r.capacity !== undefined ? Number(r.capacity) : undefined,
      status,
    };
  });

  const listings: ListingItem[] = (listingsRes.results ?? []).map((r) => {
    const typeRaw = String(r.type ?? 'service');
    const type: ListingType =
      typeRaw === 'accommodation' || typeRaw === 'gastro' ? typeRaw : 'service';
    const openingSk = r.opening_hours_sk ? String(r.opening_hours_sk) : '';
    const openingEn = r.opening_hours_en ? String(r.opening_hours_en) : openingSk;
    return {
      type,
      slug: String(r.slug ?? ''),
      name: String(r.name ?? ''),
      categoryTag: { sk: String(r.category_tag_sk ?? ''), en: String(r.category_tag_en ?? r.category_tag_sk ?? '') },
      shortDesc: { sk: String(r.short_desc_sk ?? ''), en: String(r.short_desc_en ?? r.short_desc_sk ?? '') },
      description: { sk: String(r.description_sk ?? ''), en: String(r.description_en ?? r.description_sk ?? '') },
      phone: r.phone ? String(r.phone) : undefined,
      email: r.email ? String(r.email) : undefined,
      website: r.website ? String(r.website) : undefined,
      instagram: r.instagram ? String(r.instagram) : undefined,
      facebook: r.facebook ? String(r.facebook) : undefined,
      openingHours: openingSk ? { sk: openingSk, en: openingEn } : undefined,
      coverImageUrl: String(r.cover_image_url || '/images/accommodation-tatras.webp'),
      lat: asNum(r.lat, 48.8536),
      lng: asNum(r.lng, 19.6331),
      featured: Number(r.featured) === 1,
      status: String(r.status) === 'draft' ? 'draft' : 'published',
      sortOrder: asNum(r.sort_order, 100),
    };
  });

  const news: NewsItem[] = (newsRes.results ?? []).map((r) => ({
    slug: String(r.slug ?? ''),
    source: String(r.source) === 'obec_sync' ? 'obec_sync' : 'manual',
    title: { sk: String(r.title_sk ?? ''), en: String(r.title_en ?? r.title_sk ?? '') },
    excerpt: { sk: String(r.excerpt_sk ?? ''), en: String(r.excerpt_en ?? r.excerpt_sk ?? '') },
    body: { sk: String(r.body_sk ?? ''), en: String(r.body_en ?? r.body_sk ?? '') },
    coverImageUrl: String(r.cover_image_url || '/images/hero-myto.webp'),
    attachmentUrl: r.attachment_url ? String(r.attachment_url) : undefined,
    publishedAt: String(r.published_at ?? ''),
    status: String(r.status) === 'draft' ? 'draft' : 'published',
  }));

  const media: MediaItem[] = (mediaRes.results ?? []).map((r) => ({
    id: `media-${String(r.id ?? '')}`,
    type: String(r.type) === 'video' ? 'video' : 'photo',
    title: { sk: String(r.title_sk ?? ''), en: String(r.title_en ?? r.title_sk ?? '') },
    eventSlug: r.event_slug ? String(r.event_slug) : undefined,
    url: String(r.url ?? ''),
    posterUrl: r.poster_url ? String(r.poster_url) : undefined,
    alt: { sk: String(r.alt_sk ?? ''), en: String(r.alt_en ?? r.alt_sk ?? '') },
    sortOrder: asNum(r.sort_order, 100),
  }));

  const webcams: WebcamItem[] = (webcamsRes.results ?? []).map((r) => {
    const sideRaw = String(r.side ?? 'south');
    const side: WebcamSide =
      sideRaw === 'myto' || sideRaw === 'summit' || sideRaw === 'north' ? sideRaw : 'south';
    return {
      slug: String(r.slug ?? ''),
      name: { sk: String(r.name_sk ?? ''), en: String(r.name_en ?? r.name_sk ?? '') },
      elevationM: asNum(r.elevation_m, 1000),
      side,
      streamUrl: String(r.stream_url ?? ''),
      featured: Number(r.featured) === 1,
      enabled: Number(r.enabled) === 1,
      sortOrder: asNum(r.sort_order, 100),
    };
  });

  return {
    events,
    listings,
    news,
    media,
    webcams,
    settings: parseSettings(settingsRow?.value_json),
  };
}

export async function persistCmsToD1(
  db: D1Database,
  payload: Partial<CmsSnapshot>,
): Promise<void> {
  const stmts: D1PreparedStatement[] = [];

  if (Array.isArray(payload.events)) {
    const keptSlugs: string[] = [];
    for (const ev of payload.events) {
      const slug = asSlug(ev.slug);
      if (!slug) continue;
      const titleSk = asStr(ev.title?.sk, 200);
      if (!titleSk) continue;
      keptSlugs.push(slug);
      const titleEn = asStr(ev.title?.en, 200, titleSk) || titleSk;
      const summarySk = asStr(ev.summary?.sk, 600, titleSk) || titleSk;
      const summaryEn = asStr(ev.summary?.en, 600, summarySk) || summarySk;
      const descSk = asStr(ev.description?.sk, 8000, summarySk) || summarySk;
      const descEn = asStr(ev.description?.en, 8000, descSk) || descSk;
      const startAt = asStr(ev.startAt, 64, new Date().toISOString());
      const endAt = asOptionalStr(ev.endAt, 64);
      const locSk = asOptionalStr(ev.location?.sk, 240);
      const locEn = asOptionalStr(ev.location?.en, 240) ?? locSk;
      const posterUrl = asStr(ev.posterUrl, 500, '/images/events-community.webp') || '/images/events-community.webp';
      const status: EventStatus =
        ev.status === 'archived' || ev.status === 'draft' ? ev.status : 'published';
      const capacity = ev.capacity !== undefined && ev.capacity !== null && Number.isFinite(Number(ev.capacity))
        ? Math.max(1, Math.round(Number(ev.capacity)))
        : null;

      // Upsert preserves existing event IDs so event_registrations FK (ON DELETE CASCADE) is never broken
      stmts.push(
        db
          .prepare(
            `INSERT INTO events (slug, title_sk, title_en, summary_sk, summary_en, description_sk, description_en, start_at, end_at, location_sk, location_en, lat, lng, poster_url, registration_enabled, capacity, status, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
             ON CONFLICT(slug) DO UPDATE SET
               title_sk = excluded.title_sk,
               title_en = excluded.title_en,
               summary_sk = excluded.summary_sk,
               summary_en = excluded.summary_en,
               description_sk = excluded.description_sk,
               description_en = excluded.description_en,
               start_at = excluded.start_at,
               end_at = excluded.end_at,
               location_sk = excluded.location_sk,
               location_en = excluded.location_en,
               lat = excluded.lat,
               lng = excluded.lng,
               poster_url = excluded.poster_url,
               registration_enabled = excluded.registration_enabled,
               capacity = excluded.capacity,
               status = excluded.status,
               updated_at = datetime('now')`,
          )
          .bind(
            slug,
            titleSk,
            titleEn,
            summarySk,
            summaryEn,
            descSk,
            descEn,
            startAt,
            endAt,
            locSk,
            locEn,
            asNum(ev.lat, 48.8536),
            asNum(ev.lng, 19.6331),
            posterUrl,
            ev.registrationEnabled ? 1 : 0,
            capacity,
            status,
          ),
      );
    }
    if (keptSlugs.length === 0) {
      stmts.push(db.prepare('DELETE FROM events'));
    } else {
      const placeholders = keptSlugs.map(() => '?').join(', ');
      stmts.push(db.prepare(`DELETE FROM events WHERE slug NOT IN (${placeholders})`).bind(...keptSlugs));
    }
  }

  if (Array.isArray(payload.listings)) {
    const keptSlugs: string[] = [];
    for (const item of payload.listings) {
      const slug = asSlug(item.slug);
      const name = asStr(item.name, 200);
      if (!slug || !name) continue;
      keptSlugs.push(slug);
      const type: ListingType =
        item.type === 'accommodation' || item.type === 'gastro' ? item.type : 'service';
      const catSk = asOptionalStr(item.categoryTag?.sk, 100);
      const catEn = asOptionalStr(item.categoryTag?.en, 100) ?? catSk;
      const shortSk = asOptionalStr(item.shortDesc?.sk, 600);
      const shortEn = asOptionalStr(item.shortDesc?.en, 600) ?? shortSk;
      const descSk = asOptionalStr(item.description?.sk, 5000) ?? shortSk;
      const descEn = asOptionalStr(item.description?.en, 5000) ?? descSk;
      const openSk = asOptionalStr(item.openingHours?.sk, 300);
      const openEn = asOptionalStr(item.openingHours?.en, 300) ?? openSk;
      const fallbackImg =
        type === 'accommodation'
          ? '/images/accommodation-tatras.webp'
          : type === 'gastro'
            ? '/images/gastro-coffee.webp'
            : '/images/services-ski-bike.webp';

      stmts.push(
        db
          .prepare(
            `INSERT INTO listings (type, slug, name, category_tag_sk, category_tag_en, short_desc_sk, short_desc_en, description_sk, description_en, phone, email, website, instagram, facebook, opening_hours_sk, opening_hours_en, cover_image_url, lat, lng, featured, status, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(slug) DO UPDATE SET
               type = excluded.type,
               name = excluded.name,
               category_tag_sk = excluded.category_tag_sk,
               category_tag_en = excluded.category_tag_en,
               short_desc_sk = excluded.short_desc_sk,
               short_desc_en = excluded.short_desc_en,
               description_sk = excluded.description_sk,
               description_en = excluded.description_en,
               phone = excluded.phone,
               email = excluded.email,
               website = excluded.website,
               instagram = excluded.instagram,
               facebook = excluded.facebook,
               opening_hours_sk = excluded.opening_hours_sk,
               opening_hours_en = excluded.opening_hours_en,
               cover_image_url = excluded.cover_image_url,
               lat = excluded.lat,
               lng = excluded.lng,
               featured = excluded.featured,
               status = excluded.status,
               sort_order = excluded.sort_order`,
          )
          .bind(
            type,
            slug,
            name,
            catSk,
            catEn,
            shortSk,
            shortEn,
            descSk,
            descEn,
            asOptionalStr(item.phone, 160),
            asOptionalStr(item.email, 160),
            asOptionalStr(item.website, 300),
            asOptionalStr(item.instagram, 300),
            asOptionalStr(item.facebook, 300),
            openSk,
            openEn,
            asStr(item.coverImageUrl, 500, fallbackImg) || fallbackImg,
            asNum(item.lat, 48.8536),
            asNum(item.lng, 19.6331),
            item.featured ? 1 : 0,
            item.status === 'draft' ? 'draft' : 'published',
            Math.round(asNum(item.sortOrder, 100)),
          ),
      );
    }
    if (keptSlugs.length === 0) {
      stmts.push(db.prepare('DELETE FROM listings'));
    } else {
      const placeholders = keptSlugs.map(() => '?').join(', ');
      stmts.push(db.prepare(`DELETE FROM listings WHERE slug NOT IN (${placeholders})`).bind(...keptSlugs));
    }
  }

  if (Array.isArray(payload.news)) {
    const keptSlugs: string[] = [];
    for (const post of payload.news) {
      const slug = asSlug(post.slug);
      const titleSk = asStr(post.title?.sk, 240);
      if (!slug || !titleSk) continue;
      keptSlugs.push(slug);
      const titleEn = asOptionalStr(post.title?.en, 240) ?? titleSk;
      const excerptSk = asOptionalStr(post.excerpt?.sk, 600) ?? titleSk.slice(0, 180);
      const excerptEn = asOptionalStr(post.excerpt?.en, 600) ?? excerptSk;
      const bodySk = asStr(post.body?.sk, 12000, excerptSk) || excerptSk;
      const bodyEn = asOptionalStr(post.body?.en, 12000) ?? bodySk;

      stmts.push(
        db
          .prepare(
            `INSERT INTO news_items (slug, source, title_sk, title_en, excerpt_sk, excerpt_en, body_sk, body_en, cover_image_url, attachment_url, published_at, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(slug) DO UPDATE SET
               source = excluded.source,
               title_sk = excluded.title_sk,
               title_en = excluded.title_en,
               excerpt_sk = excluded.excerpt_sk,
               excerpt_en = excluded.excerpt_en,
               body_sk = excluded.body_sk,
               body_en = excluded.body_en,
               cover_image_url = excluded.cover_image_url,
               attachment_url = excluded.attachment_url,
               published_at = excluded.published_at,
               status = excluded.status`,
          )
          .bind(
            slug,
            post.source === 'obec_sync' ? 'obec_sync' : 'manual',
            titleSk,
            titleEn,
            excerptSk,
            excerptEn,
            bodySk,
            bodyEn,
            asStr(post.coverImageUrl, 500, '/images/hero-myto.webp') || '/images/hero-myto.webp',
            asOptionalStr(post.attachmentUrl, 500),
            asStr(post.publishedAt, 32, new Date().toISOString().slice(0, 10)),
            post.status === 'draft' ? 'draft' : 'published',
          ),
      );
    }
    if (keptSlugs.length === 0) {
      stmts.push(db.prepare('DELETE FROM news_items'));
    } else {
      const placeholders = keptSlugs.map(() => '?').join(', ');
      stmts.push(db.prepare(`DELETE FROM news_items WHERE slug NOT IN (${placeholders})`).bind(...keptSlugs));
    }
  }

  if (Array.isArray(payload.media)) {
    stmts.push(db.prepare('DELETE FROM media_items'));
    payload.media.forEach((m, idx) => {
      const url = asStr(m.url, 600);
      const titleSk = asStr(m.title?.sk, 240);
      if (!url || !titleSk) return;
      const type = m.type === 'video' ? 'video' : 'photo';
      const titleEn = asOptionalStr(m.title?.en, 240) ?? titleSk;
      const altSk = asStr(m.alt?.sk, 400, titleSk) || titleSk;
      const altEn = asOptionalStr(m.alt?.en, 400) ?? altSk;
      stmts.push(
        db
          .prepare(
            `INSERT INTO media_items (type, title_sk, title_en, event_slug, url, poster_url, alt_sk, alt_en, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .bind(
            type,
            titleSk,
            titleEn,
            asOptionalStr(m.eventSlug, 140),
            url,
            asOptionalStr(m.posterUrl, 500),
            altSk,
            altEn,
            Math.round(asNum(m.sortOrder, (idx + 1) * 10)),
          ),
      );
    });
  }

  if (Array.isArray(payload.webcams)) {
    const keptSlugs: string[] = [];
    for (const cam of payload.webcams) {
      const slug = asSlug(cam.slug);
      const nameSk = asStr(cam.name?.sk, 160);
      const streamUrl = asStr(cam.streamUrl, 500);
      if (!slug || !nameSk || !streamUrl) continue;
      keptSlugs.push(slug);
      const side: WebcamSide =
        cam.side === 'myto' || cam.side === 'summit' || cam.side === 'north' ? cam.side : 'south';

      stmts.push(
        db
          .prepare(
            `INSERT INTO webcams (slug, name_sk, name_en, elevation_m, side, stream_url, featured, enabled, sort_order)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(slug) DO UPDATE SET
               name_sk = excluded.name_sk,
               name_en = excluded.name_en,
               elevation_m = excluded.elevation_m,
               side = excluded.side,
               stream_url = excluded.stream_url,
               featured = excluded.featured,
               enabled = excluded.enabled,
               sort_order = excluded.sort_order`,
          )
          .bind(
            slug,
            nameSk,
            asStr(cam.name?.en, 160, nameSk) || nameSk,
            Math.round(asNum(cam.elevationM, 1000)),
            side,
            streamUrl,
            cam.featured ? 1 : 0,
            cam.enabled ? 1 : 0,
            Math.round(asNum(cam.sortOrder, 100)),
          ),
      );
    }
    if (keptSlugs.length === 0) {
      stmts.push(db.prepare('DELETE FROM webcams'));
    } else {
      const placeholders = keptSlugs.map(() => '?').join(', ');
      stmts.push(db.prepare(`DELETE FROM webcams WHERE slug NOT IN (${placeholders})`).bind(...keptSlugs));
    }
  }

  if (payload.settings && typeof payload.settings === 'object') {
    const cleanSettings = parseSettings(JSON.stringify(payload.settings));
    stmts.push(
      db
        .prepare(
          "INSERT INTO site_settings (key, value_json, updated_at) VALUES ('public_settings', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')",
        )
        .bind(JSON.stringify(cleanSettings)),
    );
  }

  if (stmts.length > 0) {
    await db.batch(stmts);
  }
}

export function renderLlmsFullMarkdown(snapshot: CmsSnapshot, baseUrl = 'https://mytozije.sk'): string {
  const base = baseUrl.replace(/\/$/, '');
  const updated = new Date().toISOString().slice(0, 10);
  const { settings } = snapshot;

  const lines: string[] = [
    '# Mýto žije — Kompletná znalostná báza pre AI vyhľadávanie a agentov (SK / EN)',
    '',
    `Posledná aktualizácia: ${updated} (dynamicky z Cloudflare D1)`,
    `Doména: ${base}/`,
    'Lokalita: Mýto pod Ďumbierom, okres Brezno, región Horehronie, Nízke Tatry, Slovensko',
    'GPS: 48.8536° N, 19.6331° E | Nadmorská výška: 626 m n. m.',
    `Kontakt: ${settings.email} | ${settings.phones.join(' | ')}`,
    `Instagram: ${settings.instagramUrl}`,
    `Facebook: ${settings.facebookUrl}`,
  ];

  if (settings.legalName) {
    const legalParts = [settings.legalName];
    if (settings.legalAddress) legalParts.push(settings.legalAddress);
    if (settings.legalIco) legalParts.push(`IČO: ${settings.legalIco}`);
    if (settings.legalRegNo) legalParts.push(settings.legalRegNo);
    lines.push(`Prevádzkovateľ: ${legalParts.join(' | ')}`);
  }

  lines.push(
    '',
    '## 1. O portáli Mýto žije',
    'Mýto žije (EN: Mýto Lives) je komunitný, kultúrny a turistický portál obce Mýto pod Ďumbierom na južnej strane Nízkych Tatier. Spája obyvateľov obce, návštevníkov regiónu Horehronie a lokálnych podnikateľov. Na jednom mieste ponúka kalendár podujatí s online registráciou, prehľad ubytovania, kaviarní, reštaurácií, športových a wellness služieb, živé webkamery zo strediska Jasná / Chopok, aktuálnu predpoveď počasia, slovenské meniny a obecné aktuality.',
    '',
    '## 2. Podujatia (Events)',
  );

  for (const ev of snapshot.events) {
    const dateStr = ev.startAt ? ev.startAt.slice(0, 10) : '';
    const regNote = ev.registrationEnabled ? ' · online registrácia otvorená' : '';
    const statusNote = ev.status === 'archived' ? ' [archív]' : '';
    lines.push(
      `- **${ev.title.sk}** (${base}/podujatia/${ev.slug}/ | ${base}/en/events/${ev.slug}/) — ${dateStr}${statusNote}${ev.location.sk ? `, ${ev.location.sk}` : ''}${regNote}. ${ev.summary.sk}`,
    );
  }

  const formatListingSection = (heading: string, type: ListingType, skPrefix: string, enPrefix: string) => {
    lines.push('', heading);
    const items = snapshot.listings.filter((l) => l.type === type);
    items.forEach((item, idx) => {
      const details: string[] = [];
      if (item.shortDesc.sk) details.push(item.shortDesc.sk);
      if (item.openingHours?.sk) details.push(`Otváracie hodiny: ${item.openingHours.sk}.`);
      const contactParts = [item.email, item.phone, item.website].filter(Boolean);
      const contactText = contactParts.length > 0 ? ` Kontakt: ${contactParts.join(' | ')}` : '';
      lines.push(
        `${idx + 1}. **${item.name}** (${base}${skPrefix}${item.slug}/ | ${base}${enPrefix}${item.slug}/) — ${details.join(' ')}${contactText}`,
      );
    });
  };

  formatListingSection('## 3. Ubytovanie (Accommodation)', 'accommodation', '/ubytovanie/', '/en/accommodation/');
  formatListingSection('## 4. Gastro (Dining & Cafés)', 'gastro', '/gastro/', '/en/gastronomy/');
  formatListingSection('## 5. Služby, šport a wellness (Services)', 'service', '/sluzby/', '/en/services/');

  if (snapshot.news.length > 0) {
    lines.push('', '## 6. Najnovšie aktuality (News)');
    for (const post of snapshot.news.slice(0, 15)) {
      lines.push(
        `- **${post.title.sk}** (${post.publishedAt}) — ${post.excerpt.sk} (${base}/aktuality/${post.slug}/)`,
      );
    }
  }

  const enabledCams = snapshot.webcams.filter((c) => c.enabled);
  lines.push('', `## 7. Živé webkamery — Mýto pod Ďumbierom, Jasná a Chopok (${enabledCams.length} kamier)`);
  const renderCamGroup = (label: string, side: WebcamSide) => {
    const group = enabledCams.filter((c) => c.side === side);
    if (group.length === 0) return;
    lines.push('', `${label}:`);
    for (const cam of group) {
      lines.push(`- ${cam.name.sk} – ${cam.elevationM} m n. m.`);
    }
  };
  renderCamGroup('Mýto pod Ďumbierom — obec & MÝTO SKI & BIKE (hlavné)', 'myto');
  renderCamGroup('Južná strana Chopku (najbližšie k Mýtu pod Ďumbierom)', 'south');
  renderCamGroup('Vrchol Chopok & hrebeň', 'summit');
  renderCamGroup('Severná strana Jasnej', 'north');
  lines.push('', `Všetky streamy sú dostupné na ${base}/webkamery/ a ${base}/en/webcams/.`);

  const videos = snapshot.media.filter((m) => m.type === 'video');
  if (videos.length > 0) {
    lines.push('', '## 8. Videá a galéria (Gallery & Videos)');
    for (const vid of videos) {
      const fullUrl = vid.url.startsWith('http') ? vid.url : `${base}${vid.url.startsWith('/') ? '' : '/'}${vid.url}`;
      lines.push(`- **${vid.title.sk}** — ${fullUrl}`);
    }
  }

  lines.push(
    '',
    '## 9. Časté otázky (FAQ)',
    '**Kde sa nachádza Mýto pod Ďumbierom?**',
    'Mýto pod Ďumbierom je horská obec v okrese Brezno (región Horehronie, Banskobystrický kraj) na južnej strane Nízkych Tatier pod najvyšším vrchom Ďumbier (2 043 m n. m.). Leží v nadmorskej výške približne 626 m n. m. pri ceste I/72 na trase Brezno – Banská Bystrica / Liptov cez horský priechod Čertovica.',
    '',
    '**Aké podujatia sa organizujú v Mýte pod Ďumbierom?**',
    'Medzi hlavné komunitné podujatia portálu Mýto žije patria Mýtňanský Oktoberfest pod Ďumbierom (jeseň), Halloweensky pochod s párty na obecnom úrade (október) a Mýtňanská Punčová míľa (zima/advent), dopĺňané obecnými koncertmi a divadelnými predstaveniami.',
    '',
    '**Ktoré webkamery sú najbližšie k Mýtu pod Ďumbierom?**',
    'Najbližšie sú kamery na južnej strane Chopku: Krupová (1 084 m n. m.), Srdiečko (1 210 m n. m.) a Kosodrevina (1 488 m n. m.), dostupné priamo na stránke Webkamery.',
    '',
    '**Ako môžem pridať vlastnú akciu alebo prevádzku na portál Mýto žije?**',
    `Stačí vyplniť formulár na stránke ${base}/kontakt/ a vybrať tému „Tip na akciu“ alebo „Pridanie prevádzky“, prípadne napísať na ${settings.email}.`,
    '',
    '**Je portál Mýto žije dostupný aj v angličtine?**',
    `Áno, kompletná anglická verzia pre zahraničných návštevníkov Nízkych Tatier sa nachádza na ${base}/en/.`,
    '',
    '**Používa portál sledovacie cookies tretích strán?**',
    'Nie. Portál je postavený bez Google Analytics, Meta Pixelu a reklamných cookies tretích strán. Písma sa načítavajú lokálne, mapy a webkamery sa spúšťajú až po kliknutí používateľa (click-to-load).',
    '',
  );

  return lines.join('\n');
}
