import { notFound } from 'next/navigation';
import { SEED_NEWS } from '@/content/seed';
import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata, newsArticleNode } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { NewsDetailView } from '@/components/pages/NewsDetailView';

export function generateStaticParams() {
  return SEED_NEWS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = SEED_NEWS.find((p) => p.slug === slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title.sk,
    description: post.excerpt.sk,
    locale: 'sk',
    skPath: `${ROUTES.news.sk}${post.slug}/`,
    enPath: `${ROUTES.news.en}${post.slug}/`,
    type: 'article',
    image: post.coverImageUrl,
  });
}

export default async function SkNewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = SEED_NEWS.find((p) => p.slug === slug);
  if (!post) notFound();
  const path = `${ROUTES.news.sk}${post.slug}/`;
  const graph = [
    ...buildBaseGraph('sk', path, post.title.sk, post.excerpt.sk, [
      { name: 'Úvod', path: '/' },
      { name: 'Aktuality', path: ROUTES.news.sk },
      { name: post.title.sk, path },
    ]),
    newsArticleNode(post, 'sk', path),
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <NewsDetailView post={post} locale="sk" />
    </>
  );
}
