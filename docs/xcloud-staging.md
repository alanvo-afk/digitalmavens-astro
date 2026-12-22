# xCloud staging

Staging goes to a **new** xCloud Astro site. Do not reuse or overwrite the live WordPress site. Production WordPress and DNS stay unchanged until a later cutover.

## Why Node SSR

xCloud can host this Astro site as Node SSR. If `@astrojs/cloudflare` is present, xCloud strips that adapter and builds a static `dist/` site. That would drop `/api/contact/`, `/api/pagespeed/`, `/keystatic`, and the staging editor chat.

This repository uses `@astrojs/node` in standalone mode. Public pages stay prerendered.

## Create the staging site

1. Push the repository to `alanvo-afk/digitalmavens-astro` if it is not already there.
2. In xCloud, add an Astro site from that repository.
3. Use the free xCloud staging domain. Do not change production DNS.
4. Set Node 24.
5. Confirm detection:
   - App type: Node.js / Astro
   - Serving mode: SSR (Node process)
   - Install: `pnpm install --frozen-lockfile`
   - Build: `pnpm run build`
   - Start: `node ./scripts/start.mjs`
6. Leave production WordPress live on the public domain.

## Environment file

Put secrets in the xCloud environment file, not Git.

Required for a noindex staging build:

```
PUBLIC_NOINDEX=true
STAGING=true
PUBLIC_KEYSTATIC_STORAGE=local
```

Add these when the matching credentials exist:

```
PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
PUBLIC_HUBSPOT_PORTAL_ID=4860759
PUBLIC_HUBSPOT_FORM_ID=1c08c0e7-1be9-48e9-bf04-df7531cc6394
HUBSPOT_ACCESS_TOKEN=
PAGESPEED_API_KEY=
PUBLIC_KEYSTATIC_STORAGE=cloud
PUBLIC_KEYSTATIC_CLOUD_PROJECT=
PUBLIC_EDITOR_CHAT=true
EDITOR_CHAT_PASSWORD=
EDITOR_ALLOWED_EMAILS=
EDITOR_SESSION_SECRET=
XAI_API_KEY=
EDITOR_MODEL_API_KEY=
EDITOR_MODEL_BASE_URL=https://api.grok.com/v1
EDITOR_MODEL=grok-4.7
OPENROUTER_API_KEY=
OPENAI_API_KEY=
GITHUB_TOKEN=
GITHUB_REPOSITORY=alanvo-afk/digitalmavens-astro
```

Set `GITHUB_TOKEN` with permission to create branches and pull requests. Locally, `gh auth login` is enough when that variable is empty. `GITHUB_REPOSITORY` must name a repository the token can write to. If that repository is empty, the editor creates the current content file on the default branch, then opens the pull request.

`PUBLIC_KEYSTATIC_STORAGE=cloud` only after Keystatic Cloud exists.

The editor chat defaults to Grok `grok-4.7` when `XAI_API_KEY` is set. Create the key at [console.x.ai](https://console.x.ai), add API credits, then set `XAI_API_KEY` in the staging environment. OpenRouter and OpenAI remain fallbacks if the Grok key is absent.

Turnstile can stay. The site does not need to be proxied through Cloudflare.

## GitHub deploy

Keep GitHub as the source of truth and keep pull request quality checks.

After checks pass on `main`, GitHub Actions calls:

```
POST https://app.xcloud.host/api/v1/sites/{SITE_UUID}/git/deploy
```

Set these GitHub staging environment secrets:

- `XCLOUD_API_TOKEN` with `write:sites`
- `XCLOUD_SITE_UUID`

Set the staging environment variable `STAGING_URL` to the xCloud staging origin, including the trailing origin only, for example `https://example.xcloud.host`.

Do not rely on an unauthenticated push webhook alone. Push-to-deploy can stay off until the API token exists.

`PRODUCTION_DEPLOY_ENABLED` stays unset until cutover.

## Smoke tests

After the first staging deploy, check:

- `/`
- `/blog/`
- `/contact-us/`
- `/keystatic`
- one service, for example `/digital-strategy/`
- one project, for example `/project/ventora-shopify-replatforming/`
- one review, for example `/review/stegbar/`
- response header `X-Robots-Tag: noindex, nofollow`
- `/editor/` is absent unless `PUBLIC_EDITOR_CHAT=true` and staging noindex flags are set at build time

## Headers and redirects

The Node middleware applies the security headers from `public/_headers`. `deploy/nginx-headers.conf` is a reference if xCloud Nginx should send the same headers.

The six current redirects live in Astro `redirects` and `redirects/map.json`. The WordPress redirect export still needs merging into `redirects/map.json` and `public/_redirects`.

## DNS later

Cloudflare can remain DNS, and CDN if wanted later. Origin becomes xCloud. Mail records stay untouched.
