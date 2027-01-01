# Salvus Pharma — Architecture & Contract

Monorepo (npm workspaces): `apps/api` (NestJS+Prisma+PG+Redis), `apps/web` (Next.js App Router, includes `/admin`), `infra/`, `docs/`.
Decision: admin panel lives inside Next.js as route group `/admin` (client-side, talks to NestJS with JWT). `apps/admin` is NOT a separate workspace.

## Ports / env
- API `http://localhost:4000`, global prefix `/api/v1`, Swagger `/api/docs`
- Web `http://localhost:3000`
- `DATABASE_URL=postgresql://salvus:salvus@localhost:5432/salvus`
- `REDIS_URL=redis://localhost:6379`
- `JWT_SECRET`, `JWT_REFRESH_SECRET`, `ENCRYPTION_KEY` (32+ chars, AES-256-GCM for stored Anthropic key)
- `ANTHROPIC_API_KEY` (optional fallback; admin-stored key wins)
- Web: `API_URL=http://localhost:4000/api/v1` (server-side), `NEXT_PUBLIC_API_URL` (browser), `NEXT_PUBLIC_SITE_URL=https://salvuspharma.com`, `NEXT_PUBLIC_WHATSAPP=919999999999`
- Admin seed: `admin@salvuspharma.com` / `ChangeMe!2026` (SUPER_ADMIN)

## Public REST contract (JSON, no auth)
- `GET /divisions` → `[{id,slug,name,description,icon,productCount}]`
- `GET /dosage-forms` → `[{id,slug,name}]`
- `GET /products?division=&form=&q=&page=1&limit=24` → `{items:[Product],total,page,limit}`
- `GET /products/:slug` → `Product & {related:[Product]}`
  Product = `{id,slug,name,composition,packing,mrp,indications,whoGmpNotes,imageUrl,metaTitle,metaDescription,division:{slug,name},dosageForm:{slug,name},molecules:[{slug,name}],updatedAt}`
- `GET /molecules?letter=A` → `[{id,slug,name,letter,productCount}]`
- `GET /molecules/:slug` → `{id,slug,name,letter,description,therapeuticClass,faq:[{q,a}],products:[Product],relatedPosts:[PostSummary]}`
- `GET /locations/states` → `[{id,slug,name,districtCount}]`
- `GET /locations/states/:state` → `{id,slug,name,intro,districts:[{id,slug,name}]}`
- `GET /locations/:state/:district` → `{state:{slug,name},district:{id,slug,name,intro,availability:'AVAILABLE'|'LIMITED'|'TAKEN',faq:[{q,a}],cities:[{slug,name}]},featuredProducts:[Product]}`
- `GET /posts?type=&page=&limit=` → `{items:[PostSummary],total,page,limit}`; PostSummary=`{id,slug,title,excerpt,type:'ARTICLE'|'MOLECULE_GUIDE'|'REGULATORY_FAQ',publishedAt,readingMinutes}`
- `GET /posts/:slug` → `PostSummary & {answerSummary,bodyMarkdown,bodyHtml,toc:[{id,text,level}],faq:[{q,a}],metaTitle,metaDescription,canonicalUrl,ogImage,jsonLd:object[],updatedAt}`
- `POST /leads` `{type:'FRANCHISE'|'PRICE_LIST'|'WHATSAPP'|'CONTACT',name,phone,email?,company?,state?,district?,message?,productSlug?,sourcePath?}` → `{id}`
- `GET /seo/redirects` → `[{from,to,status}]` (web middleware, cached)
- `GET /seo/sitemap/:name` (`index|products|molecules|locations|blogs|pages`) → `application/xml`
- `GET /seo/llms.txt`, `GET /seo/llms-full.txt` → `text/plain; charset=utf-8` (admin override honored)
- `GET /seo/robots.txt` → text/plain (admin override honored; default allow-list of AI bots)
- `POST /track/crawler` `{userAgent,path,status?}` → 204 (stores only if UA matches known bot)
- Auth: `POST /auth/login {email,password}` → `{accessToken,refreshToken,user:{id,email,role}}`; `POST /auth/refresh {refreshToken}`; `GET /auth/me`

## Admin REST (Bearer JWT; roles SUPER_ADMIN, EDITOR, SEO_MANAGER)
Generic CRUD under `/admin/{resource}`: resources `products, molecules, divisions, dosage-forms, states, districts, cities, redirects, leads, posts`.
`GET /admin/{r}?page&limit&q` → `{items,total,page,limit}`; `GET /:id`; `POST`; `PATCH /:id`; `DELETE /:id` (leads: GET/PATCH only).
Product body: `{name,slug?,divisionId,dosageFormId,composition,packing,mrp,indications,whoGmpNotes,imageUrl,moleculeIds:[]}`.
- `GET /admin/dashboard` → `{publishedPosts,draftPosts,indexedUrls,leadsTotal,recentLeads:[],crawlerHits:[{bot,count}],recentCrawlerHits:[{bot,path,createdAt}]}`
- `GET/PUT /admin/settings/ai` `{apiKey? (write-only; GET returns apiKeySet:boolean,last4),model,tone,complianceDisclaimer,guardrails,publishMode:'DRAFT'|'AUTO_PUBLISH',cron,enabled}`
- `POST /admin/settings/ai/test` → `{ok,message}`
- `POST /admin/content/generate` `{keyword,type,mode:'DRAFT'|'PUBLISH'}` → Post
- `POST /admin/content/bulk` `{topics:[{keyword,type}],mode}` → `{queued:n}`
- `GET /admin/content/queue` → `[{id,keyword,type,status,postId?,error?,scheduledAt}]`
- `POST /admin/content/:postId/publish`; `GET /admin/content/:postId/preview` → `{serp,jsonLd,markdown,llmView}`
- `GET/PUT /admin/seo/overrides` `{robotsTxt?,llmsTxt?}`

## SEO rules
Canonical absolute URLs on `https://salvuspharma.com`, zero redirect chains, trailing slash NONE. Every page emits JSON-LD server-side. AI bots allowed; `/admin` and `/api` disallowed.

## Route tree
See `docs/crawl-audit/unified-sitemap-blueprint.md` (produced in Phase 1). Core: `/`, `/products`, `/products/[slug]`, `/divisions/[slug]`, `/molecules`, `/molecules/[slug]`, `/pcd-pharma-franchise`, `/pcd-pharma-franchise/[state]`, `/pcd-pharma-franchise/[state]/[district]`, `/third-party-manufacturing`, `/blog`, `/blog/[slug]`, `/blog/[slug].md`, `/regulatory`, `/about`, `/certifications`, `/contact`, `/sitemap`, `/admin/*`.

## Decision log
(Appended by implementers.)

### API implementer (apps/api + infra) decisions
- Sitemap index child URLs are `https://salvuspharma.com/sitemaps/{products|molecules|locations|blogs|pages}.xml`; web should proxy those (and `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`) to `GET /seo/sitemap/{name}` (index = `/sitemap.xml`), `/seo/robots.txt`, `/seo/llms.txt`, `/seo/llms-full.txt`. `GET /seo/sitemap/:name` also tolerates a `.xml` suffix. robots.txt default points at `Sitemap: https://salvuspharma.com/sitemap.xml`.
- `mrp` is a JSON number (INR). Admin product body also accepts `published` (bool), `metaTitle`, `metaDescription`.
- Public endpoints only return published products/posts. Posts `jsonLd` is stored server-side (Organization, BreadcrumbList, Article, + MedicalWebPage/Drug for guides/FAQ, + FAQPage when faq present).
- Admin additions (never renamed): `POST /admin/content/:postId/optimize`, `POST /admin/content/:postId/interlink`, `POST /admin/content/queue/run`. `GET /admin/settings/ai` also returns `envFallback:boolean`. Admin generic resources add `published` flag on products; leads PATCH accepts `{status:'NEW'|'CONTACTED'|'CLOSED'}`.
- Admin `GET /admin/{r}` list items for products/districts/cities include relations (`division`, `dosageForm`, `molecules:[{id,slug,name}]`, `state`, `district`). Product PATCH/POST `moleculeIds` replaces the molecule set.
- RBAC: SUPER_ADMIN everything; EDITOR: products, molecules, divisions, dosage-forms, states, districts, cities, posts, leads, content, dashboard; SEO_MANAGER: redirects, posts, leads, content, seo/overrides, dashboard; AI settings SUPER_ADMIN only. 401 = missing/invalid token, 403 = wrong role.
- Errors: Nest default `{statusCode,message,error}`. Dup slug -> 409. Rate limit: 600 req/min global, leads 30/min, login 20/min (429).
- Redis keys prefixed `seo:`; cache falls back to in-memory if Redis is down. Invalidate on any admin write to catalog/geo/posts/redirects/overrides and on publish.
- Crawler hits are also logged automatically by middleware for any API request with a known bot UA; web should additionally call `POST /track/crawler` from its own middleware (bots hit the web, not the API).

### Interlinking graph (added)
Entities: product, molecule, division, therapeutic category (usage), dosage form, state, district, city. Each page loads ONE `GET /graph/...` payload that holds all of its outbound link blocks, so crawlers get a complete neighbourhood from any entry point.
- Graph API: `/graph/product/:slug`, `/graph/molecule/:slug`, `/graph/division/:slug`, `/graph/therapeutic/:slug`, `/graph/dosage-form/:slug`, `/graph/location/:state[/:district]`, `/graph/scope/:type/:slug/:state[/:district]`, `/graph/index`, `GET /therapeutics`, `GET /resolve?q=` (alias lookup: MP, Vizag, Bangalore, Acetaminophen, ...).
- Entity x place landing pages (canonical, no trailing slash): `/molecules/{m}/{state}[/{district}]`, `/divisions/{d}/{state}[/{district}]`, `/therapeutics/{c}/{state}[/{district}]`, `/dosage-forms/{f}/{state}[/{district}]`, `/products/{p}/{state}[/{district}]`. Entities with zero published products never link to these (they 404 by design) and are excluded from the sitemap.
- New hubs: `/divisions`, `/therapeutics`, `/therapeutics/{slug}`, `/dosage-forms`, `/dosage-forms/{slug}`.
- Aliases (`State.abbr/aliases`, `District.aliases`, `Molecule.aliases`, ...) 308-redirect to the canonical URL; they are also listed in llms.txt. Edit them in admin (comma-separated).
- Sitemaps: `/sitemap.xml` index -> products (+divisions, categories, forms), molecules, locations, blogs, pages. llms.txt documents the URL patterns and lists every district.
- Web -> API server calls send `x-internal-key` (env `INTERNAL_API_KEY`, must match on both sides) to skip rate limiting. `apiGet` returns null only on a real 404; other failures throw so a transient API error is never cached as "not found".
- Verification: `node apps/web/scripts/interlink-audit.mjs --base http://localhost:3000 --max 40000` crawls from `/` and reports broken links, redirecting internal links, missing canonical/H1/JSON-LD/breadcrumb, and sitemap orphans. Run against a production build (`next build && next start`) with a clean `.next`.
- Seed: all 28 states + 8 UTs (abbr + aliases), 211 districts, 15 therapeutic categories, 16 dosage forms. Category/description copy is PLACEHOLDER text to be replaced from admin.
- City pages: `/pcd-pharma-franchise/{state}/{district}/{city}` (`GET /graph/city/...`), linked from the district page, in the `locations` sitemap and llms.txt; city aliases 308 to canonical.
- Bulk product import: admin page `/admin/import` or `POST /admin/import/products {csv|rows, dryRun}` (dryRun defaults to TRUE, so nothing is written until `dryRun:false`). Upserts by slug; auto-creates divisions, dosage forms, categories and molecules; derives molecules/strength from composition when blank; max 20,000 rows; 25 MB body limit on that route only. ~3,000 rows import in about 7 s.
- Entity x place pages (molecule, product, division, category, dosage form x state/district) are templated, so all of them are `noindex, follow` and left out of the sitemap and llms.txt. State and district franchise hubs stay indexable. To index a place page again it needs real local content first (`scopeMetadata` in `ScopePage.tsx`).
- Not done yet: brand/strength-variant models.

### Editorial content layer (added 2026-12-28)
- Source of truth for shipped copy: `apps/api/prisma/content` (posts, molecule monographs, taxonomy copy) and `apps/web/src/content` (glossary, manufacturing pages). Rules and file shapes: `apps/api/prisma/content/README.md`.
- `npm -w apps/api run content:check` validates shape, lengths, sources and internal links. `npm -w apps/api run seed:content` adds what is missing and keeps admin edits; `-- --force` overwrites.
- `Post` gained `topic`, `lang`, `translationOf`, `sources`; `Molecule` gained `monograph` (JSON). `GET /posts` accepts `topic` and `lang`; `GET /posts/:slug` also returns `related` and `translations`; `GET /graph/index` returns `hindiMolecules`.
- New routes: `/blog/topic/{topic}`, `/hi`, `/hi/molecules/{slug}`, `/glossary`, `/tools/ptr-pts-calculator`, `/third-party-manufacturing/{form}`, `/feed.xml`, `/og/{post-slug}.png`, `/og/default.png`, `/logo.png`. All pages are in the sitemaps and llms.txt.
- Topic slugs live in `apps/api/src/core/topics.ts` and `apps/web/src/lib/topics.ts`; manufacturing slugs in `apps/api/src/core/manufacturing-forms.ts`. Keep each pair in sync.
- Competitor topic inventory: `docs/content-plan/competitor-topics.csv` (rebuild with `node docs/content-plan/build-gap.cjs`).

### Divisions and site features (added 2027-01-01)
- `Division` gained `tagline, overview, color, highlights, categorySlugs, published`. Copy lives in `apps/api/prisma/content/data/divisions.json`; `seed:content` adds missing divisions and fills empty fields (`--force` overwrites).
- `GET /divisions/:slug` returns the division with its products and the reference medicines of its therapeutic categories. Web: `/divisions/[slug]`, `/divisions/[slug]/product-list` (print, noindex), `/divisions-csv/[slug]`.
- New: `/price-list`, `/search` (`GET /search?q=`, noindex), `/promotional-material`, `/gallery` (noindex until it has images), `/careers`. Gallery images and job openings are admin resources `gallery` and `careers`.
- The web server needs `INTERNAL_API_KEY` equal to the API's, or templated pages fail with 429 under crawler load.
- Browser tests can use installed Chrome: `PW_CHANNEL=chrome`.
