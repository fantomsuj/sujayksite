import { existsSync } from 'node:fs';

/** Path of a fetched favicon for this link (see scripts/fetch-favicons.mjs), or null. */
export function favicon(url?: string): string | null {
  if (!url) return null;
  const host = new URL(url).hostname;
  return existsSync(`public/favicons/${host}.png`) ? `/favicons/${host}.png` : null;
}
