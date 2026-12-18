import { notFound } from 'next/navigation';
import { ResourceManager } from '@/admin/ResourceManager';
import { RESOURCES } from '@/admin/resources';

export default async function ResourcePage({ params }: { params: Promise<{ resource: string }> }) {
  const cfg = RESOURCES[(await params).resource];
  if (!cfg) notFound();
  return <ResourceManager config={cfg} />;
}
