import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { brandConfig } from '@/config/brand';

export function Footer() {
  return (
    <footer className="mt-auto bg-[#2e5a38] text-[#f8f4ee]">
      <div className="app-container py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2.5">
              <img src="/logo.svg" alt="" aria-hidden="true" className="h-8 w-8" />
              <span className="font-display text-xl font-bold">{brandConfig.name}</span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-[#f8f4ee]/85">
              Fresh milk and dairy essentials delivered to your doorstep with simple subscriptions and transparent billing.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#f5e28a]">Explore</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/products" className="text-[#f8f4ee]/90 underline-offset-4 hover:text-white hover:underline">
                  Shop Products
                </a>
              </li>
              <li>
                <a href="/subscriptions" className="text-[#f8f4ee]/90 underline-offset-4 hover:text-white hover:underline">
                  Subscriptions
                </a>
              </li>
              <li>
                <a href="/my-invoices" className="text-[#f8f4ee]/90 underline-offset-4 hover:text-white hover:underline">
                  My Invoices
                </a>
              </li>
              <li>
                <a href="/why-farmilky" className="text-[#f8f4ee]/90 underline-offset-4 hover:text-white hover:underline">
                  Why Farmilky
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#f5e28a]">Delivery Hours</h2>
            <ul className="space-y-2 text-sm text-[#f8f4ee]/90">
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                <span>{brandConfig.morningHours}</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                <span>{brandConfig.eveningHours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#f5e28a]">Contact</h2>
            <ul className="space-y-2 text-sm text-[#f8f4ee]/90">
              {brandConfig.supportPhone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                  <a href={`tel:${brandConfig.supportPhone}`} className="hover:text-white hover:underline">
                    {brandConfig.supportPhone}
                  </a>
                </li>
              )}
              {brandConfig.supportEmail && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                  <a href={`mailto:${brandConfig.supportEmail}`} className="hover:text-white hover:underline">
                    {brandConfig.supportEmail}
                  </a>
                </li>
              )}
              {brandConfig.supportAddress && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#f5e28a]" aria-hidden="true" />
                  <span>{brandConfig.supportAddress}</span>
                </li>
              )}
              {!brandConfig.supportPhone && !brandConfig.supportEmail && !brandConfig.supportAddress && (
                <li>
                  <a href="/contact" className="text-[#f8f4ee]/90 underline-offset-4 hover:text-white hover:underline">
                    Contact Support
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 text-xs text-[#f8f4ee]/80">
          © {new Date().getFullYear()} {brandConfig.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
