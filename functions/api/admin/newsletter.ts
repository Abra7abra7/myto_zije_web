import { isAdminAuthorized, JSON_HEADERS, type CmsEnv } from '../../_lib/cms';

const csvCell = (val: unknown) => {
  const s = String(val ?? '');
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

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

  const rows = await env.DB.prepare(
    `SELECT id, email, locale, topics, consent_at AS consentAt, status, created_at AS createdAt
     FROM newsletter_subscribers
     ORDER BY created_at DESC`,
  ).all<Record<string, unknown>>();

  const url = new URL(request.url);
  if (url.searchParams.get('format') === 'csv') {
    const header = ['EMAIL', 'LOCALE', 'TOPICS', 'CONSENT_AT', 'STATUS', 'CREATED_AT'];
    const lines = (rows.results ?? []).map((r) =>
      [
        csvCell(r.email),
        csvCell(r.locale),
        csvCell(r.topics),
        csvCell(r.consentAt),
        csvCell(r.status),
        csvCell(r.createdAt),
      ].join(';'),
    );
    return new Response('\uFEFF' + [header.join(';'), ...lines].join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="myto-zije-newsletter.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response(JSON.stringify({ ok: true, items: rows.results ?? [] }), {
    status: 200,
    headers: JSON_HEADERS,
  });
};
