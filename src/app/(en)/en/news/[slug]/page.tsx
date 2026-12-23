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
    title: post.title.en,
    description: post.excerpt.en,
    locale: 'en',
    skPath: `${ROUTES.news.sk}${post.slug}/`,
    enPath: `${ROUTES.news.en}${post.slug}/`,
    type: 'article',
    image: post.coverImageUrl,
  });
}

export default async function EnNewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = SEED_NEWS.find((p) => p.slug === slug);
  if (!post) notFound();
  const path = `${ROUTES.news.en}${post.slug}/`;
  const graph = [
    ...buildBaseGraph('en', path, post.title.en, post.excerpt.en, [
      { name: 'Home', path: '/en/' },
      { name: 'News', path: ROUTES.news.en },
      { name: post.title.en, path },
    ]),
    newsArticleNode(post, 'en', path),
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <NewsDetailView post={post} locale="en" />
    </>
  );
}
