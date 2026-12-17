// Downloads a small favicon for every site linked from the data files into
// public/favicons/<host>.png, so the site serves them itself. Runs before each
// build (npm "prebuild"). A site whose icon can't be fetched is skipped and
// its row simply shows no icon; the build never fails over an icon.
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';

const dataDir = new URL('../src/data/', import.meta.url);
const outDir = new URL('../public/favicons/', import.meta.url);

const files = (await readdir(dataDir)).filter((f) => f.endsWith('.ts'));
const hosts = new Set();
for (const f of files) {
  const src = await readFile(new URL(f, dataDir), 'utf8');
  for (const [, url] of src.matchAll(/url:\s*['"](https?:\/\/[^'"]+)['"]/g)) {
    hosts.add(new URL(url).hostname);
  }
}

await mkdir(outDir, { recursive: true });
let ok = 0;
await Promise.all(
  [...hosts].map(async (host) => {
    try {
      const res = await fetch(`https://www.google.com/s2/favicons?domain=${host}&sz=64`, {
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) return;
      await writeFile(new URL(`${host}.png`, outDir), Buffer.from(await res.arrayBuffer()));
      ok++;
    } catch {
      // Offline or blocked: leave this icon out.
    }
  }),
);
console.log(`favicons: ${ok} of ${hosts.size} fetched`);
