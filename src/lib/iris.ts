import { irisSection, irisShareToken, type Book } from '../data/reading';

export const irisFeedUrl = irisShareToken
  ? `https://thinkwithiris.com/api/shares/${irisShareToken}`
  : '';

type IrisCard = {
  id: string;
  title: string;
  memberIds?: string[];
  memberFiledAt?: Record<string, number>;
  sourceSpec?: { url?: string; author?: string };
};

// Card titles follow "Title — Author" when the source has no author field.
function splitTitle(title: string): { title: string; author: string } {
  const [head, ...rest] = title.split(' — ');
  return { title: head.trim(), author: rest.join(' — ').trim() };
}

export function pickFromIris(payload: { notefile?: { cards?: IrisCard[] } }): Book | null {
  const cards = payload?.notefile?.cards ?? [];
  const wanted = irisSection.toLowerCase();
  const section = cards.find(
    (c) => c.memberIds?.length && c.title.trim().toLowerCase() === wanted,
  );
  if (!section?.memberIds) return null;
  const filedAt = section.memberFiledAt ?? {};
  const byId = new Map(cards.map((c) => [c.id, c]));
  const newest = [...section.memberIds]
    .filter((id) => byId.has(id))
    .sort((a, b) => (filedAt[b] ?? 0) - (filedAt[a] ?? 0))[0];
  const card = newest ? byId.get(newest) : undefined;
  if (!card) return null;
  const sourceAuthor = card.sourceSpec?.author?.trim();
  const { title, author } = sourceAuthor
    ? { title: card.title.trim(), author: sourceAuthor }
    : splitTitle(card.title);
  return { title, author, url: card.sourceSpec?.url || undefined };
}

export async function fetchIrisBook(): Promise<Book | null> {
  if (!irisFeedUrl) return null;
  try {
    const res = await fetch(irisFeedUrl, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    return pickFromIris(await res.json());
  } catch {
    return null;
  }
}

// Iris cards carry no cover, so borrow it from the same book on the Readwise shelf.
export function withReadwiseCover(book: Book, shelf: Book[]): Book {
  const key = book.title.toLowerCase();
  const match = shelf.find((b) => b.title.toLowerCase() === key);
  return match ? { ...book, cover: match.cover, url: book.url ?? match.url } : book;
}
