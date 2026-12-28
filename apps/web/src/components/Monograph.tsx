import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Monograph } from '@/lib/types';
import { Section } from '@/components/ui';
import { SourceList } from './Guides';

export const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="card p-6 sm:p-7"><h3 className="text-xl font-semibold tracking-[-0.025em] text-ink">{title}</h3><div className="mt-3 text-ink-2">{children}</div></section>
);
export const Bullets = ({ items }: { items: string[] }) => <ul className="list-disc space-y-1.5 pl-5">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

/** Reference section of a molecule page: what it treats, how it works, safety, trade notes, sources. */
export function MonographSection({ name, slug, m }: { name: string; slug: string; m: Monograph }) {
  return (
    <Section id="monograph" eyebrow="Reference" title={`${name}: uses, side effects and *precautions*`}>
      {m.regulatoryNote && <div className="mb-5"><Block title={`Regulatory status of ${name} in India`}><p>{m.regulatoryNote}</p></Block></div>}
      <div className="grid gap-5 md:grid-cols-2">
        <Block title={`What is ${name} used for?`}><Bullets items={m.uses} /></Block>
        <Block title={`How does ${name} work?`}><p>{m.mechanism}</p></Block>
        <Block title={`What are the side effects of ${name}?`}>
          <p className="font-semibold text-ink">Common</p><Bullets items={m.sideEffects.common} />
          <p className="mt-4 font-semibold text-ink">Serious: get medical help</p><Bullets items={m.sideEffects.serious} />
        </Block>
        <Block title={`Who should be careful with ${name}?`}><Bullets items={m.precautions} /></Block>
        <Block title="Forms, storage and schedule">
          <p>{m.forms}</p><p className="mt-3">{m.storage}</p>{m.schedule && <p className="mt-3"><strong className="text-ink">Schedule:</strong> {m.schedule}</p>}
        </Block>
        <Block title="For distributors and chemists"><p>{m.tradeNote}</p></Block>
      </div>
      <p className="mt-6 max-w-[68ch] text-sm text-muted">General information, not medical advice. Use {name} only as prescribed by a registered medical practitioner. <Link className="link-u font-semibold text-accent" href={`/hi/molecules/${slug}`} hrefLang="hi" lang="hi">हिंदी में पढ़ें</Link></p>
      <SourceList sources={m.sources} />
    </Section>
  );
}
