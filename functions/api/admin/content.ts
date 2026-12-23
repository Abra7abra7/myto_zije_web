interface Env {
  DB?: D1Database;
  ADMIN_TOKEN?: string;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=UTF-8',
  'Cache-Control': 'no-store',
};

function isAuthorized(request: Request, env: Env): boolean {
  const accessEmail = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (accessEmail && accessEmail.includes('@')) return true;
  const auth = request.headers.get('Authorization') || '';
  if (env.ADMIN_TOKEN && auth === `Bearer ${env.ADMIN_TOKEN}`) return true;
  return false;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  const [eventsRes, listingsRes, newsRes, webcamsRes, settingsRow] = await Promise.all([
    env.DB.prepare('SELECT * FROM events ORDER BY start_at DESC').all(),
    env.DB.prepare('SELECT * FROM listings ORDER BY type, sort_order ASC').all(),
    env.DB.prepare('SELECT * FROM news_items ORDER BY published_at DESC').all(),
    env.DB.prepare('SELECT * FROM webcams ORDER BY sort_order ASC').all(),
    env.DB.prepare('SELECT value_json FROM site_settings WHERE key = ? LIMIT 1').bind('public_settings').first<{ value_json: string }>(),
  ]);

  return new Response(
    JSON.stringify({
      events: eventsRes.results ?? [],
      listings: listingsRes.results ?? [],
      news: newsRes.results ?? [],
      webcams: webcamsRes.results ?? [],
      settings: settingsRow?.value_json ? JSON.parse(settingsRow.value_json) : undefined,
    }),
    { status: 200, headers: JSON_HEADERS },
  );
};

export const onRequestPut: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  const body = (await request.json()) as { settings?: Record<string, unknown> };
  if (body.settings) {
    await env.DB.prepare(
      "INSERT INTO site_settings (key, value_json, updated_at) VALUES ('public_settings', ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = datetime('now')",
    )
      .bind(JSON.stringify(body.settings))
      .run();
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
};
