import type { APIRoute } from 'astro';
import { readServerEnv } from '../../lib/server-env';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const target = url.searchParams.get('url');
  if (!target) {
    return Response.json(
      { ok: false, message: 'Provide a url query parameter.' },
      { status: 400 },
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    return Response.json(
      { ok: false, message: 'The url parameter must be a valid URL.' },
      { status: 400 },
    );
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return Response.json(
      { ok: false, message: 'Only http and https URLs are supported.' },
      { status: 400 },
    );
  }

  const apiKey = readServerEnv('PAGESPEED_API_KEY');
  if (!apiKey) {
    return Response.json(
      {
        ok: false,
        stub: true,
        message:
          'PageSpeed proxy is ready. Add PAGESPEED_API_KEY in the server environment before use.',
      },
      { status: 501 },
    );
  }

  const endpoint = new URL(
    'https://www.googleapis.com/pagespeedonline/v5/runPagespeed',
  );
  endpoint.searchParams.set('url', parsed.href);
  endpoint.searchParams.set('key', apiKey);
  endpoint.searchParams.set(
    'strategy',
    url.searchParams.get('strategy') ?? 'mobile',
  );

  const response = await fetch(endpoint);
  const payload = await response.json();
  return Response.json(payload, { status: response.status });
};
