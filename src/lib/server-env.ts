import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const staticEnv: Record<string, string | undefined> = {
  PUBLIC_KEYSTATIC_STORAGE: import.meta.env.PUBLIC_KEYSTATIC_STORAGE,
  PUBLIC_KEYSTATIC_CLOUD_PROJECT: import.meta.env
    .PUBLIC_KEYSTATIC_CLOUD_PROJECT,
  PUBLIC_HUBSPOT_PORTAL_ID: import.meta.env.PUBLIC_HUBSPOT_PORTAL_ID,
  PUBLIC_HUBSPOT_FORM_ID: import.meta.env.PUBLIC_HUBSPOT_FORM_ID,
  PUBLIC_TURNSTILE_SITE_KEY: import.meta.env.PUBLIC_TURNSTILE_SITE_KEY,
  PUBLIC_NOINDEX: import.meta.env.PUBLIC_NOINDEX,
  PUBLIC_EDITOR_CHAT: import.meta.env.PUBLIC_EDITOR_CHAT,
  STAGING: import.meta.env.STAGING,
  TURNSTILE_SECRET_KEY: import.meta.env.TURNSTILE_SECRET_KEY,
  HUBSPOT_ACCESS_TOKEN: import.meta.env.HUBSPOT_ACCESS_TOKEN,
  PAGESPEED_API_KEY: import.meta.env.PAGESPEED_API_KEY,
  SLACK_WEBHOOK_URL: import.meta.env.SLACK_WEBHOOK_URL,
  EDITOR_CHAT_PASSWORD: import.meta.env.EDITOR_CHAT_PASSWORD,
  EDITOR_ALLOWED_EMAILS: import.meta.env.EDITOR_ALLOWED_EMAILS,
  EDITOR_SESSION_SECRET: import.meta.env.EDITOR_SESSION_SECRET,
  EDITOR_MODEL_API_KEY: import.meta.env.EDITOR_MODEL_API_KEY,
  EDITOR_MODEL_BASE_URL: import.meta.env.EDITOR_MODEL_BASE_URL,
  EDITOR_MODEL: import.meta.env.EDITOR_MODEL,
  OPENROUTER_API_KEY: import.meta.env.OPENROUTER_API_KEY,
  OPENAI_API_KEY: import.meta.env.OPENAI_API_KEY,
  XAI_API_KEY: import.meta.env.XAI_API_KEY,
  GITHUB_TOKEN: import.meta.env.GITHUB_TOKEN,
  GH_TOKEN: import.meta.env.GH_TOKEN,
  GITHUB_REPOSITORY: import.meta.env.GITHUB_REPOSITORY,
};

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function readDotEnvFile(): Record<string, string> {
  if (process.env.VITEST) return {};
  const path = resolve(process.cwd(), '.env');
  if (!existsSync(path)) return {};

  const values: Record<string, string> = {};
  for (const rawLine of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const separator = line.indexOf('=');
    if (separator === -1) continue;
    const key = line
      .slice(0, separator)
      .trim()
      .replace(/^export\s+/, '');
    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

export function readServerEnv(name: string): string | undefined {
  const fromProcess =
    typeof process !== 'undefined' ? clean(process.env[name]) : undefined;
  if (fromProcess) return fromProcess;

  const fromMeta = clean(staticEnv[name]);
  if (fromMeta) return fromMeta;

  return clean(readDotEnvFile()[name]);
}
