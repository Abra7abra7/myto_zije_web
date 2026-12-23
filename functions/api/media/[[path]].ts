import type { CmsEnv } from '../../_lib/cms';

const CACHE_CONTROL = 'public, max-age=31536000, immutable';
const KEY_PATTERN = /^[a-zA-Z0-9/_.-]+$/;

function resolveKey(rawParam: string | string[] | undefined): string | null {
  const joined = Array.isArray(rawParam) ? rawParam.join('/') : (rawParam ?? '');
  if (!joined || joined.startsWith('/') || joined.includes('..') || !KEY_PATTERN.test(joined)) {
    return null;
  }
  return joined;
}

function guessContentType(key: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith('.mp4')) return 'video/mp4';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  return 'application/octet-stream';
}

export const onRequestHead: PagesFunction<CmsEnv> = async ({ params, env }) => {
  if (!env.MEDIA) {
    return new Response(null, { status: 503 });
  }
  const key = resolveKey(params.path);
  if (!key) {
    return new Response(null, { status: 400 });
  }

  const head = await env.MEDIA.head(key);
  if (!head) {
    return new Response(null, { status: 404 });
  }

  const headers = new Headers();
  head.writeHttpMetadata(headers);
  if (!headers.get('content-type')) {
    headers.set('content-type', guessContentType(key));
  }
  headers.set('etag', head.httpEtag);
  headers.set('content-length', String(head.size));
  headers.set('accept-ranges', 'bytes');
  headers.set('cache-control', CACHE_CONTROL);
  headers.set('x-content-type-options', 'nosniff');

  return new Response(null, { status: 200, headers });
};

export const onRequestGet: PagesFunction<CmsEnv> = async ({ request, params, env }) => {
  if (!env.MEDIA) {
    return new Response(JSON.stringify({ ok: false, error: 'R2 MEDIA bucket not bound' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    });
  }
  const key = resolveKey(params.path);
  if (!key) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid media key' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    });
  }

  const rangeHeader = request.headers.get('range');
  if (rangeHeader) {
    const object = await env.MEDIA.get(key, { range: request.headers });
    if (!object) {
      return new Response('Not Found', { status: 404 });
    }

    const size = object.size;
    let start = 0;
    let length = size;

    if (object.range) {
      if ('suffix' in object.range && typeof object.range.suffix === 'number') {
        length = Math.min(size, Math.max(0, object.range.suffix));
        start = size - length;
      } else if ('offset' in object.range) {
        start = Math.max(0, object.range.offset ?? 0);
        const maxLen = Math.max(0, size - start);
        length =
          typeof object.range.length === 'number'
            ? Math.min(maxLen, Math.max(0, object.range.length))
            : maxLen;
      }
    }

    if (start >= size || length <= 0) {
      return new Response(null, {
        status: 416,
        headers: {
          'Content-Range': `bytes */${size}`,
          'Accept-Ranges': 'bytes',
        },
      });
    }

    const end = start + length - 1;
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    if (!headers.get('content-type')) {
      headers.set('content-type', guessContentType(key));
    }
    headers.set('etag', object.httpEtag);
    headers.set('content-range', `bytes ${start}-${end}/${size}`);
    headers.set('content-length', String(length));
    headers.set('accept-ranges', 'bytes');
    headers.set('cache-control', CACHE_CONTROL);
    headers.set('x-content-type-options', 'nosniff');

    return new Response(object.body, { status: 206, headers });
  }

  const object = await env.MEDIA.get(key);
  if (!object) {
    return new Response('Not Found', { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  if (!headers.get('content-type')) {
    headers.set('content-type', guessContentType(key));
  }
  headers.set('etag', object.httpEtag);
  headers.set('content-length', String(object.size));
  headers.set('accept-ranges', 'bytes');
  headers.set('cache-control', CACHE_CONTROL);
  headers.set('x-content-type-options', 'nosniff');

  return new Response(object.body, { status: 200, headers });
};
