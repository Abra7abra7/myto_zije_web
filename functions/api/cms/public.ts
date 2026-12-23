interface Env {
  DB?: D1Database;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=UTF-8',
  'Cache-Control': 'public, max-age=60, s-maxage=120',
};

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' },
    });
  }

  const [eventsRes, listingsRes, newsRes, webcamsRes, settingsRes] = await Promise.all([
    env.DB.prepare("SELECT * FROM events WHERE status != 'draft' ORDER BY start_at DESC").all(),
    env.DB.prepare("SELECT * FROM listings WHERE status = 'published' ORDER BY sort_order ASC").all(),
    env.DB.prepare("SELECT * FROM news_items WHERE status = 'published' ORDER BY published_at DESC LIMIT 30").all(),
    env.DB.prepare('SELECT * FROM webcams ORDER BY sort_order ASC').all(),
    env.DB.prepare('SELECT value_json FROM site_settings WHERE key = ? LIMIT 1').bind('public_settings').first<{ value_json: string }>(),
  ]);

  const payload = {
    events: (eventsRes.results ?? []).map((r: Record<string, unknown>) => ({
      slug: r.slug,
      title: { sk: r.title_sk, en: r.title_en },
      summary: { sk: r.summary_sk, en: r.summary_en },
      description: { sk: r.description_sk, en: r.description_en },
      startAt: r.start_at,
      endAt: r.end_at || undefined,
      location: { sk: r.location_sk || '', en: r.location_en || '' },
      lat: Number(r.lat ?? 48.8536),
      lng: Number(r.lng ?? 19.6331),
      posterUrl: r.poster_url || '/images/events-community.webp',
      registrationEnabled: Number(r.registration_enabled) === 1,
      capacity: r.capacity ? Number(r.capacity) : undefined,
      status: r.status,
    })),
    listings: (listingsRes.results ?? []).map((r: Record<string, unknown>) => ({
      type: r.type,
      slug: r.slug,
      name: r.name,
      categoryTag: { sk: r.category_tag_sk || '', en: r.category_tag_en || '' },
      shortDesc: { sk: r.short_desc_sk || '', en: r.short_desc_en || '' },
      description: { sk: r.description_sk || '', en: r.description_en || '' },
      phone: r.phone || undefined,
      email: r.email || undefined,
      website: r.website || undefined,
      instagram: r.instagram || undefined,
      facebook: r.facebook || undefined,
      openingHours: r.opening_hours_sk ? { sk: r.opening_hours_sk, en: r.opening_hours_en || r.opening_hours_sk } : undefined,
      coverImageUrl: r.cover_image_url || '/images/accommodation-tatras.webp',
      lat: Number(r.lat ?? 48.8536),
      lng: Number(r.lng ?? 19.6331),
      featured: Number(r.featured) === 1,
      status: r.status,
      sortOrder: Number(r.sort_order ?? 100),
    })),
    news: (newsRes.results ?? []).map((r: Record<string, unknown>) => ({
      slug: r.slug,
      source: r.source,
      title: { sk: r.title_sk, en: r.title_en || r.title_sk },
      excerpt: { sk: r.excerpt_sk || '', en: r.excerpt_en || r.excerpt_sk || '' },
      body: { sk: r.body_sk, en: r.body_en || r.body_sk },
      coverImageUrl: r.cover_image_url || '/images/hero-myto.webp',
      attachmentUrl: r.attachment_url || undefined,
      publishedAt: r.published_at,
      status: r.status,
    })),
    webcams: (webcamsRes.results ?? []).map((r: Record<string, unknown>) => ({
      slug: r.slug,
      name: { sk: r.name_sk, en: r.name_en },
      elevationM: Number(r.elevation_m),
      side: r.side,
      streamUrl: r.stream_url,
      featured: Number(r.featured) === 1,
      enabled: Number(r.enabled) === 1,
      sortOrder: Number(r.sort_order ?? 100),
    })),
    settings: settingsRes?.value_json ? JSON.parse(settingsRes.value_json) : undefined,
  };

  return new Response(JSON.stringify(payload), { status: 200, headers: JSON_HEADERS });
};
