export interface BrandConfig {
  name: string;
  supportPhone: string;
  supportEmail: string;
  supportWhatsapp: string;
  supportAddress: string;
  morningHours: string;
  eveningHours: string;
}

/**
 * Fallback public brand metadata configured via VITE_* env vars.
 * Once a public tenant config endpoint ships in farmilky-engine, values from the
 * server can override these defaults cleanly.
 */
export const brandConfig: BrandConfig = {
  name: import.meta.env.VITE_BRAND_NAME?.trim() || 'Farmilky',
  supportPhone: import.meta.env.VITE_SUPPORT_PHONE?.trim() || '9244237975',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL?.trim() || 'contact@farmilky.in',
  supportWhatsapp: import.meta.env.VITE_SUPPORT_WHATSAPP?.trim() || '9244237975',
  supportAddress: import.meta.env.VITE_SUPPORT_ADDRESS?.trim() || '',
  morningHours: import.meta.env.VITE_MORNING_HOURS?.trim() || 'Morning: 6 AM - 10 AM',
  eveningHours: import.meta.env.VITE_EVENING_HOURS?.trim() || 'Evening: 5 PM - 8 PM',
};
