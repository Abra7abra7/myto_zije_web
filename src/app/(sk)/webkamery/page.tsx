import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { WebcamsView } from '@/components/pages/WebcamsView';

const title = 'Živé webkamery — Mýto pod Ďumbierom, MÝTO SKI & Jasná';
const description =
  'Sledujte živé webkamery zo svahu MÝTO SKI & BIKE v Mýte pod Ďumbierom a 17 HLS kamier zo strediska Jasná a Chopok (Krupová, Srdiečko, Kosodrevina).';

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
