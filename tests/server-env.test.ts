import { afterEach, describe, expect, it } from 'vitest';
import { readServerEnv } from '../src/lib/server-env';

const key = 'EDITOR_MODEL_API_KEY';
const original = process.env[key];

afterEach(() => {
  if (original === undefined) {
    delete process.env[key];
  } else {
    process.env[key] = original;
  }
});

describe('server env', () => {
  it('reads runtime process values', () => {
    process.env[key] = 'runtime-key';
    expect(readServerEnv(key)).toBe('runtime-key');
  });
});
