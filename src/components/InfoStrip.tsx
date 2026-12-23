'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Cloud, CloudRain, CloudSnow, Sun, Video } from 'lucide-react';
import { LOCATION_COORDS, ROUTES, UI_COPY } from '@/content/site';
import { formatFullToday, weatherLabelFromCode } from '@/lib/format';
import { getSlovakNameDay } from '@/lib/namedays';
import type { Locale } from '@/content/types';

interface ForecastDay {
  max: number;
  min: number;
  code: number;
}

interface InfoStripProps {
  locale: Locale;
}

function WeatherIcon({ code }: { code: number }) {
  if (code === 0) return <Sun className="h-5 w-5 shrink-0 text-olive-800" strokeWidth={1.8} aria-hidden="true" />;
  if (code >= 71 && code <= 86) return <CloudSnow className="h-5 w-5 shrink-0 text-olive-800" strokeWidth={1.8} aria-hidden="true" />;
  if (code >= 51 && code <= 67) return <CloudRain className="h-5 w-5 shrink-0 text-olive-800" strokeWidth={1.8} aria-hidden="true" />;
  return <Cloud className="h-5 w-5 shrink-0 text-olive-800" strokeWidth={1.8} aria-hidden="true" />;
}

export function InfoStrip({ locale }: InfoStripProps) {
  const copy = UI_COPY[locale];
  const [forecast, setForecast] = useState<ForecastDay[] | null>(null);
  const [todayLabel, setTodayLabel] = useState('');
  const [nameDay, setNameDay] = useState('');

  useEffect(() => {
    let active = true;
    const dateTimer = window.setTimeout(() => {
      if (!active) return;
      const now = new Date();
      setTodayLabel(formatFullToday(now, locale));
      setNameDay(getSlovakNameDay(now));
    }, 0);

    const fetchWeather = async () => {
      const endpoint = process.env.NEXT_PUBLIC_WEATHER_ENDPOINT || '/api/weather';
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      const directUrl = `https://api.open-meteo.com/v1/forecast?latitude=${LOCATION_COORDS.lat}&longitude=${LOCATION_COORDS.lng}&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Europe%2FBratislava&forecast_days=3`;

      try {
        const res = await fetch(isLocal ? directUrl : endpoint);
        if (!res.ok) throw new Error('bad status');
        const data = (await res.json()) as {
          days?: ForecastDay[];
          daily?: {
            temperature_2m_max?: number[];
            temperature_2m_min?: number[];
            weather_code?: number[];
          };
        };

        if (Array.isArray(data.days) && data.days.length >= 3) {
          if (active) setForecast(data.days.slice(0, 3));
          return;
        }
        const maxes = data.daily?.temperature_2m_max ?? [];
        const mins = data.daily?.temperature_2m_min ?? [];
        const codes = data.daily?.weather_code ?? [];
        if (maxes.length >= 3 && active) {
          setForecast(
            [0, 1, 2].map((i) => ({
              max: Math.round(maxes[i] ?? 0),
              min: Math.round(mins[i] ?? 0),
              code: codes[i] ?? 2,
            })),
          );
        }
      } catch {
        // leave graceful fallback text
      }
    };

    void fetchWeather();
    return () => {
      active = false;
      window.clearTimeout(dateTimer);
    };
  }, [locale]);

  const labels = [copy.weatherToday, copy.weatherTomorrow, copy.weatherAfter];

  return (
    <section
      aria-label={locale === 'sk' ? 'Počasie, dátum, meniny a webkamery' : 'Weather, date, name day and webcams'}
      className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:-mt-10 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-lg shadow-pine-950/5 sm:p-5 lg:grid-cols-12 lg:items-center">
        {/* Weather 3-day */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:col-span-6">
          {labels.map((label, i) => {
            const day = forecast?.[i];
            return (
              <div key={label} className="flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-2.5">
                {day ? <WeatherIcon code={day.code} /> : <Cloud className="h-5 w-5 shrink-0 text-stone-300" aria-hidden="true" />}
                <div className="min-w-0 leading-tight">
                  <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-muted-600">
                    {label}
                  </p>
                  <p className="font-mono text-sm font-semibold text-pine-950">
                    {day ? `${day.max}° / ${day.min}°` : '— / —'}
                  </p>
                  {day && (
                    <p className="hidden truncate text-[11px] text-muted-600 sm:block">
                      {weatherLabelFromCode(day.code, locale)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Date + Name Day */}
        <div className="flex items-center gap-3 border-t border-stone-200 pt-3 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-olive-800">
            <CalendarDays className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-snug">
            <p className="truncate text-sm font-semibold capitalize text-pine-950">
              {todayLabel || 'Mýto pod Ďumbierom'}
            </p>
            <p className="truncate text-xs text-muted-600">
              {nameDay ? `${copy.nameDayPrefix} ${nameDay}` : `${LOCATION_COORDS.elevationM} m n. m.`}
            </p>
          </div>
        </div>

        {/* Webcams shortcut */}
        <div className="lg:col-span-2 lg:flex lg:justify-end">
          <Link
            href={ROUTES.webcams[locale]}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-pine-950 px-4 py-2 text-sm font-semibold text-lime-brand transition-colors hover:bg-olive-800 lg:w-auto lg:whitespace-nowrap"
          >
            <Video className="h-4 w-4 shrink-0" strokeWidth={1.9} aria-hidden="true" />
            <span>{copy.liveCamsBadge}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
