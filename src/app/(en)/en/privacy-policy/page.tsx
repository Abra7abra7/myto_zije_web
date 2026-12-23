import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { PrivacyView } from '@/components/pages/PrivacyView';

const title = 'Privacy Policy (GDPR) — Mýto Lives';
const description =
  'GDPR privacy policy, contact and event registration data handling, and zero-tracking cookie practices for the Mýto Lives community portal in Slovakia.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.privacy.sk,
  enPath: ROUTES.privacy.en,
});

export default function EnPrivacyPage() {
  const graph = buildBaseGraph('en', ROUTES.privacy.en, title, description, [
    { name: 'Home', path: '/en/' },
    { name: 'Privacy Policy', path: ROUTES.privacy.en },
  ]);
  return (
    <>
      <JsonLd graph={graph} />
      <PrivacyView locale="en" />
    </>
  );
}
