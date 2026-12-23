import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { WebcamsView } from '@/components/pages/WebcamsView';

const title = 'Live Webcams — Mýto pod Ďumbierom, MÝTO SKI & Jasná';
const description =
  'Watch live slope webcams from MÝTO SKI & BIKE in Mýto pod Ďumbierom plus 17 HLS streams across Jasná and Chopok including Krupová and Srdiečko.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.webcams.sk,
  enPath: ROUTES.webcams.en,
});

export default function EnWebcamsPage() {
  const graph = buildBaseGraph('en', ROUTES.webcams.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'Webcams', path: ROUTES.webcams.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <WebcamsView locale="en" />
    </>
  );
}
