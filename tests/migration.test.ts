import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

function collectionFiles(collection: string) {
  return readdirSync(resolve('src/content', collection)).filter((file) =>
    file.endsWith('.mdoc'),
  );
}

describe('migrated WordPress content', () => {
  it('imports the published inventory and skips AI demos', () => {
    expect(collectionFiles('posts')).toHaveLength(64);
    expect(collectionFiles('caseStudies')).toHaveLength(48);
    expect(collectionFiles('reviews')).toHaveLength(3);
    expect(collectionFiles('services')).toHaveLength(17);
    expect(collectionFiles('pages').sort()).toEqual([
      'blog.mdoc',
      'contact-us.mdoc',
      'home.mdoc',
      'legal.mdoc',
      'work.mdoc',
    ]);
    expect(collectionFiles('pages')).not.toContain('ai-demo.mdoc');
  });

  it('keeps the sitemap-gap posts and legal URL', () => {
    expect(
      readFileSync(
        resolve('src/content/posts/improve-google-analytics-setup.mdoc'),
        'utf8',
      ),
    ).toContain('Google Analytics');
    expect(
      readFileSync(
        resolve('src/content/posts/toys-r-us-purely-online-retailer.mdoc'),
        'utf8',
      ),
    ).toContain('Toys');
    expect(
      readFileSync(resolve('src/content/pages/legal.mdoc'), 'utf8'),
    ).toContain('Privacy Policy');
  });
});
