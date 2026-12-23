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
    title: ev.title.sk,
    description: ev.summary.sk,
    locale: 'sk',
    skPath: `${ROUTES.events.sk}${ev.slug}/`,
    enPath: `${ROUTES.events.en}${ev.slug}/`,
    type: 'article',
    image: ev.posterUrl,
  });
}

export default async function SkEventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ev = SEED_EVENTS.find((e) => e.slug === slug);
  if (!ev) notFound();
  const path = `${ROUTES.events.sk}${ev.slug}/`;
  const graph = [
    ...buildBaseGraph('sk', path, ev.title.sk, ev.summary.sk, [
      { name: 'Úvod', path: '/' },
      { name: 'Podujatia', path: ROUTES.events.sk },
      { name: ev.title.sk, path },
    ]),
    eventNode(ev, 'sk', path),
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <EventDetailView event={ev} locale="sk" />
    </>
  );
}
