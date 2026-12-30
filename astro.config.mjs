// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: 'https://www.pharmaxports.com',
  // Pages stay static; only routes marked `prerender = false` (the lead API)
  // run in the Cloudflare Worker (wrangler.jsonc).
  adapter: cloudflare({ imageService: 'compile', prerenderEnvironment: 'node' }),
  integrations: [sitemap({ filter: (page) => !/\/(login|register|account|admin(\/leads)?)\/$/.test(page) })],
  vite: {
    plugins: [tailwindcss()],
  },
});
