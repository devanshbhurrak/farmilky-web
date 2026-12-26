import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShoppingBag, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { brandConfig } from '@/config/brand';
import { useAuth } from '@/features/auth/auth-context';
import { useCartCount } from '@/features/cart/cart-hooks';
import { cn } from '@/lib/utils';
import { MobileDrawer } from './mobile-drawer';
import { DEFAULT_NAV_LINKS, type NavLinkItem } from './nav-links';

export interface NavbarProps {
  links?: NavLinkItem[];
  activePath?: string;
  cartCount?: number;
  className?: string;
}

export function Navbar({ links = DEFAULT_NAV_LINKS, activePath, cartCount, className }: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const visibleLinks = links.filter((link) => !link.requiresAuth || isAuthenticated);
  const liveCartCount = useCartCount();
  const effectiveCartCount = cartCount ?? liveCartCount;
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = activePath ?? location.pathname;

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      setDrawerOpen(false);
      navigate('/', { replace: true });
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b border-[#e6dcce]/80 bg-[#fdfbf8]/95 shadow-[0_4px_20px_rgba(28,36,30,0.03)] backdrop-blur-md',
          className,
        )}
      >
        <div className="app-container flex h-16 items-center justify-between gap-2 sm:h-18 sm:gap-4">
          <Link to="/" className="inline-flex min-w-0 shrink-0 items-center gap-2 text-[#2e5a38] sm:gap-2.5">
            <img src="/logo.svg" alt="" aria-hidden="true" className="h-7 w-7 sm:h-8 sm:w-8" />
            <span className="font-display truncate text-lg font-bold tracking-tight sm:text-xl">{brandConfig.name}</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 rounded-2xl border border-[#e6dcce]/70 bg-white/60 p-1 md:flex">
            {visibleLinks.map((link) => {
              const isActive = currentPath === link.href || (link.href !== '/' && currentPath.startsWith(`${link.href}/`));
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-all duration-200',
                    isActive
                      ? 'bg-[#2e5a38] text-white shadow-sm'
                      : 'text-[#4a554e] hover:bg-[#f1eae0] hover:text-[#1c241e]',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              aria-label={effectiveCartCount > 0 ? `Cart with ${effectiveCartCount} items` : 'Cart'}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#e6dcce] bg-white text-[#2e5a38] transition-colors hover:bg-[#ebf2ec]"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {effectiveCartCount > 0 && (
                <span
                  aria-live="polite"
                  className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[#b85000] px-1 text-[11px] font-bold text-white tabular-nums"
                >
                  {effectiveCartCount > 99 ? '99+' : effectiveCartCount}
                </span>
              )}
            </Link>

            {isAuthenticated && user ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to="/account"
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#e6dcce] bg-white px-3 text-sm font-semibold text-[#1c241e] hover:bg-[#ebf2ec]"
                >
                  <UserIcon className="h-4 w-4 text-[#2e5a38]" aria-hidden="true" />
                  <span className="max-w-28 truncate">{user.name}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                  aria-label="Sign out"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center rounded-xl px-3.5 text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex h-10 items-center rounded-xl bg-[#2e5a38] px-4 text-sm font-semibold text-white hover:bg-[#23472b]"
                >
                  Sign up
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#e6dcce] bg-white text-[#1c241e] transition-colors hover:bg-[#f1eae0] md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        links={visibleLinks}
        activePath={currentPath}
        user={user}
        isLoggingOut={isLoggingOut}
        onLogout={handleLogout}
      />
    </>
  );
}
