import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ListingsView } from '@/components/pages/ListingsView';

const title = 'Accommodation in Mýto pod Ďumbierom — Low Tatras';
const description =
  'Trusted guesthouses and boutique stays in Mýto pod Ďumbierom: Villa Ďumbierka, Penzión Liezky, Penzión Encián and Penzión ROJAS.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.accommodation.sk,
  enPath: ROUTES.accommodation.en,
});

export default function EnAccommodationPage() {
  const graph = buildBaseGraph('en', ROUTES.accommodation.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'Accommodation', path: ROUTES.accommodation.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ListingsView type="accommodation" locale="en" />
    </>
  );
}
