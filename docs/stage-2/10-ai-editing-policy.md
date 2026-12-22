# AI editing policy

Cursor and Claude Code may draft changes. A person still reviews the diff and the preview.

The staging editor chat at `/editor/` can propose content pull requests. It does not merge, publish, or change layout, redirects, forms, or hosting. By default it uses Grok `grok-4.7` when `XAI_API_KEY` is set. Opening a pull request needs `GITHUB_TOKEN`, or a local GitHub CLI sign-in, and a writable `GITHUB_REPOSITORY`.

## Content owner can approve

- Page, post, service, case study, review, and team copy
- Images and alt text
- Blog publishing through Keystatic

## Developer review required

- `astro.config.*`, hosting config, CI, dependencies
- Redirects
- Forms, Turnstile, HubSpot
- Tracking scripts and consent
- Design tokens and shared components
- Security headers

## How to request a change

1. Describe the page, the change, and the deadline
2. Ask the assistant to reuse existing components
3. Review the diff
4. Open the preview URL
5. Check title, H1, links, and mobile layout
6. Merge only after approval

## Never do

- Edit generated files in `dist/` or `.astro/`
- Commit secrets or `.env`
- Bypass CI
- Change redirects without review
- Force-push `main`
