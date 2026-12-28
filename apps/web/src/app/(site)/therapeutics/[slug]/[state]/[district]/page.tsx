import { ScopePage, scopeMetadata } from '@/components/ScopePage';

export const revalidate = 300;
export const dynamicParams = true;
type P = { params: Promise<{ slug: string; state: string; district: string }> };
export async function generateStaticParams() { return []; }
export async function generateMetadata({ params }: P) { const { slug, state, district } = await params; return scopeMetadata('therapeutic')(slug, state, district); }
export default async function Page({ params }: P) { const { slug, state, district } = await params; return <ScopePage type="therapeutic" slug={slug} state={state} district={district} />; }
