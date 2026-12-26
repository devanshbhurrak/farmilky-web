import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { brandConfig } from '@/config/brand';
import { usePageSeo } from '@/lib/seo';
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
  usePageSeo({
    title: 'Why Farmilky — Simple Daily Dairy Delivery',
    description:
      'Learn how Farmilky makes daily milk and dairy delivery simple with flexible morning and evening slots, easy pauses, and clear monthly billing.',
    path: '/why-farmilky',
  });
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="app-container space-y-16 py-12 sm:py-16">
      <section className="grid items-center gap-10 overflow-hidden rounded-[2rem] border border-[#dce4d7] bg-gradient-to-br from-[#edf2ea] to-[#e2ebe0] p-7 shadow-[0_10px_32px_rgba(46,90,56,0.06)] sm:p-10 lg:grid-cols-2 lg:p-12">
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9a4200]">About {brandConfig.name}</p>
          <h1 className="font-display text-3xl font-bold leading-tight text-[#183b29] sm:text-4xl lg:text-5xl">
            Simple, dependable dairy for your home
          </h1>
          <p className="text-base leading-relaxed text-[#415447]">
            {brandConfig.name} helps households browse available dairy products, stay informed about every delivery, and
            keep billing transparent from one mobile-friendly website.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/products"
              className="inline-flex h-11 items-center rounded-xl bg-[#2e5a38] px-6 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#23472b]"
            >
              Browse Products
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-11 items-center rounded-xl border border-[#2e5a38]/25 bg-white/80 px-6 text-sm font-semibold text-[#2e5a38] transition-colors hover:bg-white"
            >
              Contact Support
            </Link>
          </div>
        </div>
        <div className="overflow-hidden rounded-3xl border border-white/60 bg-white shadow-md">
          <img
            src="/images/milk.jpg"
            alt="Fresh dairy milk"
            loading="lazy"
            className="aspect-[4/3] h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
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
