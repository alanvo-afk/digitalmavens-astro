// @ts-check
import { defineConfig } from 'astro/config';
/** @typedef {import('astro').AstroIntegration} AstroIntegration */
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import sitemap from '@astrojs/sitemap';
import node from '@astrojs/node';
import keystatic from '@keystatic/astro';

function editorChatEnabled() {
  const chat = process.env.PUBLIC_EDITOR_CHAT;
  const staging = process.env.STAGING ?? process.env.PUBLIC_NOINDEX;
  const enabled = chat === 'true' || chat === '1';
  const isStaging = staging === 'true' || staging === '1';
  return enabled && (isStaging || process.argv.includes('dev'));
}

/** @returns {AstroIntegration} */
function editorChatIntegration() {
  return {
    name: 'editor-chat',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        if (!editorChatEnabled()) return;
        injectRoute({
          pattern: '/editor',
          entrypoint: './src/editor/index.astro',
        });
      },
    },
  };
}

export default defineConfig({
  site: 'https://digitalmavens.com.au',
  // Keystatic admin and API requests omit trailing slashes. Public links,
  // canonicals, and the sitemap still emit slash-terminated URLs.
  trailingSlash: 'ignore',
  // Public pages stay prerendered. On-demand routes opt out with
  // `export const prerender = false`.
  output: 'static',
  redirects: {
    '/test': '/',
    '/sample-page': '/',
    '/service-page': '/',
    '/tags': '/blog/',
    '/feed': '/rss.xml',
    '/privacy-policy': '/legal/',
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    react(),
    markdoc(),
    sitemap({
      filter: (page) =>
        !page.includes('/keystatic') &&
        !page.includes('/api/') &&
        !page.includes('/404') &&
        !page.includes('/search-index.json') &&
        !page.includes('/llms.txt') &&
        !page.includes('/llms-full.txt') &&
        !page.includes('/ui') &&
        !page.includes('/editor'),
      serialize(item) {
        if (
          !item.url.endsWith('/') &&
          !/\.[a-z0-9]+$/i.test(new URL(item.url).pathname)
        ) {
          item.url = `${item.url}/`;
        }
        return item;
      },
    }),
    keystatic(),
    editorChatIntegration(),
  ],
  adapter: node({ mode: 'standalone' }),
});
