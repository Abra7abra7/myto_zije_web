# AGENTS.md — Mýto žije (`mytozije.sk`)

> **Hard rule:** Keep this file under **20 KB** (Antigravity rule cap: 24,000 bytes).

## 0. Mandatory Auto-Update Rule
After **every** change to application code, content, routes, design tokens, assets, dependencies, Cloudflare Functions, D1 schema, SEO/GEO files, or deployment config, update the relevant section of `AGENTS.md` and append a dated entry (`YYYY-MM-DD — summary`) to Section 8 (Changelog) before finishing the turn. This rule is mirrored in `.agents/rules/keep-agents-md-updated.md` (`trigger: always_on`).

## 1. Client Identity & Public Contacts
- **Project:** Mýto žije — Community, Events, Travel & Local Services Portal for Mýto pod Ďumbierom (Low Tatras / Horehronie, Slovakia).
- **Target Domain:** `https://mytozije.sk`
- **Google Drive Workspace:** `https://drive.google.com/drive/folders/1J2iJws7UrsjFafkDqyWz1rlZ3SuA3IHb` (`Mýto žije – Web Projekt`)
- **Public Contacts (confirmed):**
  - E-mail: `info@mytozije.sk`
  - Phone: `+421 903 035 795`, `+421 917 554 499`
  - Instagram: `https://www.instagram.com/mytozije/` (`@mytozije`)
  - Facebook: `https://www.facebook.com/profile.php?id=61583698633043`
  - Location: Mýto pod Ďumbierom, okres Brezno, Banská Bystrica Region, Slovakia (`48.8536, 19.6331`, `626 m n. m.`)
- **Legal Operator:** Civic Association (*občianske združenie*, OZ) — **in preparation**. Never invent or publish a fake IČO, address, or MV SR registration number.

> **Internal Due Diligence (DO NOT PUBLISH IN PUBLIC HTML OR SOURCE):**
> As of 2026-12-23, OZ Mýto žije is not yet formally registered in the Slovak MV SR Register of Non-Governmental Non-Profit Organizations (MNO). Before enabling live public collection of personal data in production (contact form & event registrations), the client must register the OZ, obtain an official IČO and registered seat, and enter them via `/admin` → Settings (and update footer + `/ochrana-osobnych-udajov/` + `/en/privacy-policy/`).

## 2. Scope & Preserved Features
- **Bilingual:** Slovak (`SK`, default at `/`) and English (`EN`, prefix `/en/`).
- **All preserved features (client-confirmed):**
  1. Events (`Podujatia` / `Events`) with upcoming/archive filter, interactive monthly calendar, detail pages, click-to-load OpenStreetMap, and online registration.
  2. Accommodation (`Ubytovanie` / `Accommodation`) — 4 initial partner listings (Villa Ďumbierka, Penzión Liezky, Penzión Encián, Penzión ROJAS).
  3. Gastronomy (`Gastro` / `Gastronomy`) — 4 initial listings (Mýto Kaviarnička, LaPier + Fjällräven concept store, Espresso Markíza Mýto, Penzión Rojas – Reštaurácia).
  4. Services (`Služby` / `Services`) — 4 initial listings (MÝTO SKI & BIKE, Leitner Sport, Pivné kúpele Babkovci, Salón Tatiana).
  5. Live Webcams (`Webkamery` / `Webcams`) — **19 cameras** led by primary MÝTO SKI & BIKE slope cameras (`side: 'myto'`, `tsslive.eu` click-to-load iframe + official `kopeczabavy.sk` feed) + 17 HLS `.m3u8` streams (`stream.profi-net.sk/tmr/...`) with side filter (*Mýto / South / Summit / North*) and coming-soon callout for the village camera.
  6. News (`Aktuality` / `News`) — curated clean articles + optional sanitized sync from `mytopoddumbierom.sk` WP REST API in `/admin`.
  7. Gallery & Videos (`Galéria` / `Gallery`) — photo album showcase + 2 videos with `poster` attributes (client will upload final real photos/videos via `/admin`).
  8. Weather & Slovak Name Days — 3-day forecast (Open-Meteo via `/api/weather` with edge cache + client fallback) and local offline SK namedays table (366 days, zero external calls).
  9. Contact form (`/api/contact` → Brevo EU API) & GDPR Newsletter (`/api/newsletter` → D1 + Brevo EU Double Opt-in / Contact sync) with local preview fallback.
  10. Self-Admin CMS (`/admin/`, `noindex`) backed by Cloudflare D1 (SQLite) + R2 (media) + Cloudflare Access (incl. `newsletter` & `webcams` add forms).

## 3. Brand System, Tokens & Browser Policy
- **Archetype:** *Modern Alpine Community* — warm, energetic, mountain-authentic, editorial readability.
- **Colors (`src/app/globals.css` `@theme inline`):**
  - `--color-pine-950`: `#1F2411` (hero overlay, footer, dark surfaces, text on lime)
  - `--color-olive-800`: `#3A3C15` (secondary headings, active nav, icons)
  - `--color-lime-brand`: `#CCDB00` (primary CTAs, active badges — **always** with `#1F2411` text, never lime text on light backgrounds)
  - `--color-lime-hover`: `#A8B600` (CTA hover)
  - `--color-snow-50`: `#FAFAF7` (page background)
  - `--color-stone-100`: `#F2F3EE` (cards, inputs, info strip)
  - `--color-stone-200`: `#DFE2D5` (borders, dividers)
  - `--color-ink-900`: `#2C3022` (body text)
  - `--color-muted-600`: `#5A6048` (secondary metadata, labels)
  - `--color-danger-600`: `#C81E1E` (validation alerts, urgent notices)
- **Typography (`next/font/google`, zero runtime Google requests):** `Gabarito` (display/headings), `Inter` (body/UI), `JetBrains Mono` (weather, elevations, timestamps). Subsets: `latin`, `latin-ext`.
- **Icons & Motion:** `lucide-react` (`strokeWidth={1.75}`), `framer-motion` respecting `useReducedMotion()`.
- **Browser Support & Responsiveness:** Baseline Widely Available + progressive enhancements with safe fallbacks for Chrome, Edge, Firefox, Safari (macOS/iOS), Android Chrome, Samsung Internet. Full fluidity from `320px` to `2560px`, `dvh` with `vh` fallback, `@container` card queries, fluid `clamp()` headings (`max <= 2.5 * min` for WCAG 200% zoom), `min-height: 48px` touch targets, `font-size: max(1rem, 1em)` on inputs (prevents iOS auto-zoom), user zoom **never** disabled.
- **Asset Note:** Client will supply final vector logo & real event/partner photos later; current hero/section WebP images are editorial placeholders generated in Phase 1 + backup of original `header.png` logo (`logo-original.png`) and draft `logo.svg`.

## 4. Technical Stack, URL Map & Deployment
- **Stack:** Next.js `16.5.3` (App Router, Turbopack, static export `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`), React `19.3.1`, TypeScript `strict: true` (zero `any`), Tailwind CSS `4.3.5`, `react-hook-form`, `zod`, `hls.js`.
- **GitHub Repository:** `https://github.com/Abra7abra7/myto_zije_web` (`main` branch, auto-deploys to Cloudflare Pages)
- **Live Test / Preview URL:** `https://myto-zije-web.pages.dev/` (deployed via GitHub CI/CD, HTTP/2, Brotli, EU D1 + R2)
- **Cloudflare Infrastructure:**
  - Account ID: `ff00597494cd9f2b2347c45a18b823ff`
  - Pages Project: `myto-zije-web` (build `npm run build`, output `out`, `NODE_VERSION=22`)
  - D1 Database (`DB`, EU `weur`): `mytozije-db` (`65741589-9b6a-4b9d-9d58-f28be9273232`) — seeded (4 events, 12 listings with unique `penzion-rojas-restauracia` gastro slug, 6 news items, 7 media items, 19 webcams incl. 2 `myto`, `newsletter_subscribers` table, 1 `public_settings` row).
  - R2 Bucket (`MEDIA`, EU jurisdiction `eu`): `mytozije-media` — serves uploads & migrated legacy MP4 videos via same-origin `/api/media/[[path]]` with HTTP `Range` (`206`) streaming.
  - Pending production step: enable **Cloudflare Zero Trust Access** on `/admin/*` & `/api/admin/*`, add `BREVO_API_KEY` + `MAIL_FROM` + `MAIL_TO` secrets, and attach `mytozije.sk` while **preserving WebHouse.sk `MX` (`mx1..mx6.webhouse.sk`), `SPF`, `DKIM`, `DMARC`** records.
  - **Client Ownership & Zero Vendor Lock-in Policy:** Current Cloudflare Pages (`myto-zije-web.pages.dev`), D1 (`mytozije-db`), and R2 (`mytozije-media`) on contractor account `ff00597494cd9f2b2347c45a18b823ff` are **temporary staging only**. Production must be provisioned on **client-owned** Cloudflare, GitHub (via repository transfer), Brevo EU, and WebHouse DNS accounts; contractor joins the client's Cloudflare only temporarily as `Member` for setup, then access is revoked and the contractor's staging deployment is deleted once the Handover Protocol is signed.
- **Routes (SK / EN):**
  - `/` ↔ `/en/`
  - `/podujatia/` ↔ `/en/events/` (+ `[slug]/`)
  - `/ubytovanie/` ↔ `/en/accommodation/` (+ `[slug]/`)
  - `/gastro/` ↔ `/en/gastronomy/` (+ `[slug]/`)
  - `/sluzby/` ↔ `/en/services/` (+ `[slug]/`)
  - `/webkamery/` ↔ `/en/webcams/`
  - `/aktuality/` ↔ `/en/news/` (+ `[slug]/`)
  - `/galeria/` ↔ `/en/gallery/`
  - `/o-nas/` ↔ `/en/about/`
  - `/kontakt/` ↔ `/en/contact/`
  - `/ochrana-osobnych-udajov/` ↔ `/en/privacy-policy/`
  - `/admin/` (SK/EN UI, `noindex`, Cloudflare Access protected)
- **301 Redirects:** Configured in `public/_redirects` for legacy URLs (`/home`, `/eventy`, `/mytnananska-puncova-mila-3`, `/mytnanska-puncova-mila`, `/halloweensky-pochod-2`, `/mytnansky-oktoberfest`, `/webkamery-jasna/*`, `/videa`, `/penzion-rojas-1`, `/test-kamera-stream`, and old listing/webcam slugs).

## 5. EU/GDPR, Security, SEO & GEO / AI Agent Standards
- **GDPR / Privacy:** Zero tracking/marketing cookies, zero Google Analytics / Meta Pixel / reCAPTCHA, local bundled fonts, click-to-load OpenStreetMap, click-to-load HLS webcams, `CookieBanner` storing only acknowledgment in `localStorage`.
- **Security Headers (`public/_headers`):** HSTS, CSP (`'self'`, `stream.profi-net.sk`, `api.open-meteo.com`, `*.openstreetmap.org`, `app.tsslive.eu`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, immutable caching for `/_next/static/*` & `/images/*`.
- **SEO & GEO / AI Agent Experience (AX):**
  - Connected `@graph` JSON-LD with persistent `@id` (`#organization`, `#website`, `#place`, `#webpage`, `#breadcrumb`, `#faq`, `Event`, `LodgingBusiness`, `FoodEstablishment`, `LocalBusiness`, `VideoObject`).
  - `/llms.txt`, `/llms-full.txt`, `/sk.md`, `/en.md` with `Content-Type: text/markdown; charset=utf-8`.
  - `functions/_middleware.ts` serves Markdown when `Accept: text/markdown` is requested.
  - `robots.txt` explicitly welcomes search & AI crawlers (`OAI-SearchBot`, `GPTBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `Bingbot`) while disallowing `/admin/`.
  - `/.well-known/security.txt` (RFC 9116), `sitemap.xml` (`force-static`), real `404.html`.
- **Guardrails:** Zero `Lorem Ipsum`, zero fabricated testimonials, zero fake IČO, zero `UA-3157826-7`, zero raw `&nbsp;` artifacts, zero internal legal notes in public HTML.

## 6. Key Files & Asset Inventory
- `public/images/`: `hero-myto.webp` (159 KB), `events-community.webp` (90 KB), `accommodation-tatras.webp` (129 KB), `gastro-coffee.webp` (79 KB), `services-ski-bike.webp` (145 KB), `og-preview.jpg` (152 KB), `logo-original.png` (19 KB, JSON-LD), `logo-nav.png` (3 KB, 2× retina header/footer), `logo.svg` (all images `< 160 KB`).
- `public/`: `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `_headers`, `_redirects`, `llms.txt`, `llms-full.txt`, `sk.md`, `en.md`, `.well-known/security.txt`.
- `migrations/`: `0001_init.sql`, `0002_seed.sql`, `0003_p0_fixes.sql`, `0004_newsletter_and_myto_cams.sql`.
- `functions/`: `_lib/cms.ts`, `_middleware.ts` (dynamic D1 `/llms-full.txt` + `Accept: text/markdown`), `tsconfig.json`, `api/{contact.ts,newsletter.ts,weather.ts,news-sync.ts,events/register.ts,cms/public.ts,media/[[path]].ts,admin/{content.ts,registrations.ts,newsletter.ts,upload.ts}}`.
- `src/content/`: `types.ts`, `site.ts`, `seed.ts`.
- `src/lib/`: `namedays.ts`, `seo.ts`, `cms-client.ts`, `format.ts`.
- `src/components/`: `SiteHeader`, `SiteFooter`, `InfoStrip`, `EventsCalendar`, `EventRegistrationForm`, `ContactForm`, `WebcamGrid`, `ClickToLoadMap`, `CookieBanner`, `JsonLd`, `Breadcrumbs`, `FaqSection`, `AdminDashboard`, plus `src/components/pages/*View.tsx`.

## 7. Verification Commands
```bash
npm run typecheck && npm run lint && npm run build
wc -c AGENTS.md   # must be < 24000 bytes
squirrel audit http://127.0.0.1:4321/ --offline --level surface --format llm
python3 /Users/abra/.gemini/config/skills/web-project-delivery/scripts/qa_check.py \
  --base-url https://mytozije.sk \
  --paths / /podujatia/ /ubytovanie/ /gastro/ /sluzby/ /webkamery/ /aktuality/ /galeria/ /o-nas/ /kontakt/ /ochrana-osobnych-udajov/ /en/ \
  --expect "info@mytozije.sk" --forbid "Lorem" --forbid "UA-3157826-7" --endpoint /api/contact
```

## 8. Changelog
- `2026-12-23` — Initialized `AGENTS.md` and `.agents/rules/keep-agents-md-updated.md` following Phase 0 audit (old site `37/100 F`) and Phase 1 Google Drive setup.
- `2026-12-23` — Built complete Next.js 16.5.3 + React 19.3.1 + Tailwind CSS v4.3.5 bilingual (`SK / EN`) portal with 71 static routes, all preserved features, `/admin/` self-admin CMS backed by Cloudflare D1 + R2 + Access, full GEO/AI agent layer (`/llms.txt`, `/llms-full.txt`, `/sk.md`, `/en.md`, `Accept: text/markdown` middleware, `@graph` JSON-LD with persistent `@id` + `FAQPage` + `NewsArticle` + `Event` + `LodgingBusiness` + `FoodEstablishment` + `LocalBusiness` + `VideoObject`), and 301 legacy redirects.
- `2026-12-23` — QA pass (`squirrelscan` surface audit, 68 pages): **96/100 pre-adjustment (86/100 B on localhost)** — Mobile `100`, Trust `100`, Accessibility `99`, Structured Data `98`, Security `98`, On-page SEO `97`, Images & Media `96`, Reliability `96`, Links `93`; added `logo-nav.png` (3 KB), fixed accessible names, `NewsArticle` schema, author byline, unique anchor texts, and `/admin/` form labels. `typecheck` 0 errors, `lint` 0 errors/warnings, `build` 71/71 static pages, clean Git commit `main`.
- `2026-12-23` — Pushed to GitHub (`Abra7abra7/myto_zije_web`), provisioned Cloudflare D1 `mytozije-db` (`weur`) + R2 `mytozije-media` (`eu`) + Pages project `myto-zije-web.pages.dev`, fixed `wrangler.jsonc` D1 UUID & R2 `jurisdiction: "eu"` and `_redirects` splat order. Verified live: HTTP/2, Brotli, all 6 security headers, `/api/weather` (79 ms), `/api/cms/public` (D1 live, 123 ms), `Accept: text/markdown`, 301 `/eventy` → `/podujatia/`, real HTTP 404. Live `squirrelscan`: **96/100 pre-adjustment (`86/100 B` on `.pages.dev`)**, **10,058 passed**, **4 preview errors** vs. old `mytozije.sk` **37/100 (F), 339 errors (59 pages)**. Uploaded full audit report, raw `.txt` archive, and client handover/sales manual to Google Drive.
- `2026-12-23` — Created Google Drive folder `05_Odovzdanie_Pravo_a_Rozvoj/`, uploaded `01_Strategia_Rastu_SEO_GEO_a_Plan_Pokracovania_Myto_Zije` and `02_Odovzdanie_Infrastruktury_Pravna_Ochrana_Zhotovitela_a_Protokol`, moved the client handover/sales manual into `05_`, updated the Google Sheet tracker (`A1:G22`), and documented the Zero Vendor Lock-in client ownership handover policy in Section 4.
- `2026-12-23` — Completed all P0 pre-launch technical items: added shared `functions/_lib/cms.ts` with atomic D1 batch upsert CRUD (preserving `event_registrations` FKs) and dynamic D1 `/llms-full.txt` rendering in `_middleware.ts`; added same-origin R2 Range-streaming proxy `/api/media/[[path]].ts`; upgraded `/api/admin/upload.ts` (image 15 MB / MP4 80 MB + allow-listed import using `FixedLengthStream`); fixed duplicate gastro slug (`penzion-rojas-restauracia`) in seed, migrations (`0002_seed.sql`, `0003_p0_fixes.sql`), redirects & `llms-full.txt`; tightened CSP `media-src`; upgraded `AdminDashboard.tsx` (`media` R2 tab, event archive toggle, upload buttons, `legalRegNo`, news refresh & D1 error handling) and live `PrivacyView.tsx` OZ details.
- `2026-12-23` — Added primary MÝTO SKI & BIKE webcams (`side: 'myto'`, 19 cameras total, `tsslive.eu` click-to-load iframe + CSP `frame-src` + coming-soon village camera callout + Admin add-webcam form); built GDPR newsletter (`/api/newsletter`, `/api/admin/newsletter`, `NewsletterSignup.tsx`, D1 `newsletter_subscribers` migration `0004_newsletter_and_myto_cams.sql`, Brevo EU Double Opt-in support, Admin CSV tab, Privacy policy bullet); fixed `buildMetadata()` truncation artifacts in `src/lib/seo.ts`; uploaded Drive doc `03_OZ_Postup_Monetizacia_Turisticka_Agentura_Brevo_a_Newsletter_Myto_Zije` into `05_` and updated Tracker rows `6.8–6.10`.
- `2026-12-23` — Evaluated Cloudflare Email Service vs. Brevo EU (Cloudflare Email Sending is transactional-only: Free = verified account recipients only, `$5/mo` Workers Paid = 3,000/mo to any recipient, no marketing newsletters/DOI); created client upload folder `06_Podklady_od_Klienta_Nahrajte_Sem/` (5 subfolders) and top-level orientation manual `00_PRE_KLIENTA_Sprievodca_Projektom_a_Navod_na_Nahranie_Podkladov` on Google Drive (awaiting client Gmail for sharing).
- `2026-12-23` — Consolidated all OZ documents into top-level Drive folder `07_OZ_Myto_Zije_Podklady_a_Dokumenty/` (moved 4 existing `.docx` drafts from `05_` + added 4 editable Google Doc templates: checklist, seat consent, founding assembly minutes + attendance sheet, membership application + donation agreement); updated `00_PRE_KLIENTA_...` folder map; shared Drive with `Sabina.leeo@gmail.com` (`commenter` on root, `writer` on `06_` and `07_`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
