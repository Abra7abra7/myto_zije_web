import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { WebcamsView } from '@/components/pages/WebcamsView';

const title = 'Živé webkamery Jasná a Chopok (17 kamier)';
const description =
  'Sledujte 17 živých HLS webkamier zo strediska Jasná a Chopok vrátane južnej strany nad Mýtom pod Ďumbierom: Krupová, Srdiečko a Kosodrevina.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.webcams.sk,
  enPath: ROUTES.webcams.en,
});

export default function SkWebcamsPage() {
  const graph = buildBaseGraph('sk', ROUTES.webcams.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Webkamery', path: ROUTES.webcams.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <WebcamsView locale="sk" />
    </>
  );
}
