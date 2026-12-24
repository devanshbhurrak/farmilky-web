export interface NavLinkItem {
  label: string;
  href: string;
}

export const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: 'Products', href: '/products' },
  { label: 'Subscriptions', href: '/subscriptions' },
  { label: 'Invoices', href: '/my-invoices' },
  { label: 'Why Farmilky', href: '/why-farmilky' },
  { label: 'Contact', href: '/contact' },
];
