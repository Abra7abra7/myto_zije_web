import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ListingsView } from '@/components/pages/ListingsView';

const title = 'Gastronomy — Cafés & Dining in Mýto pod Ďumbierom';
const description =
  'Where to drink specialty coffee and eat well in Mýto pod Ďumbierom: Mýto Kaviarnička, LaPier with Fjällräven concept store, Espresso Markíza and Penzión Rojas.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.gastro.sk,
  enPath: ROUTES.gastro.en,
});

export default function EnGastroPage() {
  const graph = buildBaseGraph('en', ROUTES.gastro.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'Gastronomy', path: ROUTES.gastro.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ListingsView type="gastro" locale="en" />
    </>
  );
}
