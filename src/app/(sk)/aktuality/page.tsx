import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { NewsView } from '@/components/pages/NewsView';

const title = 'Aktuality a obecné oznamy — Mýto pod Ďumbierom';
const description =
  'Aktuálne správy, cestovný poriadok SKI BUS, adventné koncerty, divadelné predstavenia a dôležité oznamy pre obyvateľov aj návštevníkov Mýta.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.news.sk,
  enPath: ROUTES.news.en,
});

export default function SkNewsPage() {
  const graph = buildBaseGraph('sk', ROUTES.news.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Aktuality', path: ROUTES.news.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <NewsView locale="sk" />
    </>
  );
}
