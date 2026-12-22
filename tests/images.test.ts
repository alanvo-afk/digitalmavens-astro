import { describe, expect, it } from 'vitest';
import {
  preferredImageSrc,
  renderImageTag,
  resolveImage,
} from '../src/lib/images';

describe('image helpers', () => {
  it('keeps remote images unchanged', () => {
    expect(resolveImage('https://example.com/logo.png')).toEqual({
      src: 'https://example.com/logo.png',
    });
  });

  it('prefers a generated WebP when one exists', () => {
    const src = '/wp-content/uploads/2024/11/DM-Icon-min.png';
    const resolved = resolveImage(src);
    expect(resolved.src).toBe(src);
    if (resolved.webp) {
      expect(preferredImageSrc(src)).toBe(resolved.webp);
      expect(renderImageTag(src, 'Digital Mavens')).toContain('image/webp');
    }
  });
});
