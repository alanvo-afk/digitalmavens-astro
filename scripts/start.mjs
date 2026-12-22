import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';

const host = process.env.HOST ?? '0.0.0.0';
const port = Number(process.env.PORT ?? 8080);
const internalPort = Number(process.env.INTERNAL_PORT ?? port + 1);
const staging =
  process.env.STAGING === 'true' ||
  process.env.STAGING === '1' ||
  process.env.PUBLIC_NOINDEX === 'true' ||
  process.env.PUBLIC_NOINDEX === '1';

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https://api.hsforms.com https://challenges.cloudflare.com https://www.google-analytics.com https://www.googletagmanager.com; frame-src https://challenges.cloudflare.com https://www.googletagmanager.com; base-uri 'self'; form-action 'self'",
};

const entry = fileURLToPath(
  new URL('../dist/server/entry.mjs', import.meta.url),
);
const child = spawn(process.execPath, [entry], {
  env: {
    ...process.env,
    HOST: '127.0.0.1',
    PORT: String(internalPort),
  },
  stdio: 'inherit',
});

child.on('exit', (code) => {
  process.exit(code ?? 1);
});

async function waitForInternal() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      await fetch(`http://127.0.0.1:${internalPort}/`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error('The Astro Node server did not start.');
}

await waitForInternal();

createServer(async (req, res) => {
  try {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) {
      if (!value || name === 'host' || name === 'content-length') continue;
      headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }

    const upstream = await fetch(
      `http://127.0.0.1:${internalPort}${req.url ?? '/'}`,
      {
        method: req.method,
        headers,
        body: req.method === 'GET' || req.method === 'HEAD' ? undefined : body,
        redirect: 'manual',
      },
    );

    res.statusCode = upstream.status;
    upstream.headers.forEach((value, name) => {
      if (name !== 'transfer-encoding') {
        res.setHeader(name, value);
      }
    });
    for (const [name, value] of Object.entries(securityHeaders)) {
      res.setHeader(name, value);
    }
    if (staging) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    res.statusCode = 502;
    res.end(error instanceof Error ? error.message : 'Bad gateway');
  }
}).listen(port, host, () => {
  console.log(`Server listening on http://${host}:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    child.kill();
    process.exit(0);
  });
}
