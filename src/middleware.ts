import { defineMiddleware } from 'astro:middleware';
import { isEditorChatEnabled, isStagingEnvironment } from './lib/staging';

const securityHeaders: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.hsforms.com https://challenges.cloudflare.com https://www.google-analytics.com https://www.googletagmanager.com; frame-src https://challenges.cloudflare.com https://www.googletagmanager.com; base-uri 'self'; form-action 'self'",
};

// Public pages keep trailing slashes. Keystatic's admin API calls omit them.
export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname, search } = context.url;

  const isEditorRoute =
    pathname === '/editor' ||
    pathname.startsWith('/editor/') ||
    pathname.startsWith('/api/editor');

  if (isEditorRoute && !isEditorChatEnabled()) {
    return new Response('Not found', { status: 404 });
  }

  const isKeystaticRoute =
    pathname === '/keystatic' ||
    pathname.startsWith('/keystatic/') ||
    pathname.startsWith('/api/keystatic');

  const response =
    isKeystaticRoute && !pathname.endsWith('/')
      ? await context.rewrite(`${pathname}/${search}`)
      : await next();

  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value);
  }

  if (isStagingEnvironment()) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
});
