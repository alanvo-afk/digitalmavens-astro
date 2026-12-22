# Digital Mavens Astro

Marketing site for [digitalmavens.com.au](https://digitalmavens.com.au), rebuilt from WordPress onto Astro.

Local WordPress content and referenced media are being migrated into this repository. Production DNS cutover is still a later stage. See [docs/pre-launch-todo.md](docs/pre-launch-todo.md) for items deferred until launch.

## Requirements

- Node.js 24 LTS (see `.nvmrc`)
- pnpm 12

On Windows, install Node 24 if the machine is currently on a newer Current release.

## First run

```sh
pnpm install
pnpm dev
```

Then open:

- [http://127.0.0.1:4321/](http://127.0.0.1:4321/)
- [http://127.0.0.1:4321/blog/](http://127.0.0.1:4321/blog/)
- [http://127.0.0.1:4321/contact-us/](http://127.0.0.1:4321/contact-us/)
- [http://127.0.0.1:4321/keystatic](http://127.0.0.1:4321/keystatic)

Local Keystatic uses `storage.kind: local` and writes Markdown files under `src/content/`. Production editors will use Keystatic Cloud after that project is created.

## Hosting

Production and staging use the Node adapter in standalone mode. Public pages stay prerendered. On-demand routes are Keystatic admin/API, `/api/contact/`, `/api/pagespeed/`, and the staging editor chat.

xCloud detects `@astrojs/node`, runs `pnpm install --frozen-lockfile` and `pnpm run build`, then starts the Node server. Override the start command to `node ./scripts/start.mjs` so prerendered pages still receive security headers. Staging setup is in [docs/xcloud-staging.md](docs/xcloud-staging.md).

## Scripts

| Command           | Purpose                                          |
| ----------------- | ------------------------------------------------ |
| `pnpm dev`        | Local development with Keystatic                 |
| `pnpm check`      | Astro and TypeScript checks                      |
| `pnpm lint`       | ESLint                                           |
| `pnpm format`     | Prettier                                         |
| `pnpm test`       | Unit tests, including the redirect map           |
| `pnpm build`      | Production Node SSR build                        |
| `pnpm preview`    | Preview the production build                     |
| `pnpm start`      | Start the Node server with security headers      |
| `pnpm migrate:wp` | Re-import WordPress content and referenced media |

## Content model

Collections live in `src/content.config.ts` and Keystatic:

| Collection    | URL                              |
| ------------- | -------------------------------- |
| `pages`       | `/{slug}/`, with home at `/`     |
| `posts`       | `/{slug}/`                       |
| `services`    | `/{slug}/`                       |
| `caseStudies` | `/project/{slug}/`               |
| `reviews`     | `/review/{slug}/`                |
| `team`        | Used by templates, no public CPT |

Public URLs keep trailing slashes. Astro `trailingSlash` is `ignore` so Keystatic admin and API routes can load without a slash.

## Environment

Copy `.env.example` to `.env`. Do not commit `.env` or other secret files.

HubSpot portal and form IDs are public. Turnstile, HubSpot tokens, PageSpeed, Slack, editor chat, and xCloud deploy credentials stay in the xCloud environment file or GitHub Environments.

Staging builds must set `PUBLIC_NOINDEX=true` so pages send `noindex`. Canonicals can stay on `https://digitalmavens.com.au`.

## Deploy

The GitHub remote is `alanvo-afk/digitalmavens-astro`. This stage does not change production DNS.

After GitHub Actions pass on `main`, CI triggers the xCloud Deploy Git API when `XCLOUD_API_TOKEN` and `XCLOUD_SITE_UUID` exist. Production deploy stays gated until cutover.

Rollback: redeploy the previous xCloud Git commit. Target under 5 minutes.

## Further reading

- [CONTRIBUTING.md](CONTRIBUTING.md)
- [docs/xcloud-staging.md](docs/xcloud-staging.md)
- [docs/stage-2/README.md](docs/stage-2/README.md)
- [docs/stage-1/README.md](docs/stage-1/README.md)
