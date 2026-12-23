import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ContactView } from '@/components/pages/ContactView';

const title = 'Kontakt — Mýto žije | Tip na akciu alebo spoluprácu';
const description =
  'Kontaktujte tím Mýto žije e-mailom info@mytozije.sk, telefonicky alebo cez formulár. Pošlite tip na podujatie, prevádzku či návrh spolupráce.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.contact.sk,
  enPath: ROUTES.contact.en,
});

export default function SkContactPage() {
  const graph = buildBaseGraph('sk', ROUTES.contact.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Kontakt', path: ROUTES.contact.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <ContactView locale="sk" />
    </>
  );
}
