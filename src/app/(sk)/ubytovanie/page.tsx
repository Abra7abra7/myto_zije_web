import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ListingsView } from '@/components/pages/ListingsView';

const title = 'Ubytovanie v Mýte pod Ďumbierom — vily a penzióny';
const description =
  'Overené ubytovanie v Nízkych Tatrách: Villa Ďumbierka, Penzión Liezky, Penzión Encián a Penzión ROJAS s kontaktmi a mapou polohy.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.accommodation.sk,
  enPath: ROUTES.accommodation.en,
});

export default function SkAccommodationPage() {
  const graph = buildBaseGraph('sk', ROUTES.accommodation.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Ubytovanie', path: ROUTES.accommodation.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ListingsView type="accommodation" locale="sk" />
    </>
  );
}
