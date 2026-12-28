// The bookshelf on the Now page.
//
// `elsewhere` is always shown: books read on Libby, in print or as audio, which
// Iris has no file for. `inIris` is only the stand-in for the Iris connection
// (src/lib/iris.ts); once that is set up, the shelf in Iris replaces it.
export type ShelfBook = {
  title: string;
  author: string;
  /** How many passages are highlighted. Only known for books read in Iris. */
  highlights?: number;
};

export const elsewhere: ShelfBook[] = [
  { title: 'The Wisdom of Insecurity', author: 'Alan W. Watts' },
  { title: 'The Power Law', author: 'Sebastian Mallaby' },
  { title: 'The Body', author: 'Bill Bryson' },
  { title: 'The Laws of Human Nature', author: 'Robert Greene' },
  { title: 'The Extended Mind', author: 'Annie Murphy Paul' },
  { title: 'Makers', author: 'Chris Anderson' },
  { title: 'Apple in China', author: 'Patrick McGee' },
];

export const inIris: ShelfBook[] = [
  { title: 'Meditations', author: 'Marcus Aurelius' },
  { title: 'The Managed Heart', author: 'Arlie Hochschild' },
  { title: 'Teaching Machines', author: 'Audrey Watters' },
  { title: 'Mindstorms', author: 'Seymour Papert' },
  { title: 'Human-Machine Reconfigurations', author: 'Lucy Suchman' },
];

// Files in public/covers, by how the title starts. A book with no file
// here gets a typeset cover instead. Width / height keeps each cover its own shape.
const covers: [starts: string, file: string, ratio: number][] = [
  ['apple in china', 'apple-in-china', 331 / 500],
  ['the extended mind', 'the-extended-mind', 333 / 500],
  ['the laws of human nature', 'the-laws-of-human-nature', 331 / 500],
  ['makers', 'makers', 327 / 499],
  ['the managed heart', 'the-managed-heart', 128 / 194],
  ['meditations', 'meditations', 304 / 500],
  ['mindstorms', 'mindstorms', 314 / 475],
  ['the power law', 'the-power-law', 338 / 500],
  ['the body', 'the-body', 332 / 500],
  ['the wisdom of insecurity', 'the-wisdom-of-insecurity', 283 / 475],
];

export function coverFor(title: string): { src?: string; ratio: number } {
  const name = title.trim().toLowerCase();
  const found = covers.find(([starts]) => name === starts || name.startsWith(`${starts}:`) || name.startsWith(`${starts} `));
  return found ? { src: `/covers/${found[1]}.jpg`, ratio: found[2] } : { ratio: 2 / 3 };
}
