// "Lately highlighting" on the Now page lists the sources Jay highlighted or
// commented on in Iris, across every notefile. Turn on the feed in Iris
// (Account > Public reading feed) and paste the token from its address here.
// The feed shows titles and links only, never highlights or notes.
export const irisFeedToken = '';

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
  title: 'The Wisdom of Insecurity',
  author: 'Alan Watts',
  url: 'https://readwise.io/books/9780307741202/',
  cover:
    'https://bookwise.com/product/cover/576523309169297938/wisdom-of-insecurity-a-message-for-an-age-of-anxiety-alan-watts?w=320',
  startedAt: '2026-12-25T17:11:00Z',
};
