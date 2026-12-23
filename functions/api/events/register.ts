interface Env {
  DB?: D1Database;
  BREVO_API_KEY?: string;
  MAIL_FROM?: string;
}

interface RegisterPayload {
  eventSlug?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  note?: string;
  consent?: boolean;
  website?: string;
  lang?: string;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=UTF-8',
  'Cache-Control': 'no-store',
};

const clean = (v = '') => v.replace(/[\r\n\0]+/g, ' ').trim();

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const raw = await request.text();
  if (!raw || raw.length > 16384) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid payload size' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  let data: RegisterPayload;
  try {
    data = JSON.parse(raw) as RegisterPayload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (typeof data.website === 'string' && data.website.trim() !== '') {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  }

  const eventSlug = clean(data.eventSlug).slice(0, 120);
  const firstName = clean(data.firstName).slice(0, 80);
  const lastName = clean(data.lastName).slice(0, 80);
  const email = clean(data.email).slice(0, 160);
  const note = clean(data.note).slice(0, 400);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!eventSlug || firstName.length < 2 || lastName.length < 2 || !validEmail || data.consent !== true) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: data.lang === 'en' ? 'Please verify all required registration fields.' : 'Skontrolujte prosím povinné polia registrácie.',
      }),
      { status: 400, headers: JSON_HEADERS },
    );
  }

  if (!env.DB) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: data.lang === 'en' ? 'Database binding is not configured yet.' : 'Databáza D1 ešte nie je pripojená.',
      }),
      { status: 503, headers: JSON_HEADERS },
    );
  }

  const eventRow = await env.DB.prepare(
    'SELECT id, title_sk, registration_enabled, capacity FROM events WHERE slug = ? LIMIT 1',
  )
    .bind(eventSlug)
    .first<{ id: number; title_sk: string; registration_enabled: number; capacity: number | null }>();

  if (!eventRow || eventRow.registration_enabled !== 1) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: data.lang === 'en' ? 'Registration for this event is closed.' : 'Registrácia na toto podujatie nie je otvorená.',
      }),
      { status: 404, headers: JSON_HEADERS },
    );
  }

  if (eventRow.capacity) {
    const countRow = await env.DB.prepare(
      'SELECT COUNT(*) as total FROM event_registrations WHERE event_id = ?',
    )
      .bind(eventRow.id)
      .first<{ total: number }>();
    if ((countRow?.total ?? 0) >= eventRow.capacity) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: data.lang === 'en' ? 'Event capacity has been reached.' : 'Kapacita podujatia je už naplnená.',
        }),
        { status: 409, headers: JSON_HEADERS },
      );
    }
  }

  const consentAt = new Date().toISOString();
  await env.DB.prepare(
    'INSERT INTO event_registrations (event_id, first_name, last_name, email, note, consent_at) VALUES (?, ?, ?, ?, ?, ?)',
  )
    .bind(eventRow.id, firstName, lastName, email, note || null, consentAt)
    .run();

  if (env.BREVO_API_KEY && env.MAIL_FROM) {
    await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': env.BREVO_API_KEY },
      body: JSON.stringify({
        sender: { name: 'Mýto žije', email: env.MAIL_FROM },
        to: [{ email, name: `${firstName} ${lastName}` }],
        subject:
          data.lang === 'en'
            ? `Registration confirmed: ${eventRow.title_sk}`
            : `Potvrdenie registrácie: ${eventRow.title_sk}`,
        textContent:
          data.lang === 'en'
            ? `Hello ${firstName},\n\nYour registration for ${eventRow.title_sk} is confirmed. We look forward to seeing you in Mýto pod Ďumbierom!\n\nMýto Lives`
            : `Dobrý deň ${firstName},\n\nVaša registrácia na podujatie ${eventRow.title_sk} je potvrdená. Tešíme sa na stretnutie v Mýte pod Ďumbierom!\n\nMýto žije`,
      }),
    }).catch(() => {});
  }

  return new Response(JSON.stringify({ ok: true }), { status: 201, headers: JSON_HEADERS });
};
