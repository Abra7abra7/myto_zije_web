import { SEED_MEDIA } from '@/content/seed';
import { ROUTES } from '@/content/site';
import { buildBaseGraph, buildMetadata, videoNode } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';
import { GalleryView } from '@/components/pages/GalleryView';

const title = 'Galéria a videá z podujatí v Mýte pod Ďumbierom';
const description =
  'Fotografie a video zostrihy z Mýtňanského Oktoberfestu, Punčovej míle, Halloweenskeho pochodu a krás Nízkych Tatier okolo Mýta pod Ďumbierom.';

export const metadata = buildMetadata({
  title,
  description,
  locale: 'sk',
  skPath: ROUTES.gallery.sk,
  enPath: ROUTES.gallery.en,
});

export default function SkGalleryPage() {
  const videos = SEED_MEDIA.filter((m) => m.type === 'video').map((v) => videoNode(v, 'sk'));
  const graph = [
    ...buildBaseGraph('sk', ROUTES.gallery.sk, title, description, [
      { name: 'Úvod', path: '/' },
      { name: 'Galéria', path: ROUTES.gallery.sk },
    ]),
    ...videos,
  ];
  return (
    <>
      <JsonLd graph={graph} />
      <GalleryView locale="sk" />
    </>
  );
}
