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
  vite: {
    plugins: [addTrailingSlashInDev()],
  },
});

/**
 * With trailingSlash: 'always', `astro dev` answers "/about" (no slash) with Astro's own
 * built-in "404: Not Found" page instead of ours. Cloudflare Pages redirects "/about" to
 * "/about/" in production, so do the same here: dev then behaves like the live site, and
 * truly missing pages still get our custom 404 page.
 */
function addTrailingSlashInDev() {
  return {
    name: 'ppu-add-trailing-slash-in-dev',
    apply: 'serve',
    configureServer(server) {
      // Astro adds its trailing-slash check to the front of the stack in a post hook,
      // so this also runs as a post hook (after Astro's) and goes in front of it.
      return () =>
        server.middlewares.stack.unshift({
          route: '',
          handle: (req, res, next) => {
            if (req.method !== 'GET' && req.method !== 'HEAD') return next();
            const [path, query = ''] = (req.url ?? '/').split('?');
            const lastSegment = path.slice(path.lastIndexOf('/') + 1);
            const skip =
              path.endsWith('/') ||
              lastSegment.includes('.') || // files: /rss.xml, /favicon.svg, /sw.js …
              /^\/(@|_|node_modules\/|src\/|admin)/.test(path); // Vite / Astro internals, CMS
            if (skip) return next();
            res.statusCode = 301;
            res.setHeader('Location', `${path}/${query ? `?${query}` : ''}`);
            res.end();
          },
        });
    },
  };
}
