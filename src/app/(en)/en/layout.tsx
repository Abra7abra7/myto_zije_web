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
    default: 'Mýto Lives — events, stays & local tips in the Low Tatras',
    template: '%s | Mýto Lives',
  },
  description:
    'Community and travel portal for Mýto pod Ďumbierom in Slovakia: events, calendar, accommodation, cafés, ski & bike services and 17 live webcams.',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
};

export default function EnRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${gabarito.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans antialiased">
        <SiteShell locale="en">{children}</SiteShell>
      </body>
    </html>
  );
}
