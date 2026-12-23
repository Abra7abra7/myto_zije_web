import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ListingsView } from '@/components/pages/ListingsView';

const title = 'Services, Ski & Wellness in Mýto pod Ďumbierom';
const description =
  'Four-season mountain services beneath Ďumbier: MÝTO SKI & BIKE resort, Leitner Sport gear rentals, Pivné kúpele Babkovci beer spa and Salón Tatiana.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.services.sk,
  enPath: ROUTES.services.en,
});

export default function EnServicesPage() {
  const graph = buildBaseGraph('en', ROUTES.services.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'Services', path: ROUTES.services.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ListingsView type="service" locale="en" />
    </>
  );
}
