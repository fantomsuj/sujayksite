import { readwiseFeed, type Book } from '../data/reading';

export const feedUrl = `https://readwise.io/books/api/v1/public/${readwiseFeed.profileId}/books?status=currently_reading&limit=100`;

type FeedBook = {
  title: string;
  author: string;
  started_reading_at: string | null;
  product: { cover_url?: string | null; store_url?: string | null } | null;
};

// The shelf can hold several books; the one started most recently is "the" current book.
export function pickCurrent(results: FeedBook[]): Book | null {
  if (!results?.length) return null;
  const sorted = [...results].sort((a, b) =>
    (b.started_reading_at ?? '').localeCompare(a.started_reading_at ?? ''),
  );
  const b = sorted[0];
  const cover = b.product?.cover_url;
  return {
    title: b.title,
    author: b.author,
    url: b.product?.store_url ?? undefined,
    cover: cover ? (cover.includes('?') ? cover : `${cover}?w=320`) : undefined,
    startedAt: b.started_reading_at,
  };
}

export function toBooks(results: FeedBook[]): Book[] {
  return (results ?? []).map((b) => pickCurrent([b])!).filter(Boolean);
}

export async function fetchShelf(): Promise<FeedBook[]> {
  try {
    const res = await fetch(feedUrl, {
      headers: { 'Books-Public-Token': readwiseFeed.publicToken },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    return (await res.json()).results ?? [];
  } catch {
    return [];
  }
}
