'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldErrors } from 'react-hook-form';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Loader2, Mail } from 'lucide-react';
import { DEFAULT_SETTINGS, ROUTES } from '@/content/site';
import type { Locale } from '@/content/types';

const createSchema = (locale: Locale) =>
  z.object({
    fullName: z.string().trim().min(2, locale === 'sk' ? 'Zadajte meno a priezvisko.' : 'Please enter your full name.'),
    email: z.string().trim().email(locale === 'sk' ? 'Zadajte platnú e-mailovú adresu.' : 'Please enter a valid email address.'),
    phone: z.string().max(40).optional(),
    topic: z.string().min(1, locale === 'sk' ? 'Vyberte prosím tému správy.' : 'Please select a topic.'),
    message: z.string().trim().min(10, locale === 'sk' ? 'Správa musí mať aspoň 10 znakov.' : 'Message must be at least 10 characters.'),
    consent: z.boolean().refine((v) => v === true, {
      message: locale === 'sk' ? 'Potvrďte prosím súhlas so spracovaním osobných údajov.' : 'Please accept the privacy consent.',
    }),
    website: z.string().optional(),
  });

type ContactValues = z.infer<ReturnType<typeof createSchema>>;

interface ContactFormProps {
  locale: Locale;
}

export function ContactForm({ locale }: ContactFormProps) {
  const schema = createSchema(locale);
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error' | 'local-preview'>('idle');
  const [serverError, setServerError] = useState('');
  const [validationList, setValidationList] = useState<string[]>([]);
  const [mailtoHref, setMailtoHref] = useState('');
  const bannerRef = useRef<HTMLDivElement | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      topic: locale === 'sk' ? 'Tip na akciu' : 'Event tip',
      message: '',
      consent: false,
      website: '',
    },
  });

  useEffect(() => {
    if (submitState !== 'idle' && bannerRef.current) {
      bannerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [submitState]);

  const onInvalid = (errs: FieldErrors<ContactValues>) => {
    const messages = Object.values(errs)
      .map((item) => item?.message)
      .filter((msg): msg is string => typeof msg === 'string');
    setValidationList(messages);
    const firstKey = Object.keys(errs)[0] as keyof ContactValues | undefined;
    if (firstKey) setFocus(firstKey);
  };

  const buildMailto = (values: ContactValues) => {
    const subject = encodeURIComponent(`[Mýto žije] ${values.topic} — ${values.fullName}`);
    const body = encodeURIComponent(
      `${values.message}\n\n---\n${values.fullName}\n${values.email}${values.phone ? `\n${values.phone}` : ''}`,
    );
    return `mailto:${DEFAULT_SETTINGS.email}?subject=${subject}&body=${body}`;
  };

  const onSubmit = async (values: ContactValues) => {
    setValidationList([]);
    setServerError('');
    setMailtoHref(buildMailto(values));

    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    if (isLocal) {
      setSubmitState('local-preview');
      return;
    }

    try {
      const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || '/api/contact';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, lang: locale }),
      });
      const raw = await res.text();
      if (raw.includes('<?php') || res.status === 404 || res.status === 405) {
        setSubmitState('local-preview');
        return;
      }
      if (!res.ok) {
        let msg =
          locale === 'sk'
            ? 'Správu sa nepodarilo odoslať. Využite prosím priamy e-mail.'
            : 'Unable to send message right now. Please use direct email below.';
        try {
          const json = JSON.parse(raw) as { error?: string };
          if (json.error) msg = json.error;
        } catch {
          // keep default
        }
        setServerError(msg);
        setSubmitState('error');
        return;
      }
      reset();
      setSubmitState('success');
    } catch {
      setServerError(
        locale === 'sk'
          ? 'Spojenie so serverom zlyhalo. Správu môžete poslať jedným klikom cez váš e-mail.'
          : 'Could not reach the server. You can send your message with one click via email.',
      );
      setSubmitState('error');
    }
  };

  const topics =
    locale === 'sk'
      ? ['Tip na akciu', 'Pridanie prevádzky', 'Spolupráca a partnerstvo', 'Otázka alebo oprava údaju']
      : ['Event tip', 'Add a local listing', 'Partnership', 'Question or correction'];

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
      <h2 id="contact-form-heading" className="font-display text-2xl font-bold text-pine-950">
        {locale === 'sk' ? 'Napíšte nám' : 'Send us a message'}
      </h2>
      <p className="mt-1.5 text-sm text-muted-600">
        {locale === 'sk'
          ? 'Odpovedáme spravidla do 24 hodín.'
          : 'We typically reply within 24 hours.'}
      </p>

      {validationList.length > 0 && (
        <div role="alert" className="mt-5 rounded-xl border border-danger-600/30 bg-danger-50 p-4 text-sm text-danger-600">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {locale === 'sk' ? 'Skontrolujte prosím povinné polia:' : 'Please check the required fields:'}
              </p>
              <ul className="mt-1 list-disc pl-4">
                {validationList.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {submitState === 'success' && (
        <div ref={bannerRef} role="status" className="mt-5 rounded-xl border border-success-700/30 bg-success-50 p-4 text-sm text-success-700">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p className="font-semibold">
              {locale === 'sk'
                ? 'Ďakujeme! Vaša správa bola úspešne odoslaná.'
                : 'Thank you! Your message has been sent successfully.'}
            </p>
          </div>
        </div>
      )}

      {(submitState === 'local-preview' || submitState === 'error') && (
        <div
          ref={bannerRef}
          role="alert"
          className="mt-5 rounded-xl border border-olive-700/30 bg-stone-100 p-4 text-sm text-ink-900"
        >
          <p className="font-semibold text-pine-950">
            {submitState === 'local-preview'
              ? locale === 'sk'
                ? 'Lokálny náhľad: formulár je pripravený pre Cloudflare Pages Function (/api/contact).'
                : 'Local preview: form is wired for Cloudflare Pages Function (/api/contact).'
              : serverError}
          </p>
          {mailtoHref && (
            <a
              href={mailtoHref}
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-pine-950 px-5 py-2 text-sm font-semibold text-lime-brand hover:bg-olive-800"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>{locale === 'sk' ? 'Odoslať cez e-mailového klienta' : 'Send via email client'}</span>
            </a>
          )}
        </div>
      )}

      <form
        aria-labelledby="contact-form-heading"
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        noValidate
        className="mt-6 space-y-5"
      >
        <div aria-hidden="true" className="sr-only-focusable">
          <label htmlFor="hp-company-ref">Company reference</label>
          <input id="hp-company-ref" type="text" autoComplete="new-password" tabIndex={-1} {...register('website')} />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="mb-1.5 block text-sm font-semibold text-pine-950">
              {locale === 'sk' ? 'Meno a priezvisko' : 'Full name'} <span aria-hidden="true" className="text-danger-600">*</span>
            </label>
            <input
              id="contact-name"
              type="text"
              required
              autoComplete="name"
              enterKeyHint="next"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'contact-name-err' : undefined}
              className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 focus:border-pine-950 focus:bg-white"
              {...register('fullName')}
            />
            {errors.fullName && (
              <p id="contact-name-err" className="mt-1 text-xs font-medium text-danger-600">{errors.fullName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-sm font-semibold text-pine-950">
              {locale === 'sk' ? 'E-mail' : 'Email'} <span aria-hidden="true" className="text-danger-600">*</span>
            </label>
            <input
              id="contact-email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-err' : undefined}
              className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 focus:border-pine-950 focus:bg-white"
              {...register('email')}
            />
            {errors.email && (
              <p id="contact-email-err" className="mt-1 text-xs font-medium text-danger-600">{errors.email.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-phone" className="mb-1.5 block text-sm font-semibold text-pine-950">
              {locale === 'sk' ? 'Telefón (nepovinné)' : 'Phone (optional)'}
            </label>
            <input
              id="contact-phone"
              type="tel"
              autoComplete="tel"
              enterKeyHint="next"
              className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 focus:border-pine-950 focus:bg-white"
              {...register('phone')}
            />
          </div>

          <div>
            <label htmlFor="contact-topic" className="mb-1.5 block text-sm font-semibold text-pine-950">
              {locale === 'sk' ? 'Téma správy' : 'Topic'} <span aria-hidden="true" className="text-danger-600">*</span>
            </label>
            <select
              id="contact-topic"
              required
              className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 focus:border-pine-950 focus:bg-white"
              {...register('topic')}
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-1.5 block text-sm font-semibold text-pine-950">
            {locale === 'sk' ? 'Správa' : 'Message'} <span aria-hidden="true" className="text-danger-600">*</span>
          </label>
          <textarea
            id="contact-message"
            rows={5}
            required
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'contact-message-err' : undefined}
            className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-3 text-ink-900 focus:border-pine-950 focus:bg-white"
            {...register('message')}
          />
          {errors.message && (
            <p id="contact-message-err" className="mt-1 text-xs font-medium text-danger-600">{errors.message.message}</p>
          )}
        </div>

        <div className="flex items-start gap-3">
          <input
            id="contact-consent"
            type="checkbox"
            required
            aria-invalid={Boolean(errors.consent)}
            className="mt-1 h-5 w-5 shrink-0 rounded border-stone-300 accent-pine-950"
            {...register('consent')}
          />
          <label htmlFor="contact-consent" className="text-sm leading-snug text-ink-900">
            {locale === 'sk' ? (
              <>
                Súhlasím so spracovaním osobných údajov na vybavenie mojej správy podľa{' '}
                <Link href={ROUTES.privacy.sk} className="font-semibold text-olive-800 underline underline-offset-2">
                  Zásad ochrany osobných údajov
                </Link>
                .
              </>
            ) : (
              <>
                I agree to the processing of personal data to answer my inquiry under the{' '}
                <Link href={ROUTES.privacy.en} className="font-semibold text-olive-800 underline underline-offset-2">
                  Privacy Policy
                </Link>
                .
              </>
            )}
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="lime-cta inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-lime-brand px-7 py-3 text-sm font-bold text-pine-950 transition-colors hover:bg-lime-hover disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{locale === 'sk' ? 'Odoslať správu' : 'Send message'}</span>
        </button>
      </form>
    </div>
  );
}
