import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ContactView } from '@/components/pages/ContactView';

const title = 'Contact — Mýto Lives | Submit an Event or Listing';
const description =
  'Reach the Mýto Lives team via email info@mytozije.sk, phone or contact form. Share an event tip, add a local business or explore partnerships.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.contact.sk,
  enPath: ROUTES.contact.en,
});

export default function EnContactPage() {
  const graph = buildBaseGraph('en', ROUTES.contact.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'Contact', path: ROUTES.contact.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ContactView locale="en" />
    </>
  );
}
