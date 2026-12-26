import { useEffect } from 'react';
import { brandConfig } from '@/config/brand';

export const SITE_URL = (import.meta.env.VITE_SITE_URL?.trim() || 'https://farmilky.in').replace(/\/+$/, '');
export const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero.jpg`;

export interface PageSeoOptions {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
  image?: string;
  type?: 'website' | 'product' | 'article';
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function usePageSeo({
  title,
  description,
  path,
  noindex = false,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  jsonLd,
}: PageSeoOptions) {
  const jsonLdSerialized = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const fullTitle = title.includes(brandConfig.name) ? title : `${title} | ${brandConfig.name}`;
    const canonicalPath = path ?? window.location.pathname;
    const canonicalUrl = `${SITE_URL}${canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`}`;

    document.title = fullTitle;
    setMetaTag('meta[name="description"]', 'name', 'description', description);
    setMetaTag('meta[name="robots"]', 'name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setCanonical(canonicalUrl);

    setMetaTag('meta[property="og:type"]', 'property', 'og:type', type);
    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', brandConfig.name);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', image);

    setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', image);

    const existing = document.head.querySelectorAll('script[data-seo-jsonld="true"]');
    existing.forEach((node) => node.remove());

    if (jsonLdSerialized) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'true');
      script.textContent = jsonLdSerialized;
      document.head.appendChild(script);
    }

    return () => {
      const injected = document.head.querySelectorAll('script[data-seo-jsonld="true"]');
      injected.forEach((node) => node.remove());
    };
  }, [title, description, path, noindex, image, type, jsonLdSerialized]);
}

export function NoindexSeo({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path?: string;
}) {
  usePageSeo({ title, description, path, noindex: true });
  return null;
}
