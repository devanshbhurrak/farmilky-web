import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { brandConfig } from '@/config/brand';
import { useAuth } from '@/features/auth/auth-context';

export function Footer() {
  const { isAuthenticated } = useAuth();
  return (
    <footer className="mt-auto bg-[#1b3d2a] text-[#f8f4ee]">
      <div className="app-container py-14 sm:py-16">
        <div className="mb-12 flex flex-col items-start justify-between gap-5 rounded-3xl border border-white/10 bg-white/5 px-6 py-7 backdrop-blur-sm sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#f5e28a]">Daily Freshness</p>
            <h2 className="font-display mt-1 text-xl font-semibold text-white sm:text-2xl">
              Fresh dairy delivered to your doorstep.
            </h2>
          </div>
          <Link
            to="/products"
            className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#f5e28a] px-5 text-sm font-semibold text-[#1b3d2a] transition-all hover:-translate-y-0.5 hover:bg-white"
          >
            Shop Products
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-white">
              <img src="/logo.svg" alt="" aria-hidden="true" className="h-8 w-8" />
              <span className="font-display text-xl font-bold tracking-tight">{brandConfig.name}</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#f8f4ee]/80">
              Fresh milk and dairy essentials delivered to your doorstep with simple subscriptions and transparent billing.
            </p>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f5e28a]">Explore</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/products" className="text-[#f8f4ee]/85 transition-colors hover:text-white">
                  Shop Products
                </Link>
              </li>
              <li>
                <Link to="/subscriptions" className="text-[#f8f4ee]/85 transition-colors hover:text-white">
                  Subscriptions
                </Link>
              </li>
              {isAuthenticated && (
                <li>
                  <Link to="/invoices" className="text-[#f8f4ee]/85 transition-colors hover:text-white">
                    My Invoices
                  </Link>
                </li>
              )}
              <li>
                <Link to="/why-farmilky" className="text-[#f8f4ee]/85 transition-colors hover:text-white">
                  Why Farmilky
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-[#f8f4ee]/85 transition-colors hover:text-white">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f5e28a]">Delivery Hours</h2>
            <ul className="space-y-3 text-sm text-[#f8f4ee]/85">
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                <span>{brandConfig.morningHours}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                <span>{brandConfig.eveningHours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#f5e28a]">Contact</h2>
            <ul className="space-y-3 text-sm text-[#f8f4ee]/85">
              {brandConfig.supportPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                  <a
                    href={`tel:${(() => {
                      const digits = brandConfig.supportPhone.replace(/\D/g, '');
                      return digits.length === 10 ? `+91${digits}` : `+${digits}`;
                    })()}`}
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {brandConfig.supportPhone}
                  </a>
                </li>
              )}
              {brandConfig.supportEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                  <a href={`mailto:${brandConfig.supportEmail}`} className="transition-colors hover:text-white hover:underline">
                    {brandConfig.supportEmail}
                  </a>
                </li>
              )}
              {brandConfig.supportAddress && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(brandConfig.supportAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white hover:underline"
                  >
                    {brandConfig.supportAddress}
                  </a>
                </li>
              )}
              {!brandConfig.supportPhone && !brandConfig.supportEmail && !brandConfig.supportAddress && (
                <li>
                  <Link to="/contact" className="text-[#f8f4ee]/85 underline-offset-4 transition-colors hover:text-white hover:underline">
                    Contact Support
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-6 text-xs text-[#f8f4ee]/70 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} {brandConfig.name}. All rights reserved.</span>
          <span>Made for simple daily dairy management.</span>
        </div>
      </div>
    </footer>
  );
}
