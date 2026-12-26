/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_TENANT_SLUG?: string;
  readonly VITE_BRAND_NAME?: string;
  readonly VITE_SUPPORT_PHONE?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
  readonly VITE_SUPPORT_WHATSAPP?: string;
  readonly VITE_SUPPORT_ADDRESS?: string;
  readonly VITE_MORNING_HOURS?: string;
  readonly VITE_EVENING_HOURS?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
