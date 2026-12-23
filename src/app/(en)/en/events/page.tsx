import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { EventsView } from '@/components/pages/EventsView';

const title = 'Events & Calendar in Mýto pod Ďumbierom';
const description =
  'Upcoming and archived village events from Mýto Lives: Mýto Punch Mile, Halloween Lantern Walk, Mýto Oktoberfest and online sign-up.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.events.sk,
  enPath: ROUTES.events.en,
});

export default function EnEventsPage() {
  const graph = buildBaseGraph('en', ROUTES.events.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'Events', path: ROUTES.events.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <EventsView locale="en" />
    </>
  );
}
