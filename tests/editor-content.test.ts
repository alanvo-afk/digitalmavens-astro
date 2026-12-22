import { describe, expect, it } from 'vitest';
import {
  applyProposedEdit,
  assertContentPath,
} from '../src/lib/editor-content';

describe('editor content paths', () => {
  it('allows collection Markdown files', () => {
    expect(assertContentPath('src/content/pages/home.mdoc')).toBe(
      'src/content/pages/home.mdoc',
    );
  });

  it('rejects files outside content collections', () => {
    expect(() => assertContentPath('src/pages/index.astro')).toThrow();
    expect(() => assertContentPath('src/content/../secret.mdoc')).toThrow();
    expect(() => assertContentPath('package.json')).toThrow();
  });

  it('rejects a truncated file proposal', () => {
    const current = `---\ntitle: Home\n---\n${'Welcome to the agency. '.repeat(20)}`;
    expect(() => applyProposedEdit(current, '18 years of web')).toThrow(
      /frontmatter|shorter/,
    );
  });
});
