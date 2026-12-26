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
| Name, email, LinkedIn, "Updated" date | `src/data/site.ts` |
| Home page | `src/pages/index.astro` |
| About page | `src/pages/about.astro` |
| Now page | `src/pages/now.astro` |
| Bookshelf on Now: books and covers | `src/data/shelf.ts`, `public/covers/` |
| Bookshelf from Iris | `src/lib/iris.ts` |
| Interests page (`/love`) lists | `src/data/interests.ts` |
| Header, footer, page shell | `src/layouts/Base.astro` |
| Styles (colors, fonts, grain, animations) | `src/styles/global.css` |
| Transit map: wordmark, town, title lines | `src/scripts/map/` |
| Home page image | `public/i-think.jpg` |

When you change content, bump `updated` in `src/data/site.ts`.

## Connect the bookshelf to Iris

1. In Iris, put the books you want to show in one filebox and turn on its public link.
2. In Vercel, add `IRIS_SHELF_TOKEN` with the last part of that link, then redeploy.

The site reads the filebox while it builds, so a change in Iris shows after the next deploy. The page gets titles, authors and highlight counts only. Keep the token out of the code: it opens the whole filebox, passages and book files included.

## Deploy

Hosted on [Vercel](https://vercel.com) (project `sujayksite`), linked to this repo. Every push to `main` deploys to production; every other branch and pull request gets a preview URL.
