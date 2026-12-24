import type { ReactNode } from 'react';
import { OfflineBanner } from '@/components/feedback/offline-banner';
import { Footer } from './footer';
import { Navbar } from './navbar';
import type { NavLinkItem } from './nav-links';
import { ScrollToTop } from './scroll-to-top';

export interface AppShellProps {
  children: ReactNode;
  links?: NavLinkItem[];
  activePath?: string;
  cartCount?: number;
  showFooter?: boolean;
}

export function AppShell({ children, links, activePath, cartCount, showFooter = true }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f4ee] text-[#1c241e]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#2e5a38] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <OfflineBanner />
      <Navbar links={links} activePath={activePath} cartCount={cartCount} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {showFooter && <Footer />}
      <ScrollToTop />
    </div>
  );
}
