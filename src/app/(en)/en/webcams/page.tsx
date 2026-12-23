import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { WebcamsView } from '@/components/pages/WebcamsView';

const title = 'Live Webcams — Jasná & Chopok (17 streams)';
const description =
  'Watch 17 live HLS webcams across Jasná and Chopok in Slovakia, including Krupová, Srdiečko and Kosodrevina closest to Mýto pod Ďumbierom.';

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
