export interface NavLinkItem {
  label: string;
  href: string;
  requiresAuth?: boolean;
}

export const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: 'Products', href: '/products' },
  { label: 'Subscriptions', href: '/subscriptions' },
  { label: 'Invoices', href: '/invoices', requiresAuth: true },
  { label: 'Why Farmilky', href: '/why-farmilky' },
  { label: 'Contact', href: '/contact' },
];
