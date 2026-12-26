import { irisFeedToken } from '../data/reading';

export const irisFeedUrl = irisFeedToken
  ? `https://thinkwithiris.com/api/feeds/${irisFeedToken}`
  : '';

// The feed lists sources Jay highlighted or commented on in Iris, newest first.
// It carries titles and links only, never the highlights themselves.
export type IrisSource = {
  title: string;
  url: string | null;
  author: string | null;
  siteName: string | null;
  highlights: number;
  comments: number;
  lastActivityAt: number | null;
};

export type Highlighted = { title: string; byline: string; url?: string };

const SHOWN = 5;

export function toHighlighted(payload: { sources?: IrisSource[] } | null): Highlighted[] {
  return (payload?.sources ?? [])
    .filter((s) => s.title?.trim())
    .slice(0, SHOWN)
    .map((s) => ({
      title: s.title.trim(),
      byline: s.author || s.siteName || hostOf(s.url),
      url: s.url || undefined,
    }));
}

function hostOf(url: string | null): string {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, '') : '';
  } catch {
    return '';
  }
}

export async function fetchHighlighted(): Promise<Highlighted[]> {
  if (!irisFeedUrl) return [];
  try {
    const res = await fetch(irisFeedUrl, { signal: AbortSignal.timeout(8000) });
    return res.ok ? toHighlighted(await res.json()) : [];
  } catch {
    return [];
  }
}
