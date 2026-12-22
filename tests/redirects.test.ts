import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type Redirect = {
  from: string;
  to: string;
  status: number;
};

const map = JSON.parse(readFileSync(resolve('redirects/map.json'), 'utf8')) as {
  redirects: Redirect[];
};

const hostRedirects = readFileSync(resolve('public/_redirects'), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter(Boolean);

describe('redirect map', () => {
  it('uses trailing slashes and permanent redirects', () => {
    for (const redirect of map.redirects) {
      expect(
        redirect.from.endsWith('/') || redirect.from.endsWith('.xml'),
      ).toBe(true);
      expect(redirect.status).toBe(301);
      expect(redirect.to.startsWith('/')).toBe(true);
    }
  });

  it('retires the agreed junk pages', () => {
    const sources = map.redirects.map((redirect) => redirect.from);
    expect(sources).toEqual(
      expect.arrayContaining([
        '/test/',
        '/sample-page/',
        '/service-page/',
        '/tags/',
        '/privacy-policy/',
      ]),
    );
  });

  it('matches the host _redirects file', () => {
    for (const redirect of map.redirects) {
      expect(hostRedirects).toContain(
        `${redirect.from} ${redirect.to} ${redirect.status}`,
      );
    }
  });
});
