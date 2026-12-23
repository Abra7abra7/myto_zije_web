import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { PrivacyView } from '@/components/pages/PrivacyView';

const title = 'Ochrana osobných údajov (GDPR) — Mýto žije';
const description =
  'Zásady ochrany osobných údajov (GDPR), bezpečné spracúvanie formulárov a beztrackerová politika cookies komunitného portálu Mýto žije v súlade s EÚ právom.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.privacy.sk,
  enPath: ROUTES.privacy.en,
});

export default function SkPrivacyPage() {
  const graph = buildBaseGraph('sk', ROUTES.privacy.sk, title, description, [
    { name: 'Úvod', path: '/' },
    { name: 'Ochrana osobných údajov', path: ROUTES.privacy.sk },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <PrivacyView locale="sk" />
    </>
  );
}
