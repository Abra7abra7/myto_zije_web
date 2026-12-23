import { notFound } from 'next/navigation';
import { SEED_LISTINGS } from '@/content/seed';
import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata, listingNode } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { ListingDetailView } from '@/components/pages/ListingDetailView';

const ITEMS = SEED_LISTINGS.filter((i) => i.type === 'accommodation');

export function generateStaticParams() {
  return ITEMS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = ITEMS.find((i) => i.slug === slug);
  if (!item) return {};
  return buildMetadata({
    title: `${item.name} — Stay in Mýto pod Ďumbierom`,
    description: item.shortDesc.en,
    locale: 'en',
    skPath: `${ROUTES.accommodation.sk}${item.slug}/`,
    enPath: `${ROUTES.accommodation.en}${item.slug}/`,
    image: item.coverImageUrl,
  });
}

export default async function EnAccommodationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = ITEMS.find((i) => i.slug === slug);
  if (!item) notFound();
  const path = `${ROUTES.accommodation.en}${item.slug}/`;
  const graph = [
    ...buildBaseGraph('en', path, item.name, item.shortDesc.en, [
      { name: 'Home', path: '/en/' },
      { name: 'Accommodation', path: ROUTES.accommodation.en },
      { name: item.name, path },
    ]),
    listingNode(item, 'en', path),
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <ListingDetailView item={item} locale="en" />
    </>
  );
}
