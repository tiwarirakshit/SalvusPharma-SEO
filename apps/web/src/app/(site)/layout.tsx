import { AnnouncementBar, Footer, FloatingCta, Header } from '@/components/Chrome';
import { InquiryModal } from '@/components/Inquiry';
import { PointerFX, RevealObserver, ScrollProgress } from '@/components/motion';

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-ink">Skip to content</a>
      <ScrollProgress />
      <AnnouncementBar />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <FloatingCta />
      <InquiryModal />
      <RevealObserver />
      <PointerFX />
    </>
  );
}
