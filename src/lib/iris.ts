import type { ShelfBook } from '../data/shelf';

// Reads the shelf from Iris (thinkwithiris.com) while the site builds.
//
// Set IRIS_SHELF_TOKEN in Vercel to the last part of a public link to a filebox
// in Iris. Never send this token to the browser: whoever holds it can open
// everything in that filebox, including highlighted passages and book files.
// Only titles, authors and highlight counts leave this file.
const token = import.meta.env.IRIS_SHELF_TOKEN ?? process.env.IRIS_SHELF_TOKEN;
const host = process.env.IRIS_URL ?? 'https://thinkwithiris.com';

type Card = {
  kind?: string;
  title?: string;
  sourceSpec?: { author?: string; origin?: string; pdfPageCount?: number; pdfIsDeck?: boolean; pdfParentId?: string };
  properties?: { highlights?: unknown; shelf?: string };
};

// Exported documents and papers that Iris can take for books because they are long.
const STRAY = /google docs$|^ssrn[_\s-]/i;

// Iris's own rule (sourceShelf.ts): a shelf picked by hand wins; otherwise an
// EPUB, or a PDF of 100 pages or more, is a book.
function isBook(card: Card): boolean {
  if (card.kind !== 'source' || !card.title?.trim()) return false;
  const picked = card.properties?.shelf;
  if (picked) return picked === 'book';
  const spec = card.sourceSpec;
  if (spec?.origin === 'epub') return true;
  return (
    spec?.origin === 'pdf' && !spec.pdfIsDeck && !spec.pdfParentId && (spec.pdfPageCount ?? 0) >= 100 && !STRAY.test(card.title.trim())
  );
}

export function booksFrom(share: { notefile?: { cards?: Card[] } }): ShelfBook[] {
  return (share.notefile?.cards ?? []).filter(isBook).map((card) => ({
    title: card.title!.trim(),
    author: card.sourceSpec?.author?.trim() ?? '',
    highlights: Array.isArray(card.properties?.highlights) ? card.properties.highlights.length : 0,
  }));
}

/** The books in the shared filebox, or null when it isn't set up or can't be reached. */
export async function fetchIrisShelf(): Promise<ShelfBook[] | null> {
  if (!token) return null;
  try {
    const res = await fetch(`${host}/api/shares/${encodeURIComponent(token)}`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`Iris answered ${res.status}`);
    const books = booksFrom(await res.json());
    return books.length ? books : null;
  } catch (error) {
    // Name the problem in the build log, never the token.
    console.warn('[iris] Shelf not loaded, using src/data/shelf.ts:', error instanceof Error ? error.message : 'unknown error');
    return null;
  }
}
