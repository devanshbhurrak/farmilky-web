import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { brandConfig } from '@/config/brand';
import { cn } from '@/lib/utils';

const FAQS = [
  {
    q: 'When are deliveries scheduled?',
    a: `Standard delivery windows are ${brandConfig.morningHours} and ${brandConfig.eveningHours}. Exact route timings depend on your area.`,
  },
  {
    q: 'How does billing work?',
    a: 'All delivered orders and recurring subscriptions are tracked clearly in your account passbook and summarized on monthly statements.',
  },
  {
    q: 'Do I need an email address to sign up?',
    a: 'No. You can register and sign in using your 10-digit mobile number — email is optional.',
  },
  {
    q: 'How can I reach support?',
    a: 'Use the Contact page to send a message directly to our team, or reach out using the support details listed in the footer.',
  },
];

export function WhyFarmilkyPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="app-container space-y-16 py-12 sm:py-16">
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-[#9a4200]">About {brandConfig.name}</p>
          <h1 className="font-display text-3xl font-bold text-[#2e5a38] sm:text-4xl">
            Simple, dependable dairy for your home
          </h1>
          <p className="text-base leading-relaxed text-[#4a554e]">
            {brandConfig.name} helps households browse available dairy products, stay informed about every delivery, and
            keep billing transparent from one mobile-friendly website.
          </p>
          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex h-11 items-center rounded-xl bg-[#2e5a38] px-5 text-sm font-semibold text-white hover:bg-[#23472b]"
            >
              Browse Products
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-[#e6dcce] bg-white">
          <img
            src="/images/milk.jpg"
            alt="Fresh dairy milk"
            loading="lazy"
            className="aspect-[4/3] h-full w-full object-cover"
          />
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl">
        <h2 id="faq-heading" className="font-display mb-6 text-center text-2xl font-bold text-[#1c241e] sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const expanded = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-[#e6dcce] bg-white">
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(expanded ? null : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#1c241e] hover:bg-[#fdfbf8] sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn('h-4 w-4 shrink-0 text-[#5f6b63] transition-transform', expanded && 'rotate-180')}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <div id={panelId} className="border-t border-[#e6dcce] px-5 py-4 text-sm leading-relaxed text-[#4a554e]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
