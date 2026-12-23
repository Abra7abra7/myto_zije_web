import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { NewsView } from '@/components/pages/NewsView';

const title = 'Local News & Updates — Mýto pod Ďumbierom';
const description =
  'Latest municipal updates, ski bus timetables, Advent concerts and community notices for residents and visitors of Mýto pod Ďumbierom.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.news.sk,
  enPath: ROUTES.news.en,
});

export default function EnNewsPage() {
  const graph = buildBaseGraph('en', ROUTES.news.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'News', path: ROUTES.news.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <NewsView locale="en" />
    </>
  );
}
