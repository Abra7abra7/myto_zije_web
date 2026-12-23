import { FAQ_ITEMS, ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata, faqNodes } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { HomeView } from '@/components/pages/HomeView';

const title = 'Mýto žije — podujatia, ubytovanie a tipy pod Ďumbierom';
const description =
  'Komunitný a turistický portál obce Mýto pod Ďumbierom v Nízkych Tatrách: podujatia s online registráciou, ubytovanie, gastro, služby a 17 živých webkamier.';

export const metadata = {
  ...buildMetadata({ title, description, locale: 'sk', skPath: ROUTES.home.sk, enPath: ROUTES.home.en }),
  title: { absolute: title },
};

export default function SkHomePage() {
  const graph = [...buildBaseGraph('sk', ROUTES.home.sk, title, description), faqNodes(FAQ_ITEMS, 'sk')];
  return (
    <>
      <JsonLd graph={graph} />
      <HomeView locale="sk" />
    </>
  );
}
