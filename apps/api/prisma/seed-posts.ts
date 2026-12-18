export interface SeedPost {
  slug: string;
  title: string;
  excerpt: string;
  type: 'ARTICLE' | 'MOLECULE_GUIDE' | 'REGULATORY_FAQ';
  keyword: string;
  molecule?: string;
  answerSummary: string;
  metaTitle: string;
  metaDescription: string;
  faq: { q: string; a: string }[];
  bodyMarkdown: string;
  daysAgo: number;
}

const DISCLAIMER = '\n\n---\n\n*For trade and informational purposes only. Not medical advice. Consult a registered medical practitioner before use.*\n';

export const POSTS: SeedPost[] = [
  {
    slug: 'how-to-start-pcd-pharma-franchise-india',
    title: 'How to Start a PCD Pharma Franchise in India: Step-by-Step Guide',
    excerpt: 'A practical walkthrough of licences, investment, product selection and territory planning for a PCD pharma franchise.',
    type: 'ARTICLE',
    keyword: 'how to start pcd pharma franchise',
    answerSummary: 'To start a PCD pharma franchise in India, obtain a wholesale drug licence and GST registration, choose a WHO-GMP certified manufacturer, select a district-level territory and an initial product range, sign the franchise agreement and place a first order. Typical starting investment ranges from a few lakh rupees depending on range and stock.',
    metaTitle: 'How to Start a PCD Pharma Franchise in India | Salvus Pharma',
    metaDescription: 'Step-by-step guide to starting a PCD pharma franchise in India: licences, territory, product range, investment and agreement checklist.',
    faq: [
      { q: 'What licences are needed for a PCD pharma franchise?', a: 'You need a wholesale drug licence (Form 20B and 21B) from the state drug control authority, plus GST registration. Retail-only setups need Form 20 and 21 instead.' },
      { q: 'How much investment is required?', a: 'It depends on the product range and opening stock. Many partners begin with a modest first order and scale up as district coverage grows. Ask the company for its minimum order value.' },
      { q: 'Does the company provide marketing support?', a: 'Reputable PCD companies provide visual aids, brochures, price lists and promotional inputs. Confirm exactly what is included in writing before signing.' },
      { q: 'How long does it take to get started?', a: 'Once your licence is ready, onboarding and the first dispatch can be completed within one to two weeks.' },
    ],
    bodyMarkdown: `A PCD (Propaganda cum Distribution) franchise lets you market and distribute a manufacturer's branded medicines in an exclusive territory. The steps below summarise what a first-time partner needs.

## Step-by-step process

1. Register your firm and obtain GST.
2. Apply for a wholesale drug licence from your state drug control office.
3. Shortlist WHO-GMP certified manufacturers and compare their [product range](/products).
4. Confirm district or state exclusivity, for example [PCD pharma franchise in Uttar Pradesh](/pcd-pharma-franchise/uttar-pradesh).
5. Sign the agreement and place a first order.

## What to compare before choosing a company

| Factor | What to check | Why it matters |
| --- | --- | --- |
| Certification | WHO-GMP, valid licences | Quality and regulatory assurance |
| Territory | Exclusive district or state rights | Avoids internal competition |
| Range | Therapy mix and combinations such as [Pantoprazole](/molecules/pantoprazole) | Prescriber relevance |
| Support | Visual aids, samples policy, MOQ | Speed of market entry |

## Choosing your initial product range

Begin with high-frequency therapy areas: gastro, pain, antibiotics, and vitamins. Products such as [Pantosal 40](/products/pantosal-40) and [Azisal 500](/products/azisal-500) are common starting points because prescribers already know the molecules.

## Common mistakes to avoid

- Signing without written territory exclusivity.
- Ignoring batch-wise Certificates of Analysis.
- Over-stocking slow-moving combinations in the first order.

## Frequently asked questions

### What licences are needed for a PCD pharma franchise?

A wholesale drug licence (Form 20B and 21B) and GST registration.

### How much investment is required?

It depends on range and opening stock; ask for the minimum order value.
${DISCLAIMER}`,
    daysAgo: 30,
  },
  {
    slug: 'pcd-franchise-vs-third-party-manufacturing',
    title: 'PCD Franchise vs Third-Party Manufacturing: Which Model Is Right for You?',
    excerpt: 'Compare investment, control, branding and risk between PCD franchise and third-party (contract) manufacturing.',
    type: 'ARTICLE',
    keyword: 'pcd franchise vs third party manufacturing',
    answerSummary: 'A PCD franchise lets you sell the manufacturer\'s existing brands in a territory with low investment, while third-party manufacturing lets you create your own brand, formulations and packaging at higher minimum order quantities. Choose PCD for speed and low risk, and third-party manufacturing for brand ownership and margins.',
    metaTitle: 'PCD Franchise vs Third-Party Manufacturing | Salvus Pharma',
    metaDescription: 'Compare PCD pharma franchise and third-party manufacturing on investment, brand ownership, MOQ, margins and risk before you decide.',
    faq: [
      { q: 'Which model needs lower investment?', a: 'A PCD franchise generally needs lower upfront investment because brands, artwork and registrations already exist.' },
      { q: 'Can I own my brand in a PCD franchise?', a: 'No. The brand belongs to the manufacturer. Brand ownership is possible through third-party manufacturing.' },
      { q: 'Is third-party manufacturing riskier?', a: 'It carries higher MOQ and inventory risk, but gives better long-term margin control and brand equity.' },
      { q: 'Can I start with PCD and move to third-party later?', a: 'Yes. Many distributors start with PCD to learn the market and later launch their own brands.' },
    ],
    bodyMarkdown: `Both models are legitimate ways to enter pharma marketing in India. The right one depends on capital, appetite for risk and brand ambitions.

## Quick comparison

| Parameter | PCD franchise | Third-party manufacturing |
| --- | --- | --- |
| Investment | Low to moderate | Moderate to high |
| Brand | Manufacturer's brand | Your own brand |
| MOQ | Small initial orders | Batch-size driven |
| Artwork and registration | Provided | Your responsibility |
| Time to market | 1 to 2 weeks | 4 to 8 weeks |
| Margin control | Fixed price list | Higher, self-determined |

## When PCD franchise is the better fit

Pick PCD if you want to start quickly with established brands, limited capital and manufacturer-backed promotional material. You can browse the [full product catalogue](/products) and check district availability, for example [Pune](/pcd-pharma-franchise/maharashtra/pune).

## When third-party manufacturing is the better fit

Pick contract manufacturing if you plan to build a brand with exclusive artwork, custom compositions and long-term pricing power. Evaluate the manufacturer's WHO-GMP status, stability data and batch records.

## Frequently asked questions

### Which model needs lower investment?

PCD, because brands and artwork already exist.

### Can I own my brand in a PCD franchise?

No, ownership stays with the manufacturer.
${DISCLAIMER}`,
    daysAgo: 24,
  },
  {
    slug: 'pantoprazole-uses-forms-combinations-trade-guide',
    title: 'Pantoprazole: Uses, Dosage Forms and Common Combinations (Trade Guide)',
    excerpt: 'Reference guide to pantoprazole formulations, label indications and sourcing considerations for distributors.',
    type: 'MOLECULE_GUIDE',
    keyword: 'pantoprazole tablets',
    molecule: 'Pantoprazole',
    answerSummary: 'Pantoprazole is a proton pump inhibitor used under medical supervision for GERD, gastric and duodenal ulcers and erosive oesophagitis. Common trade formats are 40 mg gastro-resistant tablets and fixed-dose combinations with domperidone SR. Distributors should verify enteric coating, stability data and WHO-GMP manufacturing.',
    metaTitle: 'Pantoprazole Tablets: Uses, Forms & Combinations | Salvus Pharma',
    metaDescription: 'Trade guide to pantoprazole 40 mg tablets and pantoprazole + domperidone SR combinations: indications, packing and sourcing checklist.',
    faq: [
      { q: 'What is pantoprazole used for?', a: 'Pantoprazole is a proton pump inhibitor prescribed for gastro-oesophageal reflux disease, peptic ulcers and erosive oesophagitis. It is used as directed by a doctor.' },
      { q: 'What strengths are commonly marketed?', a: 'The most common strengths are 20 mg and 40 mg gastro-resistant tablets, along with 40 mg injectable vials.' },
      { q: 'Why is a pantoprazole and domperidone combination popular?', a: 'Prescribers use it where acid suppression and relief from nausea or delayed gastric emptying are both needed.' },
      { q: 'What should a distributor check when sourcing?', a: 'Check enteric-coating integrity, dissolution and stability data, batch Certificates of Analysis and the manufacturer\'s WHO-GMP certificate.' },
    ],
    bodyMarkdown: `Pantoprazole is among the most prescribed proton pump inhibitors in India. This guide summarises label-level information relevant to trade partners; it is not clinical advice.

## Key facts

| Attribute | Detail |
| --- | --- |
| Class | Proton pump inhibitor |
| Common strengths | 20 mg, 40 mg |
| Typical forms | Gastro-resistant tablet, injection |
| Common combinations | With domperidone SR |

## Label indications

Pantoprazole is indicated for GERD, gastric and duodenal ulcers and erosive oesophagitis, as determined by a registered practitioner. See the [pantoprazole molecule page](/molecules/pantoprazole) for related products.

## Salvus formulations

- [Pantosal 40](/products/pantosal-40): Pantoprazole 40 mg gastro-resistant tablets, 10x10 Alu-Alu.
- [Pantosal-D SR](/products/pantosal-d-sr): Pantoprazole 40 mg + Domperidone 30 mg SR capsules.

## Sourcing checklist for distributors

1. WHO-GMP certificate and valid manufacturing licence.
2. Enteric coating and dissolution data.
3. Batch-wise Certificate of Analysis.
4. Alu-Alu packing to protect from moisture.

## Frequently asked questions

### What is pantoprazole used for?

GERD, peptic ulcers and erosive oesophagitis under medical supervision.

### What strengths are commonly marketed?

20 mg and 40 mg.
${DISCLAIMER}`,
    daysAgo: 18,
  },
  {
    slug: 'azithromycin-500-composition-packing-sourcing-guide',
    title: 'Azithromycin 500 mg: Composition, Packing and Sourcing Guide',
    excerpt: 'What buyers should know about azithromycin 500 mg tablets: composition, packing formats and quality checks.',
    type: 'MOLECULE_GUIDE',
    keyword: 'azithromycin 500 mg tablets',
    molecule: 'Azithromycin',
    answerSummary: 'Azithromycin 500 mg tablets contain the macrolide antibiotic azithromycin and are prescribed by doctors for susceptible respiratory, skin and certain sexually transmitted infections. Trade packs are usually 10x3 Alu-Alu strips. Buyers should verify film coating, assay and WHO-GMP certification and avoid promoting antibiotics without prescription.',
    metaTitle: 'Azithromycin 500 mg Tablets: Composition & Sourcing | Salvus Pharma',
    metaDescription: 'Azithromycin 500 mg tablet guide for distributors: composition, packing, quality checks and responsible-use notes.',
    faq: [
      { q: 'What class of drug is azithromycin?', a: 'Azithromycin is a macrolide antibiotic. It is a prescription-only medicine in India.' },
      { q: 'What is the standard pack for azithromycin 500 mg?', a: 'A 10x3 Alu-Alu strip pack is the most common trade format.' },
      { q: 'Can antibiotics be promoted freely?', a: 'Antibiotics are Schedule H medicines. Promotion should follow applicable regulations and encourage responsible, prescription-based use.' },
    ],
    bodyMarkdown: `Azithromycin is a widely prescribed macrolide antibiotic. This guide focuses on trade and quality aspects.

## Product snapshot

| Attribute | Detail |
| --- | --- |
| Composition | Azithromycin 500 mg per film-coated tablet |
| Class | Macrolide antibiotic |
| Pack | 10x3 Alu-Alu |
| Schedule | Prescription (Schedule H) |

## Our formulation

[Azisal 500](/products/azisal-500) is manufactured in a WHO-GMP certified facility with batch-wise analysis. See all [antibiotics](/divisions/antibiotics-anti-infectives) and the [azithromycin molecule page](/molecules/azithromycin).

## Quality checks before sourcing

1. Assay and dissolution on a recent batch.
2. Film-coat uniformity and moisture protection.
3. Clear storage and shelf-life labelling.

## Responsible use

Antibiotic resistance is a public health concern. Promote only to qualified prescribers and always stress the full prescribed course.

## Frequently asked questions

### What class of drug is azithromycin?

A macrolide antibiotic available on prescription.

### What is the standard pack?

10x3 Alu-Alu.
${DISCLAIMER}`,
    daysAgo: 12,
  },
  {
    slug: 'who-gmp-vs-schedule-m-what-buyers-should-verify',
    title: 'WHO-GMP vs Schedule M: What Pharma Buyers Should Verify',
    excerpt: 'Understand the difference between WHO-GMP certification and Schedule M compliance, and the documents to request.',
    type: 'REGULATORY_FAQ',
    keyword: 'who gmp vs schedule m',
    answerSummary: 'Schedule M is the Indian regulation that sets Good Manufacturing Practice requirements for drug manufacturers, enforced by state and central regulators. WHO-GMP is a certification based on World Health Organization GMP guidance, issued by the Indian regulator for export or trade purposes. Buyers should ask for both the manufacturing licence and a current WHO-GMP certificate.',
    metaTitle: 'WHO-GMP vs Schedule M: Buyer Verification Checklist',
    metaDescription: 'WHO-GMP and Schedule M explained for pharma buyers: what each means, differences and the documents to request from manufacturers.',
    faq: [
      { q: 'Is Schedule M mandatory?', a: 'Yes. Schedule M of the Drugs and Cosmetics Rules sets GMP requirements that licensed manufacturers in India must comply with.' },
      { q: 'Is WHO-GMP mandatory?', a: 'WHO-GMP certification is not mandatory for domestic sale but is widely requested by buyers and required for many export markets.' },
      { q: 'Which documents should I ask for?', a: 'Ask for the manufacturing licence, a current WHO-GMP certificate, product permission and recent batch Certificates of Analysis.' },
      { q: 'How can I verify a certificate?', a: 'Cross-check the certificate number and validity with the issuing regulatory authority and confirm the plant address matches your supplier.' },
    ],
    bodyMarkdown: `Buyers often use the terms interchangeably, but Schedule M and WHO-GMP are different instruments.

## Difference at a glance

| Aspect | Schedule M | WHO-GMP |
| --- | --- | --- |
| Nature | National regulation | Certification based on WHO guidance |
| Applies to | All licensed Indian manufacturers | Manufacturers who apply and qualify |
| Issued by | Drugs and Cosmetics Rules, enforced by regulators | Regulatory authority on inspection |
| Typical use | Licence compliance | Export and quality assurance |

## What to request from a manufacturer

1. Valid manufacturing licence.
2. Current WHO-GMP certificate covering the dosage form you buy.
3. Product permission and batch Certificates of Analysis.
4. Stability data on request.

Read more about our [certifications](/certifications) and [regulatory information](/regulatory).

## Frequently asked questions

### Is Schedule M mandatory?

Yes, for licensed manufacturers in India.

### Is WHO-GMP mandatory?

Not for domestic sale, but widely requested.
${DISCLAIMER}`,
    daysAgo: 8,
  },
  {
    slug: 'drug-licence-requirements-pharma-distribution-business',
    title: 'Drug Licence Requirements for Starting a Pharma Distribution Business',
    excerpt: 'A regulatory FAQ on wholesale drug licence forms, eligibility, documents and renewal for pharma distributors.',
    type: 'REGULATORY_FAQ',
    keyword: 'drug licence for pharma distribution',
    answerSummary: 'A pharma distributor in India needs a wholesale drug licence (Forms 20B and 21B for non-scheduled and scheduled drugs) from the state drug control department, along with GST registration. A registered pharmacist or competent person and suitable premises with storage are required. Licences are renewed periodically as per state rules.',
    metaTitle: 'Drug Licence Requirements for Pharma Distribution',
    metaDescription: 'FAQ on wholesale drug licence in India: forms 20B/21B, eligibility, documents, premises and renewal for pharma distributors.',
    faq: [
      { q: 'Which licence is required for wholesale distribution?', a: 'A wholesale drug licence in Form 20B and Form 21B, issued by the state drug control authority.' },
      { q: 'Who is a competent person?', a: 'A person with a graduate degree and a year of experience in dealing with drugs, or a registered pharmacist, as defined by the rules.' },
      { q: 'What premises are required?', a: 'Adequate floor area with storage suitable for drugs, including a refrigerator where cold-chain products are handled.' },
      { q: 'Does a PCD partner always need its own licence?', a: 'Yes. Franchise partners who stock and sell drugs need the appropriate licence in their name.' },
    ],
    bodyMarkdown: `Licensing rules are administered by state drug control departments, so details can vary slightly. Always confirm with your local authority.

## Licence overview

| Licence | Form | Purpose |
| --- | --- | --- |
| Wholesale (non-scheduled) | 20B | Sale of drugs other than Schedule C, C1 and X |
| Wholesale (scheduled) | 21B | Sale of Schedule C and C1 drugs |
| Retail | 20 and 21 | Retail pharmacy |

## Typical documents

1. Proof of constitution of the firm.
2. Premises ownership or rent proof and site plan.
3. Qualification and experience proof of the competent person.
4. Refrigeration and storage details.
5. Fee challan.

Ready to partner with us? Check [PCD franchise availability](/pcd-pharma-franchise) in your state.

## Frequently asked questions

### Which licence is required for wholesale distribution?

Form 20B and Form 21B.

### Does a PCD partner need a licence?

Yes, when stocking and selling drugs.
${DISCLAIMER}`,
    daysAgo: 3,
  },
];
