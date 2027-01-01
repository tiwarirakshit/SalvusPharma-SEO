import Link from 'next/link';
import { SITE_NAME, waLink } from '@/lib/site';
import { api } from '@/lib/api';
import { TOPICS } from '@/lib/topics';
import { InquiryButton } from './Inquiry';
import { ThemeToggle } from './ThemeToggle';
import { HeaderScroll } from './HeaderScroll';
import { MobileMenu, type NavGroup } from './MobileMenu';
import { MoleculeArt } from './ui/MoleculeArt';
import { buttonClass } from './ui/Button';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${SITE_NAME} home`} className={`flex items-center gap-2.5 text-lg font-semibold tracking-[-0.04em] text-ink ${className}`}>
      <svg className="h-8 w-8 shrink-0" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="10" fill="var(--primary)" />
        <g stroke="var(--primary-ink)" strokeWidth="1.6" strokeLinecap="round" opacity=".8"><path d="M10 21 16 9l6 12M10 21h12" /></g>
        <circle cx="16" cy="9" r="2.6" fill="var(--lime)" /><circle cx="10" cy="21" r="2.2" fill="var(--primary-ink)" /><circle cx="22" cy="21" r="2.2" fill="var(--primary-ink)" />
      </svg>
      {SITE_NAME}
    </Link>
  );
}

export function AnnouncementBar() {
  return (
    <div className="theme-dark relative z-50 bg-[#04100d] text-ink">
      <p className="container-x flex items-center justify-center gap-2 py-2 text-center text-xs sm:text-[0.8rem]">
        <span className="dot-live shrink-0" aria-hidden />
        <span className="text-ink-2">WHO-GMP certified. PCD franchise territories open across India.</span>
        <Link href="/pcd-pharma-franchise" className="link-u shrink-0 font-semibold text-lime">Check your district &rarr;</Link>
      </p>
    </div>
  );
}

export async function Header() {
  const [divisions, states, molecules] = await Promise.all([api.divisions(), api.states(), api.molecules()]);
  const letters = [...new Set(molecules.map((m) => (m.letter || m.name[0] || '').toUpperCase()).filter(Boolean))].sort();
  const mobile: NavGroup[] = [
    { title: 'Products', links: [{ href: '/products', label: 'All products' }, ...divisions.slice(0, 4).map((d) => ({ href: `/divisions/${d.slug}`, label: d.name }))] },
    { title: 'Explore', links: [{ href: '/divisions', label: 'Divisions' }, { href: '/molecules', label: 'Molecules A-Z' }, { href: '/search', label: 'Search' }, { href: '/price-list', label: 'Price list' }, { href: '/pcd-pharma-franchise', label: 'PCD Franchise' }, { href: '/third-party-manufacturing', label: 'Third-Party Manufacturing' }] },
    { title: 'Resources', links: [{ href: '/blog', label: 'Guides' }, { href: '/regulatory', label: 'Regulatory Hub' }, { href: '/tools/ptr-pts-calculator', label: 'PTR and PTS calculator' }, { href: '/glossary', label: 'Glossary' }, { href: '/hi', label: 'हिंदी' }, { href: '/promotional-material', label: 'Promotional material' }, { href: '/gallery', label: 'Gallery' }, { href: '/careers', label: 'Careers' }, { href: '/certifications', label: 'Certifications' }, { href: '/about', label: 'About' }, { href: '/contact', label: 'Contact' }] },
  ];
  return (
    <header className="site-header pt-3">
      <HeaderScroll />
      <div className="container-x">
        <div className="nav-pill glass theme-dark flex h-[72px] items-center justify-between gap-4 rounded-full pl-5 pr-3">
          <Logo />
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            <div className="mega">
              <Link href="/products" className="nav-link">Products</Link>
              <div className="mega-panel"><div className="mega-panel-inner grid gap-2 sm:grid-cols-[1.4fr_1fr]">
                <ul className="grid gap-0.5 sm:grid-cols-2">
                  {divisions.slice(0, 8).map((d) => (
                    <li key={d.id}><Link href={`/divisions/${d.slug}`} className="mega-item">
                      <span><span className="block text-sm font-semibold text-ink">{d.name}</span><span className="num text-xs text-muted">{d.productCount} products</span></span>
                    </Link></li>
                  ))}
                </ul>
                <Link href="/products" className="noise relative isolate flex flex-col justify-end overflow-hidden rounded-[14px] bg-primary-soft p-4">
                  <MoleculeArt seed="salvus-catalog" className="absolute -right-4 -top-4 h-32 w-32 text-ink [--mol-a:var(--accent)]" animate="spin" />
                  <span className="text-sm font-semibold text-ink">Full catalog</span>
                  <span className="text-xs text-ink-2">Search by name, division or form</span>
                </Link>
              </div></div>
            </div>
            <div className="mega">
              <Link href="/divisions" className="nav-link">Divisions</Link>
              <div className="mega-panel"><div className="mega-panel-inner">
                <ul className="grid gap-0.5 sm:grid-cols-2">
                  {divisions.map((d) => (
                    <li key={d.id}><Link href={`/divisions/${d.slug}`} className="mega-item">
                      <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color || 'var(--primary)' }} />
                      <span className="block text-sm font-semibold text-ink">{d.name}</span>
                    </Link></li>
                  ))}
                </ul>
              </div></div>
            </div>
            <div className="mega">
              <Link href="/molecules" className="nav-link">Molecules</Link>
              <div className="mega-panel"><div className="mega-panel-inner">
                <p className="eyebrow mb-3 px-1">Browse A-Z</p>
                <ul className="flex flex-wrap gap-1.5">
                  {(letters.length ? letters : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')).map((l) => (
                    <li key={l}><Link href={`/molecules#l-${l}`} className="num grid h-9 w-9 place-items-center rounded-lg border border-border text-sm font-medium text-ink-2 transition-colors hover:border-transparent hover:bg-lime hover:text-lime-ink">{l}</Link></li>
                  ))}
                </ul>
                <p className="mt-4 px-1 text-sm text-ink-2">{molecules.length ? `${molecules.length} molecules` : 'Molecule guides'} with composition, indications and sourcing.</p>
              </div></div>
            </div>
            <div className="mega">
              <Link href="/pcd-pharma-franchise" className="nav-link">Franchise</Link>
              <div className="mega-panel"><div className="mega-panel-inner grid gap-2 sm:grid-cols-2">
                <ul>
                  <li><Link href="/pcd-pharma-franchise" className="mega-item"><span><span className="block text-sm font-semibold text-ink">PCD Pharma Franchise</span><span className="text-xs text-muted">Exclusive district rights</span></span></Link></li>
                  <li><Link href="/third-party-manufacturing" className="mega-item"><span><span className="block text-sm font-semibold text-ink">Third-Party Manufacturing</span><span className="text-xs text-muted">Your brand, our WHO-GMP plant</span></span></Link></li>
                </ul>
                <div className="rounded-[14px] bg-surface-2 p-3">
                  <p className="eyebrow mb-2">Open territories</p>
                  <ul className="flex flex-wrap gap-1.5">
                    {states.slice(0, 10).map((s) => <li key={s.id}><Link href={`/pcd-pharma-franchise/${s.slug}`} className="badge badge-outline hover:border-primary">{s.name}</Link></li>)}
                  </ul>
                </div>
              </div></div>
            </div>
            <div className="mega">
              <Link href="/blog" className="nav-link">Resources</Link>
              <div className="mega-panel"><div className="mega-panel-inner">
                <ul className="grid gap-0.5 sm:grid-cols-2">
                  {[['/blog', 'Guides', 'Sourcing, licences and molecule explainers'], ['/regulatory', 'Regulatory Hub', 'WHO-GMP, Schedule M, licences'], ['/tools/ptr-pts-calculator', 'PTR and PTS calculator', 'Work out trade prices'], ['/glossary', 'Glossary', 'Pharma full forms and terms'], ['/hi', 'हिंदी', 'Guides and medicines in Hindi'], ['/promotional-material', 'Promotional material', 'Visual aids and field kit'], ['/gallery', 'Gallery', 'Products and events'], ['/careers', 'Careers', 'Open roles'], ['/certifications', 'Certifications', 'Plants, audits, approvals'], ['/about', 'About', 'Who we are'], ['/contact', 'Contact', 'Talk to the team'], ['/sitemap', 'Sitemap', 'Every page']].map(([h, t, d]) => (
                    <li key={h}><Link href={h} className="mega-item"><span><span className="block text-sm font-semibold text-ink">{t}</span><span className="text-xs text-muted">{d}</span></span></Link></li>
                  ))}
                </ul>
              </div></div>
            </div>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/search" aria-label="Search the site" className="grid h-9 w-9 place-items-center rounded-full border border-[var(--hair)] text-ink">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            </Link>
            <ThemeToggle className="hidden sm:inline-flex" />
            <InquiryButton type="FRANCHISE" className={buttonClass('primary', 'sm', 'hidden sm:inline-flex')}>Request franchise kit</InquiryButton>
            <MobileMenu groups={mobile} wa={waLink()} />
          </div>
        </div>
      </div>
    </header>
  );
}

export async function Footer() {
  const divisions = await api.divisions();
  const cols = [
    { h: 'Products', l: [['/products', 'Product catalog'], ...divisions.slice(0, 5).map((d) => [`/divisions/${d.slug}`, d.name])] },
    { h: 'Business', l: [['/pcd-pharma-franchise', 'PCD Pharma Franchise'], ['/third-party-manufacturing', 'Third-Party Manufacturing'], ['/price-list', 'Price list'], ['/promotional-material', 'Promotional material'], ['/contact', 'Contact']] },
    { h: 'Learn', l: [['/blog', 'Guides'], ['/molecules', 'Molecules A-Z'], ['/regulatory', 'Regulatory Hub'], ['/glossary', 'Pharma glossary'], ['/tools/ptr-pts-calculator', 'PTR and PTS calculator'], ['/hi', 'हिंदी'], ['/llms.txt', 'llms.txt']] },
    { h: 'Guides', l: TOPICS.map((t) => [`/blog/topic/${t.slug}`, t.name]) },
    { h: 'Company', l: [['/about', 'About'], ['/gallery', 'Gallery'], ['/careers', 'Careers'], ['/certifications', 'Certifications'], ['/sitemap', 'Sitemap']] },
  ];
  return (
    <footer className="theme-dark noise relative overflow-hidden bg-bg pb-6 pt-20 text-ink">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(5,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-ink-2">WHO-GMP certified manufacturing, PCD franchise and contract manufacturing across India.</p>
            <a href={waLink()} className="btn btn-lime mt-6" rel="noopener">WhatsApp us</a>
          </div>
          {cols.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <p className="eyebrow">{c.h}</p>
              <ul className="mt-4 space-y-2.5 text-sm text-ink-2">
                {c.l.map(([h, t]) => <li key={h}><Link href={h} className="link-u transition-colors hover:text-ink">{t}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <ul className="mt-16 flex flex-wrap gap-2 border-t border-border pt-6" aria-label="Licences and certifications">
          {['WHO-GMP', 'ISO 9001:2015', 'FSSAI', 'Drug Licence', 'GST registered'].map((t) => <li key={t} className="badge badge-outline num">{t}</li>)}
        </ul>
        <p className="mt-4 max-w-4xl text-xs text-muted">&copy; {new Date().getFullYear()} {SITE_NAME}. Product information is for trade and healthcare professionals. Prescription drugs are to be used only on the advice of a registered medical practitioner.</p>
      </div>
      <p aria-hidden className="foot-word mt-10 select-none overflow-hidden whitespace-nowrap text-center">SALVUS</p>
    </footer>
  );
}

/** Floating WhatsApp + inquiry CTA (replaces the old bottom bar). Fixed bottom-right, non-blocking. */
export function FloatingCta() {
  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 sm:bottom-6 sm:right-6" role="complementary" aria-label="Quick inquiry">
      <InquiryButton type="PRICE_LIST" className={buttonClass('primary', 'md', 'hidden shadow-[var(--shadow-lg)] sm:inline-flex')}>Get price list</InquiryButton>
      <a href={waLink()} rel="noopener" aria-label="Chat on WhatsApp" className="btn btn-lime !h-14 !w-14 !min-h-14 !p-0 shadow-[var(--shadow-lg)]">
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.1c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.100-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 .9-2.300c.3-.3.600-.3.800-.3h.6c.2 0 .4 0 .6.500l.9 2.100c.1.200.1.400 0 .500l-.4.600-.4.400c-.1.200-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.5.100.6-.1l.9-1.100c.2-.3.400-.2.600-.1l2 1c.3.100.5.200.5.300.100.200.100.800-.1 1.400Z" /></svg>
      </a>
    </div>
  );
}
export const StickyCta = FloatingCta;
