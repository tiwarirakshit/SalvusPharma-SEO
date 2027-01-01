import { api } from '@/lib/api';
import { breadcrumbLd, buildMetadata, JsonLd } from '@/lib/seo';
import { EmptyState, PageHeader, Section } from '@/components/ui';
import { abs } from '@/lib/site';

export const revalidate = 300;

export async function generateMetadata() {
  const images = await api.gallery();
  // An empty gallery is a thin page, so it is indexed only once it has photos.
  return buildMetadata({ title: 'Gallery', description: 'Photos of Salvus Pharma products, packaging and events.', path: '/gallery', noindex: !images.length });
}

export default async function Gallery() {
  const images = await api.gallery();
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Gallery', path: '/gallery' }];
  const groups = [...new Set(images.map((i) => i.category || 'Photos'))];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), ...(images.length ? [{ '@type': 'ImageGallery', url: abs('/gallery'), image: images.map((i) => ({ '@type': 'ImageObject', contentUrl: i.imageUrl, name: i.title })) }] : [])]} />
      <PageHeader crumbs={crumbs} title="*Gallery*" lead="Products, packaging and events." />
      <Section>
        {images.length ? groups.map((g) => (
          <div key={g} className="mb-10">
            <h2 className="mb-4 text-xl font-semibold text-ink">{g}</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {images.filter((i) => (i.category || 'Photos') === g).map((i) => (
                <li key={i.id}><figure className="card overflow-hidden">
                  {/* Admin supplies arbitrary hosts, so next/image remote patterns do not apply. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.imageUrl} alt={i.alt || i.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  <figcaption className="p-3 text-sm text-ink-2">{i.title}</figcaption>
                </figure></li>
              ))}
            </ul>
          </div>
        )) : <EmptyState title="Photos coming soon">No photos have been published yet.</EmptyState>}
      </Section>
    </>
  );
}
