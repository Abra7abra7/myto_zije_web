import { fetchCmsFromD1, renderLlmsFullMarkdown, type CmsEnv } from './_lib/cms';

/**
 * 1) Serves dynamic `/llms-full.txt` generated straight from live Cloudflare D1 (with static fallback).
 * 2) Serves clean Markdown for AI agents that explicitly request `Accept: text/markdown`.
 * Preserves normal HTML responses for all browsers and standard crawlers.
 */
export const onRequest: PagesFunction<CmsEnv> = async (context) => {
  const { request, env } = context;
  const accept = request.headers.get('accept') || '';
  const url = new URL(request.url);

  if (request.method === 'GET' && url.pathname === '/llms-full.txt' && env.DB) {
    try {
      const snapshot = await fetchCmsFromD1(env.DB, { includeDrafts: false });
      if (snapshot.events.length > 0 || snapshot.listings.length > 0) {
        const markdown = renderLlmsFullMarkdown(snapshot, 'https://mytozije.sk');
        return new Response(markdown, {
          status: 200,
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            'Cache-Control': 'public, max-age=300, s-maxage=600',
            'X-Robots-Tag': 'index, follow',
            'X-LLMs-Source': 'cloudflare-d1',
          },
        });
      }
    } catch {
      // Fall through to static public/llms-full.txt
    }
  }

  if (
    request.method === 'GET' &&
    accept.includes('text/markdown') &&
    url.pathname !== '/llms-full.txt' &&
    !url.pathname.startsWith('/api/') &&
    !url.pathname.startsWith('/admin') &&
    !url.pathname.startsWith('/_next/') &&
    env.ASSETS
  ) {
    const mdPath = url.pathname.startsWith('/en/') || url.pathname === '/en' ? '/en.md' : '/sk.md';
    const mdResponse = await env.ASSETS.fetch(new URL(mdPath, url.origin));
    if (mdResponse.ok) {
      return new Response(mdResponse.body, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          Vary: 'Accept',
        },
      });
    }
  }

  return context.next();
};
