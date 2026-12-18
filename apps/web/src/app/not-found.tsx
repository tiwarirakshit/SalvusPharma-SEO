import Link from 'next/link';
import { Footer, Header } from '@/components/Chrome';
import { AuroraBackground, MoleculeArt, buttonClass, Arrow } from '@/components/ui';

export const metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main">
        <section className="theme-dark relative isolate -mt-[5.25rem] grid min-h-[100svh] place-items-center overflow-hidden px-4 pb-20 pt-40 text-center text-ink">
          <AuroraBackground />
          <div className="relative">
            <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -z-0 h-[120%] w-[60%] -translate-x-1/2 -translate-y-1/2 opacity-25">
              <MoleculeArt seed="lost-in-the-lab" animate="float" className="h-full w-full text-ink" />
            </div>
            <p className="big404 hero-in relative" aria-hidden>404</p>
            <h1 className="t-h2 hero-in relative -mt-4 sm:-mt-8" style={{ '--d': '150ms' } as React.CSSProperties}>This page is <span className="serif">off the formulary</span></h1>
            <p className="t-lede hero-in relative mx-auto mt-5 max-w-md" style={{ '--d': '300ms' } as React.CSSProperties}>The page you are looking for has moved or does not exist.</p>
            <div className="hero-in relative mt-9 flex flex-wrap justify-center gap-3" style={{ '--d': '420ms' } as React.CSSProperties}>
              <Link href="/" className={buttonClass('lime', 'lg')}>Back home <Arrow /></Link>
              <Link href="/products" className={buttonClass('ghost', 'lg')}>Browse products</Link>
              <Link href="/sitemap" className={buttonClass('ghost', 'lg')}>Sitemap</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
