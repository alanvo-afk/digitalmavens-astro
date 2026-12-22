import { describe, expect, it } from 'vitest';
import {
  articleNode,
  breadcrumbNode,
  organisationNode,
  schemaGraph,
  serviceNode,
} from '../src/lib/schema';

describe('schema helpers', () => {
  it('describes the organisation as a local professional service', () => {
    const organisation = organisationNode();
    expect(organisation['@type']).toContain('ProfessionalService');
    expect(organisation.address.addressLocality).toBe('St Leonards');
    expect(organisation.areaServed).toBe('AU');
  });

  it('builds breadcrumb, article, and service nodes', () => {
    expect(
      breadcrumbNode([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog/' },
      ]).itemListElement[1]?.item,
    ).toBe('https://digitalmavens.com.au/blog/');

    expect(
      articleNode({
        path: '/how-to-improve-site-speed-and-core-web-vitals/',
        title: 'How to improve Site Speed and Core Web Vitals.',
        description: 'Site speed guidance.',
        datePublished: new Date('2025-03-24'),
      }).headline,
    ).toContain('Site Speed');

    expect(
      serviceNode({
        path: '/shopify-solutions/',
        title: 'Shopify Solutions',
        description: 'Shopify partner services.',
      }).provider,
    ).toEqual({ '@id': 'https://digitalmavens.com.au/#organisation' });
  });

  it('wraps nodes in a schema graph', () => {
    const graph = schemaGraph([{ '@type': 'WebPage', name: 'Home' }]);
    expect(graph['@context']).toBe('https://schema.org');
    expect(graph['@graph']).toHaveLength(3);
  });
});
