const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=UTF-8',
  'Cache-Control': 'public, max-age=1800, s-maxage=1800',
};

export const onRequestGet: PagesFunction = async () => {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=48.8536&longitude=19.6331&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=Europe%2FBratislava&forecast_days=3';

  const res = await fetch(url, { cf: { cacheTtl: 1800, cacheEverything: true } });
  if (!res.ok) {
    return new Response(JSON.stringify({ ok: false, error: 'Weather API unavailable' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'Cache-Control': 'no-store' },
    });
  }

  const data = (await res.json()) as {
    daily?: {
      time?: string[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      weather_code?: number[];
    };
  };

  const maxes = data.daily?.temperature_2m_max ?? [];
  const mins = data.daily?.temperature_2m_min ?? [];
  const codes = data.daily?.weather_code ?? [];
  const days = [0, 1, 2].map((i) => ({
    date: data.daily?.time?.[i] ?? '',
    max: Math.round(maxes[i] ?? 0),
    min: Math.round(mins[i] ?? 0),
    code: codes[i] ?? 2,
  }));

  return new Response(JSON.stringify({ ok: true, days }), { status: 200, headers: JSON_HEADERS });
};
