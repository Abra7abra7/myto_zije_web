import { SEED_MEDIA } from '@/content/seed';
import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata, videoNode } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { GalleryView } from '@/components/pages/GalleryView';

const title = 'Gallery & Event Videos — Mýto pod Ďumbierom';
const description =
  'Photo albums and video highlights from Mýto Oktoberfest, Punch Mile and daily Alpine life on the southern slopes of the Low Tatras.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'en',
  skPath: ROUTES.gallery.sk,
  enPath: ROUTES.gallery.en,
});

export default function EnGalleryPage() {
  const videos = SEED_MEDIA.filter((m) => m.type === 'video').map((v) => videoNode(v, 'en'));
  const graph = [
    ...buildBaseGraph('en', ROUTES.gallery.en, title, description, [
      { name: 'Home', path: '/en/' },
      { name: 'Gallery', path: ROUTES.gallery.en },
    ]),
    ...videos,
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <GalleryView locale="en" />
    </>
  );
}
