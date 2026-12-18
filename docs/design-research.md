# Salvus Pharma: Design Research and Art Direction Brief

Scope: B2B pharma franchise and catalog site. Read-only research. No code changed.

## 0. Research honesty

Verified live (fetched or browser-measured this session):
- Awwwards Bright Biotech page: SOTD 18 Jul 2025, Lyon & Lyon, palette #034739 + #bbfd6a, tags Animation/3D/Transitions/Infinite Scroll. Dev scores: Animations 7.2, WPO 7.0, Accessibility 6.2 (weak: do not copy its a11y).
- Awwwards healthcare filter list (names, agencies, award dates).
- Dribbble (worked in a real Chrome tab; plain fetch returned empty): search pages for "pharmaceutical website" and "biotech landing page" loaded; shot URLs captured below.
- Computed styles measured in browser: Linear (Inter Variable, H1 44px/590/-0.44px/lh 44px, light text #F7F8F8 on dark) and Moderna (Aeonik, H1 40px/700/lh 48px, #053F68 headings on #F8FDFF body, ink #1A1A1A).

Not accessible or not measured:
- godly.website: 301 redirect to recent.design, not followed. CSS Design Awards, FWA, Lapa.ninja, Httpster, Land-book: not fetched (time budget). Treat as unvisited.
- Stripe, Vercel, Ro, Tempus, Novartis computed styles: browser batch was blocked by the permission classifier, and the remaining single-site checks were skipped. Notes for those rows come from prior knowledge, not live measurement. Verify before citing.
- WebFetch returns text only: it gave no CSS or motion data. Motion notes for most rows are therefore the well-known public technique of each site, flagged "(known)".
- Dribbble dribbble.com/search for "healthcare B2B website", "medical product catalog", "bento grid website": not run.

## 1. References

| # | Reference | URL | Layout idea | Type | Color | Motion | Steal |
|---|---|---|---|---|---|---|---|
| 1 | Bright Biotech (Awwwards SOTD, Lyon & Lyon) | https://www.awwwards.com/sites/bright-biotech | Scroll-driven story, chapter transitions between sections | not stated | #034739 + #bbfd6a (verified) | Story transitions, spinning 3D icons, interactive menu | Two-color deep-green + lime duo; chapter-style section transitions |
| 2 | Broth (Awwwards nominee Dec 2025) | https://www.awwwards.com/sites/broth | "Petri dish" storytelling scroll | n/a | n/a | Scroll-pinned circular lab-dish scene | Circular/petri motif as a mask for reveals |
| 3 | Glyphic Biotechnologies | https://www.awwwards.com/glyphic-biotechnologies.html | Disciplined classic grid, scroll-driven | Classic, restrained (per Awwwards listing) | n/a | GSAP + smooth scroll (per listing) | Strict grid with generous whitespace |
| 4 | Pixl.bio (Awwwards nominee, Webflow) | https://contra.com/p/kQvsP3LP-pixlbio-an-awwwards-nominated-biotech-website | Cellular-level science storytelling | n/a | n/a | n/a | Macro/cellular abstract imagery as hero |
| 5 | Namaha Healthcare (Honorable Mention Aug 2026, Kins) | https://namaha.healthcare | Healthcare brand with HM-level polish | not inspected | not inspected | not inspected | Listed as current benchmark; inspect before copying |
| 6 | Hunter Healthcare (HM 2024, Shoreditch Design) | https://hunter-healthcare.com/ | Corporate healthcare, editorial | not inspected | not inspected | not inspected | Editorial corporate tone for B2B |
| 7 | Opyn Healthcare (HM 2023, Hybrid Design) | https://www.myopyn.com/ | Healthcare product brand | not inspected | not inspected | not inspected | Product-first hero |
| 8 | Linear | https://linear.app | Dark hero, centered H1, bento feature cards in 2-3 col rows, paired testimonials | Inter Variable, H1 44/590, -0.44px tracking, 1.0 line-height (measured) | Near-black bg, #F7F8F8 text (measured) | Subtle fade/translate reveals, UI mock hero (known) | Tight negative tracking, bento rows, restraint |
| 9 | Moderna | https://www.modernatx.com | Light clinical page, stat blocks (13+, 45, 36), image-heading-text-link cards | Aeonik 700, H1 40/48 (measured) | #053F68 headings, #F8FDFF bg, #1A1A1A text (measured) | Not measured | Big-number stat blocks; tinted-white (not pure white) page bg |
| 10 | Stripe (not measured) | https://stripe.com | Gradient-mesh hero, dense but airy sections | Sohne variable (known) | Indigo/violet mesh gradients (known) | Animated gradient canvas, scroll-linked code/UI mock (known) | Mesh gradient hero, layered shadow cards |
| 11 | Vercel (not measured) | https://vercel.com | Black/white grid with visible hairlines, Geist | Geist (free, next/font) (known) | Mono + one accent (known) | Hairline grid reveals, glowing borders (known) | Hairline grid as structure; Geist font |
| 12 | Ro (not measured) | https://www.ro.co | Friendly consumer health, large rounded cards, soft pastels | n/a | Soft neutrals (known) | Gentle card lifts (known) | Warmth: rounded 24px cards for patient-facing pages |
| 13 | Tempus (not measured) | https://www.tempus.com | Data-forward life-sciences, dark sections with data viz | n/a | Dark navy + accent (known) | Animated data lines (known) | Data-viz as hero art |
| 14 | Novartis (not measured) | https://www.novartis.com | Big-pharma corporate, editorial image-led | n/a | n/a | n/a | Trust cues: pipeline, regulatory strip |
| 15 | Dribbble: Biotech Company about page | https://dribbble.com/shots/27694745-Pharmaceutical-Website-UI-UX-Biotech-company-about-page-design | Pharma about page UI | n/a | n/a | static | About-page section order |
| 16 | Dribbble: Pharma Company Website, Medical Landing Page | https://dribbble.com/shots/27590828-Pharmaceutical-Company-Website-Design-Medical-Landing-Page | Medical landing page | n/a | n/a | static | Hero + trust strip |
| 17 | Dribbble: Pharma Expert Consultancy header | https://dribbble.com/shots/27509029-Pharmaceutical-Expert-Consultancy-website-header | Header/hero study | n/a | n/a | static | Header composition |
| 18 | Dribbble: Landing Page for a Biotech Company, Abivax | https://dribbble.com/shots/27409331-Landing-Page-for-a-Biotech-Company-Abivax | Biotech landing | n/a | n/a | static | Section rhythm |
| 19 | Dribbble: Modern Rounded UI Biotech Landing Page | https://dribbble.com/shots/26232588-Modern-Rounded-UI-Biotech-Landing-Page | Rounded-card biotech UI | n/a | n/a | static | Rounded bento on light bg |
| 20 | Dribbble: Verdant Green Biotech Company Landing Page | https://dribbble.com/shots/27447105-Verdant-Green-Biotech-Company-Landing-Page | Green biotech palette | n/a | Green | static | Validates green as pharma-trust hue (matches #1) |
| 21 | Dribbble: Biotech Cellular Medicine Landing Page | https://dribbble.com/shots/27848975-Biotech-Cellular-Medicine-Landing-Page | Cellular imagery hero | n/a | n/a | static | Abstract cell/molecule art in place of stock photos |
| 22 | Dribbble: biotxai Causal Genomics Drug Discovery | https://dribbble.com/shots/27137186-biotxai-Causal-Genomics-Drug-Discovery-Biotech-Landing-Page | Data/AI drug discovery landing | n/a | n/a | static | Network-graph motif |

Dribbble rows: only titles/URLs were captured. Type/color/layout detail was not inspected. Only rows 1, 8, 9 carry verified numbers.

## 2. Chosen art direction: "Clinical Aurora"

Concept: precise lab-grade structure (hairline grids, tabular numerals) carrying one warm-electric moment per screen (lime glow on deep green). Trustworthy first, memorable second. Green anchors the pharma-trust read (#1, #20) and avoids the cliché blue-cross look.

### Typography (all free, next/font/google)
- Display: **Fraunces** is too soft for B2B. Use **Geist** (variable) at weight 600, tracking -0.03em, line-height 1.02, for H1/H2. Fallback: Inter Tight.
- Body/UI: **Geist** 400/500, 16px/1.6 body, 14px UI.
- Editorial accent (pull quotes, article lede, section kickers on 1 in 3 sections): **Instrument Serif** italic.
- Data/spec/CAS numbers/batch codes: **Geist Mono**, `font-variant-numeric: tabular-nums`.
- Scale (clamp): H1 `clamp(2.75rem, 1.5rem + 5vw, 6rem)`, H2 `clamp(2rem, 1.2rem + 3vw, 3.75rem)`, H3 1.5rem, lede 1.25rem.
- Loading: 3 families max, `display: swap`, subset latin, preload display font only.

### Palette (hex)
Contrast ratios are approximate calculations; re-verify with a checker before shipping.

| Token | Light | Dark | Notes |
|---|---|---|---|
| bg | #F7FAF9 | #04100D | tinted, never pure white/black (Moderna lesson) |
| surface | #FFFFFF | #0A1A16 | cards |
| surface-2 | #EEF4F2 | #10261F | nested/elevated |
| border | #D9E5E1 | #1E3A31 | hairlines |
| ink | #0B1F1B | #EAF5F1 | body text, about 16:1 both |
| muted | #4A5F59 | #9DB5AD | about 6.3:1 light, about 9:1 dark |
| primary | #034739 | #BBFD6A | light: on white about 10:1 (button bg with white text). Dark: lime fill with #04100D text about 17:1 |
| accent-lime | #BBFD6A | #BBFD6A | fill only. Text on it must be #0B1F1B (about 15:1). Never use lime as text on light bg |
| link/accent-text | #0B6B57 | #7EE0B8 | about 6:1 / about 11:1 |
| violet (2nd accent, sparing) | #5B4BFF | #A79BFF | about 6:1 / about 7.5:1; charts, tags |
| danger | #B42318 | #FF8A7A | |
| success | #067647 | #6CE9A6 | |

Focus ring: 2px #5B4BFF light / #BBFD6A dark, 2px offset.

### Grid and spacing
- 12-col, max-width 1280px content, 1440 for full-bleed hero art; gutters 24px (desktop) / 16px (mobile).
- 8px base. Section padding `clamp(4rem, 8vw, 8rem)`. Card padding 24-32px.
- Radii: cards 20px, inner media 12px, buttons/pills 999px, inputs 12px.
- Visible hairline grid lines (1px border token) behind hero and on bento: a Vercel/Linear structure cue.
- Bento: 6-col CSS grid, tiles spans 2x1, 2x2, 3x1, 1x1; gap 16px.

### Surfaces, glass, gradient, mesh
- Hero mesh: 3-4 stacked `radial-gradient`s (lime 18% alpha, teal #0B6B57 30%, violet 12%) on dark #04100D, animated with CSS `@property` angle/position drift (20s, alternate). Static fallback under reduced-motion.
- Noise: inline SVG `feTurbulence` data-URI (baseFrequency .8, 3% opacity) as `::after` overlay, `mix-blend-mode: overlay`. No image request.
- Glass (nav, floating filters, modal): `background: color-mix(in oklab, var(--surface) 70%, transparent); backdrop-filter: blur(16px) saturate(1.4); border: 1px solid var(--border)`. Nav only plus max 1 more per viewport (blur is expensive).
- Card edge glow: 1px gradient border via `mask-composite`, lime to transparent, intensifies on hover.
- Shadow: layered, tinted `0 1px 2px rgb(3 71 57 / .06), 0 12px 32px -8px rgb(3 71 57 / .14)`.

### Iconography
- Lucide (stroke 1.5px, 20/24px), `currentColor`. Custom duotone for 6 hero concepts (molecule, capsule, flask, shield-check, globe, truck) as inline SVG with lime fill 20% + ink stroke.
- Pharma form icons (tablet, capsule, syrup, injection, ointment): single custom SVG set, one stroke weight, 48px tiles on surface-2.

### Imagery without stock photos
- **Molecule art**: generate SVG ball-and-stick structures (circles + lines) from a hand-authored coordinate list per category; render as hero (large, 8% opacity, slow rotate/parallax) and as product-card thumbnails (each product gets a deterministic structure seeded from its slug hash plus per-category hue).
- **Product placeholders** where no photo exists: gradient tile (category hue, mesh), noise, blister-pack/bottle line-art SVG, product initial in Instrument Serif.
- **Abstract**: hex honeycomb grid, orbital rings, dotted world map (SVG, for franchise geo), petri-dish circles (ref #2).
- Rule: no smiling-doctor stock. If photography is ever added, treat as duotone (#034739 / #BBFD6A) via CSS `mix-blend-mode`.

## 3. Motion system

Principles: one easing, one duration scale, transform+opacity only, reveal once, always `prefers-reduced-motion` aware.
- Tokens: `--ease: cubic-bezier(.22,1,.36,1)`; durations 150 / 300 / 600 / 900ms; stagger 60ms; reveal distance 24px.
- **Scroll reveal**: CSS-first `animation-timeline: view()` with `animation-range: entry 10% cover 30%` where supported. Fallback: one shared IntersectionObserver (about 15 lines) toggling `.is-in`. No per-element observers.
- **Hero choreography** (0-1.2s): bg mesh fades in (0-400ms); kicker pill slides 12px (100ms); H1 split-reveal by line (200ms, 60ms stagger); lede + CTAs fade-up (600ms); molecule art scales .96 to 1 with 900ms; trust strip last (900ms). Total under 1.2s, LCP element (H1 text) must not be opacity 0 for more than first paint, so animate transform with a clip mask (`overflow:hidden` line wrappers), not opacity.
- **Text split-reveal**: split by line/word in a small server-rendered component (spans with `--i` index); CSS does the rest. No SplitText/GSAP.
- **Marquee**: pure CSS `@keyframes translateX(-50%)` on duplicated track, `animation-play-state: paused` on hover, edge fade via mask-image. Use for certifications and partner/export-country strip.
- **Count-up**: tiny client component, `requestAnimationFrame`, `easeOutExpo`, 1.4s, triggered once by IntersectionObserver, `tabular-nums`, final value in the DOM text for SEO/no-JS.
- **Magnetic buttons**: primary CTAs only; translate toward pointer max 8px, spring back 300ms; `(hover:hover) and (pointer:fine)` only.
- **Parallax**: CSS `animation-timeline: scroll()` on hero molecule/art layers, translateY +-60px. 2 layers max.
- **Card tilt/spotlight**: spotlight = CSS var `--mx/--my` set on pointermove (rAF throttled), `radial-gradient(400px at var(--mx) var(--my), rgb(187 253 106 / .12), transparent)` on `::before`. Tilt max 4deg, only on bento/feature cards, never on product-grid cards (too many nodes).
- **Page transitions**: View Transitions API (`@view-transition { navigation: auto }` for cross-document, or `document.startViewTransition` in App Router wrapper). 250ms fade + 8px translate; shared-element `view-transition-name` from product card image to detail hero. Progressive enhancement; no JS lib.
- **Library guidance**: CSS-first. If a lib is needed, `motion` (mini `animate`/`useInView`, about 3-5KB) for orchestrated sequences and `layout` filter animation on catalog. No GSAP ScrollTrigger, no Lenis, no Three.js (Bright Biotech's 3D scored WPO 7.0; we skip that cost).
- **Reduced motion**: `@media (prefers-reduced-motion: reduce)` sets durations to 0.01ms, disables marquee/mesh drift/parallax/tilt/magnetic, shows final states. Count-up renders final number.

## 4. Per-page section recipes

### Home (13 sections)
1. **Nav**: glass pill, sticky, shrinks 72px to 56px on scroll; logo, 5 links, theme toggle, "Request franchise kit" primary pill. Mobile: full-screen sheet with staggered links.
2. **Hero**: dark mesh, kicker pill ("WHO-GMP | 14 countries"), H1 two lines with Instrument Serif italic on the key word, two CTAs (primary magnetic, ghost), right/back: large rotating SVG molecule with parallax. Hairline grid behind. Scroll cue line.
3. **Trust strip**: marquee of certifications (WHO-GMP, ISO, GMP, FSSAI/others per real data) + export countries; grayscale, color on hover.
4. **Stats band**: 4 count-up numbers (products, molecules, states/countries, years) in Geist Mono-tabular, hairline dividers, on surface-2.
5. **Bento "What we offer"**: 6-col bento, 5 tiles: Franchise (2x2, lime-glow spotlight), Catalog (3x1 with mini animated product tiles), Molecules (1x1, molecule art), Manufacturing (2x1), Export (1x1 dotted globe). Spotlight + tilt hover.
6. **Featured products**: horizontal scroll-snap carousel of product cards (molecule thumbnail, form icon, strength, CTA). Drag/scroll; progress hairline under it.
7. **Therapy areas**: sticky left title + right list of 8 large rows (row = name, count, arrow). Hover row: bg sweep lime 10%, arrow translates, preview molecule fades in at cursor side.
8. **Franchise model (pinned steps)**: 4 steps pinned scroll (Apply, Territory, Onboard, Supply). CSS `animation-timeline: view()` cross-fades step panels; left numbers fill progress line.
9. **Territory map**: dotted India (or world) SVG; available states pulse (CSS ring animation, staggered), "taken" muted; select state shows enquiry card. Links to geo page.
10. **Why partner (dark band)**: 3 columns with duotone icons; lines draw in via `stroke-dashoffset` reveal.
11. **Testimonials**: 2 quote cards, Instrument Serif quotes, logo+name; auto-advance off (a11y), arrow controls.
12. **Latest insights**: 3 article cards, image = generated mesh tile per category, reading time, hover lifts 4px.
13. **Final CTA**: full-bleed deep-green panel with lime radial glow, giant H2, email capture + button; noise overlay.
14. **Footer**: 4 columns, giant outlined wordmark "SALVUS" (stroke text, 12vw) that fills on scroll; legal/license strip.

### Catalog
- Sticky glass filter bar: search (instant, `/` shortcut), chips for category, form, therapy; sort select. Mobile: filter sheet.
- Header: H1 + live result count (count-up on change).
- Grid 4 col (3 at 1024, 2 at 640). Card: 4:3 generated molecule/gradient tile, name, molecule, strength pill, form icon, "Enquire" ghost button revealing on hover (always visible on touch).
- Animation: stagger fade-up of first 12, then plain; filter changes use View Transition or `motion` layout, max 250ms. Skeleton shimmer while loading. Paginate or "load more"; no infinite scroll (a11y, footer reachability).

### Product detail
- Split hero: left sticky large generated art on surface-2 (category hue mesh, molecule orbiting slowly); right: breadcrumb, H1, molecule link chip, spec table (Geist Mono: strength, pack, form, shelf life), primary "Request quote" + secondary "Download spec sheet".
- Tabs (Composition, Indications, Packaging, Regulatory) with underline that slides (CSS anchor or measured left/width).
- "Related products" scroll-snap row. Sticky bottom CTA bar on mobile.
- Shared-element transition from catalog card image.

### Molecule directory
- A-Z sticky rail (letters, active highlight via IntersectionObserver); search.
- Rows grouped by letter: name (Instrument Serif), class tag, count of products, tiny seeded molecule glyph that rotates 15deg on hover. 2-col grid desktop.
- Molecule page: large structure SVG (interactive rotate on pointer drag, CSS 3D transform), properties table (formula, CAS, class), list of Salvus products containing it.

### Franchise geo page (state/city)
- Hero: dotted regional map zoomed to state (SVG), headline "Pharma franchise in {State}", pulsing marker, 3 stats (population/districts/open territories, count-up).
- Sections: why this territory (bento), top-selling therapy areas for region (bar chart, CSS width reveal), territory list with availability badges (Open = lime, Taken = muted), nearby regions chips (internal links), FAQ accordion (CSS `grid-template-rows` 0fr to 1fr, with FAQPage JSON-LD), sticky enquiry form card.
- Unique copy per page; avoid thin duplicate pages.

### Blog article
- Reading progress hairline at top (scroll-timeline). Header: kicker, H1, byline, reading time, generated cover mesh.
- Body measure 68ch, 18-19px/1.7, Instrument Serif for lede and pull quotes; heading anchors; sticky ToC on 1200px+ with active section highlight.
- End: author card, share, related 3 cards, CTA band. Code/table styles with Geist Mono.
- No animation inside the text column except heading anchor fade and image reveal.

### Contact
- 2-col: left H1 + contact methods as cards with copy-to-clipboard micro-interaction (icon morphs to check); response-time chip; right: form on surface card with floating labels, inline validation, success state (check stroke-draw 600ms).
- Below: office map as stylized SVG (no iframe: saves 400KB+ and a third-party cookie), hours.
- Honeypot + server-side validation; focus-visible rings.

### Admin shell
- Dense, calm, no decorative motion. Left rail 240px collapsible to 64px (icons + tooltip), top bar with command palette (Cmd+K), breadcrumbs, theme toggle.
- Content: page header + primary action; tables with sticky header, row hover surface-2, tabular-nums, inline status pills (success/warn/danger), bulk-select bar sliding up; side sheet for edit (not modal). Skeletons on load. Dark mode default option.
- Stat cards with sparkline (inline SVG), no count-up.
- Motion: 150ms only (hover, sheet slide, toast).

## 5. Performance guardrails (CWV)

- **LCP**: hero H1 is text; no hero image, no webfont blocking: preload one display font, `font-display: swap`, size-adjusted fallback via next/font. Mesh and noise are CSS/data-URI, zero requests. Target LCP < 1.8s on 4G.
- **CLS < 0.05**: reserve dimensions on every generated art tile (`aspect-ratio`), fonts via next/font (no swap shift), skeletons same height as content, no late-injected banners.
- **INP < 150ms**: no heavy pointermove work: spotlight/tilt via CSS vars in rAF, `passive` listeners, effects only `(hover:hover)`. Filter updates `useTransition`/deferred. No layout-reading in handlers.
- **JS budget**: marketing pages under 90KB gzipped first-load. Server Components by default; client islands only for nav, count-up, carousel, filters, map. Motion lib via dynamic import on interaction/viewport. No GSAP/Lenis/Three.
- **Animate only** `transform`, `opacity`, `clip-path`, CSS custom props in compositing-safe cases. `will-change` only during active animation. No animating `box-shadow`/`filter: blur` on large areas.
- **Blur discipline**: max 2 `backdrop-filter` elements in viewport; disable on low-power (`@media (prefers-reduced-transparency)` and `prefers-reduced-motion`).
- **Below-fold**: `content-visibility: auto; contain-intrinsic-size: auto 800px` on sections 5+. Lazy-mount map and carousel via IntersectionObserver.
- **SVG art**: inline only small (< 4KB each); larger molecule art as static `.svg` with `loading=lazy`; generate via deterministic function server-side (no runtime geometry library).
- **Images** (logos, any uploads): `next/image`, AVIF/WebP, explicit sizes, priority only on LCP candidate (none here).
- **Third parties**: none on first paint; analytics deferred (`afterInteractive`/idle). No embedded Google Maps, no web-font CDN calls (self-hosted by next/font).
- **Accessibility**: AA contrast per section 2, visible focus, 44px targets, skip link, `aria-live` for filter count, carousels pausable, no auto-advancing content, motion fully optional. (Awwwards winner Bright Biotech scored 6.2 on a11y: do not repeat.)
- **Budgets in CI**: Lighthouse CI mobile: Perf >= 90, A11y >= 95, SEO >= 95; fail on regression > 5 points; bundle-size check on route chunks.
