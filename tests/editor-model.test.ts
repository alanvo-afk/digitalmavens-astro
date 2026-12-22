import { afterEach, describe, expect, it } from 'vitest';
import { editorModelConfig } from '../src/lib/editor-agent';

const keys = [
  'EDITOR_MODEL_API_KEY',
  'OPENROUTER_API_KEY',
  'OPENAI_API_KEY',
  'XAI_API_KEY',
  'EDITOR_MODEL_BASE_URL',
  'EDITOR_MODEL',
] as const;

const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of keys) {
    const value = original[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe('editor model config', () => {
  it('defaults to the free OpenRouter GLM model', () => {
    for (const key of keys) delete process.env[key];
    process.env.OPENROUTER_API_KEY = 'test-openrouter-key';

    expect(editorModelConfig()).toMatchObject({
      apiKey: 'test-openrouter-key',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'openrouter/free',
      usingOpenRouter: true,
      usingGrok: false,
    });
  });

  it('prefers Grok grok-4.7 when an xAI key is set', () => {
    for (const key of keys) delete process.env[key];
    process.env.XAI_API_KEY = 'test-xai-key';
    process.env.OPENROUTER_API_KEY = 'test-openrouter-key';
    process.env.EDITOR_MODEL = 'openrouter/free';
    process.env.EDITOR_MODEL_BASE_URL = 'https://openrouter.ai/api/v1';

    expect(editorModelConfig()).toMatchObject({
      apiKey: 'test-xai-key',
      baseUrl: 'https://api.grok.com/v1',
      model: 'grok-4.7',
      usingOpenRouter: false,
      usingGrok: true,
    });
  });

  it('keeps OpenAI defaults when only an OpenAI key is set', () => {
    for (const key of keys) delete process.env[key];
    process.env.OPENAI_API_KEY = 'test-openai-key';

    expect(editorModelConfig()).toMatchObject({
      apiKey: 'test-openai-key',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4.1-mini',
      usingOpenRouter: false,
      usingGrok: false,
    });
  });
});
