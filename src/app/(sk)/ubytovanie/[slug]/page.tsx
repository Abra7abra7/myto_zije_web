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
    title: `${item.name} — ubytovanie Mýto pod Ďumbierom`,
    description: item.shortDesc.sk,
    locale: 'sk',
    skPath: `${ROUTES.accommodation.sk}${item.slug}/`,
    enPath: `${ROUTES.accommodation.en}${item.slug}/`,
    image: item.coverImageUrl,
  });
}

export default async function SkAccommodationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = ITEMS.find((i) => i.slug === slug);
  if (!item) notFound();
  const path = `${ROUTES.accommodation.sk}${item.slug}/`;
  const graph = [
    ...buildBaseGraph('sk', path, item.name, item.shortDesc.sk, [
      { name: 'Úvod', path: '/' },
      { name: 'Ubytovanie', path: ROUTES.accommodation.sk },
      { name: item.name, path },
    ]),
    listingNode(item, 'sk', path),
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <ListingDetailView item={item} locale="sk" />
    </>
  );
}
