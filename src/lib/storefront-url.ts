const DEFAULT_STOREFRONT_URL = 'http://localhost:3000';

/**
 * Returns the customer-facing storefront URL for an optional path.
 */
export function getStorefrontUrl(path = ''): string {
  const base = (process.env.NEXT_PUBLIC_STOREFRONT_URL || DEFAULT_STOREFRONT_URL).replace(/\/+$/, '');
  if (!path) return base;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}
