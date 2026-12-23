'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldErrors } from 'react-hook-form';
import { z } from 'zod';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { ROUTES } from '@/content/site';
import { appendLocalRegistration } from '@/lib/cms-client';
import type { Locale } from '@/content/types';

const createSchema = (locale: Locale) =>
  z.object({
    firstName: z.string().trim().min(2, locale === 'sk' ? 'Zadajte prosím meno.' : 'Please enter your first name.'),
    lastName: z.string().trim().min(2, locale === 'sk' ? 'Zadajte prosím priezvisko.' : 'Please enter your last name.'),
    email: z.string().trim().email(locale === 'sk' ? 'Zadajte platnú e-mailovú adresu.' : 'Please enter a valid email address.'),
    note: z.string().max(400).optional(),
    consent: z.boolean().refine((v) => v === true, {
      message: locale === 'sk' ? 'Potvrďte prosím súhlas so spracovaním osobných údajov.' : 'Please accept the privacy consent.',
    }),
    website: z.string().optional(),
  });

type FormValues = z.infer<ReturnType<typeof createSchema>>;

interface EventRegistrationFormProps {
  eventSlug: string;
  eventTitle: string;
  locale: Locale;
}

export function EventRegistrationForm({ eventSlug, eventTitle, locale }: EventRegistrationFormProps) {
  const schema = createSchema(locale);
  const [submitState, setSubmitState] = useState<'idle' | 'success' | 'error' | 'local-preview'>('idle');
  const [errorBanner, setErrorBanner] = useState<string>('');
  const [validationList, setValidationList] = useState<string[]>([]);
  const bannerRef = useRef<HTMLDivElement | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', note: '', consent: false, website: '' },
  });

  useEffect(() => {
    if (submitState !== 'idle' && bannerRef.current) {
      bannerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [submitState]);

  const onInvalid = (errs: FieldErrors<FormValues>) => {
    const messages = Object.values(errs)
      .map((item) => item?.message)
      .filter((msg): msg is string => typeof msg === 'string');
    setValidationList(messages);
    const firstKey = Object.keys(errs)[0] as keyof FormValues | undefined;
    if (firstKey) setFocus(firstKey);
  };

  const onSubmit = async (values: FormValues) => {
    setValidationList([]);
    setErrorBanner('');

    const isLocal =
      typeof window !== 'undefined' &&
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

    if (isLocal) {
      appendLocalRegistration({
        eventSlug,
        eventTitle,
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        note: values.note || undefined,
      });
      reset();
      setSubmitState('local-preview');
      return;
    }

    try {
      const endpoint = process.env.NEXT_PUBLIC_EVENT_REGISTER_ENDPOINT || '/api/events/register';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, eventSlug, lang: locale }),
      });
      const text = await res.text();
      if (!res.ok) {
        let msg = locale === 'sk' ? 'Registráciu sa nepodarilo odoslať. Skúste to znova.' : 'Registration failed. Please try again.';
        try {
          const parsed = JSON.parse(text) as { error?: string };
          if (parsed.error) msg = parsed.error;
        } catch {
          // keep fallback
        }
        setErrorBanner(msg);
        setSubmitState('error');
        return;
      }
      reset();
      setSubmitState('success');
    } catch {
      setErrorBanner(
        locale === 'sk'
          ? 'Server je momentálne nedostupný. Napíšte nám na info@mytozije.sk.'
          : 'The server is currently unreachable. Please email info@mytozije.sk.',
      );
      setSubmitState('error');
    }
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 id="registracia-heading" className="font-display text-2xl font-bold text-pine-950">
        {locale === 'sk' ? 'Registrácia na podujatie' : 'Event registration'}
      </h2>
      <p className="mt-1.5 text-sm text-muted-600">
        {locale === 'sk'
          ? 'Rezervujte si miesto online — údaje používame výhradne na organizáciu tejto akcie.'
          : 'Reserve your spot online — your details are used strictly to organise this event.'}
      </p>

      {validationList.length > 0 && (
        <div role="alert" className="mt-4 rounded-xl border border-danger-600/30 bg-danger-50 p-4 text-sm text-danger-600">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {locale === 'sk' ? 'Skontrolujte prosím tieto polia:' : 'Please review the following fields:'}
              </p>
              <ul className="mt-1 list-disc pl-4">
                {validationList.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {(submitState === 'success' || submitState === 'local-preview') && (
        <div
          ref={bannerRef}
          role="status"
          className="mt-4 rounded-xl border border-success-700/30 bg-success-50 p-4 text-sm text-success-700"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                {locale === 'sk' ? 'Ďakujeme, vaša registrácia bola uložená.' : 'Thank you, your registration is saved.'}
              </p>
              {submitState === 'local-preview' && (
                <p className="mt-1 text-xs">
                  {locale === 'sk'
                    ? 'Lokálny náhľad: záznam bol uložený do demo prehľadu v /admin/ (na Cloudflare Pages sa zapisuje priamo do D1 databázy).'
                    : 'Local preview: saved to the demo list in /admin/ (on Cloudflare Pages it writes directly to D1).'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {submitState === 'error' && errorBanner && (
        <div
          ref={bannerRef}
          role="alert"
          className="mt-4 rounded-xl border border-danger-600/30 bg-danger-50 p-4 text-sm text-danger-600"
        >
          {errorBanner}
        </div>
      )}

      <form
        aria-labelledby="registracia-heading"
        onSubmit={handleSubmit(onSubmit, onInvalid)}
        noValidate
        className="mt-5 space-y-4"
      >
        {/* Honeypot */}
        <div aria-hidden="true" className="sr-only-focusable">
          <label htmlFor="reg-hp">Reference</label>
          <input id="reg-hp" type="text" autoComplete="new-password" tabIndex={-1} {...register('website')} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-first" className="mb-1.5 block text-sm font-semibold text-pine-950">
              {locale === 'sk' ? 'Meno' : 'First name'} <span aria-hidden="true" className="text-danger-600">*</span>
            </label>
            <input
              id="reg-first"
              type="text"
              required
              autoComplete="given-name"
              enterKeyHint="next"
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={errors.firstName ? 'reg-first-err' : undefined}
              className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 placeholder:text-muted-600 focus:border-pine-950 focus:bg-white"
              {...register('firstName')}
            />
            {errors.firstName && (
              <p id="reg-first-err" className="mt-1 text-xs font-medium text-danger-600">{errors.firstName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="reg-last" className="mb-1.5 block text-sm font-semibold text-pine-950">
              {locale === 'sk' ? 'Priezvisko' : 'Last name'} <span aria-hidden="true" className="text-danger-600">*</span>
            </label>
            <input
              id="reg-last"
              type="text"
              required
              autoComplete="family-name"
              enterKeyHint="next"
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={errors.lastName ? 'reg-last-err' : undefined}
              className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 placeholder:text-muted-600 focus:border-pine-950 focus:bg-white"
              {...register('lastName')}
            />
            {errors.lastName && (
              <p id="reg-last-err" className="mt-1 text-xs font-medium text-danger-600">{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="reg-email" className="mb-1.5 block text-sm font-semibold text-pine-950">
            {locale === 'sk' ? 'E-mail' : 'Email'} <span aria-hidden="true" className="text-danger-600">*</span>
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            placeholder="meno@priklad.sk"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'reg-email-err' : undefined}
            className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 placeholder:text-muted-600 focus:border-pine-950 focus:bg-white"
            {...register('email')}
          />
          {errors.email && (
            <p id="reg-email-err" className="mt-1 text-xs font-medium text-danger-600">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="reg-note" className="mb-1.5 block text-sm font-semibold text-pine-950">
            {locale === 'sk' ? 'Poznámka / počet osôb (nepovinné)' : 'Note / number of guests (optional)'}
          </label>
          <input
            id="reg-note"
            type="text"
            enterKeyHint="done"
            className="w-full rounded-xl border border-stone-300 bg-snow-50 px-3.5 py-2.5 text-ink-900 placeholder:text-muted-600 focus:border-pine-950 focus:bg-white"
            {...register('note')}
          />
        </div>

        <div className="flex items-start gap-3">
          <input
            id="reg-consent"
            type="checkbox"
            required
            aria-invalid={Boolean(errors.consent)}
            className="mt-1 h-5 w-5 shrink-0 rounded border-stone-300 accent-pine-950"
            {...register('consent')}
          />
          <label htmlFor="reg-consent" className="text-sm leading-snug text-ink-900">
            {locale === 'sk' ? (
              <>
                Súhlasím so spracovaním osobných údajov na účely registrácie podľa{' '}
                <Link href={ROUTES.privacy.sk} className="font-semibold text-olive-800 underline underline-offset-2">
                  Zásad ochrany osobných údajov
                </Link>
                .
              </>
            ) : (
              <>
                I agree to personal data processing for event registration under the{' '}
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
          className="lime-cta inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-lime-brand px-6 py-3 text-sm font-bold text-pine-950 transition-colors hover:bg-lime-hover disabled:opacity-60 sm:w-auto"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{locale === 'sk' ? 'Odoslať registráciu' : 'Submit registration'}</span>
        </button>
      </form>
    </div>
  );
}
