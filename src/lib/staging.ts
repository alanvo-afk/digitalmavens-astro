import { readServerEnv } from './server-env';

export function isEnabledFlag(value: string | undefined): boolean {
  return value === 'true' || value === '1';
}

export function isStagingEnvironment(): boolean {
  return (
    isEnabledFlag(readServerEnv('PUBLIC_NOINDEX')) ||
    isEnabledFlag(readServerEnv('STAGING')) ||
    isEnabledFlag(import.meta.env.PUBLIC_NOINDEX) ||
    isEnabledFlag(import.meta.env.STAGING)
  );
}

export function isEditorChatEnabled(): boolean {
  const chatEnabled = isEnabledFlag(
    readServerEnv('PUBLIC_EDITOR_CHAT') ?? import.meta.env.PUBLIC_EDITOR_CHAT,
  );
  if (!chatEnabled) return false;
  return isStagingEnvironment() || Boolean(import.meta.env.DEV);
}
