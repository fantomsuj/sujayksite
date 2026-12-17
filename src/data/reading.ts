// "Reading now" on the Now page comes from Jay's Readwise Books shelf.
// Mark a book "Currently reading" in Readwise Books and the site picks it up:
// at build time on Vercel, and live in the visitor's browser after that.
//
// The public token only reads the books Jay publishes (no private books, no
// highlights), so Readwise says it is safe to ship in page source.
// Manage or revoke it at https://readwise.io/books_api#public-tokens-manage
export const readwiseFeed = {
  profileId: 1438174,
  publicToken: 'bwpub_NwtO4ry6PPuwEHzape2BdQIJg2YFixBYNl40YbmZwEuwzNqHhS',
};

export type Book = {
  title: string;
  author: string;
  url?: string;
  cover?: string;
  startedAt?: string | null;
};

// Shown when the feed can't be reached at build time.
export const fallbackBook: Book = {
  title: 'Apple in China',
  author: 'Patrick McGee',
  url: 'https://readwise.io/books/9781668053393/',
  cover:
    'https://bookwise.com/product/cover/577209405785342353/apple-in-china-the-capture-of-the-worlds-greatest-company-p-mcgee-and-patrick-mcgee?w=320',
  startedAt: '2026-12-17T16:35:00Z',
};
