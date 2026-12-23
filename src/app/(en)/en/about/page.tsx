import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { AboutView } from '@/components/pages/AboutView';

const title = 'About Mýto Lives — Community Portal';
const description =
  'Learn about the Mýto Lives community initiative connecting residents, travellers and local partners in Mýto pod Ďumbierom, Low Tatras.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.about.sk,
  enPath: ROUTES.about.en,
});

export default function EnAboutPage() {
  const graph = buildBaseGraph('en', ROUTES.about.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'About', path: ROUTES.about.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <AboutView locale="en" />
    </>
  );
}
