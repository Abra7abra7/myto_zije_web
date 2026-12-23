import { notFound } from 'next/navigation';
import { SEED_EVENTS } from '@/content/seed';
import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata, eventNode } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { EventDetailView } from '@/components/pages/EventDetailView';

export function generateStaticParams() {
  return SEED_EVENTS.map((ev) => ({ slug: ev.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ev = SEED_EVENTS.find((e) => e.slug === slug);
  if (!ev) return {};
  return buildMetadata({
    title: ev.title.en,
    description: ev.summary.en,
    locale: 'en',
    skPath: `${ROUTES.events.sk}${ev.slug}/`,
    enPath: `${ROUTES.events.en}${ev.slug}/`,
    type: 'article',
    image: ev.posterUrl,
  });
}

export default async function EnEventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ev = SEED_EVENTS.find((e) => e.slug === slug);
  if (!ev) notFound();
  const path = `${ROUTES.events.en}${ev.slug}/`;
  const graph = [
    ...buildBaseGraph('en', path, ev.title.en, ev.summary.en, [
      { name: 'Home', path: '/en/' },
      { name: 'Events', path: ROUTES.events.en },
      { name: ev.title.en, path },
    ]),
    eventNode(ev, 'en', path),
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <EventDetailView event={ev} locale="en" />
    </>
  );
}
