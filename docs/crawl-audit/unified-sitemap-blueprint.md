# Unified sitemap blueprint (Phase 1 crawl audit)

Crawled 2026-12-18 with `crawl.mjs` (UA `SalvusAuditBot/1.0`, concurrency 4, 200ms delay, 10s timeout, manual redirect follow). Raw data: `cafoli-map.json`, `trumac-map.json`.

**Caveat: both crawls hit the 3000-page cap.** Cafoli: 24,158 URLs discovered, 3,000 fetched, 19,167 still queued. Trumac: 9,818 discovered, 3,000 fetched, 5,155 queued. Per-page stats below are from the fetched sample only; sitemap and link-graph counts are complete. The queue was FIFO, seeded from sitemaps in sitemap order, so the Cafoli sample is skewed toward `sitemap-legacy.xml` URLs (root-level slugs that 301 to `/products/*`). The 2,999 redirects counted for Cafoli are therefore a legacy-URL artefact, not a site-wide rate. No site blocked the bot; no JS-rendering was needed (all fetched pages had server-rendered links, jsHint = 0), so Playwright was not used.

## cafoli.in

**Robots**: `User-agent: * Allow: /` with `Content-Signal: search=yes,ai-train=no`. Explicitly blocks GPTBot, ClaudeBot, anthropic-ai, CCBot, Google-Extended, Applebot-Extended, Amazonbot, Bytespider, PetalBot, Baiduspider and others. Salvus decision: allow AI bots (per ARCHITECTURE.md).

**Sitemaps**: `/sitemap.xml` is an index with 9 children: `sitemap-legacy` (6,177 URLs), `-pages` (110), `-products-1` (5,000), `-products-2` (225), `-molecules` (781), `-taxonomy` (103), `-blogs` (573), `-locations` (77), `-i18n` (187), `-images` (3,557). `/sitemap_index.xml` is 404. 16,790 sitemap URLs, 13,235 unique, so about 3,500 duplicates across children.

**Hierarchy observed** (segment counts among all discovered URLs): `/products/*` (5,351), `/molecules/*` (803), `/blog/*` (583), `/pcd-pharma-franchise/*` (81), `/therapeutics/*` (51), `/pharma-export/*` (50), `/dosage-forms/*` (46), `/divisions/*` (37), `/third-party-manufacturing/*` (33), `/mrp-gst-details/*` (6), `/jobs/*`, `/search`, `/media`, `/Static` (assets), 8 locale prefixes (`/hi /ar /es /fr /pt /ru` ...), plus ~6,000 root-level legacy slugs. Many keyword landing slugs at root (`/gynae-pcd-franchise`, `/derma-pcd-pharma-franchise`).

**Strongest patterns**
- Clean no-trailing-slash URLs, absolute self-canonicals (0 canonical mismatches in sample; 10 pages with no canonical were the 404s).
- Rich server-side JSON-LD on every page: Organization, LocalBusiness, WebSite+SearchAction, BreadcrumbList (2,988), FAQPage (2,906), WebPage, ImageObject, Product/Offer/Brand (105), Substance (2,839 - molecule/drug entity), CollectionPage, ItemList, BlogPosting, AboutPage, ContactPage.
- Taxonomy depth: division, therapeutic, dosage-form, molecule each cross-link to products.
- Dedicated `/mrp-gst-details` (GST/MRP) and `/pharma-export` sections; i18n sitemap.

**Problems**
- Legacy root-slug URLs 301 to `/products/<slug>`; 40 are chains (39 two-hop, 1 three-hop), e.g. `/acetylcysteine-600mg-tablet` > `/products/acetylcysteine-600mg-tablet` > `/products/acetylcysteine-600mg-effervescent-tablet`.
- Legacy keyword pages (`/gynae-pcd`, `/gynae-pcd-franchise`, `/gynae-pcd-pharma-franchise`, ...) all 301 to one division page (`/divisions/matrizen`): many-to-one consolidation, yet legacy URLs still sit in the sitemap (sitemap lists redirecting URLs).
- 8,700+ crawlable `/contact-us?interest=...&goal=...` parameter URLs linked internally (crawl trap / duplicate content).
- 10 sampled 404s present in sitemap (e.g. `/cabergoline-1mg-tablet`, `/isoflurane-100ml`).
- hreflang: only 1 page carried it, despite 6 locale prefixes and an i18n sitemap.
- Sitemap duplicates (13,235 unique of 16,790); `-images` sitemap listed as page sitemap.

**Schema types**: WebPage, ImageObject, BreadcrumbList, FAQPage, Organization, LocalBusiness, WebSite, SearchAction, Person, Substance, MediaObject, Product, DietarySupplement, Brand, CollectionPage, ItemList, AboutPage, Blog, BlogPosting, ContactPage, Offer, Service.

## trumachealthcare.net

**Robots**: blocks ShapBot, `/z5037/`, `/wp-admin/`, filter params (`id=index-`, `ucat=`), feeds, `?s=`, `/wp-json/`; allows admin-ajax. Lists multiple sitemaps. WordPress.

**Sitemaps**: `/sitemap.xml` is 404 on the apex; `/sitemap_index.xml` (10 children) works. Children: `sitemap-static` (3 children), `page-sitemap` 1-9 (about 8,000 URLs), `sitemap-pages-1/-2` (5,000 + 2,946), `post-sitemap`/`sitemap-posts-1` (183), `sitemap-images` (3,547), `sitemap-pdfs` (160), `video-sitemap` (772). 20,745 sitemap URLs, 8,302 unique: the `page-sitemap*` and `sitemap-pages-*` families overlap heavily (about 60% duplicate).

**Hierarchy**: canonical host is `www`, trailing slash always. `/products/<product-brand-slug>/` (branded product pages, 1,942 seen), root-level molecule/generic pages (`/atenolol-50mg-tablet/`, `/gabapentin-100mg-tablet/`, thousands), `/molecules/*` (262), `/pcd-pharma-franchise/`, `/our-product-divisions/`, `/apiwha/product-cards/*.pdf` (1,503 PDF product cards), `/wp-content/uploads/*`. Blog under posts sitemap.

**Strongest patterns**
- 0 redirect chains in sample; only 2 redirects: apex > www (single 301) and `/pcd-pharma-franchise-india-700-products-available/` > `/`.
- Self-canonical on every sampled page, title/meta/H1 present on 100% of sampled pages.
- JSON-LD on every page: Organization, LocalBusiness (+GeoCoordinates, OpeningHoursSpecification), FAQPage (2,991), Product+Offer+Brand (1,547), Substance (1,449), BreadcrumbList (1,450), VideoObject (162).
- Product PDF cards and video sitemap = strong asset layer.

**Problems**
- Apex `/sitemap.xml` 404; sitemap URLs and robots reference `www` while apex 301s (fine, but the apex sitemap probes fail).
- Massive sitemap duplication across page-sitemap and sitemap-pages families.
- Product pages carry no BreadcrumbList (only 1,450 of 3,000 sampled; branded `/products/*` pages lack it); non-breadcrumbed duplicates of generics at root and `/products/`.
- Root-level molecule slugs are flat (no `/molecules/` prefix), dilutes hierarchy; one slug likely truncated (`...selenium-70m-capsule`).
- No hreflang anywhere.
- Home canonical points to `https://www.trumachealthcare.net/` but is served after redirect, correct; no other canonical issues.

**Schema types**: Organization, LocalBusiness, ImageObject, PostalAddress, ContactPoint, GeoCoordinates, OpeningHoursSpecification, Country, BreadcrumbList, ListItem, FAQPage, Question, Answer, Product, Brand, Offer, Substance, VideoObject, Article, ItemList.

## salvuspharma.com route tree (canonical host `https://salvuspharma.com`, no trailing slash, zero redirects)

Rules: one URL per entity; all internal links point directly to the canonical URL (no legacy/alias URLs exist, so no 301 chains at launch); query-param variants carry `noindex` + canonical to the clean URL (never linked); sitemap lists only 200 canonical URLs, deduplicated, split by type.

```
/                                      Home (Organization, WebSite+SearchAction, FAQPage)
/products                              Product catalogue index (paginated via /products?page=N, canonical self; rel prev/next not required)
/products/[slug]                       Product (Product, Offer, Brand, BreadcrumbList, FAQPage)
/divisions                             Divisions index
/divisions/[slug]                      Division (CollectionPage, ItemList, BreadcrumbList)
/molecules                             Molecules index with A-Z jump
/molecules/[letter]                    A-Z listing, letter = a..z (ItemList)   [route /molecules/[slug] resolves letter OR molecule; single-char = letter]
/molecules/[slug]                      Molecule (Substance, FAQPage, BreadcrumbList)
/pcd-pharma-franchise                  PCD hub (Service, FAQPage)
/pcd-pharma-franchise/[state]          State page (Service, ItemList of districts)
/pcd-pharma-franchise/[state]/[district]   District page; city pages are districts or cities slugged under the state: /pcd-pharma-franchise/[state]/[district-or-city]
/third-party-manufacturing             Third-party / contract manufacturing (Service)
/regulatory                            Regulatory hub
/regulatory/gst                        GST and MRP guide
/regulatory/schedule-h                 Schedule H guide
/regulatory/schedule-h1                Schedule H1 guide
/regulatory/[slug]                     Other regulatory guides (drug licence, CDSCO, etc.)
/blog                                  Blog index (paginated /blog?page=N)
/blog/[slug]                           Post (BlogPosting, BreadcrumbList)
/blog/[slug].md                        Markdown/LLM view of post
/about                                 About (AboutPage, Organization)
/certifications                        WHO-GMP, GMP, ISO certifications (ItemList)
/contact                               Contact (ContactPage, LocalBusiness)
/sitemap                               HTML sitemap (links to all hubs and A-Z letters)
/sitemap.xml  /sitemap-[type]-[n].xml  XML sitemaps (index + products, molecules, locations, blog, pages)
/robots.txt   /llms.txt                Allow AI bots; Disallow /admin and /api
/admin/*                               Disallowed, noindex (not in sitemap)
```

Design notes drawn from the audit:
- Adopt Cafoli's clean taxonomy (`/products`, `/molecules`, `/divisions`, `/pcd-pharma-franchise`) and its schema depth (Substance, FAQPage, Breadcrumb on every page); adopt Trumac's flawless canonical/redirect hygiene and PDF/video asset sitemaps (add `/sitemap-assets` later).
- Reject Trumac's flat root-level molecule slugs and Cafoli's root-level legacy keyword slugs; every entity gets a typed prefix.
- Reject trailing slashes (Trumac) in favour of none (Cafoli, ARCHITECTURE.md rule).
- Reject Cafoli's crawlable `contact-us?interest=` params; use `/contact` with a form field, or noindex params.
- Add hreflang only if locale routes ship; otherwise omit (both competitors have it effectively unimplemented).
- Keep sitemap children single-sourced to avoid the 60% duplication seen on Trumac and ~21% on Cafoli.
- Franchise coverage: Cafoli has only ~81 location URLs and Trumac one page, so state > district > city pages are an open gap to exploit.
