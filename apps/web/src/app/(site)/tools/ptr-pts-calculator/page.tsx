import Link from 'next/link';
import { abs } from '@/lib/site';
import { breadcrumbLd, buildMetadata, faqLd, JsonLd } from '@/lib/seo';
import { FaqList, PageHeader, Section } from '@/components/ui';
import { PtrCalculator } from '@/components/PtrCalculator';
import { tradePrices } from '@/lib/margin';

const path = '/tools/ptr-pts-calculator';
export const metadata = buildMetadata({ title: 'PTR and PTS Calculator for Pharma (GST Included)', description: 'Free PTR and PTS calculator. Enter the MRP, GST rate and margins to get price to retailer, price to stockist and your gross margin per unit.', path });
const ex = tradePrices({ mrp: 105, gst: 5, retailer: 20, stockist: 10 });
const FAQ = [
  { q: 'How do you calculate PTR from MRP?', a: 'First remove GST: divide the MRP by 1 plus the GST rate. Then take off the retailer margin. With an MRP of ₹105, 5% GST and a 20% retailer margin, the price before GST is ₹100 and the PTR is ₹80.' },
  { q: 'How do you calculate PTS from PTR?', a: `Take the stockist margin off the PTR. With a PTR of ₹${ex.ptr.toFixed(0)} and a 10% stockist margin, the PTS is ₹${ex.pts.toFixed(0)}, before GST.` },
  { q: 'Are 20% and 10% margins fixed by law?', a: 'No, they are a common trade convention for medicines outside price control. Price-controlled medicines follow the margin rules in the DPCO, so change the percentages to match your product and agreement.' },
  { q: 'Does this calculator include schemes and discounts?', a: 'No. Free goods, cash discounts, freight, expiry and promotion costs are not included. Subtract them separately to see what you really keep.' },
];

export default function Calculator() {
  const crumbs = [{ name: 'Home', path: '/' }, { name: 'PTR and PTS calculator', path }];
  return (
    <>
      <JsonLd data={[breadcrumbLd(crumbs), faqLd(FAQ), { '@type': 'WebApplication', name: 'PTR and PTS calculator', url: abs(path), applicationCategory: 'BusinessApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' } }]} />
      <PageHeader crumbs={crumbs} title="PTR and PTS *calculator*" lead="PTR is the price to the retailer and PTS is the price to the stockist. Enter the MRP and margins to work out both, before GST." badge="Free tool" />
      <Section><PtrCalculator /></Section>
      <Section tone="alt" eyebrow="Formula" title="How the *numbers* work">
        <ol className="max-w-3xl list-decimal space-y-2 pl-5 text-ink-2">
          <li>Price before GST = MRP ÷ (1 + GST rate)</li>
          <li>PTR = price before GST × (1 − retailer margin)</li>
          <li>PTS = PTR × (1 − stockist margin)</li>
        </ol>
        <p className="mt-5 max-w-3xl text-ink-2">Companies do not all apply margins the same way. Check the basis with your supplier. Read <Link className="link-u font-semibold text-accent" href="/blog/ptr-pts-meaning-margin-calculation">PTR and PTS explained with examples</Link> and <Link className="link-u font-semibold text-accent" href="/blog/gst-on-medicines">GST on medicines</Link>.</p>
      </Section>
      <Section eyebrow="Answers" title="Calculator *FAQ*"><div className="max-w-3xl"><FaqList faq={FAQ} /></div></Section>
    </>
  );
}
