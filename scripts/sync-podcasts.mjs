// Pulls the podcast episodes Jay has snipped in Snipd (Snipd syncs snips to
// Readwise) and writes the most recent ones to src/data/listening.json.
// Needs READWISE_TOKEN (https://readwise.io/access_token). Run: node scripts/sync-podcasts.mjs
import { readFile, writeFile } from 'node:fs/promises';

const token = process.env.READWISE_TOKEN;
if (!token) {
  console.error('READWISE_TOKEN is not set');
  process.exit(1);
}

const LIMIT = 5;
const out = new URL('../src/data/listening.json', import.meta.url);

const sources = [];
let url = 'https://readwise.io/api/v2/books/?category=podcasts&page_size=1000';
while (url) {
  const res = await fetch(url, { headers: { Authorization: `Token ${token}` } });
  if (res.status === 429) {
    const wait = Number(res.headers.get('Retry-After') ?? 60);
    await new Promise((r) => setTimeout(r, wait * 1000));
    continue;
  }
  if (!res.ok) throw new Error(`Readwise ${res.status}: ${await res.text()}`);
  const data = await res.json();
  sources.push(...data.results);
  url = data.next;
}

const episodes = sources
  .filter((b) => b.source === 'snipd' && b.last_highlight_at)
  .sort((a, b) => b.last_highlight_at.localeCompare(a.last_highlight_at))
  .slice(0, LIMIT)
  .map((b) => ({
    title: b.title,
    show: b.author,
    url: b.source_url,
    cover: b.cover_image_url,
    lastSnipAt: b.last_highlight_at,
  }));

if (!episodes.length) {
  console.log('No Snipd episodes found; leaving listening.json as is.');
  process.exit(0);
}

const next = JSON.stringify(episodes, null, 2) + '\n';
const prev = await readFile(out, 'utf8').catch(() => '');
if (next === prev) {
  console.log('listening.json is up to date.');
} else {
  await writeFile(out, next);
  console.log(`Wrote ${episodes.length} episodes to listening.json.`);
}
