-- Migration 0004: Primary Mýto SKI & BIKE webcams + GDPR newsletter subscribers table

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  locale TEXT NOT NULL DEFAULT 'sk',
  topics TEXT,
  consent_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_newsletter_status ON newsletter_subscribers(status);

INSERT OR IGNORE INTO webcams (slug, name_sk, name_en, elevation_m, side, stream_url, featured, enabled, sort_order) VALUES
  ('myto-ski-horna-stanica', 'MÝTO SKI & BIKE — Horná stanica lanovky', 'MÝTO SKI & BIKE — Upper Lift Station', 898, 'myto', 'https://app.tsslive.eu/embed/969bb551-9f3d-4719-8c66-5a5a6773db78', 1, 1, 1),
  ('myto-ski-svah-dolna', 'MÝTO SKI & BIKE — Zjazdovka / Dolná stanica', 'MÝTO SKI & BIKE — Ski Slope / Base Station', 598, 'myto', 'https://www.kopeczabavy.sk/sk/live-kamera', 1, 1, 2);
