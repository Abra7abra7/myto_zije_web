interface Env {
  BREVO_API_KEY?: string;
  MAIL_TO?: string;
  MAIL_FROM?: string;
}

interface ContactPayload {
  fullName?: string;
  email?: string;
  phone?: string;
  topic?: string;
  message?: string;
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
  if (!raw || raw.length > 32768) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid payload size' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  let data: ContactPayload;
  try {
    data = JSON.parse(raw) as ContactPayload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (typeof data.website === 'string' && data.website.trim() !== '') {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  }

  const fullName = clean(data.fullName).slice(0, 120);
  const email = clean(data.email).slice(0, 160);
  const phone = clean(data.phone).slice(0, 40);
  const topic = clean(data.topic).slice(0, 100);
  const message = (data.message ?? '').trim().slice(0, 4000);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (fullName.length < 2 || !validEmail || !topic || message.length < 10 || data.consent !== true) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: data.lang === 'en' ? 'Please verify all required fields.' : 'Skontrolujte prosím povinné polia.',
      }),
      { status: 400, headers: JSON_HEADERS },
    );
  }

  if (!env.BREVO_API_KEY || !env.MAIL_FROM || !env.MAIL_TO) {
    return new Response(
      JSON.stringify({
        ok: false,
        error:
          data.lang === 'en'
            ? 'Email relay is not configured yet. Please email info@mytozije.sk.'
            : 'E-mailový server ešte nie je nakonfigurovaný. Napíšte na info@mytozije.sk.',
      }),
      { status: 503, headers: JSON_HEADERS },
    );
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-key': env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: 'Mýto žije web', email: env.MAIL_FROM },
      to: [{ email: env.MAIL_TO }],
      replyTo: { email, name: fullName },
      subject: `[Mýto žije] ${topic} — ${fullName}`,
      textContent: `Meno: ${fullName}\nE-mail: ${email}\nTelefón: ${phone || '—'}\nTéma: ${topic}\n\n${message}`,
    }),
  });

  if (!res.ok) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Failed to dispatch message. Please email info@mytozije.sk.' }),
      { status: 502, headers: JSON_HEADERS },
    );
  }

  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
};

export const onRequestGet: PagesFunction = async () =>
  new Response(JSON.stringify({ ok: false, error: 'Method Not Allowed' }), {
    status: 405,
    headers: JSON_HEADERS,
  });
