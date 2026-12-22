/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_KEYSTATIC_STORAGE?: string;
  readonly PUBLIC_KEYSTATIC_CLOUD_PROJECT?: string;
  readonly PUBLIC_HUBSPOT_PORTAL_ID?: string;
  readonly PUBLIC_HUBSPOT_FORM_ID?: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_NOINDEX?: string;
  readonly PUBLIC_EDITOR_CHAT?: string;
  readonly STAGING?: string;
  readonly TURNSTILE_SECRET_KEY?: string;
  readonly HUBSPOT_ACCESS_TOKEN?: string;
  readonly PAGESPEED_API_KEY?: string;
  readonly SLACK_WEBHOOK_URL?: string;
  readonly EDITOR_CHAT_PASSWORD?: string;
  readonly EDITOR_ALLOWED_EMAILS?: string;
  readonly EDITOR_SESSION_SECRET?: string;
  readonly EDITOR_MODEL_API_KEY?: string;
  readonly EDITOR_MODEL_BASE_URL?: string;
  readonly EDITOR_MODEL?: string;
  readonly OPENROUTER_API_KEY?: string;
  readonly OPENAI_API_KEY?: string;
  readonly XAI_API_KEY?: string;
  readonly GITHUB_TOKEN?: string;
  readonly GH_TOKEN?: string;
  readonly GITHUB_REPOSITORY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
