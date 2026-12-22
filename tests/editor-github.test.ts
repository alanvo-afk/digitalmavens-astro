import { describe, expect, it } from 'vitest';
import { githubFailureDetail } from '../src/lib/editor-github';

describe('github failure detail', () => {
  it('uses the GitHub message when the body is JSON', () => {
    expect(
      githubFailureDetail(
        404,
        JSON.stringify({ message: 'This repository is empty.' }),
      ),
    ).toBe('404 This repository is empty.');
  });

  it('falls back to the raw body', () => {
    expect(githubFailureDetail(502, 'Bad gateway')).toBe('502 Bad gateway');
  });
});
