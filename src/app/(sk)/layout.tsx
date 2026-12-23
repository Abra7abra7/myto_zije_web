import type { Metadata, Viewport } from 'next';
import { SITE_URL } from '@/content/site';
import { gabarito, inter, jetbrainsMono } from '@/app/fonts';
import { SiteShell } from '@/components/SiteShell';
import '@/app/globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1f2411',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Mýto žije — podujatia, ubytovanie a tipy pod Ďumbierom',
    template: '%s | Mýto žije',
  },
  description:
    'Komunitný a turistický portál obce Mýto pod Ďumbierom: podujatia, kalendár akcií, ubytovanie, gastro, služby, 17 živých webkamier Jasná a aktuálne počasie.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: undefined,
};

export default function SkRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="sk"
      data-scroll-behavior="smooth"
      className={`${gabarito.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased">
        <SiteShell locale="sk">{children}</SiteShell>
      </body>
    </html>
  );
}
