import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ListingsView } from '@/components/pages/ListingsView';

const title = 'Gastro — kaviarne a reštaurácie v Mýte pod Ďumbierom';
const description =
  'Kde sa najesť a dať si výberovú kávu v Mýte pod Ďumbierom: Mýto Kaviarnička, LaPier s Fjällräven concept storom, Espresso Markíza a Penzión Rojas.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.gastro.sk,
  enPath: ROUTES.gastro.en,
});

export default function SkGastroPage() {
  const graph = buildBaseGraph('sk', ROUTES.gastro.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Gastro', path: ROUTES.gastro.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ListingsView type="gastro" locale="sk" />
    </>
  );
}
