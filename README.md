# sujaykolpuru.com

Source for [sujaykolpuru.com](https://sujaykolpuru.com), built with [Astro](https://astro.build) and deployed to GitHub Pages.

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
| About page | `src/pages/about.md` |
| Now page | `src/pages/now.md` |
| Interests page (`/love`) lists | `src/data/interests.ts` |
| Header, footer, page shell | `src/layouts/Base.astro` |
| Styles (light and dark) | `src/styles/global.css` |
| Custom domain | `public/CNAME` |

When you change content, bump `updated` in `src/data/site.ts`.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages. In the repo's **Settings → Pages**, the source must be set to **GitHub Actions**.
