interface Env {
  ASSETS: Fetcher;
}

/**
 * Serves clean Markdown for AI agents that explicitly request `Accept: text/markdown`.
 * Preserves normal HTML responses for all browsers and standard crawlers.
 */
export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const accept = request.headers.get('accept') || '';
  const url = new URL(request.url);

  if (
    request.method === 'GET' &&
    accept.includes('text/markdown') &&
    !url.pathname.startsWith('/api/') &&
    !url.pathname.startsWith('/admin') &&
    !url.pathname.startsWith('/_next/')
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
