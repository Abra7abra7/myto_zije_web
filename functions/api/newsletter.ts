import { JSON_HEADERS } from '../_lib/cms';

interface NewsletterEnv {
  DB?: D1Database;
  BREVO_API_KEY?: string;
  BREVO_LIST_ID?: string;
  BREVO_DOI_TEMPLATE_ID?: string;
}

interface NewsletterPayload {
  email?: string;
  locale?: string;
  topics?: string[];
  consent?: boolean;
  website?: string;
}

const ALLOWED_TOPICS = new Set(['events', 'snow', 'tips']);

export const onRequestPost: PagesFunction<NewsletterEnv> = async ({ request, env }) => {
  const raw = await request.text();
  if (!raw || raw.length > 4096) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid payload size' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  let data: NewsletterPayload;
  try {
    data = JSON.parse(raw) as NewsletterPayload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  // Honeypot silently accepted without persisting
  if (typeof data.website === 'string' && data.website.trim() !== '') {
    return new Response(JSON.stringify({ ok: true, mode: 'ignored' }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }

  const locale = data.locale === 'en' ? 'en' : 'sk';
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase().slice(0, 160) : '';
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!validEmail || data.consent !== true) {
    return new Response(
      JSON.stringify({
        ok: false,
        error:
          locale === 'en'
            ? 'Please enter a valid email address and confirm GDPR consent.'
            : 'Zadajte platný e-mail a potvrďte súhlas so spracovaním osobných údajov.',
      }),
      { status: 400, headers: JSON_HEADERS },
    );
  }

  const topicsArr = Array.isArray(data.topics)
    ? data.topics.filter((t): t is string => typeof t === 'string' && ALLOWED_TOPICS.has(t))
    : ['events', 'snow', 'tips'];
  const topics = (topicsArr.length > 0 ? topicsArr : ['events']).join(',');
  const consentAt = new Date().toISOString();

  if (env.DB) {
    await env.DB.prepare(
      `INSERT INTO newsletter_subscribers (email, locale, topics, consent_at, status)
       VALUES (?, ?, ?, ?, 'active')
       ON CONFLICT(email) DO UPDATE SET
         locale = excluded.locale,
         topics = excluded.topics,
         consent_at = excluded.consent_at,
         status = 'active'`,
    )
      .bind(email, locale, topics, consentAt)
      .run();
  }

  let mode: 'brevo-doi' | 'brevo' | 'd1-only' = 'd1-only';

  if (env.BREVO_API_KEY) {
    const listId = Number(env.BREVO_LIST_ID || '0');
    const doiTemplateId = Number(env.BREVO_DOI_TEMPLATE_ID || '0');
    const attributes = { LOCALE: locale.toUpperCase(), TOPICS: topics };

    if (listId > 0 && doiTemplateId > 0) {
      const brevoRes = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': env.BREVO_API_KEY,
        },
        body: JSON.stringify({
          email,
          includeListIds: [listId],
          templateId: doiTemplateId,
          redirectionUrl: locale === 'en' ? 'https://mytozije.sk/en/' : 'https://mytozije.sk/',
          attributes,
        }),
      }).catch(() => null);
      if (brevoRes?.ok) {
        mode = 'brevo-doi';
      }
    } else {
      const contactBody: Record<string, unknown> = {
        email,
        updateEnabled: true,
        attributes,
      };
      if (listId > 0) contactBody.listIds = [listId];

      const brevoRes = await fetch('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': env.BREVO_API_KEY,
        },
        body: JSON.stringify(contactBody),
      }).catch(() => null);
      if (brevoRes?.ok) {
        mode = 'brevo';
      }
    }
  }

  return new Response(
    JSON.stringify({
      ok: true,
      mode,
      message:
        mode === 'brevo-doi'
          ? locale === 'en'
            ? 'Almost done! Check your inbox and confirm your subscription.'
            : 'Takmer hotovo! Skontrolujte svoju e-mailovú schránku a potvrďte odber.'
          : locale === 'en'
            ? 'Thank you! You are subscribed to Mýto Lives updates.'
            : 'Ďakujeme! Váš odber noviniek z Mýta pod Ďumbierom bol uložený.',
    }),
    { status: 201, headers: JSON_HEADERS },
  );
};
