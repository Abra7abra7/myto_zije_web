# Mýto žije (`mytozije.sk`)

Moderný, dvojjazyčný (**SK / EN**), beztrackerový komunitný a turistický portál pre obec **Mýto pod Ďumbierom** (Horehronie, Nízke Tatry) postavený na **Next.js 16 + React 19 + TypeScript + Tailwind CSS v4** pre **Cloudflare Pages (EU)**.

## Lokálny vývoj

```bash
npm install
npm run dev
```

## Overenie & Produkčný build

```bash
npm run typecheck && npm run lint && npm run build
```

Statický výstup sa generuje do `out/`.

## Nasadenie na Cloudflare Pages (EU) z GitHubu

1. Pripojte repozitár v **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Nastavte:
   - **Production branch:** `main`
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Environment variables:** `NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL=https://mytozije.sk`
   - **Secrets:** `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_TO` (prípadne `ADMIN_TOKEN`)
3. Vytvorte a pripojte:
   - **D1 databázu** `mytozije-db` (binding `DB`) → spustite `migrations/0001_init.sql` a `migrations/0002_seed.sql`.
   - **R2 bucket** `mytozije-media` (binding `MEDIA`).
4. Chráňte `/admin/*` a `/api/admin/*` cez **Cloudflare Zero Trust Access** (zadarmo do 50 používateľov).
5. Pri presune DNS na Cloudflare **zachovajte existujúce MX záznamy `webhouse.sk` (`mx1..mx6.webhouse.sk`), SPF, DKIM a DMARC**, aby e-maily `@mytozije.sk` bežali bez výpadku.

## AI Agent & GEO súbory

- `/llms.txt` — štruktúrovaný prehľad pre AI vyhľadávače a agentov
- `/llms-full.txt` — kompletná faktická znalostná báza (SK / EN)
- `/sk.md` a `/en.md` — čisté Markdown zrkadlá (vracajú sa aj pri `Accept: text/markdown` cez `functions/_middleware.ts`)
- `/sitemap.xml` a `/robots.txt` (výslovne povoľuje vyhľadávacie aj AI boty, blokuje `/admin/`)
- `/.well-known/security.txt` (RFC 9116)
