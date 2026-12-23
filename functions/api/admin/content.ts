import {
  fetchCmsFromD1,
  isAdminAuthorized,
  JSON_HEADERS,
  persistCmsToD1,
  type CmsEnv,
  type CmsSnapshot,
} from '../../_lib/cms';

const MAX_BODY_BYTES = 512 * 1024;

export const onRequestGet: PagesFunction<CmsEnv> = async ({ request, env }) => {
  if (!isAdminAuthorized(request, env)) {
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

  const snapshot = await fetchCmsFromD1(env.DB, { includeDrafts: true });
  return new Response(JSON.stringify(snapshot), { status: 200, headers: JSON_HEADERS });
};

export const onRequestPut: PagesFunction<CmsEnv> = async ({ request, env }) => {
  if (!isAdminAuthorized(request, env)) {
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

  const raw = await request.text();
  if (!raw || raw.length > MAX_BODY_BYTES) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid payload size' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  let body: Partial<CmsSnapshot>;
  try {
    body = JSON.parse(raw) as Partial<CmsSnapshot>;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  try {
    await persistCmsToD1(env.DB, body);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Database update failed';
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: JSON_HEADERS,
    });
  }

  const snapshot = await fetchCmsFromD1(env.DB, { includeDrafts: true });
  return new Response(JSON.stringify({ ok: true, snapshot }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};
