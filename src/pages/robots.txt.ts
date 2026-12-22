import type { APIRoute } from 'astro';
import { site } from '../lib/site';

const aiCrawlers = [
  'GPTBot',
  'ChatGPT-User',
  'Google-Extended',
  'anthropic-ai',
  'ClaudeBot',
  'PerplexityBot',
  'Applebot-Extended',
  'Bytespider',
];

export const GET: APIRoute = ({ site: astroSite }) => {
  const origin = astroSite ?? site.url;
  const sitemapURL = new URL('sitemap-index.xml', origin);
  const llmsURL = new URL('llms.txt', origin);

  const aiRules = aiCrawlers
    .map(
      (agent) => `User-agent: ${agent}
Allow: /
Disallow: /keystatic/
Disallow: /api/
`,
    )
    .join('\n');

  return new Response(
    `User-agent: *
Allow: /
Disallow: /keystatic/
Disallow: /api/

${aiRules}
Sitemap: ${sitemapURL.href}
# LLM index: ${llmsURL.href}
`,
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
      },
    },
  );
};
