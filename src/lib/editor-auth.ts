import { createHmac, timingSafeEqual } from 'node:crypto';
import { readServerEnv } from './server-env';

const cookieName = 'dm_editor_session';
const maxAgeSeconds = 60 * 60 * 8;

type RateBucket = { count: number; resetAt: number };

const buckets = new Map<string, RateBucket>();

function secret(): string | undefined {
  return readServerEnv('EDITOR_SESSION_SECRET');
}

function allowedEmails(): string[] {
  return (readServerEnv('EDITOR_ALLOWED_EMAILS') ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return timingSafeEqual(leftBuffer, rightBuffer);
}

function sign(value: string): string | undefined {
  const key = secret();
  if (!key) return undefined;
  return createHmac('sha256', key).update(value).digest('hex');
}

export function editorCookieName(): string {
  return cookieName;
}

export function credentialsConfigured(): boolean {
  return Boolean(
    secret() &&
    readServerEnv('EDITOR_CHAT_PASSWORD') &&
    allowedEmails().length > 0,
  );
}

export function verifyEditorLogin(email: string, password: string): boolean {
  const expectedPassword = readServerEnv('EDITOR_CHAT_PASSWORD');
  if (!expectedPassword || !credentialsConfigured()) return false;
  const normalised = email.trim().toLowerCase();
  return (
    allowedEmails().includes(normalised) &&
    safeEqual(password, expectedPassword)
  );
}

export function createEditorSession(email: string): string | undefined {
  const expires = Date.now() + maxAgeSeconds * 1000;
  const payload = `${email.trim().toLowerCase()}|${expires}`;
  const signature = sign(payload);
  if (!signature) return undefined;
  return `${Buffer.from(payload).toString('base64url')}.${signature}`;
}

export function readEditorSession(
  cookieHeader: string | null,
): { email: string } | undefined {
  if (!cookieHeader) return undefined;
  const cookies = Object.fromEntries(
    cookieHeader.split(';').map((part) => {
      const [name, ...rest] = part.trim().split('=');
      return [name, rest.join('=')];
    }),
  );
  const token = cookies[cookieName];
  if (!token) return undefined;
  const [payloadPart, signature] = token.split('.');
  if (!payloadPart || !signature) return undefined;
  const payload = Buffer.from(payloadPart, 'base64url').toString('utf8');
  const expected = sign(payload);
  if (!expected || !safeEqual(signature, expected)) return undefined;
  const [email, expires] = payload.split('|');
  if (!email || !expires || Number(expires) < Date.now()) return undefined;
  if (!allowedEmails().includes(email)) return undefined;
  return { email };
}

export function sessionCookie(token: string): string {
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}`;
}

export function clearSessionCookie(): string {
  return `${cookieName}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function rateLimit(key: string, limit = 20, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const current = buckets.get(key);
  if (!current || current.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export function audit(event: Record<string, unknown>) {
  console.info(
    JSON.stringify({
      type: 'editor-audit',
      at: new Date().toISOString(),
      ...event,
    }),
  );
}
