import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sujaykolpuru.com',
  trailingSlash: 'ignore',
  redirects: {
    '/interests': '/love',
  },
});
