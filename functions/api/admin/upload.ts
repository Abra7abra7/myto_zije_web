interface Env {
  MEDIA?: R2Bucket;
  ADMIN_TOKEN?: string;
  R2_PUBLIC_BASE_URL?: string;
}

const ALLOWED_TYPES = new Set(['image/webp', 'image/jpeg', 'image/png', 'video/mp4']);
const MAX_BYTES = 15 * 1024 * 1024;

function isAuthorized(request: Request, env: Env): boolean {
  const accessEmail = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (accessEmail && accessEmail.includes('@')) return true;
  const auth = request.headers.get('Authorization') || '';
  if (env.ADMIN_TOKEN && auth === `Bearer ${env.ADMIN_TOKEN}`) return true;
  return false;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    });
  }
  if (!env.MEDIA) {
    return new Response(JSON.stringify({ ok: false, error: 'R2 MEDIA bucket not bound' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    });
  }

  const formData = await request.formData();
  const file = formData.get('file');
  if (!file || typeof file === 'string') {
    return new Response(JSON.stringify({ ok: false, error: 'Missing file' }), { status: 400 });
  }
  const uploaded = file as File;
  if (!ALLOWED_TYPES.has(uploaded.type) || uploaded.size > MAX_BYTES) {
    return new Response(JSON.stringify({ ok: false, error: 'Unsupported MIME type or file too large' }), {
      status: 400,
    });
  }

  const safeName = uploaded.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
  const key = `uploads/${Date.now()}-${safeName}`;
  await env.MEDIA.put(key, await uploaded.arrayBuffer(), {
    httpMetadata: { contentType: uploaded.type },
  });

  const baseUrl = (env.R2_PUBLIC_BASE_URL || 'https://media.mytozije.sk').replace(/\/$/, '');
  return new Response(JSON.stringify({ ok: true, key, url: `${baseUrl}/${key}` }), {
    status: 201,
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
  });
};
