import { FAQ_ITEMS, ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata, faqNodes } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { HomeView } from '@/components/pages/HomeView';

const title = 'Mýto Lives — events, stays & local tips in the Low Tatras';
const description =
  'Discover Mýto pod Ďumbierom in Slovakia: village events, interactive calendar, accommodation, specialty coffee, ski & bike services and 17 live Chopok webcams.';

export const metadata = {
  ...buildMetadata({ title, description, locale: 'en', skPath: ROUTES.home.sk, enPath: ROUTES.home.en }),
  title: { absolute: title },
};

export default function EnHomePage() {
  const graph = [...buildBaseGraph('en', ROUTES.home.en, title, description), faqNodes(FAQ_ITEMS, 'en')];
  return (
    <>
      <JsonLd graph={graph} />
      <HomeView locale="en" />
    </>
  );
}
