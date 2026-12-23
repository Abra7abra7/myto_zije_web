'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqItem, Locale } from '@/content/types';

interface FaqSectionProps {
  items: FaqItem[];
  locale: Locale;
  heading: string;
  subheading: string;
}

export function FaqSection({ items, locale, heading, subheading }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20" aria-labelledby="faq-heading">
      <div className="mb-10 text-center">
        <h2 id="faq-heading" className="text-h2-fluid font-display font-bold text-pine-950">
          {heading}
        </h2>
        <p className="mt-3 text-base text-muted-600">{subheading}</p>
      </div>

      <div className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          const panelId = `faq-panel-${idx}`;
          const buttonId = `faq-trigger-${idx}`;
          return (
            <div key={buttonId}>
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-bold text-pine-950 transition-colors hover:bg-stone-100/70 sm:px-6 sm:text-lg"
                >
                  <span>{item.question[locale]}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-olive-800 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="px-5 pb-5 pt-0 text-sm leading-relaxed text-ink-900 sm:px-6 sm:text-base"
              >
                {item.answer[locale]}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
