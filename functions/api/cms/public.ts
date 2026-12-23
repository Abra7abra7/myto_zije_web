import { fetchCmsFromD1, type CmsEnv } from '../../_lib/cms';

export const onRequestGet: PagesFunction<CmsEnv> = async ({ env }) => {
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' },
    });
  }

  const payload = await fetchCmsFromD1(env.DB, { includeDrafts: false });

  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
      'Cache-Control': 'public, max-age=60, s-maxage=120',
    },
  });
};
