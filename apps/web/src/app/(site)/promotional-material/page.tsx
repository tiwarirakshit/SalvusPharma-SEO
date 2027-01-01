import Link from 'next/link';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { buttonClass, FaqList, PageHeader, Section } from '@/components/ui';
import { InquiryButton } from '@/components/Inquiry';

export const metadata = buildMetadata({ title: 'Pharma Promotional Material for PCD Franchise', description: 'Visual aids, product cards, leave-behind leaflets, sample bags and reminder items: what each is for and what to ask before ordering.', path: '/promotional-material' });

const ITEMS = [
  ['Visual aid', 'A folder or screen deck shown to a doctor during a call.', 'Check that every claim matches the approved label.'],
  ['Product card or leave-behind leaflet', 'A short summary of one brand left with the prescriber.', 'Composition, dosage form and safety information must be correct.'],
  ['Product list and price list', 'Used with chemists and stockists to book orders.', 'Ask for the date of the list so old rates are not quoted.'],
  ['MR bag and order pad', 'Working kit for the field team.', 'Confirm quantity per territory and reorder cost.'],
  ['Reminder items', 'Low value items carrying the brand name.', 'The UCPMP 2024 code limits what may be given to healthcare professionals.'],
  ['Catch covers and literature', 'Single sheets for a new launch or a season.', 'Ask who prints reorders and how long they take.'],
];
const FAQ = [
  { q: 'What promotional material does a PCD franchise partner need?', a: 'Usually a visual aid, product cards, a current price list and an order pad. Start with the brands you will actually detail, and add items once doctor coverage is steady.' },
  { q: 'Is promotional material free with a franchise?', a: 'It differs between companies. Ask in writing which items are supplied, in what quantity, how often, and what is charged.' },
  { q: 'Can gifts be given to doctors?', a: 'The Uniform Code for Pharmaceutical Marketing Practices 2024 restricts gifts and benefits to healthcare professionals and their families. Read the current code before planning any item.' },
  { q: 'Who is responsible for claims in the material?', a: 'The marketing company answers for its promotion, but do not use any material with claims that go beyond the approved label. Report errors before using it.' },
];

export default function Promo() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'Promotional material', path: '/promotional-material' }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(FAQ)]} />
      <PageHeader crumbs={crumbs} title="Promotional *material*" lead="What field teams use to promote a pharma range, and what to confirm before you rely on it." />
      <Section eyebrow="Kit" title="What to *ask for*">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ITEMS.map(([t, d, c]) => (
            <li key={t} className="card p-5"><h3 className="font-semibold text-ink">{t}</h3><p className="mt-1 text-sm text-ink-2">{d}</p><p className="mt-2 text-sm text-muted">{c}</p></li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <InquiryButton type="PRICE_LIST" className={buttonClass('primary', 'md')}>Ask what is supplied</InquiryButton>
          <Link href="/blog/topic/pcd-franchise" className={buttonClass('ghost', 'md')}>Franchise guides</Link>
        </div>
      </Section>
      <Section tone="alt" eyebrow="Answers" title="Frequently asked *questions*"><div className="max-w-3xl"><FaqList faq={FAQ} /></div></Section>
    </>
  );
}
