interface Env {
  DB?: D1Database;
  ADMIN_TOKEN?: string;
}

function isAuthorized(request: Request, env: Env): boolean {
  const accessEmail = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (accessEmail && accessEmail.includes('@')) return true;
  const auth = request.headers.get('Authorization') || '';
  if (env.ADMIN_TOKEN && auth === `Bearer ${env.ADMIN_TOKEN}`) return true;
  return false;
}

const csvCell = (val: unknown) => {
  const s = String(val ?? '');
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' },
    });
  }
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' },
    });
  }

  const rows = await env.DB.prepare(
    `SELECT r.id, e.slug as eventSlug, e.title_sk as eventTitle, r.first_name as firstName,
            r.last_name as lastName, r.email, r.note, r.created_at as createdAt
     FROM event_registrations r
     JOIN events e ON e.id = r.event_id
     ORDER BY r.created_at DESC`,
  ).all<Record<string, unknown>>();

  const url = new URL(request.url);
  if (url.searchParams.get('format') === 'csv') {
    const header = ['Podujatie', 'Meno', 'Priezvisko', 'E-mail', 'Poznámka', 'Dátum'];
    const lines = (rows.results ?? []).map((r) =>
      [csvCell(r.eventTitle), csvCell(r.firstName), csvCell(r.lastName), csvCell(r.email), csvCell(r.note), csvCell(r.createdAt)].join(';'),
    );
    return new Response('\uFEFF' + [header.join(';'), ...lines].join('\n'), {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="myto-zije-registracie.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response(JSON.stringify({ ok: true, items: rows.results ?? [] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' },
  });
};
