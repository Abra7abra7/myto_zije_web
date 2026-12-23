import { isAdminAuthorized, JSON_HEADERS, type CmsEnv } from '../../_lib/cms';

const ALLOWED_TYPES = new Set(['image/webp', 'image/jpeg', 'image/png', 'video/mp4']);
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_VIDEO_BYTES = 80 * 1024 * 1024;
const IMPORT_PREFIXES = ['https://mytozije.sk/data/uploads/', 'https://mytopoddumbierom.sk/'];
const KEY_PATTERN = /^[a-zA-Z0-9/_.-]+$/;

function buildPublicUrl(env: CmsEnv, key: string): string {
  if (env.R2_PUBLIC_BASE_URL && env.R2_PUBLIC_BASE_URL.trim().length > 0) {
    return `${env.R2_PUBLIC_BASE_URL.replace(/\/$/, '')}/${key}`;
  }
  return `/api/media/${key}`;
}

function sanitizeKey(raw: string | undefined, fallbackName: string): string | null {
  if (raw) {
    const trimmed = raw.trim().replace(/^\/+/, '');
    if (!trimmed || trimmed.includes('..') || !KEY_PATTERN.test(trimmed)) return null;
    return trimmed;
  }
  const safeName = fallbackName.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').slice(0, 120) || 'file';
  return `uploads/${Date.now()}-${safeName}`;
}

export const onRequestPost: PagesFunction<CmsEnv> = async ({ request, env }) => {
  if (!isAdminAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: JSON_HEADERS,
    });
  }
  if (!env.MEDIA) {
    return new Response(JSON.stringify({ ok: false, error: 'R2 MEDIA bucket not bound' }), {
      status: 503,
      headers: JSON_HEADERS,
    });
  }

  const reqType = (request.headers.get('content-type') || '').toLowerCase();

  // Mode 1: Allow-listed remote import to R2 (used for migrating legacy mytozije.sk MP4 videos)
  if (reqType.includes('application/json')) {
    let body: { importUrl?: string; key?: string };
    try {
      body = (await request.json()) as { importUrl?: string; key?: string };
    } catch {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON body' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const importUrl = typeof body.importUrl === 'string' ? body.importUrl.trim() : '';
    if (!importUrl || !IMPORT_PREFIXES.some((prefix) => importUrl.startsWith(prefix))) {
      return new Response(JSON.stringify({ ok: false, error: 'Import URL is not allow-listed' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const remoteRes = await fetch(importUrl);
    if (!remoteRes.ok || !remoteRes.body) {
      return new Response(JSON.stringify({ ok: false, error: `Upstream returned HTTP ${remoteRes.status}` }), {
        status: 502,
        headers: JSON_HEADERS,
      });
    }

    const rawMime = (remoteRes.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const inferredMime = importUrl.toLowerCase().endsWith('.mp4') ? 'video/mp4' : rawMime;
    const contentType = ALLOWED_TYPES.has(rawMime) ? rawMime : inferredMime;
    if (!ALLOWED_TYPES.has(contentType)) {
      return new Response(JSON.stringify({ ok: false, error: `Unsupported MIME type: ${rawMime}` }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const maxAllowed = contentType === 'video/mp4' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    const contentLength = Number(remoteRes.headers.get('content-length') || '0');
    if (contentLength > maxAllowed) {
      return new Response(JSON.stringify({ ok: false, error: 'Remote file exceeds maximum allowed size' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    const urlName = importUrl.split('/').pop() || 'imported-media';
    const key = sanitizeKey(body.key, urlName);
    if (!key) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid target R2 key' }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }

    let size = contentLength;
    if (contentLength > 0 && Number.isFinite(contentLength)) {
      const fixed = new FixedLengthStream(contentLength);
      const pipe = remoteRes.body.pipeTo(fixed.writable);
      await Promise.all([
        env.MEDIA.put(key, fixed.readable, { httpMetadata: { contentType } }),
        pipe,
      ]);
    } else {
      const buf = await remoteRes.arrayBuffer();
      if (buf.byteLength > maxAllowed) {
        return new Response(JSON.stringify({ ok: false, error: 'Remote file exceeds maximum allowed size' }), {
          status: 400,
          headers: JSON_HEADERS,
        });
      }
      size = buf.byteLength;
      await env.MEDIA.put(key, buf, { httpMetadata: { contentType } });
    }

    return new Response(
      JSON.stringify({ ok: true, key, url: buildPublicUrl(env, key), contentType, size }),
      { status: 201, headers: JSON_HEADERS },
    );
  }

  // Mode 2: Browser multipart/form-data upload
  const formData = await request.formData();
  const file = formData.get('file');
  if (!file || typeof file === 'string') {
    return new Response(JSON.stringify({ ok: false, error: 'Missing file' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }
  const uploaded = file as File;
  const contentType = uploaded.type.toLowerCase();
  const maxAllowed = contentType === 'video/mp4' ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
  if (!ALLOWED_TYPES.has(contentType) || uploaded.size <= 0 || uploaded.size > maxAllowed) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'Nepodporovaný typ súboru alebo prekročený limit (obrázok max. 15 MB, MP4 video max. 80 MB).',
      }),
      { status: 400, headers: JSON_HEADERS },
    );
  }

  const key = sanitizeKey(undefined, uploaded.name);
  if (!key) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid filename' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  await env.MEDIA.put(key, await uploaded.arrayBuffer(), {
    httpMetadata: { contentType },
  });

  return new Response(
    JSON.stringify({
      ok: true,
      key,
      url: buildPublicUrl(env, key),
      contentType,
      size: uploaded.size,
    }),
    { status: 201, headers: JSON_HEADERS },
  );
};
