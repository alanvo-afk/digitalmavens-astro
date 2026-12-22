import { describe, expect, it } from 'vitest';
import { buildLlmsFullTxt, buildLlmsTxt } from '../src/lib/llms';

const collections = {
  services: [
    {
      title: 'Shopify Solutions',
      path: '/shopify-solutions/',
      description: 'Shopify partner services.',
      body: 'We help brands launch Shopify stores.',
    },
  ],
  projects: [
    {
      title: 'Ventora',
      path: '/project/ventora-shopify-replatforming/',
      description: 'Three sites migrated to Shopify.',
    },
  ],
  posts: [
    {
      title: 'Core Web Vitals',
      path: '/how-to-improve-site-speed-and-core-web-vitals/',
      description: 'Performance guidance.',
    },
  ],
  reviews: [
    {
      title: 'Stegbar',
      path: '/review/stegbar/',
      description: 'Client review from Stegbar.',
    },
  ],
};

describe('LLM indexes', () => {
  it('lists services, work, articles, and reviews with absolute URLs', () => {
    const text = buildLlmsTxt(collections);
    expect(text).toContain('# Digital Mavens');
    expect(text).toContain(
      '[Shopify Solutions](https://digitalmavens.com.au/shopify-solutions/)',
    );
    expect(text).toContain('https://digitalmavens.com.au/llms-full.txt');
  });

  it('includes longer summaries in the full index', () => {
    const text = buildLlmsFullTxt(collections);
    expect(text).toContain('We help brands launch Shopify stores.');
    expect(text).toContain(
      'URL: https://digitalmavens.com.au/shopify-solutions/',
    );
  });
});
