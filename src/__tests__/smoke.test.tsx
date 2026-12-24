import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '@/app';
import { resolveApiBaseUrl, resolveTenantSlug } from '@/config/env';

describe('Phase 1 smoke test', () => {
  it('renders the application shell', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /fresh milk & dairy delivered simply/i })).toBeInTheDocument();
  });

  it('resolves API base URL safely in dev and prod', () => {
    expect(resolveApiBaseUrl(undefined, false)).toBe('http://localhost:4000');
    expect(resolveApiBaseUrl('http://localhost:4000/', false)).toBe('http://localhost:4000');
    expect(resolveApiBaseUrl('http://localhost:4000', true)).toBe('');
    expect(resolveApiBaseUrl(undefined, true)).toBe('');
    expect(resolveApiBaseUrl('https://api.example.com/', true)).toBe('https://api.example.com');
  });

  it('normalizes tenant slug with default fallback', () => {
    expect(resolveTenantSlug(undefined)).toBe('farmilky');
    expect(resolveTenantSlug('  Farmilky ')).toBe('farmilky');
    expect(resolveTenantSlug('my-dairy')).toBe('my-dairy');
  });
});
