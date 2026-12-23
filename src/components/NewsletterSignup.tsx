'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Check, Mail, Send } from 'lucide-react';
import { ROUTES } from '@/content/site';
import type { Locale } from '@/content/types';

export const LOCAL_NEWSLETTER_KEY = 'myto_zije_newsletter_local_v1';

interface LocalSubscriber {
  id: string;
  email: string;
  locale: Locale;
  topics: string;
  consentAt: string;
  status: string;
  createdAt: string;
}

interface NewsletterSignupProps {
  locale: Locale;
}

export function NewsletterSignup({ locale }: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [topics, setTopics] = useState<string[]>(['events', 'snow', 'tips']);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const topicOptions =
    locale === 'sk'
      ? [
          { id: 'events', label: 'Podujatia & akcie' },
          { id: 'snow', label: 'Sneh & lyžovačka' },
          { id: 'tips', label: 'Tipy na víkend' },
        ]
      : [
          { id: 'events', label: 'Events' },
          { id: 'snow', label: 'Snow & ski conditions' },
          { id: 'tips', label: 'Weekend tips' },
        ];

  const toggleTopic = (id: string) => {
    setTopics((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((t) => t !== id) : prev) : [...prev, id],
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFeedback({
        kind: 'error',
        text: locale === 'sk' ? 'Zadajte prosím platnú e-mailovú adresu.' : 'Please enter a valid email address.',
      });
      return;
    }
    if (!consent) {
      setFeedback({
        kind: 'error',
        text:
          locale === 'sk'
            ? 'Pre prihlásenie potvrďte súhlas so spracovaním osobných údajov.'
            : 'Please confirm your GDPR consent to subscribe.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    if (isLocal) {
      try {
        const list = JSON.parse(window.localStorage.getItem(LOCAL_NEWSLETTER_KEY) || '[]') as LocalSubscriber[];
        const now = new Date().toISOString();
        const existingIdx = list.findIndex((item) => item.email === trimmed);
        const entry: LocalSubscriber = {
          id: existingIdx >= 0 ? list[existingIdx].id : `local-${list.length + 1}`,
          email: trimmed,
          locale,
          topics: topics.join(','),
          consentAt: now,
          status: 'active',
          createdAt: now,
        };
        if (existingIdx >= 0) list[existingIdx] = entry;
        else list.unshift(entry);
        window.localStorage.setItem(LOCAL_NEWSLETTER_KEY, JSON.stringify(list));
      } catch {
        // ignore storage errors
      }
      setFeedback({
        kind: 'ok',
        text:
          locale === 'sk'
            ? 'Uložené v lokálnom demo režime. Po nasadení s Brevo EU dostane odberateľ potvrdzovací e-mail (double opt-in).'
            : 'Saved in local demo mode. On production with Brevo EU, subscribers receive a double opt-in email.',
      });
      setEmail('');
      setConsent(false);
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, locale, topics, consent, website: honeypot }),
      });
      const json = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !json.ok) {
        setFeedback({
          kind: 'error',
          text:
            json.error ||
            (locale === 'sk' ? 'Odber sa nepodarilo uložiť. Skúste to znova.' : 'Could not save subscription. Please try again.'),
        });
      } else {
        setFeedback({
          kind: 'ok',
          text:
            json.message ||
            (locale === 'sk'
              ? 'Ďakujeme! Ste prihlásení na odber noviniek z Mýta pod Ďumbierom.'
              : 'Thank you! You are now subscribed to Mýto Lives updates.'),
        });
        setEmail('');
        setConsent(false);
      }
    } catch {
      setFeedback({
        kind: 'error',
        text: locale === 'sk' ? 'Chyba spojenia. Skúste to prosím neskôr.' : 'Network error. Please try again later.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby={`newsletter-heading-${locale}`}
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="rounded-3xl border border-stone-200 bg-stone-100 p-6 sm:p-8 lg:p-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-olive-800">
              <Mail className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              <span>{locale === 'sk' ? 'Spravodajca z Horehronia' : 'Low Tatras Dispatch'}</span>
            </p>
            <h2
              id={`newsletter-heading-${locale}`}
              className="mt-3 text-h2-fluid font-display font-extrabold text-pine-950"
            >
              {locale === 'sk'
                ? 'Novinky z Mýta, sneh a pozvánky na akcie'
                : 'Village events, snow updates & local tips'}
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted-600 sm:text-base">
              {locale === 'sk'
                ? 'Raz až dvakrát mesačne vám pošleme prehľad podujatí, podmienok na svahu MÝTO SKI & BIKE a tipy na výlety pod Ďumbierom. Žiadny spam — odhlásenie jedným kliknutím.'
                : 'Once or twice a month we send upcoming events, MÝTO SKI & BIKE slope updates and curated Horehronie trip ideas. Zero spam, unsubscribe in one click.'}
            </p>

            <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={locale === 'sk' ? 'Témy newslettera' : 'Newsletter topics'}>
              {topicOptions.map((opt) => {
                const active = topics.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTopic(opt.id)}
                    className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-pine-950 text-lime-brand'
                        : 'border border-stone-300 bg-white text-ink-900 hover:bg-stone-200/60'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 lg:col-span-6">
            {/* Honeypot */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor={`nl-website-${locale}`}>Website</label>
              <input
                id={`nl-website-${locale}`}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor={`nl-email-${locale}`} className="sr-only">
                {locale === 'sk' ? 'Vaša e-mailová adresa' : 'Your email address'}
              </label>
              <input
                id={`nl-email-${locale}`}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={locale === 'sk' ? 'vas@email.sk' : 'you@example.com'}
                className="min-h-12 flex-1 rounded-full border border-stone-300 bg-white px-5 text-base text-ink-900 placeholder:text-muted-600 focus:border-olive-800 focus:outline-none focus:ring-2 focus:ring-lime-brand/60"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-lime-brand px-6 py-3 text-sm font-bold text-pine-950 transition-colors hover:bg-lime-hover disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? (locale === 'sk' ? 'Odosielam…' : 'Sending…') : locale === 'sk' ? 'Odoberať' : 'Subscribe'}</span>
              </button>
            </div>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted-600">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-stone-300 accent-pine-950"
              />
              <span>
                {locale === 'sk' ? (
                  <>
                    Súhlasím so zasielaním newslettera cez službu Brevo (EÚ) a so spracovaním e-mailu podľa{' '}
                    <Link href={ROUTES.privacy.sk} className="font-semibold text-pine-950 underline underline-offset-2">
                      Zásad ochrany osobných údajov
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    I agree to receive newsletter emails via Brevo (EU) and to processing under the{' '}
                    <Link href={ROUTES.privacy.en} className="font-semibold text-pine-950 underline underline-offset-2">
                      Privacy Policy
                    </Link>
                    .
                  </>
                )}
              </span>
            </label>

            {feedback && (
              <div
                role={feedback.kind === 'error' ? 'alert' : 'status'}
                className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                  feedback.kind === 'error'
                    ? 'border-danger-600/30 bg-red-50 text-danger-600'
                    : 'border-olive-800/30 bg-white text-pine-950'
                }`}
              >
                {feedback.text}
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
