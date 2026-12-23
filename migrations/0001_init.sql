-- Cloudflare D1 Schema for Mýto žije CMS
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title_sk TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_sk TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  description_sk TEXT NOT NULL,
  description_en TEXT NOT NULL,
  start_at TEXT NOT NULL,
  end_at TEXT,
  location_sk TEXT,
  location_en TEXT,
  lat REAL,
  lng REAL,
  poster_url TEXT,
  registration_enabled INTEGER NOT NULL DEFAULT 0,
  capacity INTEGER,
  status TEXT NOT NULL DEFAULT 'published',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS event_registrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  note TEXT,
  consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS listings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category_tag_sk TEXT,
  category_tag_en TEXT,
  short_desc_sk TEXT,
  short_desc_en TEXT,
  description_sk TEXT,
  description_en TEXT,
  phone TEXT,
  email TEXT,
  website TEXT,
  instagram TEXT,
  facebook TEXT,
  opening_hours_sk TEXT,
  opening_hours_en TEXT,
  cover_image_url TEXT,
  lat REAL,
  lng REAL,
  featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  sort_order INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS news_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  external_id TEXT,
  title_sk TEXT NOT NULL,
  title_en TEXT,
  excerpt_sk TEXT,
  excerpt_en TEXT,
  body_sk TEXT NOT NULL,
  body_en TEXT,
  cover_image_url TEXT,
  attachment_url TEXT,
  published_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published'
);

CREATE TABLE IF NOT EXISTS media_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  title_sk TEXT NOT NULL,
  title_en TEXT,
  event_slug TEXT,
  url TEXT NOT NULL,
  poster_url TEXT,
  alt_sk TEXT NOT NULL,
  alt_en TEXT,
  sort_order INTEGER NOT NULL DEFAULT 100,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS webcams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_sk TEXT NOT NULL,
  name_en TEXT NOT NULL,
  elevation_m INTEGER NOT NULL,
  side TEXT NOT NULL,
  stream_url TEXT NOT NULL,
  featured INTEGER NOT NULL DEFAULT 0,
  enabled INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  locale TEXT NOT NULL DEFAULT 'sk',
  topics TEXT,
  consent_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_events_status_start ON events(status, start_at);
CREATE INDEX IF NOT EXISTS idx_listings_type_status ON listings(type, status, sort_order);
CREATE INDEX IF NOT EXISTS idx_news_status_published ON news_items(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_registrations_event ON event_registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_newsletter_status ON newsletter_subscribers(status);
