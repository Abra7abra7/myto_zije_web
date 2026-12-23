'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { ROUTES } from '@/content/site';
import { formatEventDate } from '@/lib/format';
import type { EventItem, Locale } from '@/content/types';

interface EventsCalendarProps {
  events: EventItem[];
  locale: Locale;
}

const WEEKDAYS_SK = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];
const WEEKDAYS_EN = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function EventsCalendar({ events, locale }: EventsCalendarProps) {
  const [cursor, setCursor] = useState<{ year: number; month: number }>({ year: 2026, month: 11 });
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const monthLabel = useMemo(() => {
    const d = new Date(cursor.year, cursor.month, 1);
    return new Intl.DateTimeFormat(locale === 'sk' ? 'sk-SK' : 'en-GB', {
      month: 'long',
      year: 'numeric',
    }).format(d);
  }, [cursor, locale]);

  const eventsByDay = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const ev of events) {
      const start = new Date(ev.startAt);
      const end = ev.endAt ? new Date(ev.endAt) : start;
      if (Number.isNaN(start.getTime())) continue;
      const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
      const endDay = Number.isNaN(end.getTime())
        ? startDay
        : new Date(end.getFullYear(), end.getMonth(), end.getDate());

      const cur = new Date(startDay);
      let guard = 0;
      while (cur <= endDay && guard < 31) {
        const key = toDateKey(cur);
        const list = map.get(key) ?? [];
        list.push(ev);
        map.set(key, list);
        cur.setDate(cur.getDate() + 1);
        guard += 1;
      }
    }
    return map;
  }, [events]);

  const gridCells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const mondayOffset = (first.getDay() + 6) % 7;
    const cells: Array<{ day: number | null; key: string | null }> = [];
    for (let i = 0; i < mondayOffset; i += 1) {
      cells.push({ day: null, key: null });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, key });
    }
    return cells;
  }, [cursor]);

  const goPrev = () => {
    setSelectedKey(null);
    setCursor((c) => (c.month === 0 ? { year: c.year - 1, month: 11 } : { year: c.year, month: c.month - 1 }));
  };

  const goNext = () => {
    setSelectedKey(null);
    setCursor((c) => (c.month === 11 ? { year: c.year + 1, month: 0 } : { year: c.year, month: c.month + 1 }));
  };

  const selectedEvents = selectedKey ? eventsByDay.get(selectedKey) ?? [] : [];
  const weekdays = locale === 'sk' ? WEEKDAYS_SK : WEEKDAYS_EN;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5 shrink-0 text-olive-800" strokeWidth={1.8} aria-hidden="true" />
          <h3 aria-live="polite" className="font-display text-lg font-bold capitalize text-pine-950 sm:text-xl">
            {monthLabel}
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label={locale === 'sk' ? 'Predchádzajúci mesiac' : 'Previous month'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-stone-200 text-pine-950 transition-colors hover:bg-stone-100"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={locale === 'sk' ? 'Nasledujúci mesiac' : 'Next month'}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-stone-200 text-pine-950 transition-colors hover:bg-stone-100"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-muted-600">
        {weekdays.map((wd) => (
          <div key={wd} className="py-1.5">
            {wd}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {gridCells.map((cell, idx) => {
          if (!cell.day || !cell.key) {
            return <div key={`empty-${idx}`} className="aspect-square" />;
          }
          const dayEvents = eventsByDay.get(cell.key) ?? [];
          const hasEvent = dayEvents.length > 0;
          const isSelected = selectedKey === cell.key;
          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => setSelectedKey(isSelected ? null : cell.key)}
              aria-pressed={isSelected}
              aria-label={
                hasEvent
                  ? `${cell.day}. ${monthLabel} — ${dayEvents.map((e) => e.title[locale]).join(', ')}`
                  : `${cell.day}. ${monthLabel}`
              }
              className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl text-sm font-medium transition-colors ${
                isSelected
                  ? 'bg-pine-950 text-lime-brand ring-2 ring-lime-brand'
                  : hasEvent
                    ? 'bg-lime-brand/40 font-bold text-pine-950 hover:bg-lime-brand/70'
                    : 'text-ink-900 hover:bg-stone-100'
              }`}
            >
              <span>{cell.day}</span>
              {hasEvent && (
                <span
                  aria-hidden="true"
                  className={`mt-0.5 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-lime-brand' : 'bg-olive-800'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {selectedKey && (
        <div className="mt-4 rounded-xl border border-stone-200 bg-stone-100 p-3.5 text-sm">
          {selectedEvents.length > 0 ? (
            <ul className="space-y-2">
              {selectedEvents.map((ev) => (
                <li key={ev.slug} className="flex flex-col gap-0.5">
                  <Link
                    href={`${ROUTES.events[locale]}${ev.slug}/`}
                    className="font-display font-bold text-pine-950 underline decoration-lime-brand decoration-2 underline-offset-4 hover:text-olive-800"
                  >
                    {ev.title[locale]}
                  </Link>
                  <span className="text-xs text-muted-600">
                    {formatEventDate(ev.startAt, locale)} · {ev.location[locale]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-600">
              {locale === 'sk' ? 'V tento deň nie sú naplánované žiadne akcie.' : 'No events scheduled on this day.'}
            </p>
          )}
        </div>
      )}

      <p className="mt-4 text-xs text-muted-600">
        {locale === 'sk'
          ? 'Tip: zvýraznené dni obsahujú podujatie. Kliknite pre detail.'
          : 'Tip: highlighted dates have scheduled events. Tap to preview.'}
      </p>
    </div>
  );
}
