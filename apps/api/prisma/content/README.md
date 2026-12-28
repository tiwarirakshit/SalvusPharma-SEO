# Editorial content source

Files here are loaded into the database by `npm -w apps/api run seed:content` (idempotent upsert by slug). `npm -w apps/api run content:check` validates them first.

## Accuracy rules (apply to every file)
1. Write original text. Never copy or closely paraphrase a competitor or a source.
2. Verify every law, form number, rate, date, limit and fee against an official or primary source (cdsco.gov.in, egazette, cbic-gst.gov.in, nppa.gov.in, pharma-dept.gov.in, fssai.gov.in, DailyMed, EMC, WHO) and list it in `sources`. If it cannot be verified, leave it out or say the reader must confirm it with the authority.
3. Do not invent facts about Salvus Pharma: no founding year, partner counts, minimum order, prices, plant names, certificate numbers, delivery times, testimonials or export history. Where a reader needs one, write "ask for it in writing".
4. No invented statistics, no named competitor claims, no "best / No. 1 / guaranteed" language, no income promises.
5. Medicines: factual, label-based, class-level. No dose instructions for patients, no cure claims, no brand comparison. Always "as prescribed by a registered medical practitioner".
6. Never claim that a page was medically or legally reviewed.
7. Plain Indian English (or natural Hindi). Short sentences. No filler introductions. No em dashes.

## posts/<slug>.md
```
---
{ JSON front matter }
---
markdown body
```
Front matter keys (all required unless marked optional):
- `slug` (equals the file name), `title` (H1, max 90 chars)
- `metaTitle` (30-60 chars, no brand suffix), `metaDescription` (110-155 chars)
- `excerpt` (1-2 sentences), `keyword` (the main search query)
- `type`: ARTICLE | MOLECULE_GUIDE | REGULATORY_FAQ
- `topic`: pcd-franchise | licences-compliance | pricing-tax | manufacturing | export | medicine-lists | business-growth
- `lang`: en | hi
- `translationOf` (optional): slug of the English original
- `answerSummary`: 40-70 words. Directly answers the main query with no preamble; must make sense when quoted alone by an AI assistant.
- `faq`: 4-6 `{ "q", "a" }`, phrased as people really ask; answers 25-70 words, self-contained
- `sources`: 2+ `{ "title", "url" }` that you opened. Business how-to posts may have 1.

Body: 800-1400 words, starts with `##` (no H1, no repeated summary, no FAQ section, no sources section; these are rendered from front matter). H2s phrased as the sub-questions people search. At least one table or numbered list. 4-8 internal links as root-relative paths, only to:
`/products` `/molecules` `/molecules/<slug>` `/divisions` `/therapeutics` `/therapeutics/<slug>` `/dosage-forms/<slug>` `/pcd-pharma-franchise` `/pcd-pharma-franchise/<state>` `/third-party-manufacturing` `/regulatory` `/glossary` `/tools/ptr-pts-calculator` `/contact` and `/blog/<slug>` where the slug exists in `posts/` or is assigned in the plan below.

## molecules/<slug>.json
```
{ "slug", "description": "2-3 sentence answer-first definition, 40-70 words",
  "schedule": "e.g. Schedule H (prescription only)", or "" if not verified,
  "mechanism": "40-80 words",
  "uses": ["1-7 label-based indications: never pad with rephrased, duplicate or off-label uses"],
  "sideEffects": { "common": [..], "serious": [..] },
  "precautions": ["4-7 items: contraindications, interactions, pregnancy, renal/hepatic"],
  "forms": "sentence on dosage forms and strengths commonly marketed in India",
  "storage": "one sentence",
  "tradeNote": "2-3 sentences for a distributor: therapy segment, prescriber types, handling or record-keeping duty",
  "faq": [5-6 {q,a}],
  "hi": { "name": "Devanagari name", "title": "<name> के उपयोग ...", "description": "...", "uses": [..], "howItWorks": "...", "sideEffects": [..], "precautions": [..], "faq": [4-5 {q,a}] },
  "sources": [2+ {title,url}] }
```

### Molecules that are not in `seed-data.ts` (phase 2)
Add these keys; the seed creates the row from them:
- `name` (e.g. "Rosuvastatin", "Telmisartan + Amlodipine"), `therapeuticClass` (short), `aliases` (synonyms and spellings, may be empty), `metaTitle` (20-60 chars, e.g. "Rosuvastatin: Uses, Side Effects, Forms"), `metaDescription` (110-155 chars)
- `category`: one of analgesics-nsaids, antibacterials-antibiotics, antifungals, anthelmintics, antihistamines-anti-allergics, respiratory-cold-cough, gastroenterology-antacids, cardiovascular-hypertension, antidiabetics, neurology-neuropathic-pain, vitamins-minerals-nutraceuticals, dermatology, gynaecology, pediatrics, orthopedics, psychiatry, ophthalmology, urology-nephrology, oncology, immunology-rheumatology, antivirals-antimalarials, endocrinology-hormones
- `components` (combinations only): slugs of the ingredients that have a page
- `regulatoryNote` (combinations and restricted drugs): the Indian position. Several combinations are prohibited or restricted by Section 26A notifications. If a combination or strength is banned, say so first, in `description` too. If the status cannot be confirmed, write that the reader must check the current CDSCO list.

These are reference pages. Never say or imply that Salvus Pharma makes, stocks or supplies the medicine; `tradeNote` covers the therapy segment, record keeping and storage only.

Glossary terms and the manufacturing landing pages live in `apps/web/src/content/` and are checked by the same command.

## Post plan (slugs that may be cross-linked)
pcd-franchise: what-is-pcd-pharma-franchise, pcd-pharma-franchise-cost-investment, documents-required-pcd-pharma-franchise, monopoly-rights-pcd-pharma-franchise, pcd-vs-stockist-vs-distributor, pcd-franchise-agreement-clauses, pcd-franchise-for-medical-representatives, pcd-franchise-for-chemists, first-order-product-list-pcd-franchise, how-to-choose-pcd-pharma-company, how-to-promote-pcd-products-ethically, is-pcd-pharma-franchise-profitable
licences-compliance: wholesale-drug-licence-form-20b-21b, retail-drug-licence-form-20-21, schedule-h-drugs, schedule-h1-drugs-register, schedule-x-drugs, schedule-c-c1-drugs-storage, schedule-g-drugs, revised-schedule-m-gmp, ucpmp-2024-pharma-marketing-code, drug-label-rules-96-97, banned-fdc-list-how-to-check, fssai-licence-nutraceutical-distribution
pricing-tax: gst-on-medicines, hsn-codes-for-medicines, dpco-nppa-price-control, ptr-pts-meaning-margin-calculation, expiry-breakage-returns-pharma, drug-inspection-checklist-wholesaler, pharma-brand-name-trademark-class-5
manufacturing: third-party-manufacturing-process-documents, third-party-manufacturing-moq, loan-licence-vs-third-party-manufacturing, how-to-read-certificate-of-analysis, blister-vs-alu-alu-packaging, pharma-artwork-approval-checklist
export: pharma-export-from-india-documents, copp-certificate-pharmaceutical-product, export-registration-africa-asia-guide
hi: pcd-pharma-franchise-kya-hai, drug-licence-kaise-banaye, medicine-business-kaise-shuru-kare, ptr-pts-kya-hota-hai, schedule-h-h1-x-kya-hai
Phase 2 posts and molecules: `docs/content-plan/phase2-plan.json` (all of those slugs may be cross-linked).
Existing: how-to-start-pcd-pharma-franchise-india, pcd-franchise-vs-third-party-manufacturing, drug-licence-requirements-pharma-distribution-business, who-gmp-vs-schedule-m-what-buyers-should-verify, pantoprazole-uses-forms-combinations-trade-guide, azithromycin-500-composition-packing-sourcing-guide
