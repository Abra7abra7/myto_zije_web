interface Env {
  DB?: D1Database;
  ADMIN_TOKEN?: string;
}

interface WpPost {
  id: number;
  slug: string;
  date: string;
  title?: { rendered?: string };
  excerpt?: { rendered?: string };
  content?: { rendered?: string };
}

function isAuthorized(request: Request, env: Env): boolean {
  const accessEmail = request.headers.get('Cf-Access-Authenticated-User-Email');
  if (accessEmail && accessEmail.includes('@')) return true;
  const auth = request.headers.get('Authorization') || '';
  if (env.ADMIN_TOKEN && auth === `Bearer ${env.ADMIN_TOKEN}`) return true;
  return false;
}

function stripHtml(input = ''): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#8220;|&#8221;|&#8222;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!isAuthorized(request, env)) {
    return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), { status: 401 });
  }
  if (!env.DB) {
    return new Response(JSON.stringify({ ok: false, error: 'D1 not bound' }), { status: 503 });
  }

  const res = await fetch('https://mytopoddumbierom.sk/wp-json/wp/v2/posts?per_page=10', {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    return new Response(JSON.stringify({ ok: false, error: 'Municipal WP API unreachable' }), { status: 502 });
  }

  const posts = (await res.json()) as WpPost[];
  let imported = 0;

  for (const p of posts) {
    const cleanTitle = stripHtml(p.title?.rendered);
    // Skip empty or broken numeric-only titles like "#6933"
    if (!cleanTitle || /^#?\d+$/.test(cleanTitle)) continue;

    const cleanExcerpt = stripHtml(p.excerpt?.rendered).slice(0, 220);
    const cleanBody = stripHtml(p.content?.rendered) || cleanExcerpt || cleanTitle;
    const publishedAt = (p.date || new Date().toISOString()).slice(0, 10);
    const slug = `obec-${p.id}-${p.slug}`.slice(0, 100);

    await env.DB.prepare(
      `INSERT INTO news_items (slug, source, external_id, title_sk, excerpt_sk, body_sk, cover_image_url, published_at, status)
       VALUES (?, 'obec_sync', ?, ?, ?, ?, '/images/hero-myto.webp', ?, 'published')
       ON CONFLICT(slug) DO UPDATE SET title_sk = excluded.title_sk, excerpt_sk = excluded.excerpt_sk, body_sk = excluded.body_sk`,
    )
      .bind(slug, String(p.id), cleanTitle, cleanExcerpt, cleanBody, publishedAt)
      .run();
    imported += 1;
  }

  return new Response(JSON.stringify({ ok: true, imported }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
  });
};
