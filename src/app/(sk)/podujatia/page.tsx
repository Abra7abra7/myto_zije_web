import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { EventsView } from '@/components/pages/EventsView';

const title = 'Podujatia a kalendár akcií v Mýte pod Ďumbierom';
const description =
  'Aktuálne a archívne podujatia portálu Mýto žije: Mýtňanská Punčová míľa, Halloweensky pochod, Oktoberfest pod Ďumbierom a online registrácia.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.events.sk,
  enPath: ROUTES.events.en,
});

export default function SkEventsPage() {
  const graph = buildBaseGraph('sk', ROUTES.events.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Podujatia', path: ROUTES.events.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <EventsView locale="sk" />
    </>
  );
}
