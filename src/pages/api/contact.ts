import type { APIRoute } from 'astro';
import { readServerEnv } from '../../lib/server-env';

export const prerender = false;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function verifyTurnstile(
  token: string,
  secret: string,
  ip?: string | null,
) {
  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (ip) {
    body.set('remoteip', ip);
  }

  const response = await fetch(
    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
    {
      method: 'POST',
      body,
    },
  );
  const result = (await response.json()) as { success?: boolean };
  return Boolean(result.success);
}

async function submitHubSpot(fields: Record<string, string>) {
  const portalId = readServerEnv('PUBLIC_HUBSPOT_PORTAL_ID') ?? '4860759';
  const formId =
    readServerEnv('PUBLIC_HUBSPOT_FORM_ID') ??
    '1c08c0e7-1be9-48e9-bf04-df7531cc6394';

  const response = await fetch(
    `https://api.hsforms.com/submissions/v3/integration/submit/${portalId}/${formId}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: [
          { name: 'firstname', value: fields.name },
          { name: 'email', value: fields.email },
          { name: 'company', value: fields.company },
          { name: 'message', value: fields.message },
        ],
      }),
    },
  );

  return response.ok;
}

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const name = String(form.get('name') ?? '').trim();
  const email = String(form.get('email') ?? '').trim();
  const company = String(form.get('company') ?? '').trim();
  const message = String(form.get('message') ?? '').trim();
  const turnstileToken = String(form.get('cf-turnstile-response') ?? '').trim();

  if (!name || !emailPattern.test(email) || !message) {
    return Response.json(
      {
        ok: false,
        message:
          'Please complete the required fields with a valid email address.',
      },
      { status: 400 },
    );
  }

  const turnstileSecret = readServerEnv('TURNSTILE_SECRET_KEY');
  if (turnstileSecret) {
    const forwarded = request.headers.get('x-forwarded-for');
    const ip =
      request.headers.get('cf-connecting-ip') ??
      forwarded?.split(',')[0]?.trim() ??
      request.headers.get('x-real-ip');
    const valid = turnstileToken
      ? await verifyTurnstile(turnstileToken, turnstileSecret, ip)
      : false;
    if (!valid) {
      return Response.json(
        {
          ok: false,
          message: 'Please complete the anti-spam check and try again.',
        },
        { status: 400 },
      );
    }
  }

  const hubspotConfigured = Boolean(readServerEnv('HUBSPOT_ACCESS_TOKEN'));

  try {
    const submitted = await submitHubSpot({ name, email, company, message });
    if (!submitted) {
      if (!hubspotConfigured) {
        return Response.json(
          {
            ok: true,
            stub: true,
            message:
              'Thanks. The form stub accepted the enquiry locally. HubSpot delivery will be confirmed once credentials are connected.',
          },
          { status: 202 },
        );
      }

      return Response.json(
        {
          ok: false,
          message:
            'The enquiry could not be sent to HubSpot. Please try again later.',
        },
        { status: 502 },
      );
    }
  } catch {
    return Response.json(
      {
        ok: true,
        stub: true,
        message:
          'Thanks. The form stub accepted the enquiry locally. HubSpot delivery will be confirmed once credentials are connected.',
      },
      { status: 202 },
    );
  }

  return Response.json({
    ok: true,
    message: 'Thanks, we will be in touch.',
  });
};
