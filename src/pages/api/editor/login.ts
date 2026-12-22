import type { APIRoute } from 'astro';
import {
  audit,
  createEditorSession,
  credentialsConfigured,
  rateLimit,
  sessionCookie,
  verifyEditorLogin,
} from '../../../lib/editor-auth';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  if (!credentialsConfigured()) {
    return Response.json(
      {
        ok: false,
        message:
          'Editor sign-in is not configured yet. Add the staging allowlist, password, and session secret.',
      },
      { status: 503 },
    );
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!rateLimit(`login:${ip}`, 10)) {
    return Response.json(
      { ok: false, message: 'Too many sign-in attempts. Try again later.' },
      { status: 429 },
    );
  }

  const form = await request.formData();
  const email = String(form.get('email') ?? '');
  const password = String(form.get('password') ?? '');
  if (!verifyEditorLogin(email, password)) {
    audit({ action: 'login-failed', email });
    return Response.json(
      { ok: false, message: 'Those editor credentials were not accepted.' },
      { status: 401 },
    );
  }

  const token = createEditorSession(email);
  if (!token) {
    return Response.json(
      { ok: false, message: 'The editor session could not be created.' },
      { status: 500 },
    );
  }

  audit({ action: 'login', email: email.trim().toLowerCase() });
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': sessionCookie(token),
    },
  });
};
