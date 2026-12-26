# sujaykolpuru.com

Source for [sujaykolpuru.com](https://sujaykolpuru.com), built with [Astro](https://astro.build) and deployed on Vercel.

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/
```

## Where things live

| What | File |
| --- | --- |
| Name, email, GitHub, LinkedIn, "Updated" date | `src/data/site.ts` |
| Home page | `src/pages/index.astro` |
| About page | `src/pages/about.astro` |
| Now page | `src/pages/now.astro` |
| Interests page (`/love`) lists | `src/data/interests.ts` |
| Header, footer, page shell | `src/layouts/Base.astro` |
| Styles (colors, fonts, grain, animations) | `src/styles/global.css` |
| Transit map: wordmark, town, title lines | `src/scripts/map/` |
| Home page image | `public/i-think.jpg` |

When you change content, bump `updated` in `src/data/site.ts`.

## Deploy

Hosted on [Vercel](https://vercel.com) (project `sujayksite`), linked to this repo. Every push to `main` deploys to production; every other branch and pull request gets a preview URL.
