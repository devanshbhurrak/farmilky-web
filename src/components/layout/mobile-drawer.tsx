import { Link } from 'react-router-dom';
import { LogOut, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { brandConfig } from '@/config/brand';
import { cn } from '@/lib/utils';
import type { User } from '@/types';
import type { NavLinkItem } from './nav-links';

export interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  links: NavLinkItem[];
  activePath?: string;
  user?: User | null;
  isLoggingOut?: boolean;
  onLogout?: () => void;
}

export function MobileDrawer({
  open,
  onClose,
  links,
  activePath,
  user,
  isLoggingOut = false,
  onLogout,
}: MobileDrawerProps) {
  return (
    <Sheet open={open} onClose={onClose} side="right" title={brandConfig.name} description="Menu">
      <div className="flex h-full flex-col justify-between gap-6">
        <div className="space-y-4">
          {user && (
            <div className="rounded-2xl border border-[#e6dcce] bg-[#f8f4ee] p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#ebf2ec] text-[#2e5a38]">
                  <UserIcon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1c241e]">{user.name}</p>
                  <p className="truncate text-xs text-[#5f6b63]">{user.email ?? user.phone}</p>
                </div>
              </div>
            </div>
          )}

          <nav aria-label="Mobile" className="flex flex-col gap-1">
            {links.map((link) => {
              const isActive = activePath === link.href || (link.href !== '/' && activePath?.startsWith(`${link.href}/`));
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={onClose}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex h-12 items-center rounded-xl px-4 text-base font-semibold transition-colors',
                    isActive ? 'bg-[#ebf2ec] text-[#2e5a38]' : 'text-[#1c241e] hover:bg-[#f1eae0]',
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            {user && (
              <Link
                to="/account"
                onClick={onClose}
                className="flex h-12 items-center rounded-xl px-4 text-base font-semibold text-[#1c241e] hover:bg-[#f1eae0]"
              >
                My Account
              </Link>
            )}
          </nav>
        </div>

        <div className="border-t border-[#e6dcce] pt-4">
          {user ? (
            <Button variant="outline" className="w-full" onClick={onLogout} isLoading={isLoggingOut}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Link
                to="/login"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-xl bg-[#2e5a38] text-sm font-semibold text-white hover:bg-[#23472b]"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[#cbbba5] bg-white text-sm font-semibold text-[#2e5a38] hover:bg-[#ebf2ec]"
              >
                Create account
              </Link>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}
