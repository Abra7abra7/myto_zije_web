import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ListingsView } from '@/components/pages/ListingsView';

const title = 'Služby, šport a wellness v Mýte pod Ďumbierom';
const description =
  'Aktivity a služby pod Ďumbierom: lyžiarske a bikeparkové stredisko MÝTO SKI & BIKE, Leitner Sport, Pivné kúpele Babkovci a Salón Tatiana.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.services.sk,
  enPath: ROUTES.services.en,
});

export default function SkServicesPage() {
  const graph = buildBaseGraph('sk', ROUTES.services.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Služby', path: ROUTES.services.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ListingsView type="service" locale="sk" />
    </>
  );
}
