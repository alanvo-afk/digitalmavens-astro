import { describe, expect, it } from 'vitest';
import {
  absoluteUrl,
  postPath,
  projectPath,
  reviewPath,
  withTrailingSlash,
} from '../src/lib/urls';

describe('URL helpers', () => {
  it('preserves trailing slashes', () => {
    expect(withTrailingSlash('/blog')).toBe('/blog/');
    expect(withTrailingSlash('/')).toBe('/');
    expect(postPath('improve-google-analytics-setup')).toBe(
      '/improve-google-analytics-setup/',
    );
    expect(projectPath('ventora-shopify-replatforming')).toBe(
      '/project/ventora-shopify-replatforming/',
    );
    expect(reviewPath('stegbar')).toBe('/review/stegbar/');
  });

  it('builds absolute canonical URLs', () => {
    expect(absoluteUrl('/contact-us')).toBe(
      'https://digitalmavens.com.au/contact-us/',
    );
  });

  it('does not add a trailing slash to file URLs', () => {
    expect(withTrailingSlash('/rss.xml')).toBe('/rss.xml');
    expect(absoluteUrl('/rss.xml')).toBe(
      'https://digitalmavens.com.au/rss.xml',
    );
  });
});
