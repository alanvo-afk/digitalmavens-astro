# Claude Code instructions

Read `AGENTS.md` first. The same product, SEO, and review rules apply.

## Safe defaults

- Prefer small diffs
- Reuse components in `src/components/`
- Keep content in Keystatic-aligned collections
- Ask before changing redirects, forms, analytics, or hosting config

## Commands

- `/new-page`
- `/new-blog-post`
- `/seo-check`
- `/a11y-check`

## Deny

Do not run `rm -rf`, force-push, or read `.env` files. See `.claude/settings.json`.
