import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { api } from '@/lib/api';
import { buildMetadata, JsonLd } from '@/lib/seo';
import { SITE_TAGLINE, waLink } from '@/lib/site';
import { InquiryButton } from '@/components/Inquiry';
import { ProductCard, TrustBar, EmptyState } from '@/components/ui';
import { Arrow, buttonClass } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { BentoGrid, BentoTile, SpotlightCard, TiltCard } from '@/components/ui/Bento';
import { AuroraBackground } from '@/components/ui/AuroraBackground';
import { ArtTile, MoleculeArt } from '@/components/ui/MoleculeArt';
import { CountUp, MagneticButton, Reveal, SplitText } from '@/components/motion';
import { IndiaDots } from '@/components/home/IndiaDots';
import { TerritoryMap, type MapState } from '@/components/home/TerritoryMap';
import { CENTROIDS, project } from '@/components/home/india';

export const revalidate = 300;
export const metadata = buildMetadata({
  title: 'Salvus Pharma | PCD Pharma Franchise & WHO-GMP Third-Party Manufacturing',
  description: SITE_TAGLINE + '. Explore 500+ formulations, molecules and franchise opportunities across India.',
  path: '/',
});

const STEPS = [
  ['Apply', 'Share your state, district and experience. No paperwork at this stage.'],
  ['Territory', 'We confirm district availability within 24 hours and reserve it for you with monopoly rights.'],
  ['Onboard', 'Agreement, drug licence and GST guidance, product selection and a full marketing kit.'],
  ['Supply', 'Low minimum orders, fast dispatch from our WHO-GMP plant, and ongoing field support.'],
];
const WHY = [
  { t: 'WHO-GMP, audited', d: 'Plants certified and audited to WHO-GMP and ISO 9001:2015, with batch-level documentation on every dispatch.', icon: 'M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3ZM8.5 12l2.5 2.5 4.5-5' },
  { t: 'Supply that holds', d: 'Low minimum order values and reliable pan-India logistics so your shelves never run dry.', icon: 'M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.5a1.5 1.5 0 1 0 0-.01M17 19.5a1.5 1.5 0 1 0 0-.01' },
  { t: 'Made to grow with you', d: 'Exclusive territory, promotional material, new launches every quarter and a dedicated manager.', icon: 'M9 2h6M10 2v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 8V2M7 14h10' },
];
const COMMIT = [
  ['Every batch ships with its paperwork, or it does not ship.', 'Quality commitment'],
  ['One district, one partner. Your territory is yours, in writing.', 'Franchise commitment'],
];
const TYPE_HUE: Record<string, number> = { ARTICLE: 165, MOLECULE_GUIDE: 150, REGULATORY_FAQ: 285 };

function Stat({ n, suffix, label, note }: { n: number; suffix?: string; label: string; note: string }) {
  return (
    <div className="px-6 py-8 sm:py-10 lg:px-8">
      <p className="text-5xl font-medium text-ink sm:text-6xl"><CountUp value={n} suffix={suffix} /></p>
      <p className="mt-3 text-sm font-semibold text-ink">{label}</p>
      <p className="text-sm text-muted">{note}</p>
    </div>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-12 w-12" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} stroke="var(--lime)" strokeWidth="1.5" pathLength={1} className="draw" />
      <path d={d} stroke="var(--lime)" strokeWidth="0" fill="var(--lime)" opacity=".12" />
    </svg>
  );
}

function Band({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`container-x ${className}`}>{children}</div>;
}

export default async function Home() {
  const [divisions, products, posts, states, molecules] = await Promise.all([
    api.divisions(), api.products({ limit: 8 }), api.posts({ limit: 3 }), api.states(), api.molecules(),
  ]);
  const productTotal = products?.total ?? 0;
  const mapStates: MapState[] = states.flatMap((s) => {
    const c = CENTROIDS[s.slug]; if (!c) return [];
    const [x, y] = project(c);
    return [{ slug: s.slug, name: s.name, districts: s.districtCount, x, y }];
  });
  const stats = [
    { n: productTotal, suffix: '', label: 'Formulations', note: 'Live in the catalog' },
    { n: molecules.length, suffix: '', label: 'Molecules', note: 'With sourcing guides' },
    { n: states.length, suffix: '', label: 'States open', note: 'District-level territories' },
    { n: 15, suffix: '+', label: 'Years', note: 'Manufacturing experience' },
  ].filter((s) => s.n > 0);

  return (
    <>
      <JsonLd data={{ '@type': 'WebPage', name: 'Salvus Pharma', url: 'https://salvuspharma.com', isPartOf: { '@id': 'https://salvuspharma.com/#website' } }} />

      {/* 2. HERO */}
      <section className="theme-dark relative isolate -mt-[5.25rem] overflow-hidden pb-20 pt-36 text-ink sm:pb-28 sm:pt-44">
        <AuroraBackground />
        <div className="container-x grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <div className="hero-in" style={{ '--d': '100ms' } as CSSProperties}>
              <Badge tone="outline" live className="!border-[var(--hair)] !bg-[rgb(255_255_255/0.04)] !px-3.5 !py-1.5 backdrop-blur">
                <span className="num">WHO-GMP</span><span aria-hidden className="text-muted">|</span><span>Pan-India supply</span>
              </Badge>
            </div>
            <SplitText as="h1" play baseDelay={200} className="t-hero mt-7 text-ink" text="PCD pharma franchise built for *growth*" />
            <p className="t-lede hero-in mt-7 max-w-xl" style={{ '--d': '650ms' } as CSSProperties}>
              Exclusive district rights, WHO-GMP formulations across {divisions.length || 8} divisions, and a team that ships on time. Start in your territory this month.
            </p>
            <div className="hero-in mt-9 flex flex-wrap items-center gap-3" style={{ '--d': '780ms' } as CSSProperties}>
              <MagneticButton><InquiryButton type="FRANCHISE" className={buttonClass('lime', 'lg')}>Get franchise details <Arrow /></InquiryButton></MagneticButton>
              <Link href="/products" className={buttonClass('ghost', 'lg')}>Browse catalog</Link>
            </div>
            <ul className="hero-in mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink-2" style={{ '--d': '900ms' } as CSSProperties} aria-label="Highlights">
              {['Monopoly rights per district', 'Low minimum order', 'Marketing kit included'].map((t) => (
                <li key={t} className="flex items-center gap-2"><svg className="h-4 w-4 text-lime" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m4 10.5 4 4 8-9" /></svg>{t}</li>
              ))}
            </ul>
          </div>
          <div className="hero-in relative mx-auto aspect-square w-full max-w-[22rem] sm:max-w-[34rem]" style={{ '--d': '300ms' } as CSSProperties} aria-hidden>
            <div className="parallax-a absolute inset-0">
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full text-lime opacity-30" fill="none" stroke="currentColor" strokeWidth=".3">
                <circle cx="100" cy="100" r="96" strokeDasharray="1 3" /><circle cx="100" cy="100" r="72" /><circle cx="100" cy="100" r="48" strokeDasharray="2 4" />
              </svg>
              <MoleculeArt seed="salvus-hero-v3" animate="spin" className="absolute inset-[6%] h-[88%] w-[88%] text-ink drop-shadow-[0_0_40px_rgb(187_253_106/0.25)]" />
            </div>
            <div className="parallax-b absolute inset-0">
              <div className="glass absolute left-0 top-[14%] flex items-center gap-3 rounded-2xl px-4 py-3 shadow-[var(--shadow-lg)]">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-lime-ink"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5l-8-3Zm-3.500 10 2.500 2.500 4.500-5" /></svg></span>
                <span><span className="block text-sm font-semibold text-ink">WHO-GMP</span><span className="num text-xs text-muted">Certified plant</span></span>
              </div>
              <div className="glass absolute bottom-[10%] right-0 rounded-2xl px-4 py-3 shadow-[var(--shadow-lg)]">
                <span className="num block text-2xl font-medium text-ink">{states.length || 10}<span className="text-lime">+</span></span>
                <span className="text-xs text-muted">States, district-level</span>
              </div>
            </div>
          </div>
        </div>
        <a href="#trust" className="absolute inset-x-0 bottom-6 mx-auto hidden w-fit flex-col items-center gap-2 text-xs text-muted sm:flex" aria-label="Scroll to content">
          <span className="num uppercase tracking-widest">Scroll</span><span className="h-8 w-px bg-gradient-to-b from-lime to-transparent" />
        </a>
      </section>

      {/* 3. TRUST */}
      <div id="trust"><TrustBar /></div>

      {/* 4. STATS */}
      {stats.length > 0 && (
        <section aria-label="Salvus in numbers" className="bg-surface-2">
          <Band><dl className="grid grid-cols-2 divide-x divide-border lg:grid-cols-4 [&>div:nth-child(n+3)]:border-t [&>div:nth-child(n+3)]:border-border lg:[&>div:nth-child(n+3)]:border-t-0">
            {stats.map((s) => <div key={s.label}><Stat {...s} /></div>)}
          </dl></Band>
        </section>
      )}

      {/* 5. BENTO */}
      <section className="section-y" aria-labelledby="offer-title">
        <Band>
          <SectionHeader eyebrow="What we offer" title="Everything a pharma partner needs, *under one roof*" lede="From exclusive franchise territories to private-label manufacturing, one team and one quality system." className="mb-12" />
          <h2 id="offer-title" className="sr-only">What we offer</h2>
          <Reveal><BentoGrid>
            <TiltCard span="2x2" className="theme-dark flex flex-col justify-between bg-[#04100d] p-7 sm:p-8">
              <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[radial-gradient(closest-side,rgb(187_253_106/0.35),transparent)]" />
              <div><Badge tone="lime">Most popular</Badge>
                <h3 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">PCD franchise with <span className="serif">monopoly</span> rights</h3>
                <p className="mt-3 max-w-sm text-ink-2">Your district, your brand push. We handle manufacturing, compliance and supply.</p></div>
              <div className="mt-10 flex items-end justify-between gap-4">
                <Link href="/pcd-pharma-franchise" className={buttonClass('lime')}>Explore franchise <Arrow /></Link>
                <MoleculeArt seed="franchise" animate="float" className="h-24 w-24 text-ink" />
              </div>
            </TiltCard>
            <SpotlightCard span="3x1" className="flex flex-col p-6 sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div><h3 className="text-2xl font-semibold tracking-[-0.03em]">Product catalog</h3><p className="mt-1 text-sm text-ink-2">{productTotal ? `${productTotal} formulations` : 'Formulations'} across {divisions.length || 8} divisions.</p></div>
                <Link href="/products" className="btn btn-ghost btn-sm">Browse <Arrow /></Link>
              </div>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(products?.items.slice(0, 3) ?? []).map((p) => (
                  <li key={p.id} className="nth-[3]:hidden sm:nth-[3]:list-item"><Link href={`/products/${p.slug}`} className="group block overflow-hidden rounded-xl border border-border bg-surface-2 transition-transform duration-300 hover:-translate-y-1">
                    <ArtTile seed={p.slug} label={p.name} aspect="16 / 9" className="rounded-none" />
                    <span className="block truncate px-3 py-2 text-sm font-medium text-ink">{p.name}</span>
                  </Link></li>
                ))}
              </ul>
            </SpotlightCard>
            <SpotlightCard span="1x1" className="flex flex-col justify-between p-6">
              <MoleculeArt seed="molecules-tile" animate="spin" className="mx-auto h-28 w-28 text-ink" />
              <div><p className="num text-3xl font-medium">{molecules.length || '40+'}</p><Link href="/molecules" className="text-sm font-semibold text-link after:absolute after:inset-0">Molecules A-Z</Link></div>
            </SpotlightCard>
            <BentoTile span="3x1" className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-7">
              <div><h3 className="text-2xl font-semibold tracking-[-0.03em]">Third-party manufacturing</h3><p className="mt-1 max-w-md text-sm text-ink-2">Your brand, our WHO-GMP plant. Private label, loan licence and contract production end to end.</p></div>
              <div className="mt-6 flex items-center justify-between gap-4">
                <Link href="/third-party-manufacturing" className="btn btn-ghost btn-sm">Learn more <Arrow /></Link>
                <svg viewBox="0 0 120 40" className="h-10 w-32 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={4 + i * 23} y={8 + (i % 2) * 6} width="16" height="24" rx="4" opacity={0.3 + i * 0.15} />)}</svg>
              </div>
            </BentoTile>
            <BentoTile span="1x1" className="flex flex-col justify-between overflow-hidden p-5">
              <svg viewBox="0 0 470 500" className="mx-auto h-24 w-24 text-muted" aria-hidden><IndiaDots size={13} step={1.3} /></svg>
              <div><p className="text-lg font-semibold tracking-tight">Pan-India</p><p className="text-sm text-ink-2">Dispatch to every state.</p></div>
            </BentoTile>
          </BentoGrid></Reveal>
        </Band>
      </section>

      {/* 6. FEATURED PRODUCTS */}
      <section className="below-fold section-y !pt-0" aria-labelledby="featured-title">
        <Band>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <SectionHeader eyebrow="Featured launches" title="Formulations ready to *ship*" />
            <h2 id="featured-title" className="sr-only">Featured products</h2>
            <Link href="/products" className={buttonClass('ghost')}>View all products <Arrow /></Link>
          </div>
        </Band>
        {products?.items.length ? (
          <div className="container-x"><ul className="snap-row -mx-4 px-4 sm:-mx-6 sm:px-6" aria-label="Featured products, scroll horizontally">
            {products.items.map((p) => <li key={p.id} className="flex"><div className="flex w-full"><ProductCard p={p} /></div></li>)}
          </ul></div>
        ) : <Band><EmptyState>Products will appear here shortly.</EmptyState></Band>}
      </section>

      {/* 7. THERAPY AREAS */}
      <section className="below-fold section-y border-t border-border bg-surface-2" aria-labelledby="areas-title">
        <Band className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader eyebrow="Therapy areas" title="Eight divisions, one *standard*" lede="Pick the segments that fit your territory and your doctors." />
            <h2 id="areas-title" className="sr-only">Therapy areas</h2>
            <Reveal delay={200}><Link href="/products" className={`${buttonClass('primary')} mt-8`}>Full catalog <Arrow /></Link></Reveal>
          </div>
          {divisions.length ? (
            <ul className="border-t border-border">
              {divisions.map((d, i) => (
                <li key={d.id} className="t-row group relative border-b border-border">
                  <Link href={`/divisions/${d.slug}`} className="flex items-center gap-4 py-6 pr-2 sm:gap-6 sm:py-7">
                    <span className="num w-8 text-sm text-muted">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1"><span className="block text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-3xl">{d.name}</span><span className="mt-1 line-clamp-1 hidden text-sm text-muted sm:block">{d.description}</span></span>
                    <span className="num text-sm text-ink-2">{d.productCount}</span>
                    <span className="t-arrow text-ink" aria-hidden><Arrow /></span>
                    <MoleculeArt seed={d.slug} className="pointer-events-none absolute right-24 top-1/2 hidden h-24 w-24 -translate-y-1/2 text-ink opacity-0 transition-opacity duration-300 group-hover:opacity-100 lg:block" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : <EmptyState>Divisions will appear here shortly.</EmptyState>}
        </Band>
      </section>

      {/* 8. FRANCHISE MODEL */}
      <section id="franchise-process" className="below-fold section-y" aria-labelledby="process-title">
        <Band className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeader eyebrow="Franchise model" title="From enquiry to first order in *four steps*" lede="A clear, written process. No hidden fees, no territory overlap." />
            <h2 id="process-title" className="sr-only">How the PCD franchise works</h2>
            <Reveal delay={200}><InquiryButton type="FRANCHISE" className={`${buttonClass('primary', 'lg')} mt-8`}>Start your application <Arrow /></InquiryButton></Reveal>
          </div>
          <ol className="steps relative space-y-6 pl-12 sm:pl-16">
            <span aria-hidden className="absolute bottom-6 left-[1.1rem] top-6 w-px bg-border sm:left-[1.6rem]"><span className="step-fill block h-full w-full origin-top bg-gradient-to-b from-accent to-lime" /></span>
            {STEPS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 60} className="relative">
                <span className="step-num num absolute -left-12 top-5 grid h-9 w-9 place-items-center rounded-full text-sm font-medium sm:-left-16 sm:h-11 sm:w-11">{i + 1}</span>
                <div className="card p-6 sm:p-8"><h3 className="text-2xl font-semibold tracking-[-0.03em]">{t}</h3><p className="mt-2 text-ink-2">{d}</p></div>
              </Reveal>
            ))}
          </ol>
        </Band>
      </section>

      {/* 9. TERRITORY MAP */}
      <section className="below-fold section-y border-t border-border" aria-labelledby="map-title">
        <Band>
          <SectionHeader eyebrow="Territories" title="Find your district on the *map*" lede="Pulsing markers are states with open territories. Select one to see how many districts are available." className="mb-12" />
          <h2 id="map-title" className="sr-only">Franchise territories across India</h2>
          {mapStates.length ? (
            <Reveal><TerritoryMap states={mapStates}><IndiaDots size={5.5} step={0.6} /></TerritoryMap></Reveal>
          ) : <EmptyState>Territory availability will appear here shortly.</EmptyState>}
        </Band>
      </section>

      {/* 10. WHY PARTNER */}
      <section className="theme-dark noise below-fold section-y relative isolate overflow-hidden bg-bg text-ink" aria-labelledby="why-title">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-lime/50 to-transparent" />
        <Band>
          <SectionHeader eyebrow="Why Salvus" title="Why chemists and distributors *partner* with us" className="mb-14" />
          <h2 id="why-title" className="sr-only">Why partner with Salvus</h2>
          <div className="grid gap-px overflow-hidden rounded-[var(--radius-xl)] border border-border bg-border md:grid-cols-3">
            {WHY.map((w, i) => (
              <Reveal key={w.t} delay={i * 100} className="bg-bg p-8 sm:p-10">
                <Icon d={w.icon} />
                <h3 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">{w.t}</h3>
                <p className="mt-3 text-ink-2">{w.d}</p>
              </Reveal>
            ))}
          </div>
        </Band>
      </section>

      {/* 11. COMMITMENTS */}
      <section className="below-fold section-y" aria-label="Our commitments">
        <Band className="grid gap-5 md:grid-cols-2">
          {COMMIT.map(([q, who], i) => (
            <Reveal key={who} delay={i * 120}>
              <figure className="card relative h-full overflow-hidden p-8 sm:p-12">
                <span aria-hidden className="serif absolute -top-4 right-6 text-[10rem] leading-none text-primary opacity-10">&rdquo;</span>
                <blockquote className="serif text-3xl leading-[1.15] text-ink sm:text-4xl">{q}</blockquote>
                <figcaption className="eyebrow mt-8">{who}</figcaption>
              </figure>
            </Reveal>
          ))}
        </Band>
      </section>

      {/* 12. INSIGHTS */}
      <section className="below-fold section-y !pt-0" aria-labelledby="insights-title">
        <Band>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <SectionHeader eyebrow="Latest insights" title="Guides for *smarter* sourcing" />
            <h2 id="insights-title" className="sr-only">Latest guides</h2>
            <Link href="/blog" className={buttonClass('ghost')}>All guides <Arrow /></Link>
          </div>
          {posts?.items.length ? (
            <div className="grid gap-5 md:grid-cols-3">
              {posts.items.map((p, i) => (
                <Reveal as="article" key={p.id} delay={i * 80} className="card card-hover glow-border group relative overflow-hidden">
                  <ArtTile seed={p.slug} hue={TYPE_HUE[p.type]} aspect="16 / 9" className="rounded-none border-b border-border" animate="float" />
                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2"><Badge>{p.type.replace('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}</Badge><span className="num text-xs text-muted">{p.readingMinutes} min read</span></div>
                    <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-ink"><Link href={`/blog/${p.slug}`} className="after:absolute after:inset-0">{p.title}</Link></h3>
                    <p className="mt-2 line-clamp-3 text-sm text-ink-2">{p.excerpt}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : <EmptyState>Guides will appear here shortly.</EmptyState>}
        </Band>
      </section>

      {/* 13. FINAL CTA */}
      <section className="section-y !pt-0" aria-labelledby="cta-title">
        <Band>
          <Reveal variant="scale">
            <div className="theme-dark noise relative isolate overflow-hidden rounded-[var(--radius-xl)] bg-[#034739] px-6 py-16 text-center text-ink sm:px-12 sm:py-24">
              <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-full bg-[radial-gradient(60%_70%_at_50%_115%,rgb(187_253_106/0.55),transparent)]" />
              <div aria-hidden className="hairgrid absolute inset-0 -z-10 opacity-60" />
              <p className="eyebrow justify-center text-lime">Ready when you are</p>
              <h2 id="cta-title" className="t-h1 mx-auto mt-6 max-w-4xl !text-[clamp(2.5rem,1.2rem+5vw,5.5rem)]">Claim your <span className="serif">district</span> before someone else does</h2>
              <p className="t-lede mx-auto mt-6 max-w-xl text-ink-2">Territories are allotted first come, first served. Tell us where you operate and we reply within 24 hours.</p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <MagneticButton><InquiryButton type="FRANCHISE" className={buttonClass('lime', 'lg')}>Request franchise kit <Arrow /></InquiryButton></MagneticButton>
                <a href={waLink()} rel="noopener" className={buttonClass('ghost', 'lg')}>Chat on WhatsApp</a>
              </div>
            </div>
          </Reveal>
        </Band>
      </section>
    </>
  );
}
