import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { AboutView } from '@/components/pages/AboutView';

const title = 'O projekte a komunite Mýto žije';
const description =
  'Príbeh a poslanie komunitného portálu Mýto žije: spájame obyvateľov, návštevníkov a lokálnych partnerov v Mýte pod Ďumbierom.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.about.sk,
  enPath: ROUTES.about.en,
});

export default function SkAboutPage() {
  const graph = buildBaseGraph('sk', ROUTES.about.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'O projekte', path: ROUTES.about.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <AboutView locale="sk" />
    </>
  );
}
