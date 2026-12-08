import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // Update to your production domain before launch
  site: 'https://ppuinfo.in',
  output: 'static',
  trailingSlash: 'always',
  // Load the next page in the background when a link is hovered or about to be tapped,
  // so moving between pages feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/offline/') && !page.includes('/admin'),
    }),
  ],
  build: {
    inlineStylesheets: 'auto',
  },
});
