# Salvus Pharma Design System ("Clinical Aurora")

Art direction: `docs/design-research.md` (binding). Tokens: `apps/web/src/styles/tokens.css` (light on `:root`, dark via `[data-theme=dark]`, `prefers-color-scheme` when JS is off, and `.theme-dark` on any subtree). Tailwind v4 mapping + all component CSS: `apps/web/src/app/globals.css` (component CSS lives in `@layer components` so Tailwind utilities override it).

Verify contrast: `npm -w apps/web run contrast` (WCAG AA, light + dark). Visual check: `WEB_PORT=3100 node apps/web/scripts/shots.mjs / home` -> `apps/web/screenshots/`. Docker owns :3000, so verify on :3100 (`apps/web/scripts/restart.sh`).

## Type
Geist (display + body, `font-display`/`font-sans`), Instrument Serif italic (`.serif`, `font-serif`, accent words), Geist Mono (`.num`, tabular). Scale: `.t-hero`, `.t-h1`, `.t-h2`, `.t-lede`.

## Primitives (`@/components/ui`, `@/components/motion`)
- `Button {href?, variant: primary|ghost|lime, size: sm|md|lg, arrow}`; `buttonClass(variant,size,extra)` for other elements (e.g. `InquiryButton`).
- `Badge {tone: soft|outline|lime|violet, live}`; `SectionHeader {eyebrow, title (*word* = serif accent), lede, align, as}`.
- `BentoGrid` + `SpotlightCard | TiltCard | BentoTile {span: 1x1|2x1|3x1|4x1|2x2, as}` (spotlight/tilt need `<PointerFX/>`, already in site layout).
- `MoleculeArt {seed, animate: spin|float, labelled}` seeded SVG molecule; `ArtTile {seed, label, hue, aspect, animate}` placeholder imagery for products, molecules, blog (never stock photos). Colors via `--mol-a`, `--mol-b`.
- `AuroraBackground {grid, noise}` (put inside a `relative` + `.theme-dark` section). `Accordion {items:[{q,a}], name}` (native details). `Marquee {duration, reverse}`.
- `Reveal {variant: up|fade|scale|left|right, delay, as}`, `SplitText {text, as, play, baseDelay}`, `CountUp {value, prefix, suffix}`, `MagneticButton {strength}`, `ScrollProgress`, `RevealObserver`, `PointerFX`.
- Page kit (restyled, same API): `Breadcrumbs`, `PageHeader`, `Section`, `ProductCard` (now with ArtTile), `FaqList`, `TrustBar` (marquee), `EmptyState`, `Pagination`.
- CSS utilities: `.card .card-hover .glass .glow-border .noise .hairgrid .eyebrow .badge .btn-* .input .label .prose-s .below-fold .section-y .theme-dark .link-u .hero-in`.

## Motion rules
CSS-first; transform/opacity only; reveal once. Reveal gating exists only under `html.js` (set pre-paint), so no-JS shows everything. `prefers-reduced-motion` disables marquee, aurora, parallax, tilt, count-up, reveal. Cross-document View Transitions via `@view-transition`; theme toggle uses `startViewTransition`.

## Shell
Announcement bar, sticky dark-glass pill header (CSS-only mega menu; mobile portal drawer), rich footer with scroll-fill wordmark, floating WhatsApp/price-list CTA (`FloatingCta`; `StickyCta` alias kept).

## Phase B additions (inner pages + admin)
- `PageHeader {title (*accent*), lead, badge, live, crumbs, art, aside, children}`: dark aurora hero that sits under the floating header (`.page-hero`). `crumbs` renders the Breadcrumbs inside it; `art` = seeded floating MoleculeArt; `aside` = custom right-hand content (maps, molecule). `Breadcrumbs {bare}`. Content sections overlap the hero bottom with `-mt-10 relative z-10` (stat rows, cards).
- `Section {title, eyebrow, lead, tone: alt}` now uses SectionHeader (split-reveal H2, `*accent*`). `ProductGrid {items}` = stagger-in grid of `ProductCard`. `EmptyState {title, action}`.
- `CtaBand {title, lede}` dark closing band. `Steps {steps}` timeline with scroll-linked progress line (`.tl`, CSS scroll-timeline). `StatRow {items}` hairline count-up stats. `IconTile {name}` duotone icon (shield, flask, truck, doc, globe, pin, chat, mail, phone, clock, spark, users). `LocationMap {slug, label}` dotted India + pulsing pin. `stagger(i)` sets `--i` for `.stagger > *`.
- Client islands: `Toc {items}` (scroll-spy sticky TOC), `AlphaRail {letters, all}` (A-Z jump rail with active letter), `CatalogShell {divisions, forms, total}` in `components/ProductFilters.tsx` (sticky glass filter bar from lg, `/` focuses search, division chips, URL-driven, results dim via `data-pending` during transition; `products/loading.tsx` = skeleton).
- CSS: `.chip .chips-row .skeleton .spec .rail .alpha .bigletter .mrow .toc .prose-a .callout .avail[data-s] .dist .pinbg .tl .big404 .stagger .sheet-dialog .check-draw`. Article body uses `.prose-a` (68ch, drop cap, lime bullets, serif blockquote).
- Inquiry dialog: dark aurora header, animated open (`@starting-style`), stroke-draw success check.
- Admin (`src/admin`): `Shell` (sidebar groups + icons, sticky topbar with breadcrumb/theme toggle/view site, mobile drawer), `Toast` (`useToast()('ok'|'err', text)`), `ui.tsx` (`PageHead, Panel, Alert, Pill, SkeletonRows, Ico/I`), ResourceManager uses a right-hand edit sheet, status pills, skeleton rows. CSS: `.a-side .a-link .a-top .a-table .pill .stat .sheet .toast`. Screenshot helper: `WEB_PORT=3100 node scripts/admin-shots.mjs` (server needs `INSECURE_COOKIES=1`).
- Product images: `imageUrl` is only rendered when absolute http(s); otherwise the seeded MoleculeArt shows (seed data points to non-existent `/images/...`).
